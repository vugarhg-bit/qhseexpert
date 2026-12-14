#!/usr/bin/env python3
"""Create one $5 Polar product per template document, attach the master file as an
automatic "File downloads" benefit and create a checkout link.

Usage (PowerShell):
  $env:POLAR_TOKEN = "<organization access token>"      # never commit it
  python tools/polar-sync.py --masters C:\\masters --limit 1 --sandbox   # test
  python tools/polar-sync.py --masters C:\\masters                        # live

--masters  folder that contains the master .docx/.xlsx files and map.json
--sandbox  use sandbox-api.polar.sh (separate sandbox organization + token)
--limit N  process at most N documents (for a trial run)
--price    price in USD (default 5)
Result: tools/polar-links.json {DOC_CODE: checkout_url}; progress is kept in
tools/polar-state.json so the script can be re-run safely (finished docs are skipped).
"""
import argparse, base64, hashlib, json, mimetypes, os, pathlib, re, sys, time
import urllib.request, urllib.error

ROOT = pathlib.Path(__file__).resolve().parent.parent
LINKS = ROOT / "tools" / "polar-links.json"
STATE = ROOT / "tools" / "polar-state.json"


def api(base, token, method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(base + path, data=data, method=method, headers={
        "User-Agent": "site-docs-sync/1.0 (polar api client)", "Authorization": "Bearer " + token, "Content-Type": "application/json", "Accept": "application/json"})
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                raw = r.read()
                return json.loads(raw) if raw else {}
        except urllib.error.HTTPError as e:
            msg = e.read().decode("utf-8", "replace")
            if e.code == 429 or e.code >= 500:
                time.sleep(2 + attempt * 3); continue
            sys.exit(f"{method} {path} -> {e.code}: {msg[:600]}")
        except (urllib.error.URLError, ConnectionError, OSError):
            time.sleep(2 + attempt * 3)
    sys.exit(f"{method} {path}: failed after retries")


def short_name(code, title, limit=64):
    n = f"{code} {title}"
    if len(n) <= limit:
        return n
    cut = n[:limit - 1].rsplit(" ", 1)[0]
    return cut + "…"


def load_docs():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    m = re.search(r"const DOCS = (\[.*?\]);\s*\n", html, re.S)
    return {d["code"]: d for d in json.loads(m.group(1))}


def upload(base, token, org, path):
    raw = path.read_bytes()
    sha = base64.b64encode(hashlib.sha256(raw).digest()).decode()
    mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    f = api(base, token, "POST", "/v1/files/", {
        "service": "downloadable", "name": path.name, "mime_type": mime,
        "size": len(raw), "checksum_sha256_base64": sha,
        "upload": {"parts": [{"number": 1, "chunk_start": 0, "chunk_end": len(raw), "checksum_sha256_base64": sha}]}})
    up = f["upload"]["parts"][0]
    for attempt in range(5):
        try:
            req = urllib.request.Request(up["url"], data=raw, method="PUT", headers=up.get("headers") or {})
            with urllib.request.urlopen(req, timeout=300) as r:
                etag = r.headers.get("ETag", "")
            break
        except Exception:
            if attempt == 4:
                raise
            time.sleep(3 + attempt * 3)
    done = api(base, token, "POST", f"/v1/files/{f['id']}/uploaded", {
        "id": f["upload"]["id"], "path": f["upload"]["path"],
        "parts": [{"number": 1, "checksum_etag": etag, "checksum_sha256_base64": sha}]})
    return done["id"] if "id" in done else f["id"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--masters", required=True)
    ap.add_argument("--sandbox", action="store_true")
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--price", type=float, default=5)
    a = ap.parse_args()
    token = os.environ.get("POLAR_TOKEN")
    if not token:
        sys.exit("Set the POLAR_TOKEN environment variable first.")
    base = "https://sandbox-api.polar.sh" if a.sandbox else "https://api.polar.sh"
    masters = pathlib.Path(a.masters)
    fmap = json.loads((masters / "map.json").read_text(encoding="utf-8"))  # file name -> code
    docs = load_docs()
    orgs = api(base, token, "GET", "/v1/organizations/")["items"]
    if len(orgs) != 1:
        sys.exit("Token must belong to exactly one organization; got %d" % len(orgs))
    org = orgs[0]["id"]
    print("Organization:", orgs[0]["name"], "| API:", base)
    state = json.loads(STATE.read_text()) if STATE.exists() and not a.sandbox else {}
    links = json.loads(LINKS.read_text()) if LINKS.exists() and not a.sandbox else {}
    done = 0
    for fname, code in sorted(fmap.items(), key=lambda x: x[1]):
        if code in links:
            continue
        if a.limit and done >= a.limit:
            break
        path = masters / fname
        d = docs.get(code)
        if not path.exists() or not d:
            print("SKIP (missing file or doc):", code, fname); continue
        st = state.setdefault(code, {})
        if "file" not in st:
            st["file"] = upload(base, token, org, path)
        if "benefit" not in st:
            st["benefit"] = api(base, token, "POST", "/v1/benefits/", {
                "type": "downloadables", "description": f"{code} full editable file",
                "properties": {"files": [st["file"]]}})["id"]
        if "product" not in st:
            desc = (d.get("d") or {}).get("en", "")
            st["product"] = api(base, token, "POST", "/v1/products/", {
                "name": short_name(code, d["title"]), "description": desc[:500],
                "recurring_interval": None,
                "prices": [{"amount_type": "fixed", "price_currency": "usd", "price_amount": int(round(a.price * 100))}]})["id"]
            api(base, token, "POST", f"/v1/products/{st['product']}/benefits", {"benefits": [st["benefit"]]})
        if "url" not in st:
            st["url"] = api(base, token, "POST", "/v1/checkout-links/", {
                "payment_processor": "stripe", "product_id": st["product"], "label": f"Site doc {code}",
                "allow_discount_codes": True,
                "success_url": "https://qhseexpert.com/documents/?paid=1"})["url"]
        links[code] = st["url"]
        done += 1
        print(f"[{done}] {code} -> {st['url']}")
        if not a.sandbox:
            STATE.write_text(json.dumps(state, indent=1)); LINKS.write_text(json.dumps(links, indent=1, sort_keys=True))
    if a.sandbox:
        print("Sandbox run finished. Links NOT saved (sandbox links must not go on the live site).")
    print("Done:", done, "new,", len(links), "total links")


if __name__ == "__main__":
    main()

// Kit pages may list only previews of documents that the sold archive contains (01.01.2027:
// seven QA/QC and two job-description previews were listed although no kit had the documents).
// A file of its own, so that replacing tools/check-site.py cannot remove the check.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const notInKit = (html, allowed) => (html.match(/<details class="dp-prev">[\s\S]*?<\/details>/g) || [])
  .flatMap(block => [...block.matchAll(/href="\/samples\/([^"]+\.pdf)"/g)].map(m => m[1]))
  .filter(file => !allowed.has(file));

test("kit pages list only documents that are in the kit", () => {
  const root = new URL("../../", import.meta.url);
  const allowed = new Set(JSON.parse(fs.readFileSync(new URL("tools/kit-previews.json", root), "utf8")));
  let pages = 0;
  for (const base of ["kits/", "az/kits/", "ru/kits/"]) {
    for (const slug of fs.readdirSync(new URL(base, root), { withFileTypes: true })) {
      const page = new URL(`${base}${slug.name}/index.html`, root);
      if (!slug.isDirectory() || !fs.existsSync(page)) continue;
      pages++;
      assert.deepEqual(notInKit(fs.readFileSync(page, "utf8"), allowed), [], `${base}${slug.name} lists documents that no kit contains`);
    }
  }
  assert.ok(pages >= 12, `only ${pages} kit pages found`);
});

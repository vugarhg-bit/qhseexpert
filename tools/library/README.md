# Template library — how it works

* Public previews: `samples/*.pdf` and thumbnails `samples/thumbs/*.jpg`; metadata in the `DOCS` array of `index.html`.
* Full editable masters are NOT public. They are in `private/masters.tar.gz.enc` (AES-256, key held only by the owner's scheduled agent).
  * Decrypt: `openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass pass:$KEY -in private/masters.tar.gz.enc | tar xzf - -C /tmp/lib`
  * Encrypt: `tar czf - -C /tmp/lib masters | openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass pass:$KEY -out private/masters.tar.gz.enc`
  * `masters/map.json` maps each master file name to its DOCS code.
* Never commit decrypted masters, never put the key in the repository.
* Rebuild previews for changed masters: `python3 tools/library/build_previews.py /tmp/lib/masters "<file1.docx>" "<file2.xlsx>"` then `node tools/build-pages.js`.
* Preview rules: ~20% of pages (max 8), tiled watermark, one-page forms are half covered, end page with order details.

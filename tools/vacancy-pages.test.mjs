// Owner's decision (02.01.2027): up to 500 vacancies (200 pushed open ones out), shown in numbered pages of 20.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";

const require = createRequire(import.meta.url);
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const jobs = t => { const a = t.indexOf("const JOBS = ["), b = t.indexOf("\n];", a); return eval(t.slice(a + 13, b + 3)); };

test("limit: 500 everywhere, no leftover 200", () => {
  const ids = jobs(read("assets/home.js")).map(j => j.id);
  assert.ok(ids.length <= 500, "more than 500 vacancies");
  assert.equal(new Set(ids).size, ids.length, "the same vacancy twice");
  for (const f of ["assets/home.js", "assets/home-az.js", "assets/home-ru.js"]) {
    assert.match(read(f), /newest first, max 500\./, f);
    assert.deepEqual(jobs(read(f)).map(j => j.id), ids, f + " has another list");
  }
  const guide = read("tools/agents/jobs.md");
  assert.match(guide, /Keep max 500/);
  assert.doesNotMatch(guide, /max 200/);
});

test("pages: 20 on a page, every vacancy reachable", () => {
  const { STEP, pageCount, pageList } = require(path.join(ROOT, "assets/vacancies-ui.js"));
  assert.equal(STEP, 20);
  assert.equal(pageCount(0), 1);
  assert.equal(pageCount(20), 1);
  assert.equal(pageCount(21), 2);
  assert.equal(pageCount(500), 25);
  assert.deepEqual(pageList(1, 25), [1, 2, 3, 0, 25]);
  assert.deepEqual(pageList(13, 25), [1, 0, 11, 12, 13, 14, 15, 0, 25]);
  assert.deepEqual(pageList(1, 1), [1]);
});

test("pages: loaded on the main list and on every country page with vacancies, in three languages", () => {
  for (const pre of ["", "az/", "ru/"]) {
    const dir = pre + "talent/candidates/";
    const subs = fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name + "/");
    for (const name of ["", ...subs]) {
      const page = read(dir + name + "index.html");
      if (page.includes('<article class="job2">'))
        assert.ok(page.includes('<script src="/assets/vacancies-ui.js" defer>'), dir + name + " has no pages");
    }
  }
});

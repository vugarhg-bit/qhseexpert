import test from "node:test";
import assert from "node:assert/strict";
import { buildRegister, finaliseRegister, registerChunks, numberPattern, parseUserRow } from "../../functions/api/ai/dc-library.js";
import { dcTable, dcWidths, dcFill, collectDc, DC_PACKS } from "../app/dc.js";

// Small stand-in for the encrypted library.
const lib = {
  disciplines: { PM: "Project management", HS: "Health and safety", EL: "Electrical", MS: "Management system" },
  types: { PLN: "Plan", REG: "Register", DWG: "Drawing", PRO: "Procedure", LST: "List", DOS: "File or dossier" },
  modules: { pm: [["PM", "Project Execution Plan", "PLN", "K", "A", "note 1"]], hse: [["HS", "Project HSE Plan", "PLN", "M", "A", "note 2"], ["HS", "Toolbox Talk Register", "REG", "W", "N", "note 3"]], gate: [["MS", "Record Control Procedure", "PRO", "S", "N", "note 4"]] },
  packs: { substation: { name: "Electrical substation", kind: "project", modules: ["pm", "hse"], rows: [["EL", "Cable Layout Drawing", "DWG", "E", "R", "note 5"]] }, iso_x: { name: "System", kind: "company", modules: ["gate"], rows: [] } },
  procedure: [{ heading: "1. Purpose", items: ["For {project}"] }, { heading: "2. Issue and client review", items: ["x"] }]
};
const make = (intake, tpl = "DC-01") => { const b = buildRegister(lib, intake, tpl); return finaliseRegister(b.doc, intake, lib, b.kind); };

test("project register: unique numbers, summary and gates agree with the rows", () => {
  const d = make({ library_id: "substation", project: "P", project_code: "SS1", originator_code: "abc" });
  const nums = d.register_rows.map(r => r.document_number);
  assert.equal(new Set(nums).size, nums.length);
  assert.ok(nums.includes("SS1-ABC-HS-PLN-0001"));
  assert.equal(d.register_summary.reduce((a, s) => a + s.total, 0), d.register_rows.length);
  assert.ok(d.release_gates.some(g => g.startsWith("Mobilisation gate: 1 document, 1 need")));
  for (const r of d.register_rows) for (const [k, v] of Object.entries(r)) assert.ok(String(v).trim(), k);
});
test("client documents keep their number, update a matching row, and survive a second pass", () => {
  const i = { library_id: "substation", project: "P", register_rows: "HSE-77 Project HSE Plan; Crane pad drawing" };
  const b = buildRegister(lib, i, "DC-01"); let d = finaliseRegister(b.doc, i, lib, b.kind); d = finaliseRegister(d, i, lib, b.kind);
  assert.equal(d.register_rows.length, 5);
  assert.equal(d.register_rows.find(r => r.document_title === "Project HSE Plan").document_number, "HSE-77");
  assert.ok(d.register_rows.some(r => r.document_title === "Crane pad drawing"));
});
test("client numbering rule is used, or left to the document controller when unreadable", () => {
  assert.ok(numberPattern("PROJECT-DISC-TYPE-0001")); assert.equal(numberPattern("PROJECT-AREA-001"), null); assert.equal(numberPattern("as per client"), null);
  assert.ok(make({ library_id: "substation", project: "P", document_numbering: "ACME-DISC-001" }).register_rows.some(r => r.document_number === "ACME-HS-001"));
  assert.ok(make({ library_id: "substation", project: "P", document_numbering: "PROJECT-AREA-001" }).register_rows.every(r => r.document_number === "To be allocated"));
  assert.deepEqual(parseUserRow("P&ID - main"), { number: "", title: "P&ID - main" });
});
test("company register and procedure template", () => {
  const c = make({ library_id: "iso_x", project: "Co" }, "DC-02");
  assert.equal(c.register_rows[0].status, "Draft"); assert.ok(!/client/i.test(c.register_rows[0].approver));
  assert.equal(make({ library_id: "substation", project: "P1" }, "DC-03").procedure_sections[0].items[0], "For P1");
  assert.equal(make({ library_id: "iso_x", project: "Co" }, "DC-03").procedure_sections.length, 1);
  assert.equal(buildRegister(lib, { project: "P" }, "DC-01"), null);
  assert.equal(registerChunks(lib, { library_id: "substation", project: "P" }, "DC-01").chunks.flat().length, 4);
});
test("export table: grouped rows, column widths fit the page and follow the text", () => {
  const t = dcTable(make({ library_id: "substation", project: "P" }));
  assert.equal(t.groups.length, 3); assert.equal(t.count, 4);
  const w = dcWidths(t.cols, t.groups, 22400, 560);
  assert.ok(w.reduce((a, b) => a + b, 0) <= 22400 && w[0] < w[2]);
  assert.equal(dcFill("review_class", "A - approval"), "F9D3A8"); assert.equal(dcFill("review_class", "Internal"), undefined);
  assert.equal(dcTable({ register_rows: [{ document_title: "Old", status: "IFR" }] }).count, 1, "registers saved before this version still open");
});
test("every project type in the form is unique", () => {
  const ids = DC_PACKS.flatMap(([, p]) => p.map(x => x[0]));
  assert.equal(new Set(ids).size, ids.length); assert.ok(ids.length >= 70); assert.equal(typeof collectDc, "function");
});

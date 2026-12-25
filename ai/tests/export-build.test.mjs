// Word and PDF must build for every risk assessment and method statement, whatever the number of header fields.
import test from "node:test";
import assert from "node:assert/strict";
import { buildDocx, buildPdf } from "../app/export-layout.js";
// Stands in for the docx and jsPDF libraries: every property, call and constructor works.
const any = () => new Proxy(function () {}, {
  get: (t, k) => k === Symbol.toPrimitive ? () => 1 : k === Symbol.iterator ? function* () {} : k === "then" ? undefined : k === "length" ? 0 : (k in t && k !== "name" && k !== "prototype") ? t[k] : (t[k] = any()),
  apply: () => any(), construct: () => any()
});
const obj = { title: "T", job_data: ["Weight: 5 t", "Height: "], work_sequence: ["Step"], hazards: [], risk_rows: [], ppe_schedule: ["Gloves"] };
const full = { task: "Weld", location: "Site", project: "P", company: "C", permits: "Hot work" };
for (const type of ["risk_assessment", "method_statement"])
  for (const [name, intake] of [["full intake", full], ["empty intake", {}]]) {
    test(type + ", " + name + ": Word builds", () => assert.doesNotThrow(() => buildDocx(any(), { type, obj, intake, accent: "1F4E79", font: "Arial", images: [] })));
    test(type + ", " + name + ": PDF builds", () => assert.doesNotThrow(() => buildPdf(any(), any(), { type, obj, intake, accent: "1F4E79", images: [] })));
  }

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { methodClientRows, rebalanceEqualColumns } from "../app/export-layout.js";
const html = readFileSync("ai/app/index.html", "utf8");
const helperStart = html.indexOf("function xmlEscape(v)");
const helperEnd = html.indexOf("async function extractTemplate", helperStart);
assert(helperStart >= 0 && helperEnd > helperStart, "DOCX table helper functions must exist");
const fillClientRiskRegister = new Function("methodClientRows", "rebalanceEqualColumns", html.slice(helperStart, helperEnd) + "; return fillClientRiskRegister;")(methodClientRows, rebalanceEqualColumns);

const rowsStart = html.indexOf("function rowsFor(type,obj)");
const rowsEnd = html.indexOf("\nfunction sectionRows", rowsStart);
assert(rowsStart >= 0 && rowsEnd > rowsStart, "rowsFor must exist");
const asText = value => value == null ? "Not specified" : Array.isArray(value) ? value.join("; ") : String(value);
const rowsFor = new Function("asText", html.slice(rowsStart, rowsEnd) + "; return rowsFor;")(asText);

function fill(type, headers, mapping, row) {
  let xml = '<w:document><w:body><w:tbl><w:tr>' +
    headers.map(h => '<w:tc><w:p><w:r><w:t>' + h + '</w:t></w:r></w:p></w:tc>').join("") +
    '</w:tr>\n  <w:tr>' +
    headers.map(() => '<w:tc><w:p><w:r><w:t>sample row</w:t></w:r></w:p></w:tc>').join("") +
    '</w:tr></w:tbl></w:body></w:document>';
  const zip = { file(name, value) {
    if (value !== undefined) { xml = value; return zip; }
    return { asText: () => xml };
  }};
  const data = type === "risk_assessment" ? { work_steps: [row] } :
    type === "method_statement" ? { work_sequence: [row] } : { register_rows: [row] };
  const analysis = { matched: true, document_type: type, table_index: 0, header_row_index: 0, headers,
    mapping: mapping.map((key, col) => ({ col, key, header: headers[col] })) };
  assert.equal(fillClientRiskRegister(zip, data, analysis, type), true);
  assert(!xml.includes("sample row"), type + " must replace the sample body row");
  headers.forEach(h => assert(xml.includes(h), type + " must preserve header " + h));
  return xml;
}

const raHeaders = ["Work step", "Hazard"];
const ra = fill("risk_assessment", raHeaders, ["step", "hazards"], { step: "Lift pump", hazards: ["Dropped object"] });
const hazardRows = rowsFor("risk_assessment", { hazard_scenarios: [{ work_step: "Lift pump", hazard_category: "Mechanical", hazard_source: "Suspended load", exposure_mechanism: "Load swing into work party", persons_exposed: ["Rigger"], potential_consequences: ["Crush injury"], existing_controls: ["Lift plan approved"], initial_risk: "Pending matrix", additional_controls: ["Establish exclusion zone and verify by banksman"], control_owner: "Lifting Supervisor", action_due: "Before lift", verification: "Pre-lift field check", residual_risk: "Pending matrix" }] });
assert.equal(hazardRows.length, 1, "one row must be rendered per hazard scenario");
assert(hazardRows[0][2].includes("Suspended load") && hazardRows[0][3].includes("Rigger") && hazardRows[0][7].includes("exclusion zone"));
assert(ra.includes("Lift pump") && ra.includes("Dropped object"));
assert.equal(rowsFor("risk_assessment", { work_steps: [{ step: "x" }] })[0].length, 12);

const msHeaders = ["Work step", "Method", "Responsible role"];
const ms = fill("method_statement", msHeaders, ["step", "method", "responsible_role"],
  { step: "1", method: "Install pump", responsible_role: "Mechanical Supervisor" });
assert(ms.includes("Install pump") && ms.includes("Mechanical Supervisor"));
assert.equal(rowsFor("method_statement", { work_sequence: [{ step: "1", method: "x" }] })[0].length, 10);

const dcHeaders = ["Document number", "Document title", "Revision"];
const dc = fill("document_control", dcHeaders, ["document_number", "document_title", "revision"],
  { document_number: "ENG-001", document_title: "Piping Layout", revision: "A" });
assert(dc.includes("ENG-001") && dc.includes("Piping Layout"));
assert.equal(rowsFor("document_control", { register_rows: [{ document_number: "D", document_title: "T" }] })[0].length, 16);

console.log("DOCX table mapping tests passed: Risk Assessment, Method Statement, Document Control.");

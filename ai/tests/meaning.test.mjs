// Errors found on 25.12.2026. Each test covers the whole class, not only the sentence that showed it.
import test from "node:test";
import assert from "node:assert/strict";
import { english } from "../../functions/api/ai/step-words.js";
import { activitiesFor } from "../../functions/api/ai/method-actions.js";
import { parseUserRow, rowLines } from "../../functions/api/ai/dc-library.js";
import { buildIncident } from "../../functions/api/ai/incident.js";
import { eventFor } from "../../functions/api/ai/events.js";

test("container and inside survive translation", () => {
  for (const step of ["Мойка резервуара изнутри водой", "Промывка внутри ёмкости", "Очистка в цистерне", "Работа внутри колодца", "Мойка силоса изнутри", "Rezervuarın daxilində su ilə yuyulma", "Rezervuarda yuyulma", "Çənin içində təmizləmə", "Quyunun daxilində işlər", "Silosun içərisində təmizlik", "Sisternin daxilində yuma"]) {
    const en = english(step);
    assert.ok(/\b(tank|vessel|manhole|pit|sewer|silo|chamber)\b/.test(en) && /\binside\b/.test(en) && !/flush/.test(en), step + " -> " + en);
  }
  for (const step of ["Boru kəmərinin yuyulması", "Промывка трубопровода"]) assert.ok(!/inside/.test(english(step)), step);
});

test("a tank is cleaned, a pipe is flushed", () => {
  assert.ok(!/flushing medium/.test(JSON.stringify(activitiesFor("Flush the tank with water"))));
  assert.ok(/flushing medium/.test(JSON.stringify(activitiesFor("Flush the pipeline"))));
});

test("the client's own register rows keep number, title, revision and status", () => {
  for (const line of ["ABC-HSE-001, Site HSE Plan, B, Approved", "ABC-HSE-001; Site HSE Plan; B; Approved", "ABC-HSE-001 | Site HSE Plan | B | Approved", "ABC-HSE-001\tSite HSE Plan\tB\tApproved", "ABC-HSE-001 Site HSE Plan rev B Approved", "ABC-HSE-001, Site HSE Plan, rev. B, Approved", "1, ABC-HSE-001, Site HSE Plan, B, Approved"]) {
    const r = parseUserRow(line);
    assert.deepEqual([r.number, r.title, r.revision, r.status], ["ABC-HSE-001", "Site HSE Plan", "B", "Approved"], line);
  }
  for (const [line, title] of [["Health, safety and environment plan", "Health, safety and environment plan"], ["ABC-1, Lifting, rigging and slinging procedure", "Lifting, rigging and slinging procedure"], ["Inspection of Area B", "Inspection of Area B"], ["ABC-2 План по ОТ, ред. 2, утвержден", "План по ОТ"]])
    assert.equal(parseUserRow(line).title, title, line);
  assert.equal(rowLines("ABC-1; Plan; B\nPolicy; Manual").length, 3);
});

const report = intake => buildIncident({ intake }).doc;

test("harm to a person is never reported as a near miss or as no injury", () => {
  for (const what of ["A worker fell from a ladder and broke his arm.", "A worker lost consciousness inside the tank and was taken to hospital.", "Рабочий упал с лестницы и сломал руку.", "Рабочему стало плохо от паров, его вывели наружу.", "İşçi nərdivandan yıxıldı və qolu sındı.", "İşçi buxardan özünü pis hiss etdi."])
    for (const ir_type of [undefined, "near_miss"]) {
      const d = report({ ir_what: what, ir_type });
      assert.ok(/Injury/.test(d.classification[0].type_of_event) && d.facts[0].injury_or_damage !== "None reported", what);
    }
  for (const what of ["A board fell from the scaffold, nobody was hurt.", "Доска упала с лесов, никто не пострадал.", "Taxta iskelədən düşdü, xəsarət alan olmayıb."]) {
    const d = report({ ir_what: what, ir_type: "near_miss" });
    assert.deepEqual([d.classification[0].type_of_event, d.facts[0].injury_or_damage], ["Near miss", "None reported"], what);
  }
  assert.notEqual(report({ ir_what: "A board fell from the scaffold onto the walkway" }).facts[0].injury_or_damage, "None reported");
});

test("causes follow the text in any language", () => {
  for (const [what, cause] of [["Рабочий надышался паров растворителя", /fume/i], ["İşçi rezervuarda buxarla nəfəs aldı", /fume/i], ["Рабочий потерял сознание в колодце", /Atmosphere/], ["İşçi hündürlükdən yıxıldı", /Edge or opening/], ["Начался пожар у резервуара", /ignition/i], ["A worker fell from the scaffold", /Edge or opening/], ["A board fell from the scaffold", /Items at height/]])
    assert.ok(eventFor(what)?.causes.some(c => cause.test(c)), what);
});

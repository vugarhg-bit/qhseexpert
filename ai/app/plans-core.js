// HSE Plan and Emergency Response Plan: choices shared by the form and the server.
export const PL_PERMITS = ["Permit to work (general)", "Hot work permit", "Confined space entry permit", "Work at height permit", "Isolation certificate (LOTO)", "Gas test certificate", "Lift plan and lifting permit", "Excavation permit", "Electrical work permit"];
export const PL_ROLE = { main: "Main contractor", sub: "Subcontractor", owner: "Site owner or operator" };
export const PL_PEOPLE = ["1-10", "11-50", "51-200", "More than 200"];
export const PL_SHIFT = { day: "Day only", two: "Two shifts", round: "Day and night" };
// key: [text in the form, action when it is not ticked, who, when]
export const PL_HAVE = {
  officer: ["HSE officer named", "Name the HSE officer and check the qualification asked for by law and contract", "Project manager", "Before the start"],
  first_aid: ["Trained first aiders", "Make the first aid needs assessment; name first aiders for each shift", "Site manager", "Before the start"],
  alarm: ["Alarm and muster point", "Install and test the alarm; mark the muster point and the exits", "Site manager", "Before the start"],
  fire: ["Fire extinguishers", "Place extinguishers as the fire risk assessment says; check the inspection dates", "Site manager", "Before the start"],
  permits: ["Permit to work system", "Set up the permit to work system; name and train the permit issuers", "Site manager", "Before the first work with a permit"],
  intro: ["Site introduction for new people", "Prepare the site introduction and the list to sign", "HSE officer", "Before the start"],
  welfare: ["Toilets, washing and rest places", "Provide toilets, washing places, drinking water and a place to rest", "Site manager", "Before the start"],
  waste: ["Contract with a licensed waste company", "Sign a contract with a licensed waste company", "Site manager", "Before the first waste"]
};
export const PL_TITLE = { hse_plan: "HSE Plan", emergency_plan: "Emergency Response Plan" };
export const PL_FORMATS = { hse_plan: [["HP-01", "HP-01 · Full HSE Plan"], ["HP-02", "HP-02 · Short HSE Plan for small works"]], emergency_plan: [["EP-01", "EP-01 · Full Emergency Response Plan"], ["EP-02", "EP-02 · Emergency cards to hang on the wall"]] };

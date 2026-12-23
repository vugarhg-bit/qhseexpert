// Checks that the written task belongs to the chosen type of work, so that a template is never used for a different job.
// Keywords per type in English, Russian and Azerbaijani; "+" means that both parts must be present.
const K = {
line_breaking: "flange|gasket|line break|break containment|spool remov|фланц|прокладк|flans",
hot_work: "hot work|weld|gas cutting|oxy|torch|brazing|сварк|сварочн|огнев|газорез|qaynaq|odlu iş",
work_at_height: "at height|height|ladder|rope access|высот|лестниц|hündürlük",
confined_space: "confined|vessel+internal|enter+tank|entry+tank|entry+vessel|manhole entry|замкнут|ограниченн|qapalı məkan",
lifting: "lifting|lift plan|crane|hoist|rigging|подъ[её]м груз|грузопод|кран|стропов|qaldırma|kran",
excavation: "excavat|trench|digging|dig+pit|котлован|транше|землян|выемк|qazıntı|xəndək|torpaq iş",
electrical_loto: "loto|breaker|isolat+electr|lock out|lockout|electrical isolation|electrical maintenance|electrical repair|motor control|switchgear repair|электроремонт|ремонт электро|обслуживание электро|отключение электро|elektrik təmir",
pressure_test: "pressure test|hydrotest|hydrostatic|leak test|pneumatic test|опрессовк|гидроиспыт|испытание давлен|təzyiq sınağı",
painting_blasting: "painting|paint+steel|coating|sandblast|abrasive|blast clean|покраск|окраск|пескостру|rəngləmə|boyama",
chemical_handling: "chemical|acid|caustic|solvent|химич|кислот|реагент|kimyəvi|turşu",
manual_handling_warehouse: "manual handling|warehouse|storage of goods|stacking|склад|ручн+груз|anbar",
vehicles: "vehicle loading|driving|truck|transport of|haulage|delivery|погрузк|перевозк|автомобил|nəqliyyat|daşınma",
scaffolding: "scaffold|строительные леса|монтаж лесов|лесов|iskele|taxtabənd",
grinding_cutting: "grind|cold cut|power tool|angle grinder|cutting of|шлиф|болгарк|резк|kəsmə",
tank_cleaning: "tank clean|sludge|clean+tank|desludg|зачистк|очистк+резервуар|чистк+резервуар|çən+təmiz|rezervuar+təmiz",
valve_maintenance: "valve|esdv|psv|actuator|control valve|instrument|задвиж|клапан|кипиа|арматур+трубопровод|siyirtmə|klapan",
rotating_equipment: "pump|compressor|turbine|gearbox|electric motor|bearing|rotating|насос|компрессор|турбин|редуктор|подшипник|nasos|kompressor",
civil_concrete: "concrete|foundation|slab|screed|бетон|фундамент|стяжк|beton|bünövrə",
workshop_fabrication: "fabricat|workshop fab|machining|lathe|изготовлен|токарн|цех+металл|emalatxana",
pipe_installation: "pipe install|piping|pipe fit|pipework|pipe laying|install+pipe|монтаж труб|прокладк+труб|boru+quraşdır",
radiography: "radiograph|x-ray|gamma|радиограф|рентген|rentgen",
demolition: "demoli|dismantling of building|knock down|снос|демонтаж здан|sökülmə|sökmə",
vessel_crane_transfer: "supply vessel|offshore crane|backload|vessel transfer|судн+кран|gəmi+kran",
drilling_boring: "core drill|drill+hole|drilling of|boring|бурен|сверл|qazma|deşmə",
roofing: "roof|кровл|крыш|dam örtüyü",
night_work: "night shift|night work|ночн|gecə",
forklift_operation: "forklift|fork lift|вилочн|погрузчик|forklift",
refractory_maintenance: "refractory|kiln|preheater|furnace lining|огнеупор|футеровк",
street_lighting_installation: "street light|lamp post|lighting pole|pole install|уличн+освещ|опор+освещ|küçə işıq",
panel_assembly_testing: "panel assembly|switchboard|electrical panel|mcc|щит+сбор|электрощит|elektrik paneli",
mewp_operation: "mewp|scissor lift|boom lift|cherry picker|aerial platform|подъ[её]мник|вышк",
asbestos_removal: "asbestos|асбест|asbest",
steel_erection: "steel erect|structural steel|steel structure|steel frame|металлоконструк|metal konstruksiya",
piling_works: "piling|pile driv|bored pile|sheet pile|сва[йяи]|svay",
road_works_traffic: "road work|asphalt|paving|resurfac|traffic management|дорожн|асфальт|asfalt|yol təmir",
working_over_water: "over water|near water|jetty|pontoon|quay|над водой|причал|su üzərində",
hydro_jetting: "jetting|water jet|high-pressure water|hydro blast|гидроструй|водоструй",
insulation_cladding: "insulation+pipe|thermal insul|insulation|lagging|cladding|теплоизол|изоляц|izolyasiya",
hv_cable_work: "high-voltage cable|hv cable|power cable|cable joint|mv cable|medium voltage cable|высоковольт+кабел|силов+кабел|yüksək gərginlik+kabel",
battery_room_maintenance: "battery|ups maintenance|ups unit|аккумулятор|ибп|akkumulyator",
solar_pv_installation: "solar|photovoltaic|pv module|pv panel|солнечн|günəş panel",
substation_switching: "substation|switching operation|switchyard|подстанц|переключен|yarımstansiya",
sampling_hydrocarbons: "sampling|take+sample|отбор проб|nümunə",
gas_cylinder_handling: "gas cylinder|cylinder storage|gas bottle|баллон|balon",
fire_system_testing: "fire alarm|fire and gas|fire detection|sprinkler|fire system|fire pump|пожарн|yanğın",
hvac_maintenance: "hvac|air condition|chiller|refrigerat|ventilation|кондиционер|вентиляц|холодильн|kondisioner|ventilyasiya",
lift_elevator_maintenance: "elevator|passenger lift|lift maintenance|лифт|lift təmir",
hazardous_waste_handling: "hazardous waste|waste handling|waste collection|опасн+отход|отход|tullantı",
facility_cleaning: "housekeeping|office clean|facility clean|floor clean|janitor|уборк|клининг|təmizlik",
office_workstation: "workstation|display screen|office work|computer work|рабочее место|офисн|ofis işi",
boiler_maintenance: "boiler|steam system|кот[её]л|котл|паров|qazan",
manual_rigging_hoisting: "chain block|jacking|jack up|manual rigging|skidding|таль|домкрат|domkrat",
mobile_plant_operation: "bulldozer|dozer|loader|excavator operation|mobile plant|grader|бульдозер|экскаватор|buldozer|ekskavator",
pipeline_pigging: "pigging|pig launch|pig receiv|поршен+трубопровод|скребк",
bolt_tensioning: "tensioning|torquing|bolting|bolt tighten|затяжк|болт+затяж|bolt",
hot_weather_work: "extreme heat|hot weather|heat stress|жар[аеу]|isti hava",
tyre_fitting_heavy: "tyre|tire chang|wheel chang|шин+замен|замена шин|колес|təkər|şin",
refuelling_fuel_handling: "refuel|fuel handling|fuelling|diesel fill|заправк|топлив|yanacaq",
ex_equipment_inspection: "ex equipment|atex|hazardous area+inspect|explosion-proof|explosion protect|взрывозащ",
lone_working: "lone work|remote work|working alone|в одиночку|tək işləmə",
tower_crane_operation: "tower crane|башенн|qüllə kran",
formwork_rebar: "formwork|rebar|reinforcement|shuttering|опалубк|арматурн|qəlib|armatur",
masonry_blockwork: "masonry|brick|blockwork|block wall|кладк|кирпич|блок+стен|hörgü|kərpic",
waterproofing_works: "waterproof|bitum+membrane|damp proof|гидроизол|hidroizolyasiya",
glazing_installation: "glazing|curtain wall|glass|window install|остеклен|фасад+стекл|стекл|şüşə",
tank_inspection: "tank inspect|tank repair|api 653|инспекц+резервуар|ремонт+резервуар|осмотр+резервуар|çən+yoxla|çən+təmir",
wellhead_valve_maintenance: "wellhead|christmas tree|xmas tree|фонтанн|устьев|quyu ağzı",
conveyor_maintenance: "conveyor|belt replace|конвейер|ленточн|konveyer",
crusher_mill_maintenance: "crusher|ball mill|mill liner|дробилк|мельниц|dəyirman",
building_electrical_installation: "electrical install|house wiring|wiring|building electric|install+socket|install+lighting|электромонтаж|проводк|монтаж+освещ|elektrik quraşdır",
generator_maintenance: "generator|diesel engine|genset|генератор|дизел|generator",
transformer_maintenance: "transformer|трансформатор|transformator",
water_treatment_chlorine: "chlorin|water treatment|disinfection of water|хлор|водоподгот|водоочист|xlor|su təmizləmə",
laboratory_work: "laborator|chemical analysis|лаборатор|laboratoriya",
kitchen_catering: "kitchen|catering|cooking|food prepar|кухн|кейтеринг|питани|mətbəx",
warehouse_racking_inspection: "racking|pallet rack|shelving|стеллаж|rəf",
road_tanker_loading: "road tanker|tanker loading|tanker unload|автоцистерн|налив|slив|avtosistern",
vehicle_workshop_maintenance: "vehicle workshop|vehicle maintenance|vehicle repair|car repair|car service|automobile repair|автосервис|ремонт авто|ремонт машин|avtomobil təmir",
sewer_drain_maintenance: "sewer|drain clean|sewage|manhole|канализац|дренаж|kanalizasiya",
land_surveying_fieldwork: "land survey|topograph|geotechnical|soil survey|геодез|топограф|геолог|geodeziya",
concrete_pumping: "concrete pump|pumping concrete|бетононасос|beton nasosu",
scaffold_inspection: "scaffold inspect|scaffold tag|осмотр лесов|проверка лесов",
painting_tanks_coating: "coating+tank|painting+tank|lining+tank|tank coating|tank lining|internal coating|tank paint|покраск+резервуар|окраск+резервуар|çən+rəng",
hot_tapping: "hot tap|врезк",
chemical_dosing_cooling: "cooling tower|dosing|boiler water|градирн|дозирован",
data_centre_work: "data cent|server|дата-центр|дата центр|сервер|server",
working_near_live_traffic: "live traffic|highway|roadside|near traffic|трасс|обочин|yol kənarı",
shotcrete_tunnel: "tunnel|shotcrete|тоннел|туннел|торкрет|tunel",
welding_inspection_ndt: "welding inspect|non-destructive|inspect+weld|ndt|ultrasonic|magnetic particle|penetrant|weld inspect|неразруш|ультразвук|контроль сварн|дефектоскоп",
workplace_inspection_audit: "site inspection|safety inspection|audit|safety walk|аудит|инспекция безопас|audit",
tank_erection: "tank erect|tank construct|construction of+tank|storage tank install|build+tank|монтаж+резервуар|строительств+резервуар|çən+tikinti|rezervuar+quraşdır",
pipeline_construction: "pipeline construct|pipeline lay|onshore pipeline|cross-country|строительств+трубопровод|магистральн+трубопровод|прокладк+трубопровод|boru kəməri",
wireline_operations: "wireline|slickline|well logging|perforat|каротаж|канатн+скваж|перфорац+скваж",
cementing_operations: "cementing|casing cement|цементир|sementləmə",
coiled_tubing: "coiled tubing|гибк+труб|гнкт|колтюбинг"
};
const lower = s => String(s || "").toLowerCase().replace(/ё/g, "е").replace(/i̇/g, "i");
const RULES = Object.fromEntries(Object.entries(K).map(([id, v]) => [id, v.split("|").map(x => x.split("+").map(p => new RegExp((/^[a-z0-9]/.test(p) ? "(?<![a-z])" : "") + lower(p).replace(/\[её\]/g, "е"))))]));
const hits = (id, text) => (RULES[id] || []).reduce((n, parts) => { const m = parts.map(r => r.exec(text)); return m.every(Boolean) ? n + m.reduce((a, x) => a + x[0].length, 0) + (parts.length > 1 ? 8 : 0) : n; }, 0);
export function rankWorks(task, steps = "") {
  const t = lower(task), s = lower(steps);
  return Object.keys(RULES).map(id => ({ id, task: hits(id, t), steps: hits(id, s) })).filter(x => x.task).sort((a, b) => b.task + b.steps * 0.3 - a.task - a.steps * 0.3);
}
export const WORK_IDS = Object.keys(K);
// Text that is not a description of work: keyboard rows, one repeated letter, no letters at all.
const nonsense = s => { const t = lower(s).replace(/[^\p{L}]+/gu, " ").trim(); if (t.replace(/ /g, "").length < 3) return true; return t.split(" ").every(w => /^(.)\1*$/u.test(w) || /asdf|qwer|zxcv|sdfg|dfgh|hjkl|фыва|йцук|ячсм|^(test|тест|proba|проба)$/.test(w) || (w.length > 4 && !/[aeiouyаеиоуыэюяəöüı]/.test(w))); };
const STOP = new Set("prepa insta check work remov close compl finis start clean repor equip site area hand over plan obtai permi confi hold toolb talk conne test inspe mark posit carry revie docum brief tools mater with from this that into each before after under above between while other where when them then their have will befor betwe aroun again until every same only also make take place prote safet super recor resul crew"
  .split(" ")), stem = s => new Set((lower(s).match(/[a-z]{4,}/g) || []).map(w => w.slice(0, 5)).filter(w => !STOP.has(w)));
// Returns null when the input can be used, or { reason, options, message }.
export function checkWork({ task, steps, id, confirmed, defaultTask, known }) {
  const list = Array.isArray(steps) ? steps : [];
  if (nonsense(task)) return { reason: "unclear_task", options: [], message: "The task is not clear. Write in a few words what will be done, for example: Replacement of a pump in Unit 200." };
  const bad = list.filter(nonsense); if (list.length && bad.length > list.length / 2) return { reason: "unclear_steps", options: [], message: "The work steps are not clear. Write what is done in each step, one step per line." };
  if (confirmed) return null;
  const ranked = rankWorks(task, list.join(" ")), own = ranked.find(x => x.id === id), others = ranked.filter(x => x.id !== id).slice(0, 3).map(x => x.id);
  if (!id) return others.length ? { reason: "choose_work", options: others, message: "We have a reviewed template that may fit your work. Choose it, or continue without a template." } : null;
  if (!RULES[id]) return null;
  const same = defaultTask && lower(defaultTask) === lower(task);
  if (!own && !same) return { reason: "other_work", options: others, message: "The task does not look like the selected type of work. A document from the wrong template would be misleading, so please choose." };
  // Most steps have nothing in common with the template: its text would not belong to them.
  if (known && list.length >= 2) { const base = stem(known), foreign = list.filter(s => { const w = stem(s); return w.size ? ![...w].some(x => base.has(x)) : !lower(known).includes(lower(s).trim()); }); if (foreign.length > list.length / 2) return { reason: "other_steps", options: [id, ...others].slice(0, 3), message: "The work steps do not match the selected type of work. Take the standard steps and edit them, or continue without a template." }; }
  return null;
}
// Works that need a licensed specialist and are not in the library.
export const SPECIALIST = /\bdiving\b|\bdivers?\b|водолаз|dalğıc|explosiv|взрывн|взрывчат|partlayıcı|nuclear|радиоактив|ядерн|ammonia|аммиак|ammonyak|helicopter|вертол[её]т/i;

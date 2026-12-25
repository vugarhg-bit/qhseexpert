// Work steps typed in Russian or Azerbaijani: their key words in English, so that the step finds its template stage,
// its operation and its hazards. Used for matching only; the document keeps the step as the user wrote it.
const rows = s => s.trim().split("\n").map(l => { const k = l.indexOf("="); return [new RegExp("^(?:" + l.slice(0, k).trim() + ")", "u"), l.slice(k + 1).trim()]; });
// Word groups that mean something else than their single words.
const PHRASES = [
  [/спуст\p{L}* давлени\p{L}*|сброс\p{L}* давлени\p{L}*/gu, "ююдавлсброс "],
  [/xəttə qoşul\p{L}*/gu, "azqosul "], [/asfalt sal\p{L}*/gu, "azasfalt "], [/bord[üu]r düz\p{L}*/gu, "azbordur "], [/hasar çək\p{L}*/gu, "azhasar "], [/ağac ək\p{L}*/gu, "azagac "],
  [/под[ъь][её]м\p{L}* на /gu, "ююподъем на "],
  [/(снять|снятие|убрать) заглушк\p{L}*/gu, "ююснятьзагл "], [/(установить|установка|поставить) заглушк\p{L}*/gu, "ююставзагл "], [/врезк\p{L}*/gu, "ююврезка "], [/прозвон\p{L}*/gu, "ююпрозвон "],
  [/yanacaq doldur\p{L}*/gu, "azrefuel "],
  [/gərginliyin olmadığını( yoxla\p{L}*)?/gu, "azdead "], [/gərginlik ver\p{L}*/gu, "azenergise "], [/gərginliyi aç\p{L}*/gu, "azisolate "], [/kabel(i|ləri)? çək\p{L}*/gu, "kabel azlay "], [/deşik(lər)? aç\p{L}*/gu, "azdrill "], [/baxış keçir\p{L}*/gu, "azinspect "], [/yük (maşını|avtomobili)/gu, "aztruck "],
  [/изоляц\p{L}* (?:источник|энерг|оборудован|лини|участк|насос)\p{L}*/gu, "отключить "],
  [/сн(?:ять|ятие|имите) напряжени\p{L}*|сброс\p{L}* напряжени\p{L}*/gu, "отключить "],
  [/(?:сброс\p{L}*|сброс\p{L}*ть|страв\p{L}*) давлени\p{L}*/gu, "разгерметиз "],
  [/прокладк\p{L}* (?=труб|кабел)/gu, "укладка "],
  [/(?:запорн\p{L}*|трубопроводн\p{L}*) арматур\p{L}*/gu, "задвижка "],
  [/(?:замер\p{L}*|измерени\p{L}*|анализ\p{L}*) (?:газ\p{L}*|воздух\p{L}*|(?:газо)?воздушн\p{L}* сред\p{L}*)/gu, "газоанализ "],
  [/подать напряжени\p{L}*|подач\p{L}* напряжени\p{L}*/gu, "включить "],
  [/зачистк\p{L}* (?=резервуар|емкост|танк)/gu, "очистка "],
  [/enerji(?:dən)? (?:ayır|kəs|açıl)\p{L}*/gu, "söndür "],
  [/(?:qaz|hava)(?:ın)? (?:analiz|ölç|yoxla)\p{L}*/gu, "qazanaliz "],
  [/işə sal\p{L}*/gu, "işəsalma "],
  [/təhvil ver\p{L}*/gu, "təhvil "],
];
const RU = rows(`
газоанализ = gas test
разгерметиз|стравит = depressurise
отключ|обесточ|заблокир|блокиров|изолир = isolate
подготов|подготав = prepare
планир|план = plan
инструктаж|совещан = brief
оформ|получ = obtain
наряд|допуск|разрешен = permit
осмотр|осмотреть|обследов = inspect
провер|контрол = check
опрессов = pressure leak test
испыт = test
гидроиспыт|гидравлическ = hydrostatic pressure test
замер|измер = measure
наладк|пусконалад|ввод = commission
запуск|пуск|включ = start-up
дренир|дренаж|слить|слив|опорожн = drain
вентиляц|проветр|вентилир = ventilate
огражд|оград|огород|барьер = set up barriers
демонтаж|демонтир = dismantle remove
разбор|разобрать = dismantle
вскры|открыт|открыть|разболт|раскрут|разъедин = open the flange
отсоедин = disconnect
подключ|присоедин|соедин = connect
монтаж|смонтир|монтир|установ = install
сборк|собрать|сборка = assemble
укладк|проложить|уложить = lay
замен = replace
ремонт|отремонт = repair
обслужив|техобслуж = maintenance service
очист|очищ|чистк|почист|мойк|промыв|помыть = clean
покрас|окрас|окраш|грунтов|покрыти = paint coating
пескостру|дробестру = abrasive blast
свар|приварить|варить = weld
резк|резат|разрез|порезк|обрезк = cut
шлифов|зачист = grind
сверл|бурен|бурить = drill
затяж|затянуть|протяж|затягив = torque tighten
подняться|поднимаемся = access
подъем|поднят|подним = lift
экскаватор = excavator
азот = nitrogen
ююдавлсброс = depressurise
вырыть|вырой = excavate
приямок|приямк = pit
газопровод = gas pipeline
кожух = guard
конвейер = conveyor
балк = beams
тормоз = brakes
редуктор = gearbox
перекры = isolate
вод[уыа]$ = water
ююснятьзагл = remove blind
ююставзагл = insert spade
ююврезка = tie-in
ююпрозвон = megger
ююподъем = access
посад = plant
прочист|пробк = unblock
канализац = sewer
фреон|хладагент = refrigerant
дозаправ = recharge
обслуж = service
лифт = lift equipment
дезинсекц|дезинфекц|фумигац = fumigate
распаков = unpack
ящик = crates
складир = stack
демобилиз = demobilise
мобилиз = mobilise
обшивк|гипсокартон = plaster
вентилятор = fan
размет = mark out
кладк|кирпич = brickwork
оштукатур|штукатур = plaster
рентген|радиограф = radiography
промыт|промыв = flush
заправить|заправк = refuel
топливом|топлив = fuel
баллон = gas cylinders
пробить|пробивк = break out
проем = opening
отбалансир|балансиров = balance
откалибр|калибров = calibrate
датчик = sensors
продуть|продувк = blow through
огнезащит = fireproofing
пропар = steam out
провентил|вентиляц = ventilate
осуш|опорожн = drain
смаз = lubricate
подшипник = bearing
выровн|выверк|центровк = align
герметичност = leak test
запустить|пуск и провер = commission test
крышк = cover
осмотр = inspect
прокач|прокачк = purge
откач|откачк = pump out water
дерев = trees
обрезать|обрезк|спилить = prune
теплоизоляц|изоляци = insulation
пробур|просверл|сверлен|бурени = drill
отверсти = holes
трансформатор = transformer
масл = oil
асфальт = asphalt
помыть|мойк|вымыть = wash
зайти|зайдите|заход в|войти|входим в = enter
грузовик|грузовым автомобил = truck
снят|сними|снимаем|снимать|снятие = remove
лист = sheets
страхов|страхов = clip on
опустит|опускани|опустить = lower
опустит|опускан = lower
строп = rigging sling
кран = crane
погруз|загруз = load
разгруз = unload
перевоз|транспортир = transport
перенос|перемещ|перемест|доставк|достав|подвоз = carry deliver
копать|выкоп|раскоп|землян|разработк = excavate
засыпк|засыпат = backfill
уплотн|трамбов = compact
бетонир|залив|залит = concrete pour
бетон = concrete
опалубк = formwork
арматур|армирован = rebar reinforcement
уборк|убрать|прибрать|убираем = clear up
вывоз|вывез|утилиз = remove waste
сдач|сдат|передач|передат = hand over
восстанов = reinstate
заверш|закрыт|закрыть|окончани = close
фото|сфотограф = photo
отчет = report
акт|запис|документ|оформление = record
отход|мусор = waste
резервуар|емкост|танк = tank
сосуд|аппарат|колонн = vessel
трубопровод = pipeline
труб = pipe
насос = pump
задвиж|клапан|вентил = valve
компрессор = compressor
двигател|электродвигат|электромотор = motor
фланц = flange
прокладк = gasket
болт|шпильк = bolt
кабел = cable
щит|шкаф = electrical panel
напряжен|электрич|электро = electrical
заземл = earthing
леса|лесов|подмост = scaffold
крыш|кровл = roof
высот = height
лестниц|стремянк = ladder
люльк|вышк|подъемник = mewp
замкнут|колодец|колодц|люк = confined space
металлоконструк|балк|ферм = steel
панел = panel
груз = load
газ = gas
огнев|горяч = hot work
давлен = pressure
площадк|зон|участк|участок|мест = area
оборудован = equipment
`);
const AZ = rows(`
azdead = prove dead
qoruyucu = guard
konveyer = conveyor
əyləc = brakes
reduktor = gearbox
məhəccər = guard rails
azqosul = tie-in
azasfalt = lay asphalt
azbordur = install kerb
azhasar = install fence
azagac = plant trees
dezinf|dezinsek = fumigate
səfərbər = mobilise
azrefuel = refuel
kərpic|hörgü = brickwork
suvaq = plaster
rentgen = radiography
yuyulma|yuyub = flush
yanacaq = fuel
balon = gas cylinders
ventilyator = fan
balanslaşdır = balance
datçik = sensors
kalibr = calibrate
nişanla = mark out
azenergise = energise
azisolate = isolate
azlay = lay
azdrill = drill holes
azinspect = inspect
aztruck = truck
qazanaliz = gas test
işəsalma = start-up
təzyiqsizləşdir = depressurise
söndür|ayır|kilidlə|bloklan|blokla = isolate
hazırl = prepare
planlaşdır|plan = plan
təlimat = brief
naryad|icazə = permit
yoxla|baxış|müayinə = inspect
sına|sınaq|sınan = test
ölç = measure
boşaldıl|boşalt|drenaj = drain
havalandır|ventilyasiya = ventilate
hasar|maneə|bariyer = set up barriers
sök = dismantle remove
çıxar = remove
lyuk = manhole
bağla = close
tıxacla = blank
havalandır = ventilate
yağla = lubricate
yataq|yatağ = bearing
mərkəzləşdir = align
tullantı = waste
qapağ|qapaq = cover
açıl|açmaq = open the flange
qoş|birləşdir = connect
quraşdır|montaj = install
yığışdır|səliqə = clear up waste
yığ = assemble
döşən|çəkil = lay
dəyiş = replace
təmir = repair
xidmət = maintenance service
təmizl|yuyul|yuma = clean
rənglə|boya|örtük = paint coating
qumlama = abrasive blast
qaynaq|qaynaqla = weld
kəs = cut
cilala|pardaqla = grind
deşil|deşmə|burğu = drill
sıxıl|sıxma|dartıl|dartma|bərkid = torque tighten
tank|çənin|çənə = tank
qaldır = lift
ekskavator = excavator
girib|girmək|daxil ol = enter inside
vərəq = sheets
endir = lower
kran = crane
yüklə = load
asfalt = asphalt
döşə = lay
iskele|iskelə = scaffold
yu(maq|yulma) = wash
budam|budamaq = prune
ağac = trees
izolyasiya = insulation
azot = nitrogen
transformator = transformer
boşaltma = unload
daşı|nəql|gətir = carry transport
qazıntı|qazılma|qazmaq|xəndək = excavate trench
doldur = backfill
sıxlaşdır = compact
tökül|tökmə|betonlama = concrete pour
beton = concrete
qəlib = formwork
armatur = rebar reinforcement
təhvil = hand over
bərpa = reinstate
tamamla|bağlanma|bağlamaq|yekun = close
foto|şəkil = photo
hesabat = report
akt|sənəd|qeyd = record
tullantı|zibil = waste
çən|rezervuar = tank
qab|aparat = vessel
borukəmər|boru kəməri = pipeline
boru = pipe
nasos = pump
klapan|siyirtmə|ventil = valve
kompressor = compressor
mühərrik = motor
flans = flange
kipgəc|aralıq|prokladka = gasket
bolt = bolt
kabel = cable
lövhə|şkaf = electrical panel
gərginlik|elektrik = electrical
torpaqla = earthing
iskele|taxtabənd = scaffold
dam = roof
hündürlü = height
nərdivan = ladder
qapalı = confined space
metal|tir = steel
panel = panel
yük = load
qaz = gas
odlu = hot work
təzyiq = pressure
sahə|ərazi|zona|yer = area
avadanlı = equipment
`);
const VERB = /^(gas test|depressurise|start-up|isolate|prepare|plan|brief|obtain|inspect|check|test|measure|commission|drain|ventilate|set up|dismantle|open|disconnect|connect|install|assemble|lay|replace|repair|clean|abrasive|weld|cut|grind|drill|torque|lift|lower|load|unload|transport|carry|excavate|backfill|compact|clear|remove|hand over|reinstate|close)\b/;
const AZ_MARK = /[əğışçöü]|(?:^|\s)(?:konveyer|reduktor|asfalt|hasar|bordür|bordur|anbar|obyekt|yanacaq|balon|nasos|boru|qaynaq|yoxla|klapan|kabel|qazma|montaj|hesabat|avadanl|kran|flans|beton|boya|foto|akt|rezervuar|sistern|silos|bunker|quyu|yuyul)\p{L}*/u;
// The place and "inside it" decide whether people can suffocate, so they must never be lost in translation,
// whatever words the rest of the step uses.
const CONTAINERS = [
  [/(?<!\p{L})(резервуар|емкост|цистерн)|(?<!\p{L})(rezervuar|sistern)|(?<!\p{L})çən(in|də|i|ə|lər\p{L}*)?(?!\p{L})/u, "tank"],
  [/(?<!\p{L})колод(ец|ц[аеуы]|цем|цах)(?!\p{L})|(?<!\p{L})quyu/u, "manhole"],
  [/(?<!\p{L})(силос|бункер|silos|bunker)/u, "silo"],
  [/(?<!\p{L})(сосуд|кот(ел|ла|ле|лу|лом|лы)(?!\p{L})|qazan(?!c))/u, "vessel"],
  [/(?<!\p{L})приям[ок]/u, "pit"]
];
const INSIDE = /внутри|изнутри|daxilin|daxili(?!\s*ol)|içind|içini|içərisin|içəridə|(?<!\p{L})в (резервуар|емкост|цистерн|колод|сосуд|бункер|силос|котл|приямк)|(rezervuar|çən|sistern|silos|bunker|quyu)\p{L}{0,3}?(da|də)(?!\p{L})/u;
const HOLDS_PEOPLE = /\b(tank|vessel|manhole|pit|sewer|silo|chamber|boiler)\b/;
export function english(step) {
  let text = String(step || "").replace(/İ/g, "i").toLowerCase().replace(/ё/g, "е");
  const ru = /[а-я]/.test(text);
  if (!ru && !AZ_MARK.test(text)) return String(step || "");
  for (const [re, to] of PHRASES) text = text.replace(re, to);
  const out = [];
  for (const w of text.match(/[\p{L}\p{N}][\p{L}\p{N}-]*/gu) || []) {
    const list = /[а-я]/.test(w) ? RU : ru ? null : AZ, hit = list && list.find(([re]) => re.test(w));
    if (hit) out.push(hit[1]); else if (/^[a-z]+-?\d[a-z0-9-]*$/.test(w)) out.push(w.toUpperCase());
  }
  const original = String(step || "").replace(/İ/g, "i").toLowerCase().replace(/ё/g, "е");
  const places = CONTAINERS.filter(([re]) => re.test(original)).map(c => c[1]);
  if (!out.length && !places.length) return String(step || "");
  // Azerbaijani puts the verb last; the matching rules read it first.
  if (!ru && out.length > 1 && VERB.test(out[out.length - 1])) out.unshift(out.pop());
  let said = out.join(" ");
  for (const p of places) if (!new RegExp("\\b" + p + "\\b").test(said)) said = (said + " " + p).trim();
  if (HOLDS_PEOPLE.test(said) && !/\bpipe|\bline\b/.test(said)) {
    // A tank is washed, not flushed: "flush" is the pipe-cleaning operation.
    said = said.replace(/\bflush\b/g, "wash");
    if (INSIDE.test(original) && !/\binside\b/.test(said)) said += " inside";
  }
  return said;
}
// A step that is only paperwork or photographs: the hazards of the work do not belong to it.
export function isAdminStep(step) {
  const t = english(step).toLowerCase().replace(/\b(test|inspection|survey|lift|lifting|work|daily|weekly|permit|installation|completion|welding|cleaning) (reports?|records?|certificates?|sheets?|log)\b/g, "report");
  return /\b(photos?|photograph\w*|reports?|reporting|records?|recording|documents?|documentation|paperwork|log ?book|register|as-built)\b/.test(t)
    && !/\b(test(?:ing)?|inspect\w*|examin\w*|check\w*|measur\w*|isolat\w*|remov\w*|install\w*|clean\w*|weld\w*|cut\w*|lift\w*|dig|excavat\w*|open\w*|return\w*|restor\w*|hand ?(?:over|back)|demobil\w*|clear\w*|backfill\w*|reinstat\w*|drain\w*|\w*connect\w*|start\w*|run|protect\w*|monitor\w*|sampl\w*|stor(?:e|ing)|load\w*|survey\w*|plan\w*|review\w*|brief\w*|prepar\w* (?:the )?(?:area|surface|site)|dismantl\w*|paint\w*|repair\w*|replace\w*|service|secure\w*|make safe)\b/.test(t);
}

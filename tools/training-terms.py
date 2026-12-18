#!/usr/bin/env python3
"""Builds /terms/training/index.html (Training Terms, EN / RU / AZ) in the same look as /terms/.
Run: python3 tools/training-terms.py   (then python3 tools/course/build.py to add the site navigation)
Change VERSION and DATE whenever the text changes, and the same VERSION in tools/course/page-template.html (TERMS_VER)."""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
VERSION = "TT-2026-12-18"

# ---------------------------------------------------------------- texts
# each language: title, upd, lead, short (heading + bullets), sections [(heading, [blocks])]; block = str (paragraph) or list (bullets)
EN = dict(
    lang="en", btn="English", title="Training Terms: online courses, exams and certificates",
    upd=f"Version {VERSION} · Last updated: 18 December 2026",
    lead='These terms apply to every online course, exam and certificate offered on qhseexpert.com (together, the “Training”). They add to the general <a href="/terms/">Terms of Use</a>; for the Training, these terms prevail if the two differ. You accept them by ticking the box before you start an exam.',
    short_h="In short",
    short=[
        "The certificate is a <b>Certificate of Completion</b> issued by QHSE Expert. It is <b>not</b> an accredited, regulatory or government-recognised qualification.",
        "It does <b>not replace</b> training, licences, permits or competence checks required by law, a regulator, your employer or your client.",
        "We do not guarantee that anyone will accept it, or that it leads to a job, contract, tender or certification.",
        "Take the course and the exam yourself and honestly. We may withdraw a certificate obtained by cheating or misuse.",
        "Our liability is limited as described in section 13.",
    ],
    sections=[
        ("1. Who provides the Training", [
            "The Training is provided by Vugar Hasanov, trading as QHSE Expert, Baku, Azerbaijan (info@qhseexpert.com) (“QHSE Expert”, “we”). “You” means the person who takes the course or exam and, where relevant, the organisation that pays for it or relies on it."]),
        ("2. What the Training is", [
            "The Training consists of self-paced online courses on health, safety, environment, quality and QA/QC topics, each with a final online exam. It gives general educational information. It is not instructor-led, it does not include practical or on-site assessment, and it is not legal, engineering, medical or other professional advice for your situation."]),
        ("3. What the certificate is, and what it is not", [
            "The certificate is a <b>Certificate of Completion</b> issued by QHSE Expert. It confirms only that the named person completed the course and passed the online exam, with the result and on the date shown.",
            "It is not:",
            ["an accredited, regulatory, statutory or government-recognised qualification;",
             "a licence, permit, ticket, card or authorisation to carry out any work or operate any equipment;",
             "proof of practical skill or of competence on any site;",
             "a personnel certification (for example lead auditor, inspector, NDT or welding personnel certification) or a degree or diploma of an awarding body, university or professional institution."],
            "We do not claim or imply accreditation or recognition by any body unless the certificate or the course page says so in writing and names that body. Where a partner organisation is named (for example QCS LLC), its role is limited to what is stated there."]),
        ("4. Mandatory training, licences and local rules", [
            "Many countries, regulators and clients require specific training, licences or cards that can only be obtained from approved or registered providers, sometimes face-to-face only (for example, in some jurisdictions, construction induction cards and high-risk work licences). Online training from a foreign provider is not accepted for such purposes.",
            "The Training does not replace, and must not be presented as, any training, licence, permit, certification or competence check required by law, a regulator, a certification body, your employer or your client. You alone are responsible for finding out what applies to you before relying on the Training."]),
        ("5. No guarantee of acceptance or outcome", [
            "Whether an employer, client, tender evaluator, regulator, certification body, auditor, insurer or authority accepts the Training or a certificate is their decision, not ours. We do not guarantee any job, contract, promotion, tender award, certification or audit result."]),
        ("6. Safe and lawful work remains your responsibility", [
            "The courses give general guidance. Hazards, laws, site rules and editions of standards differ and change. Before doing any work, follow your employer’s procedures, applicable law, manufacturers’ instructions and site-specific training and supervision. Do not start hazardous work (for example confined space entry, work at height, hot work, lifting, electrical work) only because you completed an online course.",
            "Our materials describe standards in our own words. The standards themselves belong to their publishers; use the current edition from the publisher."]),
        ("7. Taking the course and exam honestly", [
            ["Take the course and the exam yourself. Do not let another person take them for you, share or publish questions, answers or screenshots, use bots, scripts or AI tools to answer, or create several records to get more attempts.",
             "Enter your real full name as in your ID. The certificate shows exactly what you typed. Tell us promptly if our error caused a wrong detail; we will correct it. We may correct other details on request if we can verify it is you.",
             "The exam rules shown on the course page apply (time limit, random questions, pass mark, number of attempts). Attempts are counted in our records and in your browser; clearing your browser data does not give new attempts.",
             "We may refuse, cancel or withdraw any certificate that was obtained by cheating, a false identity, a reversed or disputed payment, or misuse, and mark it invalid on the verification page."]]),
        ("8. Fees, payment and refunds", [
            "Courses and exams are free unless the course page states otherwise. The certificate registration fee (or, for professional-level courses, the price that includes the certificate and downloads) is shown on the course page and at checkout. The price at checkout applies.",
            "Payment is processed by Polar as merchant of record, and its terms apply to the payment. Certificates and downloads are digital content, delivered immediately or shortly after payment.",
            "Once delivered, we do not refund a certificate because you changed your mind, because a third party did not accept it, or because you did not read these terms, to the extent the law allows. If a certificate or download is not delivered or is defective (including a wrong detail caused by our error), write to info@qhseexpert.com and we will fix it or refund you. Your mandatory consumer rights are not affected."]),
        ("9. Verification and your data", [
            "A registered certificate has a unique number and a QR code and can be checked at qhseexpert.com/verify. Anyone who has the number can see the certificate details (name, company if you entered it, course, date, result and status). By registering a certificate you accept this display. Sharing the number is your choice.",
            "We store your name, company, e-mail, exam results, start and finish times, your acceptance of these terms (version, date and time) and basic technical data (such as the page and browser type) to run exams, issue and verify certificates, keep a record of your acceptance and handle disputes. We do not sell this data. Card details are handled by Polar; we do not see them. Where a certificate is registered, we may keep the minimum needed to keep the register accurate and to handle claims, as the law allows. See the <a href=\"/privacy/\">Privacy</a> page."]),
        ("10. Using your certificate and our name", [
            "Use your certificate truthfully. Do not alter it. Always describe it as a “Certificate of Completion”. Do not describe it as an accredited qualification, a licence or permit, a lead auditor or other personnel certification, or as proof that you meet a legal or client requirement it does not cover. Do not use the names or logos of QHSE Expert or of a partner to suggest endorsement of you or your organisation beyond what the certificate says.",
            "You are responsible for what you tell others about your certificate."]),
        ("11. Intellectual property", [
            "The slides, manuals, presentations, questions, exam banks and certificate design belong to QHSE Expert or its licensors. You receive a personal, non-exclusive, non-transferable licence to use them for your own learning (or, if an organisation pays for a person, for that person’s learning). Do not copy, record, republish, resell, use them to train others for a fee, build competing courses or extract them with automated tools."]),
        ("12. Availability, updates and validity", [
            "We may change, update or withdraw courses, exam banks, prices and features at any time. A certificate records completion on the date shown. It does not state that the content is still current later: standards and laws change, and we do not guarantee that content stays up to date. A certificate has no expiry date unless it states one; whether an employer or client requires refresher training is their decision.",
            "The Training is provided “as is”. We do not guarantee uninterrupted access or compatibility with every device or browser. Your progress may be stored in your browser only."]),
        ("13. Limitation of liability", [
            "To the extent the law allows, we are not liable for indirect or consequential loss, loss of employment, contract, tender, profit or reputation, or for any injury, damage, accident, fine, penalty or enforcement action arising from work you carry out, or from relying on the Training or a certificate in place of training, licences or competence required by law, a regulator or a client. Our total liability for any claim relating to the Training is limited to the amount you paid for the course or certificate concerned.",
            "Nothing in these terms limits liability that cannot be limited by law (for example for fraud, or for death or personal injury caused by negligence) or your mandatory consumer rights.",
            "To the extent the law allows, you will compensate us for loss we suffer because you broke these terms, for example by presenting the certificate as an accredited qualification."]),
        ("14. Acceptance, records and changes", [
            "Ticking the box before the exam and starting the exam means you accept these terms. We record the version, the date and the time of your acceptance together with your name and e-mail. If you do not accept, do not start the exam. If someone else pays for you, or you pay for another person, the person who takes the exam must accept these terms.",
            "We may update these terms. The version you accepted applies to the exam you took; a newer version applies to later exams. If a part of these terms is invalid, the rest stays in force. If the translations differ, the English text prevails."]),
        ("15. Governing law and disputes", [
            "Please write to info@qhseexpert.com first and we will try to resolve any issue in good faith. Section 10 of the <a href=\"/terms/\">Terms of Use</a> (governing law and courts) applies. Mandatory consumer-protection laws of your country continue to apply."]),
        ("16. Contact", ["QHSE Expert · info@qhseexpert.com"]),
    ],
)

RU = dict(
    lang="ru", btn="Русский", title="Условия обучения: онлайн-курсы, экзамены и сертификаты",
    upd=f"Версия {VERSION} · Редакция от: 18 декабря 2026",
    lead='Эти условия применяются ко всем онлайн-курсам, экзаменам и сертификатам на qhseexpert.com (вместе — «Обучение»). Они дополняют общие <a href="/terms/#ru">Условия использования</a>; в части Обучения при расхождении действуют эти условия. Вы принимаете их, поставив галочку перед началом экзамена.',
    short_h="Коротко",
    short=[
        "Сертификат — это <b>Certificate of Completion</b> (сертификат о прохождении курса), выданный QHSE Expert. Он <b>не является</b> аккредитованной, регуляторной или государственно признанной квалификацией.",
        "Он <b>не заменяет</b> обучение, лицензии, допуски и проверки компетентности, которые требуются законом, регулятором, вашим работодателем или заказчиком.",
        "Мы не гарантируем, что его кто-либо примет, и что он приведёт к работе, контракту, тендеру или сертификации.",
        "Проходите курс и экзамен лично и честно. Сертификат, полученный обманом или с нарушениями, мы можем аннулировать.",
        "Наша ответственность ограничена, как описано в разделе 13.",
    ],
    sections=[
        ("1. Кто предоставляет Обучение", [
            "Обучение предоставляет Вугар Гасанов под именем QHSE Expert, Баку, Азербайджан (info@qhseexpert.com) («QHSE Expert», «мы»). «Вы» — человек, который проходит курс или экзамен, и, если применимо, организация, которая за это платит или полагается на результат."]),
        ("2. Что такое Обучение", [
            "Обучение — это онлайн-курсы по охране труда, здоровью, окружающей среде, качеству и QA/QC в удобном для вас темпе, каждый с итоговым онлайн-экзаменом. Это общая образовательная информация. Обучение проводится без преподавателя, не включает практическую оценку или оценку на месте работ и не является юридической, инженерной, медицинской или иной профессиональной консультацией для вашей ситуации."]),
        ("3. Что такое сертификат и чем он не является", [
            "Сертификат — это <b>Certificate of Completion</b>, выданный QHSE Expert. Он подтверждает лишь то, что указанное лицо прошло курс и сдало онлайн-экзамен с указанным результатом и в указанную дату.",
            "Он не является:",
            ["аккредитованной, регуляторной, законодательно установленной или государственно признанной квалификацией;",
             "лицензией, разрешением, допуском, удостоверением или правом выполнять какие-либо работы или управлять оборудованием;",
             "подтверждением практических навыков или компетентности на каком-либо объекте;",
             "персональной сертификацией (например, ведущего аудитора, инспектора, специалиста по НК или сварщика), дипломом или степенью организации, присваивающей квалификации, университета или профессионального института."],
            "Мы не заявляем и не подразумеваем аккредитацию или признание каким-либо органом, если об этом прямо не сказано в сертификате или на странице курса с названием этого органа. Если указана организация-партнёр (например, QCS LLC), её роль ограничена тем, что там сказано."]),
        ("4. Обязательное обучение, лицензии и местные правила", [
            "Во многих странах регуляторы и заказчики требуют конкретного обучения, лицензий или удостоверений, которые можно получить только у утверждённых или зарегистрированных организаций, иногда только очно (например, в некоторых юрисдикциях — удостоверения о вводном обучении в строительстве и лицензии на работы повышенной опасности). Онлайн-обучение иностранного поставщика для таких целей не принимается.",
            "Обучение не заменяет и не должно выдаваться за обучение, лицензию, разрешение, сертификацию или проверку компетентности, которые требуются законом, регулятором, органом по сертификации, вашим работодателем или заказчиком. Вы сами отвечаете за то, чтобы выяснить, что применимо к вам, прежде чем полагаться на Обучение."]),
        ("5. Нет гарантии принятия или результата", [
            "Примет ли Обучение или сертификат работодатель, заказчик, оценщик тендера, регулятор, орган по сертификации, аудитор, страховщик или государственный орган — решают они, а не мы. Мы не гарантируем работу, контракт, повышение, победу в тендере, сертификацию или результат аудита."]),
        ("6. Безопасная и законная работа остаётся вашей ответственностью", [
            "Курсы дают общие рекомендации. Опасности, законы, правила объектов и редакции стандартов различаются и меняются. Перед любой работой следуйте процедурам работодателя, применимому законодательству, инструкциям изготовителей и обучению и надзору на конкретном объекте. Не приступайте к опасным работам (например, вход в замкнутое пространство, работа на высоте, огневые работы, подъём грузов, электрические работы) только потому, что прошли онлайн-курс.",
            "Наши материалы излагают стандарты своими словами. Сами стандарты принадлежат их издателям; используйте актуальную редакцию от издателя."]),
        ("7. Честное прохождение курса и экзамена", [
            ["Проходите курс и экзамен лично. Не позволяйте другому человеку проходить их за вас, не передавайте и не публикуйте вопросы, ответы и снимки экрана, не используйте боты, скрипты и ИИ-инструменты для ответов и не создавайте несколько записей ради дополнительных попыток.",
             "Указывайте своё настоящее полное имя, как в документе, удостоверяющем личность. Сертификат содержит ровно то, что вы ввели. Сообщите нам сразу, если неверная запись возникла по нашей ошибке, мы её исправим. Другие данные мы можем исправить по запросу, если сможем убедиться, что это вы.",
             "Действуют правила экзамена, указанные на странице курса (лимит времени, случайные вопросы, проходной балл, число попыток). Попытки учитываются в наших записях и в вашем браузере; очистка данных браузера новых попыток не даёт.",
             "Мы можем отказать в выдаче, аннулировать или отозвать любой сертификат, полученный обманом, по чужим или ложным данным, при отмене или оспаривании платежа либо при злоупотреблении, и пометить его недействительным на странице проверки."]]),
        ("8. Стоимость, оплата и возвраты", [
            "Курсы и экзамены бесплатны, если на странице курса не сказано иное. Регистрационный взнос за сертификат (или, для курсов профессионального уровня, цена, включающая сертификат и материалы для скачивания) указан на странице курса и при оплате. Действует цена на момент оплаты.",
            "Платёж обрабатывает Polar как торговый посредник, и к платежу применяются его условия. Сертификаты и материалы для скачивания — цифровой контент, который доставляется сразу или вскоре после оплаты.",
            "После доставки мы не возвращаем деньги за сертификат, если вы передумали, если третья сторона его не приняла или если вы не прочитали эти условия, в пределах, допускаемых законом. Если сертификат или файл не доставлен или неисправен (включая неверные данные по нашей ошибке), напишите на info@qhseexpert.com, и мы исправим или вернём деньги. Ваши обязательные потребительские права не затрагиваются."]),
        ("9. Проверка и ваши данные", [
            "У зарегистрированного сертификата есть уникальный номер и QR-код, его можно проверить на qhseexpert.com/verify. Любой, у кого есть номер, увидит данные сертификата (имя, компанию, если вы её указали, курс, дату, результат и статус). Регистрируя сертификат, вы соглашаетесь с таким показом. Передавать номер или нет — ваш выбор.",
            "Мы храним ваше имя, компанию, e-mail, результаты экзамена, время начала и окончания, ваше согласие с этими условиями (версия, дата и время) и базовые технические данные (например, страницу и тип браузера), чтобы проводить экзамены, выдавать и проверять сертификаты, вести учёт вашего согласия и разбирать споры. Мы не продаём эти данные. Данные карты обрабатывает Polar, мы их не видим. Если сертификат зарегистрирован, мы можем хранить минимум, необходимый для точности реестра и рассмотрения претензий, в пределах, допускаемых законом. См. страницу <a href=\"/privacy/#ru\">Конфиденциальность</a>."]),
        ("10. Использование сертификата и нашего имени", [
            "Используйте сертификат честно. Не изменяйте его. Всегда называйте его «Certificate of Completion» (сертификат о прохождении курса). Не выдавайте его за аккредитованную квалификацию, лицензию или разрешение, сертификацию ведущего аудитора или иного специалиста, либо за подтверждение соответствия правовому или клиентскому требованию, которое он не охватывает. Не используйте названия и логотипы QHSE Expert или партнёра, чтобы создать впечатление одобрения вас или вашей организации сверх того, что сказано в сертификате.",
            "Вы отвечаете за то, что сообщаете другим о своём сертификате."]),
        ("11. Интеллектуальная собственность", [
            "Слайды, пособия, презентации, вопросы, банки экзаменационных вопросов и оформление сертификата принадлежат QHSE Expert или его лицензиарам. Вы получаете личную, неисключительную, непередаваемую лицензию использовать их для собственного обучения (или, если организация оплачивает обучение сотрудника, для обучения этого сотрудника). Нельзя копировать, записывать, повторно публиковать, перепродавать, использовать для платного обучения других, создавать конкурирующие курсы или извлекать материалы автоматическими средствами."]),
        ("12. Доступность, обновления и срок действия", [
            "Мы можем в любой момент изменять, обновлять или снимать курсы, банки вопросов, цены и функции. Сертификат фиксирует прохождение в указанную дату. Он не утверждает, что содержание остаётся актуальным позже: стандарты и законы меняются, и мы не гарантируем актуальность содержания. У сертификата нет срока действия, если он не указан; нужно ли повторное обучение, решает работодатель или заказчик.",
            "Обучение предоставляется «как есть». Мы не гарантируем бесперебойный доступ и совместимость с каждым устройством или браузером. Ваш прогресс может храниться только в вашем браузере."]),
        ("13. Ограничение ответственности", [
            "В пределах, допускаемых законом, мы не отвечаем за косвенные и сопутствующие убытки, потерю работы, контракта, тендера, прибыли или репутации, а также за травмы, ущерб, аварии, штрафы, санкции или меры принуждения, возникшие из-за работ, которые вы выполняете, или из-за того, что вы положились на Обучение или сертификат вместо обучения, лицензий или компетентности, требуемых законом, регулятором или заказчиком. Наша общая ответственность по любой претензии, связанной с Обучением, ограничена суммой, которую вы заплатили за соответствующий курс или сертификат.",
            "Ничто в этих условиях не ограничивает ответственность, которую закон не позволяет ограничить (например, за мошенничество либо за смерть или вред здоровью по неосторожности), и ваши обязательные потребительские права.",
            "В пределах, допускаемых законом, вы возместите нам убытки, возникшие из-за нарушения вами этих условий, например из-за выдачи сертификата за аккредитованную квалификацию."]),
        ("14. Согласие, учёт и изменения", [
            "Галочка перед экзаменом и начало экзамена означают, что вы принимаете эти условия. Мы фиксируем версию, дату и время вашего согласия вместе с вашим именем и e-mail. Если вы не согласны, не начинайте экзамен. Если за вас платит другой человек или вы платите за другого, условия должен принять тот, кто проходит экзамен.",
            "Мы можем обновлять эти условия. К пройденному вами экзамену применяется версия, которую вы приняли; к последующим экзаменам — новая версия. Если часть условий недействительна, остальные продолжают действовать. При расхождении переводов преимущество имеет английский текст."]),
        ("15. Применимое право и споры", [
            "Сначала напишите на info@qhseexpert.com, и мы добросовестно попытаемся решить вопрос. Применяется раздел 10 <a href=\"/terms/#ru\">Условий использования</a> (применимое право и суды). Обязательные нормы о защите прав потребителей вашей страны продолжают действовать."]),
        ("16. Контакты", ["QHSE Expert · info@qhseexpert.com"]),
    ],
)

AZ = dict(
    lang="az", btn="Azərbaycanca", title="Təlim şərtləri: onlayn kurslar, imtahanlar və sertifikatlar",
    upd=f"Versiya {VERSION} · Son yenilənmə: 18 dekabr 2026",
    lead='Bu şərtlər qhseexpert.com saytında təklif olunan bütün onlayn kurslara, imtahanlara və sertifikatlara (birlikdə “Təlim”) şamil olunur. Onlar ümumi <a href="/terms/#az">İstifadə şərtlərini</a> tamamlayır; Təlimə münasibətdə fərq olarsa, bu şərtlər üstünlük təşkil edir. İmtahana başlamazdan əvvəl qutunu işarələməklə onları qəbul etmiş olursunuz.',
    short_h="Qısaca",
    short=[
        "Sertifikat QHSE Expert tərəfindən verilən <b>Certificate of Completion</b>-dır (kursun başa çatdırılması sertifikatı). O, akkreditasiya olunmuş, tənzimləyici və ya dövlət tərəfindən tanınan ixtisas <b>deyil</b>.",
        "O, qanunun, tənzimləyici orqanın, işəgötürənin və ya sifarişçinin tələb etdiyi təlimi, lisenziyaları, icazələri və səriştə yoxlamalarını <b>əvəz etmir</b>.",
        "Onu kiminsə qəbul edəcəyinə və ya işə, müqaviləyə, tenderə və ya sertifikatlaşdırmaya gətirib çıxaracağına zəmanət vermirik.",
        "Kursu və imtahanı özünüz və dürüst keçin. Aldatma və ya sui-istifadə ilə alınmış sertifikatı ləğv edə bilərik.",
        "Məsuliyyətimiz 13-cü bənddə təsvir olunduğu kimi məhdudlaşdırılıb.",
    ],
    sections=[
        ("1. Təlimi kim təqdim edir", [
            "Təlimi Bakı, Azərbaycan şəhərində QHSE Expert adı altında Vüqar Həsənov təqdim edir (info@qhseexpert.com) (“QHSE Expert”, “biz”). “Siz” kursu və ya imtahanı keçən şəxs və müvafiq hallarda onun haqqını ödəyən və ya nəticəyə əsaslanan təşkilat deməkdir."]),
        ("2. Təlim nədir", [
            "Təlim əmək mühafizəsi, sağlamlıq, ətraf mühit, keyfiyyət və QA/QC mövzularında öz tempinizlə keçilən onlayn kurslardan ibarətdir, hər birinin yekun onlayn imtahanı var. Bu, ümumi təhsil məlumatıdır. Təlim müəllimsiz keçirilir, praktiki və ya iş yerində qiymətləndirməni əhatə etmir və sizin vəziyyətiniz üçün hüquqi, mühəndis, tibbi və ya digər peşəkar məsləhət deyil."]),
        ("3. Sertifikat nədir və nə deyil", [
            "Sertifikat QHSE Expert tərəfindən verilən <b>Certificate of Completion</b>-dır. O, yalnız onu təsdiq edir ki, adı çəkilən şəxs kursu bitirib və onlayn imtahanı göstərilən nəticə ilə və göstərilən tarixdə keçib.",
            "O, aşağıdakılar deyil:",
            ["akkreditasiya olunmuş, tənzimləyici, qanunla müəyyən edilmiş və ya dövlət tərəfindən tanınan ixtisas;",
             "hər hansı işi görmək və ya avadanlığı idarə etmək üçün lisenziya, icazə, vəsiqə, kart və ya səlahiyyət;",
             "praktiki bacarığın və ya hər hansı obyektdə səriştənin sübutu;",
             "şəxsi sertifikatlaşdırma (məsələn, baş auditor, inspektor, NDT və ya qaynaqçı sertifikatı), ixtisas verən qurumun, universitetin və ya peşə institutunun diplomu və ya dərəcəsi."],
            "Sertifikatda və ya kurs səhifəsində həmin qurumun adı göstərilməklə yazılı şəkildə bildirilməyibsə, heç bir qurum tərəfindən akkreditasiyanı və ya tanınmanı iddia etmirik və nəzərdə tutmuruq. Tərəfdaş təşkilat göstərildikdə (məsələn, QCS LLC), onun rolu orada deyilənlərlə məhdudlaşır."]),
        ("4. Məcburi təlim, lisenziyalar və yerli qaydalar", [
            "Bir çox ölkədə tənzimləyici orqanlar və sifarişçilər yalnız təsdiq olunmuş və ya qeydiyyatdan keçmiş təşkilatlardan, bəzən yalnız üzbəüz alına bilən müəyyən təlim, lisenziya və ya vəsiqə tələb edir (məsələn, bəzi yurisdiksiyalarda tikintidə giriş təlimi vəsiqələri və yüksək risk tələb edən işlər üçün lisenziyalar). Belə məqsədlər üçün xarici provayderin onlayn təlimi qəbul edilmir.",
            "Təlim qanunun, tənzimləyici orqanın, sertifikatlaşdırma orqanının, işəgötürənin və ya sifarişçinin tələb etdiyi heç bir təlimi, lisenziyanı, icazəni, sertifikatlaşdırmanı və ya səriştə yoxlamasını əvəz etmir və belə təqdim edilməməlidir. Təlimə əsaslanmazdan əvvəl sizə nəyin aid olduğunu öyrənmək yalnız sizin məsuliyyətinizdir."]),
        ("5. Qəbul və ya nəticəyə zəmanət yoxdur", [
            "İşəgötürənin, sifarişçinin, tender qiymətləndiricisinin, tənzimləyici orqanın, sertifikatlaşdırma orqanının, auditorun, sığortaçının və ya dövlət orqanının Təlimi və ya sertifikatı qəbul edib-etməməsi onların qərarıdır, bizim yox. İşə, müqaviləyə, vəzifə artımına, tender qalibiyyətinə, sertifikatlaşdırmaya və ya audit nəticəsinə zəmanət vermirik."]),
        ("6. Təhlükəsiz və qanuni iş sizin məsuliyyətinizdə qalır", [
            "Kurslar ümumi tövsiyələr verir. Təhlükələr, qanunlar, obyekt qaydaları və standartların nəşrləri fərqlənir və dəyişir. Hər hansı işdən əvvəl işəgötürənin prosedurlarına, tətbiq olunan qanunvericiliyə, istehsalçı təlimatlarına və konkret obyektdəki təlimə və nəzarətə əməl edin. Yalnız onlayn kurs keçdiyiniz üçün təhlükəli işlərə (məsələn, qapalı məkana giriş, hündürlükdə iş, közərmə işləri, yüklərin qaldırılması, elektrik işləri) başlamayın.",
            "Materiallarımız standartları öz sözlərimizlə izah edir. Standartların özü naşirlərə məxsusdur; naşirin cari nəşrindən istifadə edin."]),
        ("7. Kursu və imtahanı dürüst keçmək", [
            ["Kursu və imtahanı özünüz keçin. Başqasının sizin əvəzinizə keçməsinə icazə verməyin, sualları, cavabları və ekran görüntülərini paylaşmayın və ya dərc etməyin, cavablar üçün bot, skript və ya süni intellekt alətlərindən istifadə etməyin və əlavə cəhd üçün bir neçə qeyd yaratmayın.",
             "Şəxsiyyət vəsiqəsindəki kimi həqiqi tam adınızı yazın. Sertifikatda məhz sizin yazdığınız görünür. Bizim səhvimiz üzündən yanlış məlumat yaranıbsa, bizə dərhal bildirin, düzəldəcəyik. Digər məlumatları sizin olduğunuzu təsdiq edə bilsək, sorğu əsasında düzəldə bilərik.",
             "Kurs səhifəsində göstərilən imtahan qaydaları (vaxt limiti, təsadüfi suallar, keçid balı, cəhdlərin sayı) tətbiq olunur. Cəhdlər bizim qeydlərimizdə və brauzerinizdə sayılır; brauzer məlumatlarını silmək yeni cəhd vermir.",
             "Aldatma, saxta kimlik, ləğv edilmiş və ya mübahisəli ödəniş və ya sui-istifadə ilə alınmış hər hansı sertifikatın verilməsindən imtina edə, onu ləğv edə və ya geri çağıra və yoxlama səhifəsində etibarsız kimi qeyd edə bilərik."]]),
        ("8. Haqq, ödəniş və geri qaytarma", [
            "Kurs səhifəsində başqa cür göstərilməyibsə, kurslar və imtahanlar pulsuzdur. Sertifikatın qeydiyyat haqqı (peşəkar səviyyəli kurslarda isə sertifikatı və yükləmələri əhatə edən qiymət) kurs səhifəsində və ödəniş zamanı göstərilir. Ödəniş anındakı qiymət tətbiq olunur.",
            "Ödənişi ticarət vasitəçisi kimi Polar emal edir və ödənişə onun şərtləri tətbiq olunur. Sertifikatlar və yükləmələr rəqəmsal məzmundur, ödənişdən dərhal və ya qısa müddət sonra çatdırılır.",
            "Çatdırıldıqdan sonra, qanunun icazə verdiyi həddə, fikrinizi dəyişdiyiniz, üçüncü tərəf sertifikatı qəbul etmədiyi və ya bu şərtləri oxumadığınız üçün sertifikata görə pul qaytarmırıq. Sertifikat və ya fayl çatdırılmayıbsa və ya qüsurludursa (bizim səhvimiz üzündən yanlış məlumat daxil olmaqla), info@qhseexpert.com ünvanına yazın, düzəldəcəyik və ya pulu qaytaracağıq. Məcburi istehlakçı hüquqlarınıza toxunulmur."]),
        ("9. Yoxlama və məlumatlarınız", [
            "Qeydiyyatdan keçmiş sertifikatın unikal nömrəsi və QR kodu var, onu qhseexpert.com/verify ünvanında yoxlamaq olar. Nömrəni bilən hər kəs sertifikat məlumatlarını (ad, daxil etmisinizsə şirkət, kurs, tarix, nəticə və status) görə bilər. Sertifikatı qeydiyyatdan keçirməklə bu göstərilməyə razılıq verirsiniz. Nömrəni paylaşıb-paylaşmamaq sizin seçiminizdir.",
            "İmtahanları keçirmək, sertifikatları vermək və yoxlamaq, razılığınızın uçotunu aparmaq və mübahisələri həll etmək üçün adınızı, şirkətinizi, e-mailinizi, imtahan nəticələrinizi, başlama və bitmə vaxtını, bu şərtləri qəbul etməyinizi (versiya, tarix və vaxt) və əsas texniki məlumatları (məsələn, səhifə və brauzer növü) saxlayırıq. Bu məlumatları satmırıq. Kart məlumatlarını Polar emal edir, biz onları görmürük. Sertifikat qeydiyyatdan keçibsə, qanunun icazə verdiyi həddə reyestrin dəqiqliyi və iddiaların həlli üçün zəruri minimumu saxlaya bilərik. Bax: <a href=\"/privacy/#az\">Məxfilik</a> səhifəsi."]),
        ("10. Sertifikatdan və adımızdan istifadə", [
            "Sertifikatdan düzgün istifadə edin. Onu dəyişməyin. Həmişə onu “Certificate of Completion” (kursun başa çatdırılması sertifikatı) adlandırın. Onu akkreditasiya olunmuş ixtisas, lisenziya və ya icazə, baş auditor və ya digər şəxsi sertifikatlaşdırma kimi, yaxud əhatə etmədiyi hüquqi və ya sifarişçi tələbinə uyğunluğun sübutu kimi təqdim etməyin. QHSE Expert-in və ya tərəfdaşın adından və loqolarından sizi və ya təşkilatınızı sertifikatda deyilənlərdən artıq bəyəndiyimiz təəssüratı yaratmaq üçün istifadə etməyin.",
            "Sertifikatınız barədə başqalarına dedikləriniz üçün siz məsuliyyət daşıyırsınız."]),
        ("11. Əqli mülkiyyət", [
            "Slaydlar, təlimatlar, təqdimatlar, suallar, imtahan sual bankları və sertifikatın dizaynı QHSE Expert-ə və ya onun lisenziarlarına məxsusdur. Siz onlardan öz təhsiliniz üçün (təşkilat işçinin haqqını ödəyirsə, həmin işçinin təhsili üçün) şəxsi, qeyri-müstəsna, ötürülməyən lisenziya alırsınız. Onları kopyalamayın, yazmayın, yenidən dərc etməyin, satmayın, başqalarını haqq müqabilində öyrətmək üçün istifadə etməyin, rəqib kurslar yaratmayın və ya avtomatik vasitələrlə çıxarmayın."]),
        ("12. Əlçatanlıq, yeniləmələr və qüvvədə olma müddəti", [
            "Kursları, imtahan sual banklarını, qiymətləri və funksiyaları istənilən vaxt dəyişə, yeniləyə və ya çıxara bilərik. Sertifikat göstərilən tarixdə başa çatdırılmanı qeyd edir. O, məzmunun sonradan da aktual qaldığını təsdiq etmir: standartlar və qanunlar dəyişir və məzmunun aktuallığına zəmanət vermirik. Sertifikatın, göstərilməyibsə, bitmə tarixi yoxdur; təkrar təlimin lazım olub-olmaması işəgötürənin və ya sifarişçinin qərarıdır.",
            "Təlim “olduğu kimi” təqdim olunur. Fasiləsiz çıxışa və hər cihaz və ya brauzerlə uyğunluğa zəmanət vermirik. İrəliləyişiniz yalnız brauzerinizdə saxlanıla bilər."]),
        ("13. Məsuliyyətin məhdudlaşdırılması", [
            "Qanunun icazə verdiyi həddə, dolayı və ya nəticə zərərlərə, işin, müqavilənin, tenderin, gəlirin və ya nüfuzun itirilməsinə, habelə sizin gördüyünüz işlərdən və ya qanunun, tənzimləyici orqanın və ya sifarişçinin tələb etdiyi təlim, lisenziya və ya səriştə əvəzinə Təlimə və ya sertifikata əsaslanmağınızdan yaranan hər hansı xəsarətə, ziyana, qəzaya, cərimə, sanksiya və ya məcburiyyət tədbirinə görə məsuliyyət daşımırıq. Təlimlə bağlı istənilən iddia üzrə ümumi məsuliyyətimiz müvafiq kurs və ya sertifikat üçün ödədiyiniz məbləğlə məhdudlaşır.",
            "Bu şərtlərdən heç biri qanunla məhdudlaşdırıla bilməyən məsuliyyəti (məsələn, saxtakarlığa görə, yaxud etinasızlıqdan ölüm və ya şəxsi zədəyə görə) və məcburi istehlakçı hüquqlarınızı məhdudlaşdırmır.",
            "Qanunun icazə verdiyi həddə, bu şərtləri pozmağınız üzündən, məsələn, sertifikatı akkreditasiya olunmuş ixtisas kimi təqdim etməyiniz üzündən çəkdiyimiz zərəri bizə ödəyəcəksiniz."]),
        ("14. Razılıq, uçot və dəyişikliklər", [
            "İmtahandan əvvəl qutunu işarələmək və imtahana başlamaq bu şərtləri qəbul etdiyiniz mənasına gəlir. Razılığınızın versiyasını, tarixini və vaxtını adınız və e-mailinizlə birlikdə qeyd edirik. Razı deyilsinizsə, imtahana başlamayın. Sizin əvəzinizə başqası ödəyirsə və ya siz başqası üçün ödəyirsinizsə, imtahanı keçən şəxs bu şərtləri qəbul etməlidir.",
            "Bu şərtləri yeniləyə bilərik. Keçdiyiniz imtahana sizin qəbul etdiyiniz versiya, sonrakı imtahanlara yeni versiya tətbiq olunur. Şərtlərin bir hissəsi etibarsızdırsa, qalanı qüvvədə qalır. Tərcümələr fərqlənərsə, ingilis mətni üstünlük təşkil edir."]),
        ("15. Tətbiq olunan hüquq və mübahisələr", [
            "Əvvəlcə info@qhseexpert.com ünvanına yazın, məsələni xoş niyyətlə həll etməyə çalışacağıq. <a href=\"/terms/#az\">İstifadə şərtlərinin</a> 10-cu bəndi (tətbiq olunan hüquq və məhkəmələr) tətbiq olunur. Ölkənizin məcburi istehlakçı hüquqlarının müdafiəsi normaları qüvvədə qalır."]),
        ("16. Əlaqə", ["QHSE Expert · info@qhseexpert.com"]),
    ],
)

# ---------------------------------------------------------------- render
def block(b):
    if isinstance(b, list):
        return "<ul>" + "".join(f"<li>{x}</li>" for x in b) + "</ul>"
    return f"<p>{b}</p>"

def article(L):
    out = [f'<article lang="{L["lang"]}" id="{L["lang"]}"><h1>{L["title"]}</h1><p class="upd">{L["upd"]}</p><p>{L["lead"]}</p>']
    out.append(f'<div class="sum"><b>{L["short_h"]}</b><ul>' + "".join(f"<li>{x}</li>" for x in L["short"]) + "</ul></div>")
    for h, blocks in L["sections"]:
        out.append(f"<h2>{h}</h2>" + "".join(block(b) for b in blocks))
    out.append("</article>")
    return "".join(out)

def main():
    src = (ROOT / "terms" / "index.html").read_text(encoding="utf-8")
    # keep the head/style/header of /terms/, replace title, description, canonical, articles
    head = src[src.find("<html"):src.find('<main>')]
    head = re.sub(r"<title>.*?</title>", "<title>Training Terms: online courses, exams and certificates | QHSE Expert</title>", head, count=1, flags=re.S)
    head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="Training Terms for qhseexpert.com: online courses, exams and Certificates of Completion. Not an accredited qualification; does not replace training, licences or permits required by law.">', head, count=1)
    head = head.replace('href="https://qhseexpert.com/terms/"', 'href="https://qhseexpert.com/terms/training/"')
    head = head.replace("article{display:none}", ".sum{background:#fff;border-left:5px solid #0E2F56;border-radius:8px;padding:12px 18px;margin:14px 0}.sum ul{margin:6px 0 0;padding-left:20px}.sum li{margin:4px 0}ul{padding-left:22px}article{display:none}")
    tail = src[src.rfind("</main>"):]
    tail = tail.replace('<a href="/terms/">Terms</a>', '<a href="/terms/">Terms</a><a href="/terms/training/">Training Terms</a>')
    bar = '<main><div class="bar" role="group" aria-label="Language">' + "".join(f'<button type="button" data-l="{L["lang"]}">{L["btn"]}</button>' for L in (EN, RU, AZ)) + "</div>"
    html = head + bar + "".join(article(L) for L in (EN, RU, AZ)) + tail
    out = ROOT / "terms" / "training" / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text("<!doctype html>\n" + html if not html.lstrip().startswith("<!") else html, encoding="utf-8")
    print("written", out, len(html))

if __name__ == "__main__":
    main()

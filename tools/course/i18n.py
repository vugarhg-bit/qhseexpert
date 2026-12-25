"""UI strings of the course page in Russian and Azerbaijani.
Each row: (English text exactly as in page-template.html / build.py, Russian, Azerbaijani).
apply_ui() replaces them in the generated page; build.py asserts every English string is found."""

LANGS = {'ru': 'Русский', 'az': 'Azərbaycan', 'en': 'English'}

# strings used by the slide builder (build.py)
SLIDE_UI = {
    'ru': {'kicker': 'Онлайн-обучение · Курс', 'check': 'Проверка знаний', 'answer': 'Ответ: ', 'brand': 'QHSE Expert'},
    'az': {'kicker': 'Onlayn təlim · Kurs', 'check': 'Biliyin yoxlanması', 'answer': 'Cavab: ', 'brand': 'QHSE Expert'},
    'en': {'kicker': 'Online training · Course', 'check': 'Knowledge check', 'answer': 'Answer: ', 'brand': 'QHSE Expert'},
}

# regex for part dividers in the table of contents, per language
PART_WORD = {'en': 'Part', 'ru': 'Часть', 'az': 'Hissə'}

ROWS = [
 ('<h2>Next step</h2><p>Put it into practice with ready documents, or ask us to build the system for your company.</p><p><a class="btn" href="/#kits">Document packages</a> <a class="btn n" href="https://app.qhseexpert.com">QHSE Platform</a> <a class="btn n" href="/#contact">Request a proposal</a></p>',
  '<h2>Следующий шаг</h2><p>Примените знания на практике с готовыми документами или закажите построение системы для вашей компании.</p><p><a class="btn" href="/ru/#kits">Пакеты документов</a> <a class="btn n" href="https://app.qhseexpert.com">QHSE-платформа</a> <a class="btn n" href="/ru/#contact">Запросить предложение</a></p>',
  '<h2>Növbəti addım</h2><p>Bilikləri hazır sənədlərlə tətbiq edin və ya şirkətiniz üçün sistemi qurmağımızı istəyin.</p><p><a class="btn" href="/az/#kits">Sənəd paketləri</a> <a class="btn n" href="https://app.qhseexpert.com">QHSE Platforma</a> <a class="btn n" href="/az/#contact">Təklif istəyin</a></p>'),
 ('— Online course and exam | QHSE Expert', '— онлайн-курс и экзамен | QHSE Expert', '— onlayn kurs və imtahan | QHSE Expert'),
 ('QHSE Expert · Training', 'QHSE Expert · Обучение', 'QHSE Expert · Təlim'),
 ('>Website</a>', '>Сайт</a>', '>Sayt</a>'),
 ('<p class="fine">Certificate of Completion issued by QHSE Expert. It is not an accredited, regulatory or government-recognised qualification, and it does not replace training, licences, permits or competence checks required by local law, a regulator or your client. See the <a href="/terms/training/">Training Terms</a>.</p>',
  '<p class="fine">Сертификат о прохождении курса (Certificate of Completion) выдаётся QHSE Expert. Он не является аккредитованной, регуляторной или государственно признанной квалификацией и не заменяет обучение, лицензии, допуски и проверки компетентности, которые требуются местным законодательством, регулятором или вашим заказчиком. См. <a href="/terms/training/#ru">Условия обучения</a>.</p>',
  '<p class="fine">Kursun başa çatdırılması sertifikatı (Certificate of Completion) QHSE Expert tərəfindən verilir. O, akkreditasiya olunmuş, tənzimləyici və ya dövlət tərəfindən tanınan ixtisas deyil və yerli qanunvericiliyin, tənzimləyici orqanın və ya sifarişçinin tələb etdiyi təlimi, lisenziyaları, icazələri və səriştə yoxlamalarını əvəz etmir. Bax: <a href="/terms/training/#az">Təlim şərtləri</a>.</p>'),
 ('<span>I have read and accept the <a href="/terms/training/" target="_blank" rel="noopener">Training Terms</a>. I understand that the certificate is a Certificate of Completion issued by QHSE Expert, not an accredited qualification, and that it does not replace training, licences or permits required by law or by my employer or client.</span>',
  '<span>Я прочитал(а) и принимаю <a href="/terms/training/#ru" target="_blank" rel="noopener">Условия обучения</a>. Я понимаю, что сертификат является Certificate of Completion, выданным QHSE Expert, а не аккредитованной квалификацией, и что он не заменяет обучение, лицензии и допуски, которые требуются законом, моим работодателем или заказчиком.</span>',
  '<span>Mən <a href="/terms/training/#az" target="_blank" rel="noopener">Təlim şərtləri</a> ilə tanış oldum və onları qəbul edirəm. Başa düşürəm ki, sertifikat QHSE Expert tərəfindən verilən Certificate of Completion-dır, akkreditasiya olunmuş ixtisas deyil və qanunun, işəgötürənimin və ya sifarişçimin tələb etdiyi təlimi, lisenziyaları və icazələri əvəz etmir.</span>'),
 ('<span>Optional: I would like to receive occasional news and offers from QHSE Expert by e-mail. I can unsubscribe at any time.</span>', '<span>По желанию: я хочу изредка получать по e-mail новости и предложения QHSE Expert. Я могу отписаться в любой момент.</span>', '<span>İstəyə görə: QHSE Expert-dən vaxtaşırı e-poçtla xəbərlər və təkliflər almaq istəyirəm. İstənilən vaxt abunəlikdən çıxa bilərəm.</span>'),
 ('"Please tick the box to accept the Training Terms."', '"Поставьте галочку, чтобы принять Условия обучения."', '"Təlim şərtlərini qəbul etmək üçün qutunu işarələyin."'),
 ('Verify a certificate', 'Проверить сертификат', 'Sertifikatı yoxla'),
 ('<span class="pill">Online course</span>', '<span class="pill">Онлайн-курс</span>', '<span class="pill">Onlayn kurs</span>'),
 ('Course __CODE__ · __NS__ slides in __NP__ parts · final exam of 20 questions, pass mark 80% · course and exam free · numbered certificate after registration ($20), verifiable online.',
  'Курс __CODE__ · __NS__ слайдов в __NP__ частях · итоговый экзамен из 20 вопросов, проходной балл 80% · курс и экзамен бесплатны · именной сертификат с номером после регистрации ($20), проверяется онлайн.',
  'Kurs __CODE__ · __NP__ hissədə __NS__ slayd · 20 suallıq yekun imtahan, keçid balı 80% · kurs və imtahan pulsuzdur · qeydiyyatdan sonra nömrəli sertifikat ($20), onlayn yoxlanılır.'),
 ('>1. Course</button>', '>1. Курс</button>', '>1. Kurs</button>'),
 ('>2. Exam</button>', '>2. Экзамен</button>', '>2. İmtahan</button>'),
 ('>← Back</button>', '>← Назад</button>', '>← Geri</button>'),
 ('<button id="next" class="g">Next →</button>', '<button id="next" class="g">Далее →</button>', '<button id="next" class="g">Növbəti →</button>'),
 ('<h2>Final exam</h2>', '<h2>Итоговый экзамен</h2>', '<h2>Yekun imtahan</h2>'),
 ('20 questions chosen at random from the question bank · one correct answer each · pass mark 80% (16 of 20) · two attempts.',
  '20 вопросов, случайно выбранных из банка вопросов · один правильный ответ в каждом · проходной балл 80% (16 из 20) · две попытки.',
  'Sual bankından təsadüfi seçilmiş 20 sual · hər birində bir düzgün cavab · keçid balı 80% (20-dən 16) · iki cəhd.'),
 ('Your name appears on the certificate exactly as you type it. Use your full name as in your ID.',
  'Ваше имя попадёт в сертификат ровно так, как вы его введёте. Укажите полное имя, как в документе, удостоверяющем личность.',
  'Adınız sertifikatda yazdığınız kimi görünəcək. Şəxsiyyət vəsiqəsindəki kimi tam adınızı yazın.'),
 ('<label for="fname">Full name</label>', '<label for="fname">Полное имя</label>', '<label for="fname">Tam ad</label>'),
 ('<label for="fcomp">Company (optional)</label>', '<label for="fcomp">Компания (необязательно)</label>', '<label for="fcomp">Şirkət (məcburi deyil)</label>'),
 ('<label for="fmail">E-mail</label>', '<label for="fmail">E-mail</label>', '<label for="fmail">E-mail</label>'),
 ('>Start the exam</button>', '>Начать экзамен</button>', '>İmtahana başla</button>'),
 ('Your name, company, e-mail, exam result and your acceptance of the Training Terms (with date and time) are saved by QHSE Expert only to issue and verify certificates and to keep a record of this acceptance. They are not sold. Card payment is handled by the payment provider Polar. Certificate details (name, course, date, result) are shown to anyone who enters your certificate number on the verification page.',
  'Ваше имя, компания, e-mail, результат экзамена и ваше согласие с Условиями обучения (с датой и временем) сохраняются QHSE Expert только для выдачи и проверки сертификатов и для учёта этого согласия. Они не продаются. Оплату картой обрабатывает платёжный провайдер Polar. Данные сертификата (имя, курс, дата, результат) видит любой, кто введёт номер вашего сертификата на странице проверки.',
  'Adınız, şirkətiniz, e-mail ünvanınız, imtahan nəticəniz və Təlim şərtlərini qəbul etməyiniz (tarix və vaxtla) QHSE Expert tərəfindən yalnız sertifikatların verilməsi və yoxlanılması və bu razılığın uçotu üçün saxlanılır. Onlar satılmır. Kartla ödənişi ödəniş provayderi Polar emal edir. Sertifikat məlumatlarını (ad, kurs, tarix, nəticə) yoxlama səhifəsində sertifikat nömrənizi daxil edən hər kəs görə bilər.'),
 ('0 / 20 answered', '0 / 20 ответов', '0 / 20 cavablandırılıb'),
 ('>Submit answers</button>', '>Отправить ответы</button>', '>Cavabları göndər</button>'),
 # JS
 ('"Slide " + (cur + 1) + " of " + n', '"Слайд " + (cur + 1) + " из " + n', '"Slayd " + (cur + 1) + " / " + n'),
 ('"Last slide" : "Next →"', '"Последний слайд" : "Далее →"', '"Son slayd" : "Növbəti →"'),
 ('"Explanation\\n"', '"Пояснение\\n"', '"İzah\\n"'),
 ('"Start" : t.split', '"Начало" : t.split', '"Başlanğıc" : t.split'),
 ('" answered"', '" ответов"', '" cavablandırılıb"'),
 ('confirm(left + " question(s) unanswered. Submit anyway?")', 'confirm("Вопросов без ответа: " + left + ". Всё равно отправить?")', 'confirm("Cavabsız suallar: " + left + ". Yenə də göndərilsin?")'),
 ('"Opening payment…"', '"Открываем оплату…"', '"Ödəniş açılır…"'),
 ('"Please enter your full name and a valid e-mail."', '"Введите полное имя и действительный e-mail."', '"Tam adınızı və düzgün e-mail ünvanınızı daxil edin."'),
 ('"You have used both attempts. Contact QHSE Expert to arrange a new attempt."', '"Обе попытки использованы. Свяжитесь с QHSE Expert, чтобы получить новую попытку."', '"Hər iki cəhddən istifadə etmisiniz. Yeni cəhd üçün QHSE Expert ilə əlaqə saxlayın."'),
 ('(ok ? "Correct. " : "Correct answer: " + q.o[q.a] + ". ")', '(ok ? "Верно. " : "Правильный ответ: " + q.o[q.a] + ". ")', '(ok ? "Düzgündür. " : "Düzgün cavab: " + q.o[q.a] + ". ")'),
 ('Passed — ${score} of ${NQ} (${pct}%)', 'Экзамен сдан — ${score} из ${NQ} (${pct}%)', 'İmtahan keçildi — ${NQ}-dən ${score} (${pct}%)'),
 ('<p>Below is a <b>preview</b> of your certificate. It is <b>not registered yet</b> and cannot be printed or downloaded.</p>',
  '<p>Ниже — <b>предварительный просмотр</b> вашего сертификата. Он <b>ещё не зарегистрирован</b>, его нельзя распечатать или скачать.</p>',
  '<p>Aşağıda sertifikatınızın <b>ilkin görünüşü</b> var. O <b>hələ qeydiyyatdan keçməyib</b>, çap etmək və ya yükləmək olmaz.</p>'),
 ('<b>How to get the official certificate</b>', '<b>Как получить официальный сертификат</b>', '<b>Rəsmi sertifikatı necə almaq olar</b>'),
 ('<li>Press <b>Pay $20 and get my certificate</b> and pay the registration fee by card (Visa, Mastercard).</li>',
  '<li>Нажмите <b>Оплатить $20 и получить сертификат</b> и оплатите регистрационный взнос картой (Visa, Mastercard).</li>',
  '<li><b>$20 ödə və sertifikatımı al</b> düyməsini basın və qeydiyyat haqqını kartla (Visa, Mastercard) ödəyin.</li>'),
 ('<li>You return to this site automatically, and your certificate number is entered in the official register within a minute.</li>',
  '<li>Вы автоматически вернётесь на сайт, а номер вашего сертификата будет внесён в официальный реестр в течение минуты.</li>',
  '<li>Siz avtomatik olaraq sayta qayıdacaqsınız və sertifikat nömrəniz bir dəqiqə ərzində rəsmi reyestrə daxil ediləcək.</li>'),
 ('<li>Then you can print or save the official certificate as a PDF without the watermark.</li>',
  '<li>После этого вы сможете распечатать или сохранить официальный сертификат в PDF без водяного знака.</li>',
  '<li>Bundan sonra rəsmi sertifikatı su nişanı olmadan çap edə və ya PDF kimi saxlaya bilərsiniz.</li>'),
 ('<li>Employers can then check it at qhseexpert.com/verify.</li>',
  '<li>Работодатели смогут проверить его на qhseexpert.com/verify.</li>',
  '<li>İşəgötürənlər onu qhseexpert.com/verify ünvanında yoxlaya bilər.</li>'),
 ('Proud of your result? ', 'Гордитесь результатом? ', 'Nəticənizlə fəxr edirsiniz? '),
 ('>Share on LinkedIn</a>', '>Поделиться в LinkedIn</a>', '>LinkedIn-də paylaş</a>'),
 ('Optional: if the course was useful, you can leave an honest review of QHSE Expert on Google. ', 'По желанию: если курс был полезен, вы можете оставить честный отзыв о QHSE Expert в Google. ', 'İstəyə görə: kurs faydalı olubsa, Google-da QHSE Expert haqqında dürüst rəy yaza bilərsiniz. '),
 ('>Leave a Google review</a>', '>Оставить отзыв в Google</a>', '>Google-da rəy yazın</a>'),
 ('>Pay $20 and get my certificate</a>', '>Оплатить $20 и получить сертификат</a>', '>$20 ödə və sertifikatımı al</a>'),
 ('This certificate confirms completion of a QHSE Expert awareness course. It is not an accredited qualification. It is valid only after paid registration; registered numbers can be checked at qhseexpert.com/verify. It does not replace training, licences or permits required by law. The fee is paid under the <a href="/terms/training/">Training Terms</a> you accepted before the exam.',
  'Этот сертификат подтверждает прохождение ознакомительного курса QHSE Expert. Он не является аккредитованной квалификацией. Он действителен только после оплаченной регистрации; зарегистрированные номера можно проверить на qhseexpert.com/verify. Он не заменяет обучение, лицензии и допуски, которые требует закон. Взнос оплачивается на условиях <a href="/terms/training/#ru">Условий обучения</a>, с которыми вы согласились перед экзаменом.',
  'Bu sertifikat QHSE Expert maarifləndirmə kursunun başa çatdırıldığını təsdiq edir. O, akkreditasiya olunmuş ixtisas deyil. Yalnız ödənişli qeydiyyatdan sonra qüvvədədir; qeydiyyatdan keçmiş nömrələri qhseexpert.com/verify ünvanında yoxlamaq olar. O, qanunun tələb etdiyi təlimi, lisenziyaları və icazələri əvəz etmir. Haqq imtahandan əvvəl qəbul etdiyiniz <a href="/terms/training/#az">Təlim şərtləri</a> əsasında ödənilir.'),
 ('Not passed — ${score} of ${NQ} (${pct}%)', 'Экзамен не сдан — ${score} из ${NQ} (${pct}%)', 'İmtahan keçilmədi — ${NQ}-dən ${score} (${pct}%)'),
 ('<p>The pass mark is ${PASS}%. Review the course and your answers below. ${attempts() < 2 ? "You have one more attempt." : "You have used both attempts; contact QHSE Expert to arrange a new attempt."}</p>',
  '<p>Проходной балл — ${PASS}%. Повторите курс и разберите свои ответы ниже. ${attempts() < 2 ? "У вас осталась ещё одна попытка." : "Обе попытки использованы; свяжитесь с QHSE Expert, чтобы получить новую попытку."}</p>',
  '<p>Keçid balı — ${PASS}%. Kursu təkrar edin və aşağıdakı cavablarınıza baxın. ${attempts() < 2 ? "Bir cəhdiniz də var." : "Hər iki cəhddən istifadə etmisiniz; yeni cəhd üçün QHSE Expert ilə əlaqə saxlayın."}</p>'),
 ('>Back to the course</button>', '>Вернуться к курсу</button>', '>Kursa qayıt</button>'),
 ('content:"Unregistered certificate preview cannot be printed. Register it at qhseexpert.com."',
  'content:"Незарегистрированный предварительный просмотр сертификата нельзя распечатать. Зарегистрируйте его на qhseexpert.com."',
  'content:"Qeydiyyatsız sertifikat görünüşünü çap etmək olmaz. Onu qhseexpert.com ünvanında qeydiyyatdan keçirin."'),
 ('<a href="/terms/training/">Training Terms</a>', '<a href="/terms/training/#ru">Условия обучения</a>', '<a href="/terms/training/#az">Təlim şərtləri</a>'),
]

# applied after the certSoon replacement
SOON_ROWS = [
 ('>Coming soon</span>', '>Скоро будет доступно</span>', '>Tezliklə əlçatan olacaq</span>'),
 ('<li>Official certificate registration for this course will open soon.</li>',
  '<li>Регистрация официального сертификата по этому курсу скоро откроется.</li>',
  '<li>Bu kurs üzrə rəsmi sertifikatın qeydiyyatı tezliklə açılacaq.</li>'),
]

# paid Internal Auditor courses: these replace the free-course rows about the $20 certificate
PRO_ROWS = [
 ('Course __CODE__ · __NS__ slides in __NP__ parts · final exam of 20 questions, pass mark 80% · course and exam free · numbered, verifiable certificate after registration (USD 88, includes the manual and presentation).',
  'Курс __CODE__ · __NS__ слайдов в __NP__ частях · итоговый экзамен из 20 вопросов, проходной балл 80% · курс и экзамен бесплатны · проверяемый сертификат с номером после регистрации (88 USD, включая руководство и презентацию).',
  'Kurs __CODE__ · __NP__ hissədə __NS__ slayd · 20 suallıq yekun imtahan, keçid balı 80% · kurs və imtahan pulsuzdur · qeydiyyatdan sonra nömrəli, yoxlanıla bilən sertifikat (88 USD, vəsait və təqdimat daxildir).'),
 ('<li>Press <b>Pay $88: certificate, manual and presentation</b> and pay USD 88 by card (Visa, Mastercard). The price includes the course manual and presentation, which you can download after payment.</li>',
  '<li>Нажмите <b>Оплатить $88: сертификат, руководство и презентация</b> и оплатите 88 USD картой (Visa, Mastercard). В цену входят руководство курса и презентация (на английском языке), которые можно скачать после оплаты.</li>',
  '<li><b>$88 ödə: sertifikat, vəsait və təqdimat</b> düyməsini basın və kartla (Visa, Mastercard) 88 USD ödəyin. Qiymətə ödənişdən sonra yükləyə biləcəyiniz kurs vəsaiti və təqdimat (ingilis dilində) daxildir.</li>'),
 ('>Pay $88: certificate, manual and presentation</a>', '>Оплатить $88: сертификат, руководство и презентация</a>', '>$88 ödə: sertifikat, vəsait və təqdimat</a>'),
 ('This certificate confirms completion of the QHSE Expert Internal Auditor professional course. It is not a Lead Auditor qualification. It is valid only after paid registration; registered numbers can be checked at qhseexpert.com/verify. It does not replace training, licences or permits required by law. The fee is paid under the <a href="/terms/training/">Training Terms</a> you accepted before the exam.',
  'Этот сертификат подтверждает прохождение профессионального курса QHSE Expert «Внутренний аудитор». Он не является квалификацией Lead Auditor. Он действителен только после оплаченной регистрации; зарегистрированные номера можно проверить на qhseexpert.com/verify. Он не заменяет обучение, лицензии и допуски, которые требует закон. Взнос оплачивается на условиях <a href="/terms/training/#ru">Условий обучения</a>, с которыми вы согласились перед экзаменом.',
  'Bu sertifikat QHSE Expert "Daxili auditor" peşəkar kursunun başa çatdırıldığını təsdiq edir. O, Lead Auditor ixtisası deyil. Yalnız ödənişli qeydiyyatdan sonra qüvvədədir; qeydiyyatdan keçmiş nömrələri qhseexpert.com/verify ünvanında yoxlamaq olar. O, qanunun tələb etdiyi təlimi, lisenziyaları və icazələri əvəz etmir. Haqq imtahandan əvvəl qəbul etdiyiniz <a href="/terms/training/#az">Təlim şərtləri</a> əsasında ödənilir.'),
]

def apply_ui(t, lang, soon=False, pro=False):
    i = {'ru': 1, 'az': 2}[lang]
    rows = ROWS + (SOON_ROWS if soon else [])
    if pro:
        rows = PRO_ROWS + [r for r in rows if not any(k in r[0] for k in ('($20)', 'Pay $20', 'awareness course'))]
    for r in rows:
        if r[0] not in t:
            if soon and 'Pay $20' in r[0]: continue   # replaced by the disabled certificate button
            raise ValueError('i18n: English string not found in template: ' + r[0][:70])
        t = t.replace(r[0], r[i])
    return t

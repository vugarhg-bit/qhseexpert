/* QHSE Expert — the exam is drawn and marked on the server, so the answers are not in the page. */
(function(){
  var API = "https://qhse-certs.vugarhg.workers.dev";
  var T = {
    en:{wait:"Loading…", net:"The exam server could not be reached. Check your connection and try again.", att:"You have used both attempts. Contact QHSE Expert to arrange a new attempt.", gone:"This exam session has expired. Reload the page to start again.", pay:"Payment could not be started. Please try again or write to info@qhseexpert.com."},
    az:{wait:"Yüklənir…", net:"İmtahan serverinə qoşulmaq mümkün olmadı. İnternet bağlantısını yoxlayıb yenidən cəhd edin.", att:"Hər iki cəhddən istifadə etmisiniz. Yeni cəhd üçün QHSE Expert ilə əlaqə saxlayın.", gone:"İmtahan sessiyasının vaxtı bitib. Yenidən başlamaq üçün səhifəni yeniləyin.", pay:"Ödənişi başlatmaq mümkün olmadı. Yenidən cəhd edin və ya info@qhseexpert.com ünvanına yazın."},
    ru:{wait:"Загрузка…", net:"Не удалось связаться с сервером экзамена. Проверьте соединение и попробуйте снова.", att:"Вы использовали обе попытки. Свяжитесь с QHSE Expert, чтобы получить новую.", gone:"Время сессии экзамена истекло. Обновите страницу, чтобы начать заново.", pay:"Не удалось начать оплату. Попробуйте снова или напишите на info@qhseexpert.com."}
  }[(document.documentElement.lang || "en").slice(0,2)] || null;
  var lang = (document.documentElement.lang || "en").slice(0,2);
  var slug = location.pathname.split("/training/")[1]; slug = slug ? slug.split("/")[0] : "";
  var sid = "";
  function post(path, body){
    return fetch(API + path, {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)})
      .then(function(r){ return r.json().then(function(d){ if (!r.ok) { var e = new Error(d.error); e.code = r.status; throw e; } return d; }); });
  }
  function say(e){ return e.code === 429 ? T.att : e.code === 410 ? T.gone : T.net; }
  window.QEExam = {
    msg: T,
    start: function(who, button, msg){
      var label = button.textContent; button.disabled = true; button.textContent = T.wait;
      return post("/exam/start", Object.assign({slug:slug, lang:lang}, who))
        .then(function(d){ sid = d.sid; msg.textContent = ""; return d.questions; })
        .catch(function(e){ msg.textContent = say(e); return null; })
        .then(function(q){ button.disabled = false; button.textContent = label; return q; });
    },
    submit: function(answers, button){
      button.disabled = true;
      return post("/exam/submit", {sid:sid, answers:answers})
        .catch(function(e){ alert(say(e)); button.disabled = false; return null; });
    }
  };
})();

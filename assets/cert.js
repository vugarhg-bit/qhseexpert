/* QHSE Expert certificate renderer — shared by course pages (preview) and /verify (official).
   QECert.html({course, code, name, company, pct, date, id, registered}) -> HTML string
   Needs nothing else; QR code drawn with qrcode-generator if loaded (window.qrcode). */
(function () {
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var css = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Great+Vibes&display=swap');
.qc{--ink:#0B0C0E;--gold:#B8913E;--gold2:#E2C27A;--acc:#FF5B1F;position:relative;width:100%;max-width:1060px;aspect-ratio:1.414;margin:18px auto;background:#FFFDF8;color:var(--ink);font-family:Manrope,Inter,system-ui,sans-serif;container-type:inline-size;overflow:hidden;box-shadow:0 18px 50px rgba(11,12,14,.18)}
.qc *{box-sizing:border-box}
.qc .bg{position:absolute;inset:0;width:100%;height:100%}
.qc .in{position:absolute;inset:6% 8% 10.5%;display:flex;flex-direction:column;align-items:center;text-align:center}
.qc .brand{display:flex;align-items:center;gap:1.2cqw;font:800 1.45cqw/1 Manrope,sans-serif;letter-spacing:.32em;text-transform:uppercase}
.qc .brand i{width:3.2cqw;height:3.2cqw;border-radius:50%;background:var(--acc);display:grid;place-items:center}
.qc .brand i svg{width:58%;height:58%}
.qc .t1{margin-top:2.6cqw;font:700 6.2cqw/1 'Cormorant Garamond',Georgia,serif;letter-spacing:.14em;text-transform:uppercase}
.qc .t2{margin-top:.8cqw;font:800 1.35cqw/1 Manrope,sans-serif;letter-spacing:.5em;text-transform:uppercase;color:var(--gold)}
.qc .rule{display:flex;align-items:center;gap:1.2cqw;margin:1.8cqw 0 1.2cqw;color:var(--gold)}
.qc .rule:before,.qc .rule:after{content:"";width:13cqw;height:1px;background:linear-gradient(90deg,transparent,var(--gold))}
.qc .rule:after{transform:scaleX(-1)}
.qc .rule b{width:.8cqw;height:.8cqw;transform:rotate(45deg);background:var(--gold)}
.qc .s{font:500 1.55cqw/1.4 Manrope,sans-serif;color:#4a4c52}
.qc .name{margin:.6cqw 0 .4cqw;font:italic 600 5.4cqw/1.1 'Cormorant Garamond',Georgia,serif;color:var(--ink);padding:0 4cqw .6cqw;border-bottom:1.5px solid var(--gold);min-width:52%}
.qc .co{font:600 1.35cqw Manrope,sans-serif;color:#6b6d73;margin-top:.4cqw}
.qc .course{margin:.5cqw 0;font:700 2.9cqw/1.15 'Cormorant Garamond',Georgia,serif;color:var(--ink)}
.qc .meta{margin-top:auto;width:100%;display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:2cqw}
.qc .sig{text-align:center}
.qc .sig .hand{height:6.6cqw;margin-bottom:.2cqw;display:flex;justify-content:center;align-items:flex-end}.qc .sig .hand img{height:100%;width:auto;display:block}
.qc .sig .ln{border-top:1px solid var(--ink);padding-top:.6cqw;font:700 1.2cqw/1.35 Manrope,sans-serif}
.qc .sig .ln span{display:block;font-weight:500;color:#6b6d73;font-size:1.05cqw}
.qc .seal{width:11cqw;height:11cqw;position:relative}
.qc .det{display:flex;align-items:flex-end;justify-content:flex-end;gap:1.4cqw;text-align:left}
.qc .det dl{margin:0;display:grid;grid-template-columns:auto auto;gap:.25cqw 1cqw;font-size:1.08cqw;line-height:1.3}
.qc .det dt{color:#8a8c92;font-weight:600;text-transform:uppercase;letter-spacing:.08em;font-size:.9cqw;align-self:center}
.qc .det dd{margin:0;font-weight:800}
.qc .qr{width:7.6cqw;height:7.6cqw;background:#fff;padding:.4cqw;border:1px solid #e6dcc4}
.qc .qr svg,.qc .qr img{width:100%;height:100%;display:block}
.qc .foot{position:absolute;left:0;right:0;bottom:8.2%;text-align:center;font:500 .95cqw Manrope,sans-serif;color:#8a8c92;letter-spacing:.04em}
.qc .qcok{color:#178a6b}
.qc.unreg .wm{position:absolute;inset:-20%;z-index:5;pointer-events:none;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:3cqw 5cqw;transform:rotate(-24deg)}
.qc.unreg .wm span{font:800 2.3cqw Manrope,sans-serif;letter-spacing:.14em;color:rgba(214,69,69,.3);white-space:nowrap}
`;
  if (!document.getElementById("qc-css")) { var st = document.createElement("style"); st.id = "qc-css"; st.textContent = css; document.head.appendChild(st); }

  function border() {
    // guilloche-like border + corner ornaments, drawn in SVG (viewBox 1414 x 1000)
    var waves = "";
    for (var k = 0; k < 3; k++) {
      var d = "M", n = 120;
      for (var i = 0; i <= n; i++) { var x = 40 + i * (1334 / n), y = 40 + 9 * Math.sin(i * 0.9 + k * 2.1); d += (i ? " L" : "") + x.toFixed(1) + " " + y.toFixed(1); }
      waves += '<path d="' + d + '" />' + '<path transform="translate(0 920)" d="' + d + '" />';
      var dv = "M", m = 85;
      for (var j = 0; j <= m; j++) { var yy = 40 + j * (920 / m), xx = 40 + 9 * Math.sin(j * 0.9 + k * 2.1); dv += (j ? " L" : "") + xx.toFixed(1) + " " + yy.toFixed(1); }
      waves += '<path d="' + dv + '" />' + '<path transform="translate(1334 0)" d="' + dv + '" />';
    }
    var corner = '<g fill="none" stroke="#B8913E" stroke-width="2"><path d="M0 70 C0 30 30 0 70 0"/><path d="M0 46 C0 20 20 0 46 0"/><circle cx="22" cy="22" r="6" fill="#B8913E"/></g>';
    var dots = "";
    for (var a = 0; a < 2; a++) for (var b = 0; b < 2; b++) {
      var tx = a ? 1414 - 62 : 62, ty = b ? 1000 - 62 : 62, sx = a ? -1 : 1, sy = b ? -1 : 1;
      dots += '<g transform="translate(' + tx + ' ' + ty + ') scale(' + sx + ' ' + sy + ')">' + corner + "</g>";
    }
    return '<svg class="bg" viewBox="0 0 1414 1000" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs><pattern id="qcdots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="1" fill="#B8913E" opacity=".13"/></pattern>' +
      '<radialGradient id="qcglow" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#FBF5E8"/></radialGradient></defs>' +
      '<rect width="1414" height="1000" fill="url(#qcglow)"/><rect width="1414" height="1000" fill="url(#qcdots)"/>' +
      '<rect x="14" y="14" width="1386" height="972" fill="none" stroke="#0B0C0E" stroke-width="16"/>' +
      '<g fill="none" stroke="#B8913E" stroke-width="1.1" opacity=".75">' + waves + "</g>" +
      '<rect x="60" y="60" width="1294" height="880" fill="none" stroke="#B8913E" stroke-width="2"/>' +
      '<rect x="68" y="68" width="1278" height="864" fill="none" stroke="#B8913E" stroke-width=".8"/>' +
      '<path d="M0 0h150L0 150z" fill="#FF5B1F" opacity=".95"/><path d="M1414 1000h-150l150-150z" fill="#FF5B1F" opacity=".95"/>' +
      dots + "</svg>";
  }

  function seal(registered) {
    var txt = registered ? "QHSE EXPERT · REGISTERED CERTIFICATE · " : "QHSE EXPERT · CERTIFICATE PREVIEW · ";
    var rays = "";
    for (var i = 0; i < 36; i++) rays += '<path transform="rotate(' + (i * 10) + ' 100 100)" d="M100 4 L106 22 L94 22 Z"/>';
    return '<svg class="seal" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="qcarc" d="M100 100 m-62 0 a62 62 0 1 1 124 0 a62 62 0 1 1 -124 0"/>' +
      '<linearGradient id="qcg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9CD86"/><stop offset=".5" stop-color="#B8913E"/><stop offset="1" stop-color="#8C6A22"/></linearGradient></defs>' +
      '<path d="M70 150 L52 200 L74 188 L86 200 L96 156Z M130 150 L148 200 L126 188 L114 200 L104 156Z" fill="#FF5B1F"/>' +
      '<g fill="url(#qcg)">' + rays + '</g><circle cx="100" cy="100" r="80" fill="url(#qcg)"/>' +
      '<circle cx="100" cy="100" r="72" fill="none" stroke="#FFF6DE" stroke-width="1.5"/><circle cx="100" cy="100" r="50" fill="#0B0C0E"/>' +
      '<text font-family="Manrope,sans-serif" font-weight="800" font-size="11.5" letter-spacing="2.2" fill="#FFF6DE"><textPath href="#qcarc">' + txt + txt.slice(0, 12) + "</textPath></text>" +
      '<path d="M100 70 l26 9v18c0 17-11 27-26 31-15-4-26-14-26-31V79z" fill="#FF5B1F"/><path d="M89 99 l8 8 15-16" fill="none" stroke="#0B0C0E" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function qr(url) {
    if (window.qrcode) { try { var q = window.qrcode(0, "M"); q.addData(url); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); } catch (e) {} }
    return "";
  }

  var TX = {
    ru: { cert: "Сертификат", of: "о прохождении курса", certify: "Настоящим подтверждается, что", done: "успешно прошёл(-ла) онлайн-курс", passed: "и сдал(-а) итоговый экзамен", score: "с результатом", course: "Курс", date: "Дата", no: "Сертификат №", status: "Статус", reg: "✓ Зарегистрирован", unreg: "Не зарегистрирован", wm: "НЕ ЗАРЕГИСТРИРОВАН · ПРОБНЫЙ ВАРИАНТ", foot: "Проверьте сертификат на qhseexpert.com/verify · Сертификат о прохождении ознакомительного курса QHSE Expert, не является аккредитованной квалификацией" },
    az: { cert: "Sertifikat", of: "kursun başa çatdırılması haqqında", certify: "Bu sənəd təsdiq edir ki,", done: "onlayn təlim kursunu uğurla başa vurub", passed: "və yekun imtahanı keçib", score: "nəticə ilə", course: "Kurs", date: "Tarix", no: "Sertifikat №", status: "Status", reg: "✓ Qeydiyyatdan keçib", unreg: "Qeydiyyatdan keçməyib", wm: "QEYDİYYATSIZ · İLKİN GÖRÜNÜŞ", foot: "Sertifikatı qhseexpert.com/verify ünvanında yoxlayın · QHSE Expert maarifləndirmə kursunun tamamlanması sertifikatı, akkreditasiya olunmuş ixtisas deyil" }
  };
  window.QECert = {
    html: function (o) {
      var X = TX[o.lang];
      var url = "https://qhseexpert.com/verify/?id=" + encodeURIComponent(o.id);
      var wm = o.registered ? "" : '<div class="wm" aria-hidden="true">' + Array(40).fill("<span>" + (X ? X.wm : "NOT REGISTERED · PREVIEW") + "</span>").join("") + "</div>";
      var logo = '<svg viewBox="0 0 24 24" fill="none" stroke="#0B0C0E" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 12 4 4 8-8"/></svg>';
      var q = qr(url);
      return '<div class="qc' + (o.registered ? "" : " unreg") + '">' + border() + '<div class="in">' +
        '<div class="brand"><i>' + logo + "</i>QHSE Expert</div>" +
        '<div class="t1">' + (X ? X.cert : "Certificate") + '</div><div class="t2">' + (X ? X.of : "of Completion") + '</div>' +
        '<div class="rule"><b></b></div>' +
        '<div class="s">' + (X ? X.certify : "This is to certify that") + '</div>' +
        '<div class="name">' + esc(o.name) + "</div>" +
        (o.company ? '<div class="co">' + esc(o.company) + "</div>" : "") +
        '<div class="s" style="margin-top:1.2cqw">' + (X ? X.done : "has successfully completed the online training course") + '</div>' +
        '<div class="course">' + esc(o.course) + "</div>" +
        '<div class="s">' + (X ? X.passed : "and passed the final examination") + (o.pct ? " " + (X ? X.score : "with a score of") + " <b>" + esc(o.pct) + "</b>" : "") + ".</div>" +
        '<div class="meta"><div class="sig"><div class="hand"><img src="/assets/signature.png" alt="Signature of Vugar Hasanov"></div><div class="ln">Vugar Hasanov<span>ISO 9001 &amp; ISO 45001 Lead Auditor · QHSE Expert</span></div></div>' +
        seal(o.registered) +
        '<div class="det"><dl><dt>' + (X ? X.course : "Course") + '</dt><dd>' + esc(o.code || "") + "</dd><dt>" + (X ? X.date : "Date") + "</dt><dd>" + esc(o.date) + "</dd><dt>" + (X ? X.no : "Certificate No.") + "</dt><dd>" + esc(o.id) + "</dd><dt>" + (X ? X.status : "Status") + "</dt><dd>" +
        (o.registered ? '<span class="qcok">' + (X ? X.reg : "✓ Registered") + '</span>' : '<span style="color:#d64545">' + (X ? X.unreg : "Not registered") + '</span>') + "</dd></dl>" +
        (q ? '<div class="qr">' + q + "</div>" : "") + "</div></div></div>" +
        '<div class="foot">' + (X ? X.foot : "Verify this certificate at qhseexpert.com/verify · Certificate of Completion of a QHSE Expert awareness course, not an accredited qualification") + '</div>' +
        wm + "</div>";
    }
  };
})();

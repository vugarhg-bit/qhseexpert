// Extra content for the kit pages: free previews of the kit's documents and buyer questions.
// Every answer follows /terms/ (sections 3 and 4); change both together.
const PREVIEWS = require("./previews.json");
// only documents that are in the sold archive; tools/check-site.py checks the pages against this list
const IN_KITS = new Set(require("./kit-previews.json"));
const H = {
  en: { prev: "Free previews of documents in this kit", show: n => `Show all ${n} previews (PDF)`, faq: "Questions before you buy" },
  az: { prev: "Bu dəstin sənədlərinin pulsuz nümunələri", show: n => `Bütün ${n} nümunəni göstər (PDF)`, faq: "Almazdan əvvəl suallar" },
  ru: { prev: "Бесплатные превью документов из комплекта", show: n => `Показать все превью: ${n} (PDF)`, faq: "Вопросы перед покупкой" }
};
const FAQ = {
  en: [["Can we edit the documents?", "Yes. The templates are starting points: adapt them to your organization, legal requirements and the standard you follow."],
    ["How do we receive the files?", "Payment by card is processed by Polar. Digital files are delivered immediately or shortly after payment."],
    ["Does buying the kit make us certified?", "No. A template does not by itself make you compliant or certified. You implement the system and a certification body audits it."],
    ["Who may use the files?", "You may use and edit them within your own organization. You may not resell, share or publish them as your own product."],
    ["What if a file is defective or not delivered?", "Write to info@qhseexpert.com and we will fix it or refund you."]],
  az: [["Sənədləri redaktə edə bilərik?", "Bəli. Şablonlar başlanğıc nöqtəsidir: onları təşkilatınıza, hüquqi tələblərə və tətbiq etdiyiniz standarta uyğunlaşdırın."],
    ["Faylları necə alırıq?", "Kartla ödəniş Polar vasitəsilə aparılır. Rəqəmsal fayllar ödənişdən dərhal və ya qısa müddət sonra çatdırılır."],
    ["Dəsti almaq bizi sertifikatlı edirmi?", "Xeyr. Şablon öz-özlüyündə uyğunluq və ya sertifikat vermir. Sistemi siz tətbiq edirsiniz, sertifikatlaşdırma orqanı isə audit aparır."],
    ["Faylları kim istifadə edə bilər?", "Onları yalnız öz təşkilatınız daxilində istifadə və redaktə edə bilərsiniz. Yenidən satmaq, paylaşmaq və ya öz məhsulunuz kimi dərc etmək olmaz."],
    ["Fayl qüsurlu olsa və ya çatdırılmasa?", "info@qhseexpert.com ünvanına yazın, biz problemi həll edəcəyik və ya pulu qaytaracağıq."]],
  ru: [["Можно ли редактировать документы?", "Да. Шаблоны — это основа: адаптируйте их под свою организацию, требования законодательства и ваш стандарт."],
    ["Как мы получим файлы?", "Оплату картой принимает Polar. Цифровые файлы доставляются сразу или вскоре после оплаты."],
    ["Получим ли мы сертификат, купив комплект?", "Нет. Шаблон сам по себе не даёт соответствия или сертификации: систему внедряете вы, а аудит проводит орган по сертификации."],
    ["Кто может пользоваться файлами?", "Их можно использовать и редактировать внутри вашей организации. Перепродавать, передавать или публиковать как свой продукт нельзя."],
    ["Что, если файл с дефектом или не пришёл?", "Напишите на info@qhseexpert.com — исправим или вернём деньги."]]
};
module.exports = (kitName, lang, esc) => {
  const prefixes = /^ISO 9001/.test(kitName) ? ["QMS"] : /^ISO 45001/.test(kitName) ? ["HSE"] : /^QAQC/.test(kitName) ? ["QAQC"] : ["QMS", "HSE", "QAQC"];
  const list = PREVIEWS.filter(d => IN_KITS.has(d.file) && prefixes.includes(d.code.split("-")[0]) && (lang === "az" || !d.az));
  const h = H[lang];
  const previews = list.length ? `<h2 class="dp-h">${h.prev}</h2><details class="dp-prev"><summary>${h.show(list.length)}</summary><ul>${list.map(d => `<li><a href="/samples/${esc(d.file)}">${esc(d.code)} · ${esc(d.title)}</a></li>`).join("")}</ul></details>` : "";
  const faq = `<h2 class="dp-h">${h.faq}</h2>${FAQ[lang].map(([q, a]) => `<div class="dp-faq"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join("")}`;
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ[lang].map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return { html: `<style>.dp-prev summary{cursor:pointer;font-weight:700;padding:10px 0}.dp-prev ul{columns:2 320px;padding-left:18px}.dp-prev li{break-inside:avoid;margin:0 0 6px}.dp-faq h3{margin:14px 0 4px;font-size:1.05rem}.dp-faq p{margin:0}</style>${previews}${faq}`, ld };
};

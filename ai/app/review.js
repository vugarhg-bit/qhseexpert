// Document Review (Pro): file reading in the browser, on-screen result and Word / Excel / PDF export.
import {wordKit} from "./dc.js?v=7";
import {AU_PROFILES} from "./audit.js?v=6";
import {CRITERIA,PRIORITY,STATUS,refreshReview,pageFrame} from "./review-core.js?v=2";
export {refreshReview};
const S=v=>v===null||v===undefined?"":Array.isArray(v)?v.map(S).join("\n"):String(v),arr=v=>Array.isArray(v)?v.filter(x=>typeof x==="object"||S(x).trim()):S(v).trim()?[S(v)]:[];
let current=null;
export async function readFile(file){
 const n=file.name.toLowerCase(),buf=await file.arrayBuffer();let text="";
 if(n.endsWith(".docx")){const m=await import("https://esm.sh/mammoth@1.9.0");text=((m.default||m).extractRawText?await (m.default||m).extractRawText({arrayBuffer:buf}):{value:""}).value||"";try{const Z=await import("https://esm.sh/pizzip@3.1.7"),z=new (Z.default||Z)(buf);text=pageFrame(z.file(/^word\/(header|footer)\d*\.xml$/).map(f=>f.asText()))+text}catch(x){console.warn("page header not read",x)}}
 else if(n.endsWith(".pdf")){const p=await import("https://esm.sh/pdfjs-dist@4.10.38");p.GlobalWorkerOptions.workerSrc="https://esm.sh/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";const pdf=await p.getDocument({data:buf}).promise;for(let i=1;i<=Math.min(pdf.numPages,200)&&text.length<120000;i++){const c=await(await pdf.getPage(i)).getTextContent();let y=null;for(const t of c.items){const ny=t.transform?Math.round(t.transform[5]):null;text+=(y!==null&&ny!==null&&Math.abs(ny-y)>3?"\n":" ")+t.str;if(ny!==null)y=ny}text+="\n\n"}}
 else if(n.endsWith(".xlsx")){const E=await import("https://esm.sh/exceljs@4.4.0"),wb=new (E.default||E).Workbook();await wb.xlsx.load(buf);wb.eachSheet(w=>{text+="\n["+w.name+"]\n";w.eachRow(r=>{const c=[];r.eachCell(x=>c.push(S(x.text).trim()));if(c.some(Boolean))text+=c.join(" | ")+"\n"})})}
 else if(/\.(txt|md|csv)$/.test(n))text=new TextDecoder().decode(buf);
 else if(n.endsWith(".doc")||n.endsWith(".xls"))throw Error("This is the old Office format. Open it and save it as .docx or .xlsx, then upload it again.");
 else throw Error("This file type is not supported. Use .docx, .pdf, .xlsx or .txt.");
 return text.replace(/[ \t]+/g," ").replace(/\n{3,}/g,"\n\n").trim();
}
const GUESS=[["Policy",/polic|политик|siyas/],["Risk assessment or JSA",/risk|jsa|hazid|риск/],["Method statement",/method|метод|ппр/],["Inspection and test plan",/\bitp\b|inspection.{0,5}test/],["Emergency plan",/emergenc|аварий|erp\b|fövqəl/],["HSE plan",/hse.{0,6}plan|план.{0,8}(от|безоп)/],["Quality plan",/quality.{0,6}plan|pqp/],["Work instruction",/instruction|инструкц|təlimat|\bwi\b/],["Management system manual",/manual|руководств/],["Audit report or checklist",/audit|аудит|checklist/],["Register or log",/regist|реестр|журнал|\blog\b/],["Job description",/job.?desc|должност/],["Procedure",/proced|процедур|prosedur|\bsop\b/],["Form or record",/form|форма|record/]];
export function initReviewForm(root){
 const q=s=>root.querySelector(s),msg=(t,bad)=>{q("#rv-status").textContent=t;q("#rv-status").style.color=bad?"#ffb4b4":""};
 const kind=q("#rv-kind"),ownKind=()=>q("#rv-kind-own-field").classList.toggle("hidden",kind.value!=="Other");kind.onchange=ownKind;
 q("#rv-industry").innerHTML='<option value="">Not specified</option>'+AU_PROFILES.map(p=>"<option>"+p[1]+"</option>").join("");
 root.querySelectorAll('[data-rv="against"]').forEach(e=>e.onchange=()=>q("#rv-req-field").classList.toggle("hidden",!root.querySelector('[value="Client or contract requirements"]').checked));
 q("#rv-paste").oninput=e=>{const t=e.target.value.trim();if(t){q("#rv-file").value="";current={name:"Pasted text",text:t,pasted:true};msg("Pasted: about "+t.split(/\s+/).length.toLocaleString("en-US")+" words. Choose the kind of document below.")}else if(current?.pasted){current=null;msg("Choose a file or paste the text.")}};
 q("#rv-file").onchange=async e=>{q("#rv-paste").value="";const f=e.target.files[0];current=null;if(!f)return msg("Choose a file.");if(f.size>15*1048576)return msg("The file is larger than 15 MB.",1);msg("Reading "+f.name+"…");
  try{const t=await readFile(f);if(e.target.files[0]!==f)return;if(t.replace(/\s/g,"").length<200)throw Error("Almost no text was found. A scanned PDF has no text inside; upload the Word file or a PDF exported from it.");current={name:f.name,text:t};const n=f.name.toLowerCase().replace(/[_-]+/g," "),g=GUESS.find(([,re])=>re.test(n));if(g){kind.value=g[0];ownKind()}const w=t.split(/\s+/).length;msg("Read: about "+w.toLocaleString("en-US")+" words."+(t.length>100000?" The file is long; the first part (about 100,000 characters) will be reviewed.":"")+(g?" Kind of document: "+g[0]+". Change it if it is wrong.":""))}catch(x){msg(x.message||"The file could not be read.",1)}};
}
export function collectReview(root){
 const q=s=>root.querySelector(s),v=g=>[...root.querySelectorAll('[data-rv="'+g+'"]:checked')].map(e=>e.value).join("; ");
 if(!current)throw Error("Choose a file or paste the text first.");if(!v("against"))throw Error("Choose at least one thing to check the document against.");
 const req=/Client or contract/.test(v("against"))?q("#rv-req").value.trim():"";if(/Client or contract/.test(v("against"))&&!req)throw Error("Paste the requirements of the client or contract, or untick this choice.");
 if(!q("#rv-consent").checked)throw Error("Please confirm that you may share this document.");
 return{project:current.name,review_file:current.name,review_text:current.text.slice(0,101000),review_kind:q("#rv-kind").value==="Other"&&q("#rv-kind-own").value.trim()||q("#rv-kind").value,review_readers:q("#rv-readers").value,review_industry:q("#rv-industry").value,review_depth:q("#rv-depth").value,review_language:q("#rv-lang").value,review_against:v("against"),review_requirements:req,review_focus:v("focus"),review_consent:"yes"};
}
const PC={Critical:"F4B6B6",High:"F9D3A8",Medium:"FBEFA8",Low:"DCEBF7"},SC={Done:"CDEBC8",Accepted:"DCEBF7",Rejected:"EEF1F4"},sc=n=>n>=4?"CDEBC8":n===3?"FBEFA8":"F4B6B6";
export const statusOptions=STATUS;
export const reviewTool={group:"priority",all:"All priorities",label:"Priority",find:"Find in findings",what:"finding",fields:["place","quote","problem","why","suggestion","reference","status"]};
export const reviewNewRow=(r,p)=>({no:"",priority:p||"Medium",place:"",quote:"",problem:"",why:"",suggestion:"",reference:"",status:"Open"});
export function renderReview(host,o){
 host.innerHTML="";if(!o||!Array.isArray(o.findings)||!o.criteria){host.classList.add("hidden");return}host.classList.remove("hidden");const r=o.result||{},el=(t,x,css)=>{const e=document.createElement(t);if(x!==undefined)e.textContent=x;if(css)e.style.cssText=css;return e};
 const box=t=>{const b=el("div",undefined,"background:#0b1c2e;border:1px solid #2b425b;border-radius:12px;padding:16px;margin:0 0 12px");b.append(el("h3",t,"margin:0 0 8px;font-size:16px;color:#eaf1f8"));host.append(b);return b},ul=(b,L)=>{const u=el("ul",undefined,"margin:0;padding-left:20px;display:grid;gap:7px");L.forEach(x=>u.append(el("li",S(x))));b.append(u)};
 const top=box("Quality of your document");top.append(el("div",r.score+" / 100","font-size:40px;font-weight:800;line-height:1.1;color:"+(r.score>=85?"#75e0c1":r.score>=65?"#ffe08a":"#ffb4b4")),el("div",S(r.verdict),"font-weight:700;margin:4px 0 8px"),el("p",S(o.summary),"margin:0 0 8px"),el("p",r.critical+" critical, "+r.high+" high, "+r.other+" other points; "+r.missing+" missing parts.","margin:0;font-size:13px;color:#b9cadb"));
 const c=box("Scores");for(const x of o.criteria){const d=el("div",undefined,"margin:0 0 10px");const h=el("div",undefined,"display:flex;justify-content:space-between;gap:10px;font-weight:700");h.append(el("span",x.name),el("span",x.score+" / 5","white-space:nowrap"));const b=el("div",undefined,"height:7px;border-radius:9px;background:#20364e;overflow:hidden;margin:4px 0"),i=el("i",undefined,"display:block;height:100%;width:"+x.score*20+"%;background:#"+sc(x.score));b.append(i);d.append(h,b,el("div",S(x.reason),"font-size:13px;color:#b9cadb"));c.append(d)}
 if(arr(o.strengths).length)ul(box("What is good"),arr(o.strengths));
 const must=o.findings.filter(f=>["Critical","High"].includes(f.priority)&&!["Done","Rejected"].includes(f.status));if(must.length)ul(box("Correct this first"),must.slice(0,7).map(f=>(S(f.place)?f.place+": ":"")+f.problem));
 if(arr(o.missing_content).length)ul(box("Missing parts"),o.missing_content.map(m=>S(m.what)+(S(m.why)?": "+m.why:"")));if(arr(o.next_steps).length)ul(box("Next steps"),arr(o.next_steps));
 host.append(el("p","All findings with ready wording are below and in the Word file. Mark each one as accepted, done or rejected.","margin:0 0 12px;color:#b9cadb"));
}
const FH=["No.","Priority","Place in the document","Problem","Why it matters","Ready wording or change","Reference","Status"],fr=f=>[f.no,f.priority,S(f.place)+(S(f.quote)?"\n“"+S(f.quote)+"”":""),f.problem,f.why,f.suggestion,f.reference,f.status].map(S),MH=["Missing part","Why it is needed","Proposed text"],mr=m=>[m.what,m.why,m.proposed_text].map(S),CH=["Criterion","Score","Reason"];
const top=o=>[["Document",S(o.document_title)],["File",S(o.file_name)],["What it is",S(o.what_it_is)],["Result",o.result.score+" / 100. "+o.result.verdict],["Summary",S(o.summary)],["Review basis",arr(o.review_basis)]].filter(x=>S(x[1]).trim()),tail=o=>[["Simplify",arr(o.simplify)],["Next steps",arr(o.next_steps).map((x,i)=>(i+1)+". "+x)],["Questions to you",arr(o.questions)],["Limits of this review",arr(o.limits)]].filter(x=>x[1].length);
export function buildReviewDocx(lib,o,accent="1F4E79"){
 const {W,cell,table,row,H,title,kv,head,doc}=wordKit(lib,accent),out=[title(S(o.title)),kv(top(o))];let n=0;
 const grid=(hs,w,rows,fill)=>table(w,[head(hs,w),...rows.map(r=>row(r.map((v,i)=>cell(v,w[i],{size:16,fill:fill&&fill(i,v,r)}))))]);
 out.push(H(++n+". Scores"),grid(CH,[6200,1600,14600],o.criteria.map(c=>[c.name,c.score+" / 5",S(c.reason)]),(i,v)=>i===1?sc(parseInt(v,10)):undefined));
 if(arr(o.strengths).length)out.push(H(++n+". What is good"),kv([["Keep",arr(o.strengths)]]));
 if(o.findings.length)out.push(H(++n+". Findings and corrections ("+o.findings.length+")"),grid(FH,[700,1300,3700,4000,3700,5900,1700,1400],o.findings.map(fr),(i,v)=>i===1?PC[v]:i===7?SC[v]:undefined));
 if(arr(o.missing_content).length)out.push(H(++n+". Missing parts with proposed text"),grid(MH,[4600,6000,11800],o.missing_content.map(mr)));
 out.push(H(++n+". What to do now"),kv(tail(o)));return doc(S(o.title),"Document quality review",out);
}
export function buildReviewXlsx(ExcelJS,o){
 const wb=new ExcelJS.Workbook();wb.creator="QHSE Expert";const safe=v=>{v=S(v);return/^[=+@]/.test(v)?"'"+v:v},solid=c=>({type:"pattern",pattern:"solid",fgColor:{argb:"FF"+c}});
 const add=(name,hs,ws,rows)=>{const w=wb.addWorksheet(name,{views:[{state:"frozen",ySplit:1}],pageSetup:{orientation:"landscape",paperSize:8,fitToPage:true,fitToWidth:1,fitToHeight:0}});w.columns=ws.map(width=>({width}));w.addRow(hs);rows.forEach(r=>w.addRow(r.map(v=>typeof v==="number"?v:safe(v))));w.eachRow((r,i)=>{r.alignment={vertical:"top",wrapText:true};if(i===1)r.eachCell(c=>{c.font={bold:true,color:{argb:"FFFFFFFF"}};c.fill=solid("1F4E79")})});return w};
 const f=add("Findings",FH,[6,11,34,46,46,64,20,13],o.findings.map(x=>{const r=fr(x);r[0]=Number(r[0]);return r})),n=o.findings.length+1;f.autoFilter={from:{row:1,column:1},to:{row:1,column:8}};for(let i=2;i<=n;i++){f.getCell(i,8).dataValidation={type:"list",allowBlank:false,formulae:['"'+STATUS.join(",")+'"']};const c=PC[S(f.getCell(i,2).value)];if(c)f.getCell(i,2).fill=solid(c)}
 add("Missing parts",MH,[40,60,90],(o.missing_content||[]).map(mr));add("Result",["Topic","Details"],[34,120],[...top(o),...o.criteria.map(c=>[c.name,c.score+" / 5. "+S(c.reason)]),["What is good",arr(o.strengths)],...tail(o)].map(([k,v])=>[k,S(v)]));return wb;
}
export function buildReviewPdf(heading,table,o){
 const two={columnStyles:{0:{cellWidth:48,fontStyle:"bold"}},fontSize:8.5},rgb=c=>[0,2,4].map(k=>parseInt(c.slice(k,k+2),16)),t=(v,c)=>c?{content:v,styles:{fillColor:rgb(c)}}:v;let n=0;
 table(["Review",""],top(o).map(([k,v])=>[k,S(v)]),two);heading(++n+". Scores");table(CH,o.criteria.map(c=>[c.name,t(c.score+" / 5",sc(c.score)),S(c.reason)]),{fontSize:8.5,columnStyles:{0:{cellWidth:80},1:{cellWidth:20}}});
 if(arr(o.strengths).length){heading(++n+". What is good");table(["Keep"],arr(o.strengths).map(x=>[S(x)]),{fontSize:8.5})}
 if(o.findings.length){heading(++n+". Findings and corrections ("+o.findings.length+")");table(FH,o.findings.map(f=>fr(f).map((v,i)=>i===1?t(v,PC[v]):i===7?t(v,SC[v]):v)),{fontSize:7.5,columnStyles:{0:{cellWidth:10},1:{cellWidth:20},2:{cellWidth:60},6:{cellWidth:26},7:{cellWidth:22}}})}
 if(arr(o.missing_content).length){heading(++n+". Missing parts with proposed text");table(MH,o.missing_content.map(mr),{fontSize:8,columnStyles:{0:{cellWidth:75},1:{cellWidth:100}}})}
 heading(++n+". What to do now");table(["Topic","Details"],tail(o).map(([k,v])=>[k,S(v)]),two);
}

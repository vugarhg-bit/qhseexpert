// Document Control Register: quick-start form and Word / Excel / PDF export.
import {refreshRegister} from "./dc-core.js";
export {refreshRegister};
export const DC_PACKS=[["Oil, gas and process",[["offshore_platform","Offshore platform: fabrication and installation","p","PM DC HS EV QA PU ST PS PI EL IN FS CN CO"],["offshore_brownfield","Offshore topside modification (brownfield)","p","PM DC HS QA PU EN ST PS PI EL IN CN CO"],["onshore_pipeline","Onshore pipeline construction","p","PM DC HS EV QA PU PI EL CN CO"],["subsea_pipeline","Subsea pipeline and structures","p","PM DC HS EV QA PU ST PI CN CO"],["storage_tanks","Storage tanks and tank farm","p","PM DC HS EV QA PU CV PI ME EL IN FS CN CO"],["process_plant_epc","Refinery or petrochemical unit (EPC)","p","PM DC HS EV QA PU CV ST PS PI ME EL IN FS CN CO OP"],["plant_turnaround","Plant shutdown / turnaround","p","PM DC HS EV QA PU PS CN CO"],["well_services","Drilling and well services","p","PM DC HS EV QA PU ME OP HR"],["compressor_station","Gas compressor or metering station","p","PM DC HS EV QA PU CV PS PI ME EL IN FS CN CO"],["fpso_vessel","FPSO or vessel conversion / refit","p","PM DC HS EV QA PU ST PS PI ME EL IN FS CO"],["decommissioning","Decommissioning and removal of a facility","p","PM DC HS EV QA PU ST PS CN"],["fuel_station","Fuel station or LPG filling facility","p","PM DC HS EV QA PU CV PI ME EL IN FS CN CO OP"]]],
["Power and energy",[["substation","Electrical substation","p","PM DC HS EV QA PU CV ST EL IN FS CN CO"],["power_plant","Thermal power plant","p","PM DC HS EV QA PU CV ST PS PI ME EL IN FS CN CO"],["solar_pv","Solar PV plant","p","PM DC HS EV QA PU CV ST EL CN CO"],["wind_farm","Wind farm","p","PM DC HS EV QA PU CV ST EL CN CO"],["overhead_line","Overhead transmission line","p","PM DC HS EV QA PU CV ST EL CN CO"],["cable_project","Underground power cable installation","p","PM DC HS EV QA PU EL CN CO"],["battery_storage","Battery energy storage system","p","PM DC HS EV QA PU CV EL IN FS CN CO"]]],
["Buildings and industrial",[["commercial_building","Commercial or office building","p","PM DC HS EV QA PU CV ST AR ME EL FS HV CN CO"],["residential","Residential complex","p","PM DC HS EV QA PU CV ST AR ME EL FS CN CO"],["hospital","Hospital or clinic","p","PM DC HS EV QA PU CV ST AR ME EL FS HV CN CO"],["factory_building","Industrial factory building","p","PM DC HS EV QA PU CV ST AR ME EL FS HV CN CO"],["warehouse_build","Warehouse or logistics centre","p","PM DC HS EV QA PU CV ST AR ME EL FS CN CO OP"],["fit_out","Interior fit-out and refurbishment","p","PM DC HS QA PU AR ME EL FS HV CN"],["data_centre","Data centre","p","PM DC HS EV QA PU CV ST AR EL IN FS HV CN CO OP"],["mep_package","MEP package contractor","p","PM DC HS QA PU ME EL FS HV CO"],["fire_protection","Fire protection and alarm package","p","PM DC HS QA PU FS CO"]]],
["Infrastructure",[["road_construction","Road or highway construction","p","PM DC HS EV QA PU CV CN"],["bridge","Bridge or overpass","p","PM DC HS EV QA PU CV ST CN"],["railway","Railway track and systems","p","PM DC HS EV QA PU CV EL IN CN CO"],["tunnel","Tunnel or underground works","p","PM DC HS EV QA PU CV EL FS HV CN"],["water_treatment","Water or wastewater treatment plant","p","PM DC HS EV QA PU CV ST PS PI ME EL IN CN CO OP"],["utility_network","Water, sewer or gas utility network","p","PM DC HS EV QA PU CV CN"],["port_marine","Port, jetty or marine works","p","PM DC HS EV QA PU CV ST EL CN"],["airport","Airport or airside works","p","PM DC HS EV QA PU CV EL FS CN CO"],["mining","Mine or quarry development","p","PM DC HS EV QA PU CN OP HR"],["demolition_project","Demolition project","p","PM DC HS EV QA PU ST EL CN"],["remediation","Environmental remediation","p","PM DC HS EV QA CN"]]],
["Fabrication and supply",[["steel_fabrication","Steel structure fabrication (EN 1090)","p","PM DC HS QA PU ST CN"],["pipe_spool_shop","Pipe spool fabrication workshop","p","DC HS QA PU PI"],["pressure_vessel","Pressure vessel fabrication","p","DC HS QA PU ME"],["equipment_package","Equipment package supplier (vendor documents)","p","PM DC QA PU ME EL CN OP"],["panel_manufacturing","Electrical panel manufacturing (IEC 61439)","p","DC QA PU EL"]]],
["Services and contracts",[["om_contract","Operation and maintenance contract","p","PM DC HS EV PU OP HR"],["facility_management","Facility management services","p","PM DC HS EV PU OP HR"],["inspection_services","Inspection and NDT services contract","p","PM DC HS QA HR"],["scaffolding_contract","Scaffolding contractor package","p","PM DC HS QA ST CN HR"],["lifting_contract","Lifting and crane services","p","PM DC HS QA CN HR"],["transport_logistics","Transport and logistics contract","p","PM DC HS EV PU OP HR"],["catering_camp","Camp and catering services","p","PM DC HS EV PU OP HR"],["engineering_design","Engineering design services","p","PM DC EN"],["software_project","Software or IT implementation","p","PM DC IT"],["tender_package","Tender / prequalification package","p","PM DC HS QA PU"]]],
["Management systems",[["iso_9001","ISO 9001 quality management system","c","MS QM"],["iso_45001","ISO 45001 health and safety management system","c","HS MS"],["iso_14001","ISO 14001 environmental management system","c","EV MS"],["integrated_ims","Integrated system (ISO 9001 + 14001 + 45001)","c","HS EV MS QM"],["iso_17025","ISO/IEC 17025 testing or calibration laboratory","c","MS LB"],["iso_17020","ISO/IEC 17020 inspection body","c","MS LB"],["iso_22000","ISO 22000 / HACCP food safety system","c","MS FD"],["iso_27001","ISO/IEC 27001 information security system","c","IT MS"],["iso_50001","ISO 50001 energy management system","c","EV MS"],["iso_22301","ISO 22301 business continuity system","c","MS BC"],["iso_3834","ISO 3834 welding quality system","c","QA MS"],["fpc_en1090","EN 1090 factory production control system","c","QA MS"],["training_centre","Training provider or training centre","c","MS TR"]]],
["Company systems by industry",[["construction_company","Construction company QHSE system","c","HS EV MS QM"],["manufacturing_company","Manufacturing company QHSE system","c","HS MS QM"],["logistics_company","Transport or logistics company system","c","HS OP MS"],["oilfield_service_company","Oilfield service company QHSE system","c","HS EV OP MS QM"],["clinic_quality","Clinic or medical service quality system","c","EV MS QM"]]]];
export const DC_DISC={"PM":"Project management","DC":"Document control","HS":"Health and safety","EV":"Environment","QA":"Quality assurance and control","PU":"Procurement and subcontracts","EN":"Engineering, general","CV":"Civil","ST":"Structural","AR":"Architectural","PS":"Process and process safety","PI":"Piping and pipelines","ME":"Mechanical","EL":"Electrical","IN":"Instrumentation and control","FS":"Fire protection","HV":"HVAC","CN":"Construction","CO":"Commissioning","OP":"Operations","HR":"Human resources","IT":"Information technology","MS":"Management system","QM":"Quality management","LB":"Laboratory and inspection","FD":"Food safety","BC":"Business continuity","TR":"Training"};

const S=v=>v===null||v===undefined?"":Array.isArray(v)?v.map(S).join("\n"):String(v);
const arr=v=>Array.isArray(v)?v.filter(x=>S(x).trim()):S(v).trim()?[S(v)]:[];
export function initDcForm(root){
 const q=s=>root.querySelector(s),sel=q("#dc-pack");
 sel.innerHTML=DC_PACKS.map(([g,ps])=>'<optgroup label="'+g+'">'+ps.map(([id,n])=>'<option value="'+id+'">'+n+"</option>").join("")+"</optgroup>").join("")+'<option value="">Other: I will choose disciplines or paste my list</option>';
 const byId=Object.fromEntries(DC_PACKS.flatMap(([,ps])=>ps.map(p=>[p[0],p])));
 const chips=q("#dc-disc");let last="";
 const draw=()=>{const p=byId[sel.value],codes=p?p[3].split(" "):["PM","DC","HS","EV","QA","PU","CV","ST","PS","PI","ME","EL","IN","CN","CO"];
  chips.innerHTML=codes.map(c=>'<label class="chip"><input type="checkbox" data-dc="disc" value="'+c+'"'+(p?" checked":"")+"><span>"+DC_DISC[c]+"</span></label>").join("");
  const t=root.querySelector('[data-field="task"]');if(!t.value.trim()||t.value===last){last=p?(p[2]==="c"?"Controlled document register: ":"Master document register: ")+p[1]:"";t.value=last}
  const company=p&&p[2]==="c";q("#dc-project-label").textContent=company?"Company name *":"Project / client *";const tender=p&&p[0]==="tender_package",show=(e,on)=>{e.classList.toggle("hidden",!on);if(!on)e.querySelector("input,select").value=""};q("#dc-start-label").textContent=company?"System goes live":"Tender submission";show(q("#dc-start-label").closest(".field"),company||tender);root.querySelectorAll(".dc-proj").forEach(e=>show(e,!company&&!tender));
  const tpl=document.getElementById("document-template");if(tpl&&[...tpl.options].some(o=>o.value==="DC-02")&&tpl.value!=="DC-03")tpl.value=company?"DC-02":"DC-01"};
 sel.onchange=draw;sel.value="commercial_building";draw();
 root.querySelectorAll("[data-dcrule]").forEach(e=>e.onchange=()=>e.parentNode.querySelector("textarea").classList.toggle("hidden",e.value!=="own"));
 q("#dc-num").onchange=q("#dc-rev").onchange=()=>{if(q("#dc-num").value==="own"||q("#dc-rev").value==="own")q("#dc-more").open=true};
 return draw;
}
export function collectDc(root,data){
 const q=s=>root.querySelector(s),v=g=>[...root.querySelectorAll('[data-dc="'+g+'"]:checked')].map(e=>e.value),all=[...root.querySelectorAll('[data-dc="disc"]')];
 data.library_id=q("#dc-pack").value;const d=v("disc");
 if(!data.library_id||d.length<all.length)data.dc_disciplines=d.join("; ");
 data.dc_size=q("#dc-size").value;
 for(const k of["start","mobilisation","testing","handover"])data["dc_date_"+k]=q("#dc-date-"+k).value;data.dc_review_days=q("#dc-review-days").value;data.dc_parties=v("party").join("; ");data.dc_exchange=v("exch").join("; ");
 root.querySelectorAll("[data-dcrule]").forEach(e=>{if(e.value!=="own")data[e.dataset.dcrule]=e.value});
 if(q("#dc-num").value!=="own")data.document_numbering="";if(q("#dc-rev").value!=="own")data.revision_scheme="";
 return data;
}
export const dcReady=data=>!data.library_id||data.dc_disciplines===undefined||data.dc_disciplines?"":"Tick at least one discipline.";

// ---- shared table model ----
export const DC_COLS=[["No."],["Document number","document_number"],["Document title","document_title"],["Type","document_type"],["Prepared / checked / approved by","_roles"],["Rev.","revision"],["Status","status"],["Issue purpose","issue_purpose"],["Client review","review_class"],["Needed at stage","_when"],["Actual issue","actual_issue_date"],["Transmittal","transmittal_reference"],["Next review","review_due_date"],["Distribution","distribution"],["Retention","retention"],["Control note","comments"]];
export function dcTable(obj){
 const rows=Array.isArray(obj.register_rows)?obj.register_rows:[];const internal=rows.length>0&&rows.every(r=>/^internal/i.test(S(r.review_class))||!S(r.review_class).trim());
 const skip=new Set(internal?["review_class","transmittal_reference","issue_purpose"]:["review_due_date"]);
 const cols=DC_COLS.filter(([,k])=>!skip.has(k)&&(!k||k[0]==="_"||rows.some(r=>S(r[k]).trim())));
 const groups=[];let n=0;for(const r of rows){const d=S(r.discipline)||"General";let g=groups.find(x=>x.name===d);if(!g)groups.push(g={name:d,rows:[]});g.rows.push(r)}
 for(const g of groups)g.cells=g.rows.map(r=>cols.map(([,k])=>!k?String(++n):k==="_roles"?["P: "+S(r.originator),"C: "+S(r.checker),"A: "+S(r.approver)].join("\n"):k==="_when"?[S(r.planned_issue_date),r.needed_by?"Needed: "+r.needed_by:"",r.submit_by?"Submit by: "+r.submit_by:""].filter(Boolean).join("\n"):S(r[k])));
 return {cols,groups,internal,count:n};
}
// Column widths follow the amount of text: little text, narrow column.
export function dcWidths(cols,groups,total,min){
 const w=cols.map(([h],i)=>{const lens=groups.flatMap(g=>g.cells.map(c=>Math.max(...c[i].split("\n").map(x=>x.length)))).sort((a,b)=>a-b);const p=lens[Math.floor(lens.length*.85)]||4;const word=Math.max(...h.split(/[\s/]+/).map(x=>x.length),...groups.flatMap(g=>g.cells.map(c=>Math.max(...c[i].split(/\s+/).map(x=>x.length)))));return {x:Math.pow(Math.min(Math.max(p,3),60),.78),m:Math.max(min,word*(min/3.2)+min*.35)}});
 let out=w.map(x=>x.m),left=total-out.reduce((a,b)=>a+b,0);if(left<0){const k=total/out.reduce((a,b)=>a+b,0);return out.map(x=>Math.floor(x*k))}
 const want=w.map((x,i)=>x.x),sum=want.reduce((a,b)=>a+b,0);return out.map((x,i)=>Math.floor(x+left*want[i]/sum));
}
const FILL={"A":"F9D3A8","R":"FBEFA8","I":"DCEBF7"},STATUS=[[/^(planned|draft)/i,"EEF1F4"],[/review|ifr|idc/i,"FBEFA8"],[/ifa|approval/i,"F9D3A8"],[/effective|ifc|ifu|accepted|as built/i,"CDEBC8"],[/obsolete|void|supersed|overdue/i,"F4B6B6"]];
export function dcFill(key,v){v=S(v);if(key==="review_class")return FILL[v[0]]&&/^[ARI] -/.test(v)?FILL[v[0]]:undefined;if(key==="status"){const f=STATUS.find(([re])=>re.test(v));return f&&f[1]}return undefined}
const infoRows=(obj,intake)=>[[/^Controlled/.test(S(obj.title))?"Company":"Project / client",intake.project||"To be confirmed"],["Location",intake.location||"To be confirmed"],["Register covers",S(obj.purpose_scope)],["Register status","DRAFT. Not approved. For review by a competent person."],["Register revision / date","Rev. ____   Date ____________"]];
const ruleRows=obj=>[["Numbering",arr(obj.document_numbering_rule)],["Revisions",arr(obj.revision_scheme)],["Submission dates",arr(obj.submission_rule)],["Approval route",arr(obj.approval_workflow).map((x,i)=>(i+1)+". "+S(x))],["Distribution",arr(obj.distribution_controls)],["Status and return codes",arr(obj.status_definitions)],["Discipline codes",arr(obj.discipline_codes).join("; ")?[arr(obj.discipline_codes).join("; ")]:[]],["Type codes",arr(obj.type_codes).join("; ")?[arr(obj.type_codes).join("; ")]:[]]].filter(r=>r[1].length);
const openRows=obj=>[["To confirm",[...arr(obj.missing_information),...arr(obj.review_checks)]],["Assumptions",arr(obj.assumptions)],["Based on",arr(obj.references_and_basis)]].filter(r=>r[1].length);
const sumRows=obj=>{const s=Array.isArray(obj.register_summary)?obj.register_summary:[];if(!s.length)return[];const t=k=>s.reduce((a,x)=>a+(Number(x[k])||0),0);return[...s.map(x=>[S(x.discipline),S(x.total),S(x.for_approval),S(x.for_review),S(x.for_information)]),["Total",String(t("total")),String(t("for_approval")),String(t("for_review")),String(t("for_information"))]]};
export function dcSections(obj){const p=(Array.isArray(obj.procedure_sections)?obj.procedure_sections:[]).filter(x=>x&&arr(x.items).length);return{procedure:p,info:infoRows,rules:ruleRows(obj),summary:sumRows(obj),gates:arr(obj.release_gates),open:openRows(obj)}}

// ---- editor: search box, discipline filter and "add document" for long registers ----
export function dcToolbar(host,rows,onAdd,o={group:"discipline",all:"All disciplines",label:"Discipline",find:"Find by number, title or role",what:"document",fields:["document_number","document_title","document_type","originator","checker","approver","status"]}){
 const bar=document.createElement("div");bar.className="row";bar.style.cssText="gap:8px;flex-wrap:wrap;margin-bottom:8px;align-items:center";
 const find=document.createElement("input"),sel=document.createElement("select"),add=document.createElement("button"),info=document.createElement("span");
 find.type="search";find.placeholder=o.find;find.setAttribute("aria-label","Find a "+o.what);const box="min-height:44px;border:1px solid #3a536e;background:#091827;color:#eaf1f8;border-radius:8px;padding:9px;";find.style.cssText=box+"flex:1 1 220px;min-width:0";
 sel.setAttribute("aria-label",o.label);sel.style.cssText=box+"flex:0 1 220px;min-width:0";sel.append(new Option(o.all,""),...[...new Set(rows.map(r=>S(r[o.group])).filter(Boolean))].map(d=>new Option(d,d)));
 add.type="button";add.className="fv-btn";add.textContent="+ Add "+o.what;add.style.minHeight="44px";add.onclick=()=>onAdd(sel.value);info.className="small muted";info.setAttribute("aria-live","polite");
 const cards=()=>[...host.querySelectorAll(":scope > .fv-card")],run=()=>{const q=find.value.trim().toLowerCase();let n=0;cards().forEach((c,i)=>{const r=rows[i]||{},ok=(!sel.value||S(r[o.group])===sel.value)&&(!q||o.fields.map(k=>S(r[k])).join(" ").toLowerCase().includes(q));c.classList.toggle("hidden",!ok);if(ok)n++});info.textContent=n+" of "+rows.length+" "+o.what+"s"};
 find.oninput=sel.onchange=run;bar.append(find,sel,add,info);host.prepend(bar);run();
}
export const dcNewRow=(rows,discipline)=>{const like=rows.find(r=>S(r.discipline)===discipline)||rows[0]||{},r={};for(const k of Object.keys(like))r[k]="";return Object.assign(r,{document_number:"",document_title:"",discipline:discipline||S(like.discipline),document_type:S(like.document_type),originator:S(like.originator),checker:S(like.checker),approver:S(like.approver),revision:S(like.revision),status:S(like.status),review_class:S(like.review_class),actual_issue_date:"Not issued",comments:""})};
// Standard PDF fonts have no Cyrillic or Azerbaijani letters; swap in our own font only when the text needs it.
export async function pdfUnicodeFont(jsPDF,...texts){
 if(!/[^\x00-\xff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026\u20ac]/.test(texts.map(t=>typeof t==="string"?t:JSON.stringify(t)||"").join(" "))||jsPDF.__qhse)return;
 const load=async f=>{const r=await fetch(new URL("./fonts/"+f,import.meta.url));if(!r.ok)throw Error("PDF font could not be loaded.");const b=new Uint8Array(await r.arrayBuffer());let s="";for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};
 const [n,b]=await Promise.all([load("qhse-sans-regular.ttf"),load("qhse-sans-bold.ttf")]);jsPDF.__qhse=true;
 jsPDF.API.events.push(["addFonts",function(){this.addFileToVFS("qn.ttf",n);this.addFont("qn.ttf","helvetica","normal");this.addFileToVFS("qb.ttf",b);this.addFont("qb.ttf","helvetica","bold")}]);
}

// ---- Word ----
// Word building blocks shared by the register and the ISO audit export.
export function wordKit(lib,accent,W=22400){
 const {Document,Paragraph,TextRun,Table,TableRow,TableCell,PageOrientation,HeadingLevel,Footer,PageNumber,AlignmentType,TableLayoutType}=lib;
 const b={style:"single",size:4,color:"AAB7C4"},borders={top:b,bottom:b,left:b,right:b,insideHorizontal:b,insideVertical:b};
 const cell=(v,w,o={})=>new TableCell({width:{size:w,type:"dxa"},columnSpan:o.span,verticalAlign:o.head?"center":"top",shading:o.fill?{fill:o.fill,type:"clear",color:"auto"}:undefined,margins:{top:50,bottom:50,left:80,right:80},children:(Array.isArray(v)?v:S(v).split("\n")).map(t=>new Paragraph({spacing:{before:0,after:20},alignment:o.center?AlignmentType.CENTER:undefined,keepNext:o.keep,children:[new TextRun({text:S(t),bold:!!o.bold,color:o.color,size:o.size||18})]}))});
 const table=(ws,rows)=>new Table({layout:TableLayoutType.FIXED,width:{size:ws.reduce((a,c)=>a+c,0),type:"dxa"},columnWidths:ws,borders,rows});
 const row=(cells,o={})=>new TableRow({cantSplit:true,...o,children:cells});
 const H=t=>new Paragraph({heading:HeadingLevel.HEADING_2,keepNext:true,spacing:{before:240,after:100},children:[new TextRun({text:t,bold:true,size:26,color:accent})]});
 const title=t=>new Paragraph({heading:HeadingLevel.TITLE,spacing:{after:140},children:[new TextRun({text:t,bold:true,size:36,color:accent})]});
 const gap=()=>new Paragraph({text:"",spacing:{after:60}});
 const kv=(rows,w1=3000)=>table([w1,W-w1],rows.map(([k,v])=>row([cell(k,w1,{bold:true,fill:"E8EEF5"}),cell(v,W-w1)])));
 const head=(hs,ws)=>new TableRow({tableHeader:true,cantSplit:true,children:hs.map((h,i)=>cell(h,ws[i],{head:true,bold:true,fill:accent,color:"FFFFFF",size:17}))});
 const sign=who=>{const sw=[4400,5200,5200,4400,3200];return table(sw,[head(["","Name","Position","Signature","Date"],sw),...who.map(x=>row([cell(x,sw[0],{bold:true}),...sw.slice(1).map(w=>cell(["",""],w))]))])};
 const doc=(name,description,children)=>new Document({creator:"QHSE Expert",title:name,description,styles:{default:{document:{run:{font:"Arial",size:18}}}},sections:[{properties:{page:{size:{width:16838,height:23811,orientation:PageOrientation.LANDSCAPE},margin:{top:700,right:700,bottom:700,left:700}}},footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.RIGHT,children:["Draft for competent-person review. Page ",PageNumber.CURRENT," of ",PageNumber.TOTAL_PAGES].map(x=>new TextRun({size:15,color:"667788",children:[x]}))})]})},children}]});
 return {W,cell,table,row,H,title,gap,kv,head,sign,doc};
}
export function buildDcDocx(lib,obj,intake,accent="1F4E79"){
 const {TableRow,Paragraph}=lib,W=22400,{cell,table,H,title,kv,head,sign,doc}=wordKit(lib,accent,W);
 const s=dcSections(obj),t=dcTable(obj),out=[];let n=0;
 out.push(title(S(obj.title)||"Document Register"));
 out.push(kv(s.info(obj,intake||{})));
 if(s.procedure.length){out.push(H(++n+". Document control procedure"));out.push(kv(s.procedure.map(x=>[S(x.heading).replace(/^\s*\d+[.)]\s*/,""),arr(x.items)]),4200))}
 out.push(H(++n+". Control rules"));out.push(kv(s.rules));
 if(s.summary.length||s.gates.length){out.push(H(++n+(t.internal?". Register summary":". Register summary and release gates")));
  if(s.summary.length){const ws=t.internal?[6200,2200]:[6200,1900,2300,2300,2700],k=ws.length,hs=["Discipline","Documents","For approval","For review","Information or internal"].slice(0,k);out.push(table(ws,[head(hs,ws),...s.summary.map((r,i)=>new TableRow({cantSplit:true,children:r.slice(0,k).map((v,j)=>cell(v,ws[j],{bold:i===s.summary.length-1,center:j>0,fill:i===s.summary.length-1?"E8EEF5":undefined}))}))]))}
  if(s.gates.length){out.push(new Paragraph({text:"",spacing:{after:60}}));out.push(kv(s.gates.map(g=>{const m=S(g).match(/^([^:]{3,60}):\s*([\s\S]+)$/);return m?[m[1],m[2]]:["Gate",g]})))}}
 out.push(H(++n+(t.internal?". Controlled document register":". Master document register")+" ("+t.count+" documents)"));
 const ws=dcWidths(t.cols,t.groups,W,560);
 out.push(table(ws,[head(t.cols.map(c=>c[0]),ws),...t.groups.flatMap(g=>[new TableRow({cantSplit:true,children:[cell(g.name+" ("+g.cells.length+")",W,{span:t.cols.length,bold:true,fill:"D5E0EB",keep:true})]}),...g.cells.map(c=>new TableRow({cantSplit:true,children:c.map((v,i)=>cell(v,ws[i],{size:16,fill:dcFill(t.cols[i][1],v)}))}))])]));
 out.push(H(++n+". Open items before issue"));out.push(kv(s.open));
 out.push(H(++n+". Review and sign-off"));out.push(sign(["Prepared by","Checked by","Approved by"]));
 return doc(S(obj.title),"Document control register, draft for review",out);
}

// ---- Excel: a working register with filters, status list and frozen header ----
export function buildDcXlsx(ExcelJS,obj,intake){
 const today=new Date().toISOString().slice(0,10);const wb=new ExcelJS.Workbook();wb.creator="QHSE Expert";const t=dcTable(obj),s=dcSections(obj);
 const dt=v=>/^\d{4}-\d{2}-\d{2}$/.test(S(v))?new Date(S(v)+"T00:00:00Z"):S(v);const safe=v=>{v=S(v);return /^[=+@]/.test(v)?"'"+v:v};
 const cols=[["No.",6],["Discipline",22],["Document number",28],["Document title",46],["Type",20],["Prepared by",24],["Checked by",24],["Approved by",28],["Rev.",7],["Status",12],...(t.internal?[]:[["Issue purpose",18],["Client review",15]]),["Needed at stage",26],["Needed by",13],["Submit by",13],["Actual issue date",15],...(t.internal?[]:[["Transmittal",16],["Return code",12]]),["Next review",26],["Distribution",36],["Retention",26],["Control note",50]];
 const ws=wb.addWorksheet("Register",{views:[{state:"frozen",xSplit:4,ySplit:1}],pageSetup:{orientation:"landscape",paperSize:8,fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:"1:1"}});
 ws.columns=cols.map(([header,width])=>({header,width}));let n=0;const C=Object.fromEntries(cols.map(([h],i)=>[h,i+1])),L=h=>ws.getColumn(C[h]).letter;for(const h of["Needed by","Submit by","Actual issue date"])ws.getColumn(C[h]).numFmt="yyyy-mm-dd";
 for(const g of t.groups)for(const r of g.rows){const d=v=>{v=S(v);return/^not issued$/i.test(v)?"":safe(v)};const row=ws.addRow([++n,safe(g.name),safe(r.document_number),safe(r.document_title),safe(r.document_type),safe(r.originator),safe(r.checker),safe(r.approver),safe(r.revision),safe(r.status),...(t.internal?[]:[safe(r.issue_purpose),safe(r.review_class)]),safe(r.planned_issue_date),dt(r.needed_by),dt(r.submit_by),dt(d(r.actual_issue_date)),...(t.internal?[]:[/^at first/i.test(S(r.transmittal_reference))?"":safe(r.transmittal_reference),""]),safe(r.review_due_date),safe(r.distribution),safe(r.retention),safe(r.comments)]);
  row.alignment={vertical:"top",wrapText:true};if(!t.internal){const f=dcFill("review_class",r.review_class);if(f)row.getCell(C["Client review"]).fill={type:"pattern",pattern:"solid",fgColor:{argb:"FF"+f}}}}
 const h=ws.getRow(1);h.height=32;h.eachCell(c=>{c.font={bold:true,color:{argb:"FFFFFFFF"}};c.fill={type:"pattern",pattern:"solid",fgColor:{argb:"FF1F4E79"}};c.alignment={vertical:"middle",wrapText:true}});
 ws.autoFilter={from:{row:1,column:1},to:{row:1,column:cols.length}};
 const list=t.internal?'"Draft,In review,Effective,Under revision,Obsolete"':'"Planned,IDC,IFR,IFA,IFC,IFU,IFI,AFB,SUP,VOID"';
 for(let i=2;i<=n+1;i++){ws.getCell(i,C["Status"]).dataValidation={type:"list",allowBlank:true,formulae:[list]};if(!t.internal)ws.getCell(i,C["Return code"]).dataValidation={type:"list",allowBlank:true,formulae:['"1,2,3,4"']}}
 // Overdue: a submission date in the past and no actual issue date.
 const lastCol=ws.getColumn(cols.length).letter,sb=L("Submit by"),ac=L("Actual issue date"),stc=L("Status");
 if(n)ws.addConditionalFormatting({ref:"A2:"+lastCol+(n+1),rules:[{type:"expression",priority:1,formulae:["AND(ISNUMBER($"+sb+"2),$"+sb+"2<TODAY(),$"+ac+'2="",$'+stc+'2<>"SUP",$'+stc+'2<>"VOID",$'+stc+'2<>"Obsolete")'],style:{fill:{type:"pattern",pattern:"solid",bgColor:{argb:"FFF4B6B6"}}}}]});
 const sm=wb.addWorksheet("Summary");sm.columns=[{width:34},{width:14},{width:18},{width:18},{width:14}];sm.addRow(["Discipline","Documents",t.internal?"Effective":"Issued",t.internal?"Not yet effective":"Not issued","Overdue today"]);const rg=l=>"Register!$"+l+"$2:$"+l+"$"+(n+1),st=rg(stc),di="Register!$B$2:$B$"+(n+1),ne=t.internal?null:["Planned","IDC"];
 t.groups.forEach((g,i)=>{const r=i+2,open=t.internal?'B'+r+'-C'+r:ne.map(x=>'COUNTIFS('+di+',A'+r+','+st+',"'+x+'")').join("+"),c0=t.internal?0:g.rows.filter(x=>/^(planned|idc)$/i.test(S(x.status))).length,eff=g.rows.filter(x=>/^effective$/i.test(S(x.status))).length;
  sm.addRow([safe(g.name),{formula:"COUNTIF("+di+",A"+r+")",result:g.rows.length},t.internal?{formula:"COUNTIFS("+di+",A"+r+","+st+',"Effective")',result:eff}:{formula:"B"+r+"-D"+r,result:g.rows.length-c0},{formula:open,result:t.internal?g.rows.length-eff:c0},{formula:"COUNTIFS("+di+",A"+r+","+rg(sb)+',"<"&TODAY(),'+rg(ac)+',"")'+[t.internal?"Obsolete":"SUP",...(t.internal?[]:["VOID"])].map(x=>"-COUNTIFS("+di+",A"+r+","+rg(sb)+',"<"&TODAY(),'+rg(ac)+',"",'+st+',"'+x+'")').join(""),result:g.rows.filter(x=>x.submit_by&&x.submit_by<today&&/^not issued$/i.test(S(x.actual_issue_date))).length}])});
 const e=t.groups.length+1,sum=k=>t.groups.reduce((a,g,i)=>{const v=sm.getCell(i+2,k).value;return a+(v&&v.result||0)},0);const tr=sm.addRow(["Total",...[2,3,4,5].map(k=>({formula:"SUM("+"ABCDE"[k-1]+"2:"+"ABCDE"[k-1]+e+")",result:sum(k)}))]);tr.font={bold:true};
 const c=wb.addWorksheet("Control rules");c.columns=[{width:28},{width:120}];c.addRow(["Topic","Rule"]);for(const [k,v] of [...s.info(obj,intake||{}),...s.rules,...s.gates.map(g=>["Release gate",g]),...s.open])c.addRow([safe(k),safe(Array.isArray(v)?v.map(S).join("\n"):v)]);
 for(const x of [sm,c]){const r=x.getRow(1);r.font={bold:true,color:{argb:"FFFFFFFF"}};r.eachCell(y=>{y.fill={type:"pattern",pattern:"solid",fgColor:{argb:"FF1F4E79"}}});x.eachRow((r,i)=>{if(i>1)r.alignment={vertical:"top",wrapText:true}})}
 return wb;
}

// ---- PDF (uses the page's heading/table helpers) ----
export function buildDcPdf(heading,table,obj,intake,pageW){
 const s=dcSections(obj),t=dcTable(obj),J=v=>Array.isArray(v)?v.map(S).join("\n"):S(v),two={columnStyles:{0:{cellWidth:48,fontStyle:"bold"}},fontSize:8};let n=0;
 table(["Register details",""],s.info(obj,intake||{}).map(([k,v])=>[k,J(v)]),two);
 if(s.procedure.length){heading(++n+". Document control procedure");table(["Section","Requirements"],s.procedure.map(x=>[S(x.heading).replace(/^\s*\d+[.)]\s*/,""),J(arr(x.items))]),{...two,columnStyles:{0:{cellWidth:62,fontStyle:"bold"}}})}
 heading(++n+". Control rules");table(["Topic","Rule"],s.rules.map(([k,v])=>[k,J(v)]),two);
 if(s.summary.length){heading(++n+". Register summary");table(t.internal?["Discipline","Documents"]:["Discipline","Documents","For approval","For review","Information or internal"],s.summary.map(r=>t.internal?r.slice(0,2):r),{fontSize:8})}
 if(s.gates.length){heading(++n+". Release gates");table(["Gate","Documents"],s.gates.map(g=>{const i=S(g).indexOf(":");return i>0?[S(g).slice(0,i),S(g).slice(i+1).trim()]:["Gate",S(g)]}),two)}
 heading(++n+". Document register ("+t.count+" documents)");const ws=dcWidths(t.cols,t.groups,pageW*10,95).map(x=>x/10),cs={};ws.forEach((w,i)=>cs[i]={cellWidth:w});
 table(t.cols.map(c=>c[0]),t.groups.flatMap(g=>[[{content:g.name+" ("+g.cells.length+")",colSpan:t.cols.length,styles:{fontStyle:"bold",fillColor:[213,224,235]}}],...g.cells.map(c=>c.map((v,i)=>{const f=dcFill(t.cols[i][1],v);return f?{content:v,styles:{fillColor:[0,2,4].map(k=>parseInt(f.slice(k,k+2),16))}}:v}))]),{fontSize:6.5,headSize:6.5,columnStyles:cs});
 heading(++n+". Open items before issue");table(["Topic","Items"],s.open.map(([k,v])=>[k,J(v)]),two);
 heading(++n+". Review and sign-off");table(["","Name","Position","Signature","Date"],["Prepared by","Checked by","Approved by"].map(x=>[x,"","","",""]),{fontSize:9});
}

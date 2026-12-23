// ISO gap analysis and internal audit: quick-start form and Word / Excel / PDF export.
import {wordKit,dcWidths} from "./dc.js?v=3";
import {RESULTS,auditMode,summary,actionRows,refreshAudit,isOpen} from "./audit-core.js";
export {refreshAudit};
export const AU_PROFILES=[["construction_contractor","Construction contractor",["construction","purchasing","warehouse","office"]],["mep_contractor","MEP and installation contractor",["construction","maintenance","purchasing","warehouse"]],["manufacturing","Manufacturing plant",["production","maintenance","warehouse","purchasing","sales"]],["steel_fabrication","Steel structure fabrication",["fabrication","production","warehouse","purchasing","office"]],["panel_builder","Electrical panel manufacturer",["panels","warehouse","purchasing","office","sales"]],["pressure_equipment","Pressure equipment manufacturer",["fabrication","laboratory","purchasing","office"]],["oilfield_services","Oilfield service company",["oilfield","maintenance","warehouse","logistics","purchasing"]],["offshore_contractor","Offshore contractor",["oilfield","construction","logistics","purchasing"]],["oil_gas_operator","Oil and gas production site",["oilfield","chemical","maintenance","laboratory"]],["chemical_plant","Chemical or petrochemical plant",["chemical","maintenance","laboratory","warehouse"]],["power_utility","Power plant or network operator",["power","maintenance","warehouse","purchasing"]],["solar_wind","Solar or wind contractor",["construction","power","purchasing","logistics"]],["logistics","Transport and logistics company",["logistics","warehouse","maintenance","sales"]],["trading","Trading and distribution company",["warehouse","purchasing","sales","logistics"]],["engineering_design","Engineering and design office",["office","sales","purchasing"]],["inspection_lab","Inspection company or laboratory",["laboratory","office","sales"]],["facility_services","Facility management company",["facility","maintenance","purchasing","warehouse"]],["cleaning_company","Cleaning company",["facility","purchasing","sales"]],["catering","Catering or food producer",["food","warehouse","purchasing","logistics"]],["hotel","Hotel or camp operator",["food","facility","maintenance","purchasing"]],["clinic","Clinic or medical centre",["healthcare","laboratory","facility","purchasing"]],["it_company","Software or IT company",["it","office","sales"]],["training_centre","Training centre",["training","office","sales"]],["mining","Mine or quarry",["mining","maintenance","warehouse","logistics"]],["concrete_plant","Concrete or cement producer",["production","laboratory","maintenance","logistics"]],["water_utility","Water or wastewater utility",["chemical","laboratory","maintenance","construction"]],["port_marine","Port or marine contractor",["logistics","warehouse","maintenance","oilfield"]],["waste_company","Waste management company",["logistics","warehouse","chemical","laboratory"]],["rental_equipment","Equipment and crane rental",["maintenance","logistics","warehouse","sales"]],["security_company","Security or manpower company",["facility","office","sales"]]];
export const AU_AREAS={"construction":"Construction site","production":"Production workshop","fabrication":"Welding and steel fabrication","panels":"Electrical panel assembly and testing","maintenance":"Maintenance and utilities","warehouse":"Warehouse and storage","logistics":"Transport and logistics","office":"Office and design work","purchasing":"Purchasing and subcontracting","sales":"Sales and tenders","laboratory":"Laboratory and testing","oilfield":"Oilfield and offshore services","chemical":"Chemical or process plant","food":"Food preparation and catering","facility":"Facility services and cleaning","power":"Power and electrical networks","healthcare":"Clinic and patient services","it":"IT and software services","training":"Training and education services","mining":"Quarry, mine and heavy equipment"};
export const AU_DOCS={"scope":["Scope statement","QES"],"policy":["Policy","QES"],"context":["Context and interested parties review","QES"],"roles":["Roles, authorities and organisation chart","QES"],"process":["Process map with owners","QES"],"legal":["Legal register with compliance check","ES"],"risk":["Risk and opportunity register","QES"],"aspects":["Environmental aspects register","E"],"hazard":["Hazard and risk assessment register","S"],"objectives":["Objectives, plans and indicators","QES"],"docs":["Document and record control","QES"],"change":["Change control","QES"],"competence":["Competence matrix and training records","QES"],"customer":["Contract review and customer feedback","Q"],"design":["Design control","Q"],"supplier":["Supplier evaluation","QE"],"contractor":["Contractor safety control","QS"],"operation":["Work instructions and operating limits","QES"],"trace":["Identification, traceability and storage rules","Q"],"calibration":["Calibration register","Q"],"maintenance":["Maintenance plan","Q"],"release":["Inspection and release records","Q"],"emergency":["Emergency plan and drills","ES"],"consult":["Worker consultation","S"],"incident":["Incident and near miss reporting","S"],"capa":["Nonconformity and corrective action","QES"],"audit":["Internal audit programme and reports","QES"],"review":["Management review","QES"]};

const S=v=>v===null||v===undefined?"":Array.isArray(v)?v.map(S).join("\n"):String(v),arr=v=>Array.isArray(v)?v.filter(x=>S(x).trim()):S(v).trim()?[S(v)]:[];
const chip=(g,v,t,on)=>'<label class="chip"><input type="checkbox" data-au="'+g+'" value="'+v+'"'+(on?" checked":"")+"><span>"+t+"</span></label>";
export function initAuditForm(root){
 const q=s=>root.querySelector(s),sel=q("#au-profile"),on=g=>[...root.querySelectorAll('[data-au="'+g+'"]:checked')].map(e=>e.value);
 sel.innerHTML=AU_PROFILES.map(([id,n])=>'<option value="'+id+'">'+n+"</option>").join("")+'<option value="">Other: I will choose the areas</option>';
 const areas=()=>{const p=AU_PROFILES.find(x=>x[0]===sel.value),mine=p?p[2]:[];q("#au-areas").innerHTML=[...mine,...Object.keys(AU_AREAS).filter(a=>!mine.includes(a))].map(a=>chip("area",a,AU_AREAS[a],mine.includes(a))).join("")};
 const docs=()=>{const keep=new Set(on("doc")),std=on("std").map(x=>({9001:"Q",14001:"E",45001:"S"})[x]);q("#au-docs").innerHTML=Object.entries(AU_DOCS).filter(([,d])=>std.some(s=>d[1].includes(s))).map(([k,d])=>chip("doc",k,d[0],keep.has(k))).join("")};
 const mode=()=>{const t=document.getElementById("document-template").value,gap=t!=="AU-02",tr=t==="AU-03",as=t==="AU-00";q("#as-block").classList.toggle("hidden",!as);q("#as-notes").classList.toggle("hidden",!as);q("#au-questions-field").classList.toggle("hidden",as);q("#au-doc-block").classList.toggle("hidden",t!=="AU-01");q("#au-target-field").classList.toggle("hidden",!gap);q("#au-area-field").classList.toggle("hidden",tr||as);q("#au-edition-field").classList.toggle("hidden",tr||as);q("#au-doc-list").classList.toggle("hidden",q("#au-known").value!=="yes")};
 sel.onchange=areas;root.querySelectorAll('[data-au="std"]').forEach(e=>e.onchange=docs);q("#au-known").onchange=mode;document.getElementById("document-template").addEventListener("change",mode);
 areas();docs();return()=>{if(!on("std").length)root.querySelectorAll('[data-au="std"]').forEach((e,i)=>e.checked=i===0);docs();mode()};
}
export function collectAudit(root,data){
 const q=s=>root.querySelector(s),v=g=>[...root.querySelectorAll('[data-au="'+g+'"]:checked')].map(e=>e.value),t=document.getElementById("document-template").value;
 data.library_id=q("#au-profile").value;data.au_standards=v("std").join("; ");data.au_areas=v("area").join("; ");if(t==="AU-00")data.au_areas="";data.au_edition=t==="AU-03"||t==="AU-00"?"":q("#au-edition").value;
 data.au_docs_known=t==="AU-01"?q("#au-known").value:"";data.au_docs=data.au_docs_known==="yes"?v("doc").join("; ").replace(/^$/,"none"):"";data.au_employees=q("#au-employees").value;data.au_date=q("#au-date").value;data.au_target=t==="AU-02"?"":q("#au-target").value;
 if(!data.au_standards)throw Error("Choose at least one standard.");if(t==="AU-03"&&data.au_standards==="45001")throw Error("ISO 45001:2018 is still the current edition, so there is no transition to analyse. Choose ISO 9001 or ISO 14001, or another template.");
 return data;
}
const FILL={"Missing":"F4B6B6","Major nonconformity":"F4B6B6","Partly meets":"F9D3A8","Minor nonconformity":"F9D3A8","Opportunity for improvement":"FBEFA8","Meets":"CDEBC8","Conforms":"CDEBC8","Not applicable":"EEF1F4"},PF={High:"F9D3A8",Medium:"FBEFA8"};
export const auditFill=(k,v)=>k==="result"?FILL[S(v)]:k==="priority"?PF[S(v)]:undefined;
const COLS=[["No.","no"],["Clause","clauses"],["Topic","topic"],["Question to ask","question"],["Evidence to look at","evidence"],["Typical gap","typical_gap"],["Priority","priority"],["Result","result"],["Evidence seen and finding","finding"]];
function model(obj,intake){
 const mode=auditMode(obj),rows=obj.checklist_rows||[],groups=[];for(const r of rows){let g=groups.find(x=>x.name===S(r.area));if(!g)groups.push(g={name:S(r.area),rows:[]});g.rows.push(r)}
 for(const g of groups)g.cells=g.rows.map(r=>COLS.map(([,k])=>S(r[k])));
 const s=summary(obj),acts=actionRows(obj),i=intake||{};
 return {mode,groups,s,acts,count:rows.length,
  info:[["Company",i.project||"To be confirmed"],["Site",i.location||"To be confirmed"],["Scope",S(obj.purpose_scope)],["Status","DRAFT. For use by a competent auditor. Not a certification decision."],["Auditors","____________________   Date ____________"]],
  basis:[["Criteria",arr(obj.audit_criteria)],["Method",arr(obj.audit_method)],[mode==="audit"?"Grading":"Result scale",arr(obj.grading_guide)],["Transition steps",arr(obj.transition_steps)]].filter(r=>r[1].length),
  plan:(obj.audit_plan||[]).map(p=>[p.day,p.time,p.area,p.auditee,p.topics].map(S)),
  docs:(obj.document_status||[]).map(d=>[d.document,d.step,d.stated,d.due||""].map(S)),
  sum:[...s.by,s.tot].map(x=>[x.area,x.total,x.assessed,x.ok,x.open,x.na].map(String)),
  open:[["To confirm",[...arr(obj.missing_information),...arr(obj.review_checks)]],["Assumptions",arr(obj.assumptions)],["Based on",arr(obj.references_and_basis)]].filter(r=>r[1].length)};
}
const SUMH=m=>["Area","Questions","Assessed",m==="audit"?"Conform":"Meet","Open findings","Not applicable"],PLANH=["Day","Time","Area","With","Topics"],ACTH=["No.","Clause","Gap or finding","Action","Owner","Due","Result","Closed on / evidence"];
const actCells=r=>[S(r.no),S(r.clauses),S(r.topic)+(S(r.finding)?"\n"+S(r.finding):""),S(r.action)||"To be agreed",S(r.owner)||"To be agreed",S(r.due)||"To be agreed",S(r.result),""];
const DOCH=["Document or process","Step","Status","Due"];

export function buildAuditDocx(lib,obj,intake,accent="1F4E79"){
 const k=wordKit(lib,accent),{W,cell,table,row,H,title,gap,kv,head,sign,doc}=k,m=model(obj,intake),out=[];let n=0;
 const grid=(hs,ws,rows,fill)=>table(ws,[head(hs,ws),...rows.map(r=>row(r.map((v,i)=>cell(v,ws[i],{size:17,fill:fill&&fill(i,v,r)}))))]);
 out.push(title(S(obj.title)||"ISO audit"),kv(m.info),H(++n+". Basis"),kv(m.basis));
 if(m.plan.length)out.push(H(++n+". "+(m.mode==="audit"?"Audit plan":"Work plan on site")),grid(PLANH,[2200,2000,4600,4200,9400],m.plan));
 if(m.docs.length)out.push(H(++n+". Core documents and processes"),grid(DOCH,[8200,4600,6200,3400],m.docs,(i,v)=>i===2?(/^Missing/.test(v)?"F4B6B6":/^Exists/.test(v)?"CDEBC8":undefined):undefined));
 out.push(H(++n+". Results by area"),grid(SUMH(m.mode),[8200,2600,2600,2600,3200,3200],m.sum,(i,v,r)=>r[0]==="Total"?"E8EEF5":undefined));
 if(m.mode==="audit"&&S(obj.conclusion))out.push(gap(),kv([["Audit conclusion",[S(obj.conclusion),"",""]]]));
 out.push(H(++n+". Checklist ("+m.count+" questions)"));
 const ws=[700,1500,2500,4300,3500,3000,1200,1800,3900];
 out.push(table(ws,[head(COLS.map(c=>c[0]),ws),...m.groups.flatMap(g=>[row([cell(g.name+" ("+g.cells.length+")",W,{span:COLS.length,bold:true,fill:"D5E0EB",keep:true})]),...g.cells.map(c=>row(c.map((v,i)=>cell(v,ws[i],{size:16,fill:auditFill(COLS[i][1],v)}))))])]));
 out.push(H(++n+". Action plan"+(m.acts.length?" ("+m.acts.length+" open)":"")));
 const aw=[700,1500,5200,5400,2700,1700,2000,3200];out.push(grid(ACTH,aw,m.acts.length?m.acts.map(actCells):Array.from({length:6},()=>ACTH.map(()=>"\n")),(i,v)=>i===6?auditFill("result",v):undefined));
 out.push(H(++n+". Open items before use"),kv(m.open),H(++n+". Sign-off"),sign(m.mode==="audit"?["Lead auditor","Audited area","Management system manager"]:["Prepared by","Process owner","Top management"]));
 return doc(S(obj.title),"ISO audit working paper, draft for review",out);
}
export function buildAuditXlsx(ExcelJS,obj,intake){
 const wb=new ExcelJS.Workbook();wb.creator="QHSE Expert";const m=model(obj,intake),opt=RESULTS[m.mode],safe=v=>{v=S(v);return/^[=+@]/.test(v)?"'"+v:v},dt=v=>/^\d{4}-\d{2}-\d{2}$/.test(S(v))?new Date(S(v)+"T00:00:00Z"):S(v);
 const hd=ws=>{const r=ws.getRow(1);r.height=30;r.eachCell(c=>{c.font={bold:true,color:{argb:"FFFFFFFF"}};c.fill={type:"pattern",pattern:"solid",fgColor:{argb:"FF1F4E79"}};c.alignment={vertical:"middle",wrapText:true}})},wrap=ws=>ws.eachRow((r,i)=>{if(i>1)r.alignment={vertical:"top",wrapText:true}}),page={orientation:"landscape",paperSize:8,fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:"1:1"};
 const ck=wb.addWorksheet("Checklist",{views:[{state:"frozen",xSplit:4,ySplit:1}],pageSetup:page});
 ck.columns=[["No.",6],["Area",26],["Clause",20],["Topic",28],["Question to ask",48],["Evidence to look at",38],["Typical gap",34],["Priority",10],["Result",24],["Evidence seen and finding",44],["Action",44],["Owner",24],["Due",13],["Closed on",13]].map(([header,width])=>({header,width}));
 for(const g of m.groups)for(const r of g.rows)ck.addRow([Number(r.no),safe(r.area),safe(r.clauses),safe(r.topic),safe(r.question),safe(r.evidence),safe(r.typical_gap),safe(r.priority),safe(r.result),safe(r.finding),safe(r.action),safe(r.owner),dt(r.due),""]);
 hd(ck);wrap(ck);const n=m.count+1;for(const c of[13,14])ck.getColumn(c).numFmt="yyyy-mm-dd";ck.autoFilter={from:{row:1,column:1},to:{row:1,column:14}};
 for(let i=2;i<=n;i++)ck.getCell(i,9).dataValidation={type:"list",allowBlank:false,formulae:['"'+opt.join(",")+'"']};
 ck.addConditionalFormatting({ref:"I2:I"+n,rules:opt.filter(o=>FILL[o]).map((o,i)=>({type:"expression",priority:i+1,formulae:['$I2="'+o+'"'],style:{fill:{type:"pattern",pattern:"solid",bgColor:{argb:"FF"+FILL[o]}}}}))});
 const open=opt.filter(o=>isOpen({result:o})),ok=opt[1];
 ck.addConditionalFormatting({ref:"M2:M"+n,rules:[{type:"expression",priority:20,formulae:['AND(ISNUMBER($M2),$M2<TODAY(),$N2="",OR('+open.map(o=>'$I2="'+o+'"').join(",")+"))"],style:{fill:{type:"pattern",pattern:"solid",bgColor:{argb:"FFF4B6B6"}}}}]});
 const sm=wb.addWorksheet("Summary");sm.columns=[36,12,12,12,15,15,14].map(width=>({width}));sm.addRow([...SUMH(m.mode),"Progress"]);const A="Checklist!$B$2:$B$"+n,R="Checklist!$I$2:$I$"+n;
 m.s.by.forEach((x,i)=>{const r=i+2,cf=o=>"COUNTIFS("+A+",A"+r+","+R+',"'+o+'")';sm.addRow([safe(x.area),{formula:"COUNTIF("+A+",A"+r+")",result:x.total},{formula:"B"+r+"-"+cf("Not assessed"),result:x.assessed},{formula:cf(ok),result:x.ok},{formula:open.map(cf).join("+"),result:x.open},{formula:cf("Not applicable"),result:x.na},{formula:"IF(B"+r+"=0,0,C"+r+"/B"+r+")",result:x.total?x.assessed/x.total:0}])});
 const e=m.s.by.length+1,T=m.s.tot,tr=sm.addRow(["Total",...[["B",T.total],["C",T.assessed],["D",T.ok],["E",T.open],["F",T.na]].map(([c,v])=>({formula:"SUM("+c+"2:"+c+e+")",result:v})),{formula:"IF(B"+(e+1)+"=0,0,C"+(e+1)+"/B"+(e+1)+")",result:T.total?T.assessed/T.total:0}]);tr.font={bold:true};sm.getColumn(7).numFmt="0%";hd(sm);
 const add=(name,hs,ws,rows)=>{const w=wb.addWorksheet(name,{pageSetup:{...page}});w.columns=ws.map(width=>({width}));w.addRow(hs);rows.forEach(r=>w.addRow(r.map(v=>typeof v==="string"?(/^\d{4}-/.test(v)?dt(v):safe(v)):v)));hd(w);wrap(w);return w};
 if(m.plan.length)add("Plan",PLANH,[14,14,34,34,90],m.plan).getColumn(1).numFmt="yyyy-mm-dd";
 if(m.docs.length)add("Documents",DOCH,[46,26,34,14],m.docs).getColumn(4).numFmt="yyyy-mm-dd";
 add("Basis",["Topic","Details"],[26,120],[...m.info,...m.basis,...(m.mode==="audit"?[["Audit conclusion",S(obj.conclusion)]]:[]),...m.open].map(([k,v])=>[k,Array.isArray(v)?v.map(S).join("\n"):S(v)]));
 return wb;
}
export function buildAuditPdf(heading,table,obj,intake){
 const m=model(obj,intake),J=v=>Array.isArray(v)?v.map(S).join("\n"):S(v),two={columnStyles:{0:{cellWidth:48,fontStyle:"bold"}},fontSize:8},rgb=f=>[0,2,4].map(k=>parseInt(f.slice(k,k+2),16)),tint=(v,f)=>f?{content:v,styles:{fillColor:rgb(f)}}:v;let n=0;
 table(["Details",""],m.info.map(([k,v])=>[k,J(v)]),two);heading(++n+". Basis");table(["Topic","Details"],m.basis.map(([k,v])=>[k,J(v)]),two);
 if(m.plan.length){heading(++n+". "+(m.mode==="audit"?"Audit plan":"Work plan on site"));table(PLANH,m.plan,{fontSize:7.5,columnStyles:{0:{cellWidth:26},1:{cellWidth:26},2:{cellWidth:62},3:{cellWidth:62}}})}
 if(m.docs.length){heading(++n+". Core documents and processes");table(DOCH,m.docs,{fontSize:7.5})}
 heading(++n+". Results by area");table(SUMH(m.mode),m.sum,{fontSize:8});if(m.mode==="audit")table(["Audit conclusion"],[[S(obj.conclusion)+"\n\n"]],{fontSize:8});
 heading(++n+". Checklist ("+m.count+" questions)");const w=[10,24,42,78,62,52,18,30,0],cs={};w.forEach((x,i)=>{if(x)cs[i]={cellWidth:x}});
 table(COLS.map(c=>c[0]),m.groups.flatMap(g=>[[{content:g.name+" ("+g.cells.length+")",colSpan:COLS.length,styles:{fontStyle:"bold",fillColor:[213,224,235]}}],...g.cells.map(c=>c.map((v,i)=>tint(v,auditFill(COLS[i][1],v))))]),{fontSize:7,headSize:7,columnStyles:cs});
 heading(++n+". Action plan");table(ACTH,m.acts.length?m.acts.map(r=>actCells(r).map((v,i)=>i===6?tint(v,auditFill("result",v)):v)):Array.from({length:6},()=>ACTH.map(()=>"\n")),{fontSize:7.5,columnStyles:{0:{cellWidth:10},1:{cellWidth:26},4:{cellWidth:44},5:{cellWidth:24},6:{cellWidth:32},7:{cellWidth:48}}});
 heading(++n+". Open items before use");table(["Topic","Items"],m.open.map(([k,v])=>[k,J(v)]),two);heading(++n+". Sign-off");table(["","Name","Position","Signature","Date"],(m.mode==="audit"?["Lead auditor","Audited area","Management system manager"]:["Prepared by","Process owner","Top management"]).map(x=>[x,"","","",""]),{fontSize:9});
}
export const resultOptions=obj=>RESULTS[auditMode(obj)];
export const auditTool={group:"area",all:"All areas",label:"Area",find:"Find by clause, topic or result",what:"question",fields:["clauses","topic","question","evidence","result","finding"]};
export const auditNewRow=(rows,area)=>({no:"",area:area||"Added questions",clauses:"",topic:"",question:"",evidence:"",typical_gap:"",priority:"Medium",result:"Not assessed",finding:"",action:"",owner:"",due:"",step:"3"});

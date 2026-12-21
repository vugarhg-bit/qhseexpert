const H={"content-type":"application/json; charset=utf-8","cache-control":"no-store"};
const reply=(v,s=200)=>new Response(JSON.stringify(v),{status:s,headers:H});
async function db(base,path,token,key,method="GET",body){const r=await fetch(base+path,{method,headers:{apikey:key,authorization:"Bearer "+token,"content-type":"application/json",prefer:"return=representation"},...(body===undefined?{}:{body:JSON.stringify(body)})});const t=await r.text();let d;try{d=t?JSON.parse(t):null}catch{d=t}if(!r.ok)throw new Error(d?.message||"Database request failed ("+r.status+")");return d}
export async function onRequest({request,env}){
 if(!env.SUPABASE_URL||!env.SUPABASE_ANON_KEY)return reply({error:"Supabase is not configured."},503);
 const token=(request.headers.get("authorization")||"").replace(/^Bearer\s+/,"");
 if(!token)return reply({error:"Sign in required."},401);
 const base=env.SUPABASE_URL.replace(/\/$/,""),key=env.SUPABASE_ANON_KEY;
 try{
  const u=await fetch(base+"/auth/v1/user",{headers:{apikey:key,authorization:"Bearer "+token}});
  if(!u.ok)return reply({error:"Session expired."},401);
  const user=await u.json();
  if(request.method==="GET"){
   const url=new URL(request.url),org=url.searchParams.get("organisation_id");
   if(!org)return reply({error:"organisation_id required"},400);
   const docs=await db(base,"/rest/v1/qhse_documents?select=id,title,document_type,status,revision,created_at,updated_at,missing_information,generated_content&organisation_id=eq."+encodeURIComponent(org)+"&order=updated_at.desc&limit=100",token,key);
   return reply({documents:docs});
  }
  if(request.method!=="PATCH"&&request.method!=="POST")return reply({error:"Method not allowed"},405);
  const input=await request.json(),id=String(input.document_id||"");
  if(!id)return reply({error:"document_id required"},400);
  const docs=await db(base,"/rest/v1/qhse_documents?select=*&id=eq."+encodeURIComponent(id),token,key);
  const doc=docs?.[0];if(!doc)return reply({error:"Document not found."},404);
  const members=await db(base,"/rest/v1/organisation_members?select=role&organisation_id=eq."+encodeURIComponent(doc.organisation_id)+"&user_id=eq."+encodeURIComponent(user.id),token,key);
  const role=members?.[0]?.role;if(!role)return reply({error:"Organisation access denied."},403);
  if(input.action==="approve"){
   if(!["owner","admin","approver"].includes(role))return reply({error:"Only an authorised approver can approve this document."},403);
   if(doc.status!=="in_review")return reply({error:"Move the document to review before approval."},409);
   const updated=await db(base,"/rest/v1/qhse_documents?id=eq."+encodeURIComponent(id),token,key,"PATCH",{status:"approved",approved_by:user.id,approved_at:new Date().toISOString()});
   await db(base,"/rest/v1/document_audit_events",token,key,"POST",{organisation_id:doc.organisation_id,document_id:id,actor_id:user.id,event_type:"document_approved",details:{revision:doc.revision}});
   return reply({document:updated?.[0]});
  }
  if(input.action==="submit_review"){
   if(!["owner","admin","author","reviewer"].includes(role))return reply({error:"Insufficient permissions."},403);
   const updated=await db(base,"/rest/v1/qhse_documents?id=eq."+encodeURIComponent(id),token,key,"PATCH",{status:"in_review"});
   await db(base,"/rest/v1/document_audit_events",token,key,"POST",{organisation_id:doc.organisation_id,document_id:id,actor_id:user.id,event_type:"submitted_for_review",details:{revision:doc.revision}});
   return reply({document:updated?.[0]});
  }
  if(!["owner","admin","author","reviewer"].includes(role))return reply({error:"Insufficient permissions to edit this document."},403);
  if(!input.content||typeof input.content!=="object"||Array.isArray(input.content))return reply({error:"Structured document content is required."},400);
  const revision=Number(doc.revision||0)+1;
  const updated=await db(base,"/rest/v1/qhse_documents?id=eq."+encodeURIComponent(id),token,key,"PATCH",{generated_content:input.content,rendered_text:JSON.stringify(input.content,null,2),revision,status:"draft",missing_information:input.content.missing_information||[],approved_by:null,approved_at:null});
  await db(base,"/rest/v1/document_versions",token,key,"POST",{organisation_id:doc.organisation_id,document_id:id,revision,content:input.content,created_by:user.id,change_note:String(input.change_note||"User edited document").slice(0,500)});
  await db(base,"/rest/v1/document_audit_events",token,key,"POST",{organisation_id:doc.organisation_id,document_id:id,actor_id:user.id,event_type:"document_revision_saved",details:{revision}});
  return reply({document:updated?.[0],revision});
 }catch(e){return reply({error:e.message||"Unexpected server error."},500)}
}

const H={"content-type":"application/json; charset=utf-8","cache-control":"no-store"};
const reply=(v,s=200)=>new Response(JSON.stringify(v),{status:s,headers:H});
async function db(base,path,token,key,method="GET",body){
 const r=await fetch(base+path,{method,headers:{apikey:key,authorization:"Bearer "+token,"content-type":"application/json",prefer:"return=representation"},...(body===undefined?{}:{body:JSON.stringify(body)})});
 const t=await r.text();let d;try{d=t?JSON.parse(t):null}catch{d=t}
 if(!r.ok)throw new Error(d?.message||"Database request failed ("+r.status+")");return d;
}
export async function onRequest({request,env}){
 if(!env.SUPABASE_URL||!env.SUPABASE_ANON_KEY)return reply({error:"Supabase is not configured."},503);
 const auth=request.headers.get("authorization")||""; const token=auth.startsWith("Bearer ")?auth.slice(7):"";
 if(!token)return reply({error:"Sign in required."},401);
 const base=env.SUPABASE_URL.endsWith("/")?env.SUPABASE_URL.slice(0,-1):env.SUPABASE_URL,key=env.SUPABASE_ANON_KEY;
 try{
  const u=await fetch(base+"/auth/v1/user",{headers:{apikey:key,authorization:"Bearer "+token}});
  if(!u.ok)return reply({error:"Session expired."},401);
  const user=await u.json();
  if(request.method==="GET"){
   const url=new URL(request.url),org=url.searchParams.get("organization_id");
   if(!org)return reply({error:"organization_id required"},400);
   const docs=await db(base,"/rest/v1/ai_documents?select=id,title,document_type,status,revision,created_at,updated_at,missing_information,generated_content,intake&organization_id=eq."+encodeURIComponent(org)+"&order=updated_at.desc&limit=100",token,key);
   return reply({documents:docs});
  }
  if(request.method!=="PATCH"&&request.method!=="POST")return reply({error:"Method not allowed"},405);
  const raw=await request.text();
  if(raw.length>160000)return reply({error:"Request body is too large."},413);
  let input;try{input=JSON.parse(raw)}catch{return reply({error:"Invalid JSON request."},400)}
  const id=String(input.document_id||"");
  if(!id)return reply({error:"document_id required"},400);
  const docs=await db(base,"/rest/v1/ai_documents?select=*&id=eq."+encodeURIComponent(id),token,key);
  const doc=docs?.[0];if(!doc)return reply({error:"Document not found."},404);
  const members=await db(base,"/rest/v1/memberships?select=role&organization_id=eq."+encodeURIComponent(doc.organization_id)+"&user_id=eq."+encodeURIComponent(user.id),token,key);
  const role=members?.[0]?.role;if(!role)return reply({error:"Organisation access denied."},403);
  if(input.action==="approve"){
   if(role!=="admin")return reply({error:"Only an organisation administrator can approve this document."},403);
   if(doc.status!=="in_review")return reply({error:"Move the document to review before approval."},409);
   const updated=await db(base,"/rest/v1/ai_documents?id=eq."+encodeURIComponent(id),token,key,"PATCH",{status:"approved",approved_by:user.id,approved_at:new Date().toISOString()});
   await db(base,"/rest/v1/ai_document_audit_events",token,key,"POST",{organization_id:doc.organization_id,document_id:id,actor_id:user.id,event_type:"document_approved",details:{revision:doc.revision}});
   return reply({document:updated?.[0]});
  }
  if(input.action==="submit_review"){
   if(!["admin","specialist"].includes(role))return reply({error:"Insufficient permissions."},403);
   if(doc.status!=="draft")return reply({error:"Only a complete draft can be submitted for review."},409);
   if(Array.isArray(doc.missing_information)&&doc.missing_information.length)return reply({error:"Resolve all missing information before submitting this document for review."},409);
   if(!doc.generated_content||typeof doc.generated_content!=="object")return reply({error:"The document has no generated content to review."},409);
   const updated=await db(base,"/rest/v1/ai_documents?id=eq."+encodeURIComponent(id),token,key,"PATCH",{status:"in_review",reviewed_by:user.id});
   await db(base,"/rest/v1/ai_document_audit_events",token,key,"POST",{organization_id:doc.organization_id,document_id:id,actor_id:user.id,event_type:"submitted_for_review",details:{revision:doc.revision}});
   return reply({document:updated?.[0]});
  }
  if(!["admin","specialist"].includes(role))return reply({error:"Insufficient permissions to edit this document."},403);
  if(!input.content||typeof input.content!=="object"||Array.isArray(input.content))return reply({error:"Structured document content is required."},400);
  if(doc.status==="approved"&&role!=="admin")return reply({error:"Only an administrator can reopen an approved document."},403);
  const revision=Number(doc.revision||0)+1;
  const updated=await db(base,"/rest/v1/ai_documents?id=eq."+encodeURIComponent(id),token,key,"PATCH",{generated_content:input.content,rendered_text:JSON.stringify(input.content,null,2),revision,status:"draft",missing_information:input.content.missing_information||[],approved_by:null,approved_at:null});
  await db(base,"/rest/v1/ai_document_versions",token,key,"POST",{organization_id:doc.organization_id,document_id:id,revision,content:input.content,created_by:user.id,change_note:String(input.change_note||"User edited document").slice(0,500)});
  await db(base,"/rest/v1/ai_document_audit_events",token,key,"POST",{organization_id:doc.organization_id,document_id:id,actor_id:user.id,event_type:"document_revision_saved",details:{revision}});
  return reply({document:updated?.[0],revision});
 }catch(e){return reply({error:e.message||"Unexpected server error."},500)}
}

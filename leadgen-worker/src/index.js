// QHSE Expert Lead Generation Agent — isolated from the certificate service.
// Required secrets: ADMIN_TOKEN, BRAVE_SEARCH_API_KEY, HUNTER_API_KEY
// Required binding: LEADS (dedicated Cloudflare KV namespace)
const corsHeaders = (env, origin) => {
  const allowed = [env.SITE || "https://qhseexpert.com", "https://www.qhseexpert.com"];
  const ok = allowed.includes(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : (env.SITE || "https://qhseexpert.com"),
    "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
    "Vary": "Origin"
  };
};
const json = (env, req, data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...corsHeaders(env, req.headers.get("Origin") || "") }
});
const clean = (v, n = 120) => String(v ?? "").trim().replace(/[\u0000-\u001f]/g, " ").slice(0, n);
const blockedHosts = new Set([
  "linkedin.com","facebook.com","instagram.com","youtube.com","x.com","twitter.com","wikipedia.org",
  "crunchbase.com","zoominfo.com","opencorporates.com","bloomberg.com","glassdoor.com","indeed.com",
  "dnb.com","yellowpages.com","yelp.com","mapquest.com","rocketreach.co","theorg.com"
]);
const domainOf = raw => {
  try {
    const u = new URL(raw);
    if (!/^https?:$/.test(u.protocol)) return null;
    const h = u.hostname.toLowerCase().replace(/^www\./, "");
    if (!h || [...blockedHosts].some(x => h === x || h.endsWith("." + x)) || h.includes("..") ||
        h === "localhost" || /^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.endsWith(".local")) return null;
    if (/\.(pdf|docx?|xlsx?|pptx?|jpg|jpeg|png|zip)$/i.test(u.pathname)) return null;
    return h;
  } catch { return null; }
};
async function authorized(req, env) {
  const expected = String(env.ADMIN_TOKEN || "");
  const supplied = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!expected || !supplied) return false;
  const enc = new TextEncoder();
  const [aHash,bHash] = await Promise.all([expected,supplied].map(v=>crypto.subtle.digest("SHA-256",enc.encode(v))));
  const a=new Uint8Array(aHash), b=new Uint8Array(bHash);
  let diff=a.length^b.length;
  for(let i=0;i<Math.min(a.length,b.length);i++) diff|=a[i]^b[i];
  return diff===0;
}
async function braveSearch(env, query, count) {
  const u=new URL("https://api.search.brave.com/res/v1/web/search");
  u.searchParams.set("q",query); u.searchParams.set("count",String(count)); u.searchParams.set("safesearch","moderate");
  const r=await fetch(u,{headers:{"Accept":"application/json","X-Subscription-Token":env.BRAVE_SEARCH_API_KEY}});
  if(!r.ok) throw new Error("Search provider returned HTTP "+r.status);
  const data=await r.json();
  return (data.web?.results||[]).map(x=>({title:clean(x.title,240),url:clean(x.url,1000),description:clean(x.description,500)})).filter(x=>domainOf(x.url));
}
async function hunterDomainSearch(env,domain) {
  const u=new URL("https://api.hunter.io/v2/domain-search");
  u.searchParams.set("domain",domain); u.searchParams.set("limit","10"); u.searchParams.set("api_key",env.HUNTER_API_KEY);
  const r=await fetch(u);
  if(!r.ok) return {emails:[],error:"Hunter HTTP "+r.status};
  const data=await r.json();
  const emails=(data.data?.emails||[]).filter(e=>e.value&&!/^(noreply|no-reply|donotreply)@/i.test(e.value)).map(e=>({
    email:clean(e.value,200).toLowerCase(),type:clean(e.type||"unknown",30),
    confidence:Number.isFinite(e.confidence)?e.confidence:null,
    firstName:clean(e.first_name,80),lastName:clean(e.last_name,80),
    position:clean(e.position,120),department:clean(e.department,80),
    verification:clean(e.verification?.status||"unknown",40),
    sources:(e.sources||[]).slice(0,5).map(s=>({uri:clean(s.uri,1000),extractedOn:clean(s.extracted_on,40)}))
  }));
  return {emails,organization:clean(data.data?.organization,200),pattern:clean(data.data?.pattern,80)};
}
function buyingSignals(text) {
  const t=String(text||"").toLowerCase();
  const rules=[
    ["project_award",/awarded|contract award|wins? (?:the )?contract|selected for|project award/],
    ["project_mobilization",/mobiliz|construction start|groundbreaking|site establishment|commenc(?:e|ed|ing)/],
    ["hse_recruitment",/hse manager|qhse manager|safety manager|hse director|safety officer|hse jobs|qhse jobs/],
    ["tender_prequalification",/tender|prequalif|vendor registration|supplier registration|bid invitation/],
    ["iso_quality_need",/iso 45001|iso 14001|iso 9001|certification|surveillance audit|integrated management system/],
    ["expansion",/expansion|new facility|new plant|new market|new office|new country/]
  ];
  return rules.filter(([,re])=>re.test(t)).map(([name])=>name);
}
function scoreLead(item,signals,emails,contacts) {
  let score=25;
  if(item.url && /\/(?:contact|about|company|services)(?:[/?#]|$)/i.test(new URL(item.url).pathname)) score+=3;
  score+=Math.min(signals.length*10,40);
  if(emails.length) score+=10;
  if(contacts.length) score+=Math.min(contacts.length*4,12);
  if(/epc|engineering|construction|oil|gas|energy|industrial|offshore|pipeline|drilling/i.test(item.title+" "+item.description)) score+=10;
  return Math.min(100,score);
}
async function runSearch(req,env) {
  const body=await req.json().catch(()=>({}));
  const industry=clean(body.industry||"EPC contractors and oil and gas services",140);
  const country=clean(body.country||"International",80);
  const limit=Math.max(1,Math.min(15,Number(body.limit)||10));
  const query=clean(body.query||(industry+" companies "+country+" official website projects contracts"),300);
  const results=await braveSearch(env,query,Math.min(20,limit*2));
  const domains=[],seen=new Set();
  for(const item of results){
    const domain=domainOf(item.url);
    if(!domain||seen.has(domain)) continue;
    seen.add(domain); domains.push({domain,...item});
    if(domains.length>=limit) break;
  }
  const leads=[];
  // Keep provider calls bounded to reduce rate-limit spikes.
  for(let i=0;i<domains.length;i+=3){
    const batch=domains.slice(i,i+3);
    const batchLeads=await Promise.all(batch.map(async item=>{
    const found=await hunterDomainSearch(env,item.domain);
    const relevant=found.emails.filter(e=>/qhse|hse|safety|quality|procurement|project|operations|engineering|management/i.test([e.position,e.department].join(" ")));
    const signals=buyingSignals(item.title+" "+item.description);
    const record={
      id:item.domain,companyDomain:item.domain,companyName:found.organization||item.title,
      country,industry,website:"https://"+item.domain,
      discovery:{title:item.title,description:item.description,sourceUrl:item.url,searchedAt:new Date().toISOString(),query},
      emails:found.emails,relevantContacts:relevant,emailCount:found.emails.length,
      contactCount:relevant.length,emailPattern:found.pattern||"",
      buyingSignals:signals,leadScore:scoreLead(item,signals,found.emails,relevant),
      priority:scoreLead(item,signals,found.emails,relevant)>=70?"high":scoreLead(item,signals,found.emails,relevant)>=45?"medium":"research",
      providerError:found.error||null,
      status:found.emails.length?"emails_found_check_verification":"no_public_email_found",
      lastUpdated:new Date().toISOString()
    };
    await env.LEADS.put("lead:"+item.domain,JSON.stringify(record));
    return record;
    }));
    leads.push(...batchLeads);
  }
  return {query,country,industry,scannedDomains:domains.length,leads};
}
export default {
  async fetch(req,env) {
    const url=new URL(req.url);
    if(req.method==="OPTIONS") return new Response(null,{status:204,headers:corsHeaders(env,req.headers.get("Origin")||"")});
    if(url.pathname==="/api/health"&&req.method==="GET") return json(env,req,{ok:true,service:"qhseexpert-leadgen",configured:{search:!!env.BRAVE_SEARCH_API_KEY,emailDiscovery:!!env.HUNTER_API_KEY,storage:!!env.LEADS,adminAuth:!!env.ADMIN_TOKEN}});
    if(!url.pathname.startsWith("/api/")) return new Response("QHSE Expert Lead Generation Agent",{status:200});
    if(!(await authorized(req,env))) return json(env,req,{error:"Unauthorized"},401);
    if(!env.LEADS) return json(env,req,{error:"LEADS KV binding is missing"},503);
    try {
      if(url.pathname==="/api/search"&&req.method==="POST"){
        if(!env.BRAVE_SEARCH_API_KEY||!env.HUNTER_API_KEY) return json(env,req,{error:"Configure BRAVE_SEARCH_API_KEY and HUNTER_API_KEY Worker secrets first."},503);
        return json(env,req,await runSearch(req,env));
      }
      if(url.pathname==="/api/automation/status"&&req.method==="GET"){
        const raw=await env.LEADS.get("automation:last-run");
        const error=await env.LEADS.get("automation:last-error");
        return json(env,req,{scheduled:true,schedule:"Weekdays 09:00 Asia/Baku",lastRun:raw?JSON.parse(raw):null,lastError:error?JSON.parse(error):null});
      }
      if(url.pathname==="/api/leads"&&req.method==="GET"){
        const limit=Math.max(1,Math.min(100,Number(url.searchParams.get("limit"))||100));
        const cursor=url.searchParams.get("cursor")||undefined;
        const page=await env.LEADS.list({prefix:"lead:",limit,cursor});
        const leads=(await Promise.all(page.keys.map(async k=>{const raw=await env.LEADS.get(k.name);return raw?JSON.parse(raw):null;}))).filter(Boolean);
        leads.sort((a,b)=>String(b.lastUpdated).localeCompare(String(a.lastUpdated)));
        return json(env,req,{leads,cursor:page.list_complete?null:page.cursor,complete:page.list_complete!==false});
      }
      if(url.pathname==="/api/leads"&&req.method==="DELETE"){
        const domain=clean(url.searchParams.get("domain"),253).toLowerCase().replace(/^www\./,"");
        if(!domain) return json(env,req,{error:"domain is required"},400);
        await env.LEADS.delete("lead:"+domain);
        return json(env,req,{deleted:domain});
      }
      return json(env,req,{error:"Not found"},404);
    } catch(err) { return json(env,req,{error:clean(err?.message||"Internal error",300)},502); }
  },
  async scheduled(controller, env, ctx) {
    ctx.waitUntil((async () => {
      const lockKey = "automation:daily-lock";
      const existing = await env.LEADS.get(lockKey);
      if (existing) return;
      await env.LEADS.put(lockKey, new Date().toISOString(), { expirationTtl: 60 * 60 * 3 });
      // Work through geographic phases in order: countries around Azerbaijan,
      // then the wider Middle East, then Europe. Three markets per weekday run.
      const phases = [
        { name: "near_azerbaijan", countries: [
          "Georgia", "Armenia", "Turkey", "Russia", "Iran",
          "Kazakhstan", "Turkmenistan", "Uzbekistan"
        ]},
        { name: "middle_east", countries: [
          "Saudi Arabia", "United Arab Emirates", "Qatar", "Oman",
          "Bahrain", "Kuwait", "Iraq", "Jordan", "Lebanon", "Israel",
          "Egypt", "Yemen"
        ]},
        { name: "europe", countries: [
          "United Kingdom", "Ireland", "Germany", "France", "Netherlands",
          "Belgium", "Luxembourg", "Switzerland", "Austria", "Italy",
          "Spain", "Portugal", "Greece", "Cyprus", "Malta", "Poland",
          "Czechia", "Slovakia", "Hungary", "Romania", "Bulgaria",
          "Croatia", "Slovenia", "Serbia", "Bosnia and Herzegovina",
          "Montenegro", "Albania", "North Macedonia", "Kosovo",
          "Moldova", "Ukraine", "Belarus", "Lithuania", "Latvia",
          "Estonia", "Denmark", "Sweden", "Norway", "Finland",
          "Iceland", "Luxembourg", "Monaco", "Andorra", "San Marino"
        ]}
      ];
      const cursorKey = "automation:geo-cursor";
      const savedCursor = await env.LEADS.get(cursorKey, "json") || { phase: 0, index: 0 };
      let phaseIndex = Math.max(0, Math.min(phases.length - 1, Number(savedCursor.phase) || 0));
      let countryIndex = Math.max(0, Number(savedCursor.index) || 0);
      const batch = [];
      while (batch.length < 3 && phaseIndex < phases.length) {
        const phase = phases[phaseIndex];
        if (countryIndex >= phase.countries.length) { phaseIndex++; countryIndex = 0; continue; }
        batch.push({ phase: phase.name, country: phase.countries[countryIndex++] });
      }
      const report = { startedAt: new Date().toISOString(), countries: [], totalSaved: 0, errors: [] };
      for (const region of batch) {
        try {
          const query = "EPC oil gas engineering construction industrial services companies " + region.country + " official website projects contracts";
          const req = new Request("https://internal/api/search", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              industry: "EPC, Oil & Gas, engineering and industrial services",
              country: region.country,
              limit: 5,
              query
            })
          });
          const result = await runSearch(req, env);
          report.countries.push({ phase: region.phase, country: region.country, scanned: result.scannedDomains, saved: result.leads.length });
          report.totalSaved += result.leads.length;
        } catch (err) {
          report.errors.push({ country: region.country, error: clean(err?.message || "Search failed", 240) });
        }
      }
      const cycleComplete = phaseIndex >= phases.length;
      await env.LEADS.put(cursorKey, JSON.stringify(cycleComplete ? { phase: 0, index: 0 } : { phase: phaseIndex, index: countryIndex }));
      report.nextPhase = cycleComplete ? "cycle_complete" : phases[phaseIndex]?.name || "completed";
      report.nextCountryIndex = cycleComplete ? 0 : countryIndex;
      report.completedAt = new Date().toISOString();
      await env.LEADS.put("automation:last-run", JSON.stringify(report));
      await env.LEADS.delete(lockKey);
    })().catch(async err => {
      await env.LEADS.put("automation:last-error", JSON.stringify({
        at: new Date().toISOString(), error: clean(err?.message || "Automation failed", 300)
      }));
      await env.LEADS.delete("automation:daily-lock");
    }));
  }
};
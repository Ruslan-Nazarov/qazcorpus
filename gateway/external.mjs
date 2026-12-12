// Source adapters: fixed allowlisted upstream, no arbitrary URL or scraping.
export const registry=[
 {id:"tatoeba",title:"Tatoeba",status:"live_adapter",type:"parallel",languages:["kaz","rus","eng","tur","kir","uzb"],url:"https://tatoeba.org/en/downloads",api:"https://api.tatoeba.org/v1/sentences",documentation:"https://api.tatoeba.org/",licence:"Per record: CC BY 2.0 FR or CC0",access:"public documented API",scope:"Community-contributed sentences and direct translation links; not morphologically annotated. No bulk copy."},
 {id:"kazparc",title:"ISSAI KazParC",status:"access_required",type:"parallel",url:"https://huggingface.co/datasets/issai/kazparc",licence:"CC BY 4.0 stated by authors",evidence:"https://issai.nu.edu.kz/2024/07/01/kazparc-kazakh-parallel-corpus-for-machine-translation/",access:"Dataset terms must be accepted by account owner; no bypass"},
 {id:"kazlit",title:"KazLit-Parallel",status:"rights_review",type:"literary_parallel",url:"https://huggingface.co/datasets/SagiAbd/KazLit-Parallel",licence:"CC BY 4.0 subject to underlying literary rights",access:"No ingestion pending rights and provenance review"},
 {id:"flores-plus",title:"FLORES+",status:"access_required",type:"evaluation",url:"https://huggingface.co/datasets/openlanguagedata/flores_plus",licence:"CC BY-SA 4.0; provider asks against public unprotected redistribution",access:"Gated; no ingestion"},
 {id:"official-qazcorpus",title:"Қазақ тілінің ұлттық корпусы",status:"not_connected",type:"national_corpus",url:"https://qazcorpus.kz/",access:"Public website; documented reusable API and permission for database reuse not established"}
];
export const parallelTool={name:"search_parallel",description:"Search Tatoeba live for Kazakh sentences or their direct Russian, English, Turkish, Kyrgyz or Uzbek translations. Returns source IDs, attribution, licenses and upstream result counts; not grammatical annotation.",inputSchema:{type:"object",properties:{q:{type:"string",minLength:1,maxLength:120},language:{enum:["kaz","rus","eng","tur","kir","uzb"]},target:{enum:["kaz","rus","eng","tur","kir","uzb"]},limit:{type:"integer",minimum:1,maximum:10}},required:["q"],additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:true}};
export const sourcesTool={name:"list_data_sources",description:"List external linguistic source integration status, rights and access limits.",inputSchema:{type:"object",additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}};
const bad=(message,status=400)=>{throw Object.assign(new Error(message),{status})};
const codes=new Set(["kaz","rus","eng","tur","kir","uzb"]);
const licenses={"CC BY 2.0 FR":"https://creativecommons.org/licenses/by/2.0/fr/","CC0":"https://creativecommons.org/publicdomain/zero/1.0/","CC0 1.0":"https://creativecommons.org/publicdomain/zero/1.0/"};
function record(x,language){
 if(!x||!Number.isSafeInteger(x.id)||x.id<=0||x.lang!==language||typeof x.text!=="string"||!x.text.trim()||x.text.length>3000||!Object.hasOwn(licenses,x.license)||x.is_unapproved===true)return null;
 if(x.license==="CC BY 2.0 FR"&&(typeof x.owner!=="string"||!x.owner.trim()))return null;
 return {id:"tatoeba:"+x.id,sourceId:x.id,language:x.lang,text:x.text,author:x.owner||null,license:x.license,licenseUrl:licenses[x.license],url:"https://tatoeba.org/en/sentences/show/"+x.id,annotation:"none"};
}
export async function searchParallel(p,fetcher=fetch){
 if(!p||typeof p!=="object"||Array.isArray(p)||Object.keys(p).some(k=>!Object.hasOwn(parallelTool.inputSchema.properties,k)))bad("Invalid arguments");
 const q=typeof p.q==="string"?p.q.trim().normalize("NFC"):"",lang=p.language||"kaz",target=p.target||"rus",limit=p.limit===undefined?5:Number(p.limit);
 if(!q||q.length>120||!codes.has(lang)||!codes.has(target)||lang===target||!(lang==="kaz"||target==="kaz")||!Number.isInteger(limit)||limit<1||limit>10)bad("Require query, distinct language pair including kaz, limit 1–10");
 const url=new URL("https://api.tatoeba.org/v1/sentences");
 for(const [k,v] of Object.entries({lang,q,sort:"relevance",limit,"showtrans:lang":target,"trans:lang":target,"trans:is_direct":"yes","is_unapproved":"no"}))url.searchParams.set(k,String(v));
 let r;try{r=await fetcher(url.toString(),{headers:{Accept:"application/json","User-Agent":"QazCorpus/0.2 read-only corpus research"},redirect:"error",signal:AbortSignal.timeout(10000)})}catch{bad("Tatoeba unavailable or timed out",502)}
 if(!r.ok)bad("Tatoeba upstream HTTP "+r.status,r.status===429?503:502);
 let raw;try{const reader=r.body.getReader();let total=0,txt="",dec=new TextDecoder();try{while(true){const {value,done}=await reader.read();if(done)break;total+=value.byteLength;if(total>524288){await reader.cancel();bad("Upstream response exceeded limit",502)}txt+=dec.decode(value,{stream:true})}raw=JSON.parse(txt+dec.decode())}finally{reader.releaseLock()}}catch{bad("Invalid or oversized upstream response",502)}
 if(!Array.isArray(raw?.data))bad("Unexpected Tatoeba response",502);
 const results=[];for(const row of raw.data.slice(0,limit)){const source=record(row,lang);if(!source)continue;const translations=(Array.isArray(row.translations)?row.translations:[]).filter(x=>x.is_direct===true).map(x=>record(x,target)).filter(Boolean).slice(0,8);if(translations.length)results.push({...source,translations:translations.map(x=>({...x,relation:"direct_translation_link"}))})}
 return {source:registry[0],query:{q,language:lang,target,limit},upstreamTotal:Number.isSafeInteger(raw.paging?.total)&&raw.paging.total>=0?raw.paging.total:null,upstreamHasNext:raw.paging?.has_next===true,returned:results.length,results,limitation:"Live community data. Upstream counts are not independently verified; some rows omitted for licence, attribution, approval or direct-link constraints. No word-level alignment, morphology or national frequency inference."};
}

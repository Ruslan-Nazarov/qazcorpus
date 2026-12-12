// Source adapters: fixed allowlisted upstream, no arbitrary URL or scraping.
import {dictionarySource} from "./dictionary.mjs";
import {nerSource} from "./ner.mjs";
export const registry=[dictionarySource,nerSource,
 {id:"issai-ksc",title:"ISSAI Kazakh Speech Corpus / SLR102",status:"storage_required",type:"speech",url:"https://openslr.org/102/",licence:"CC BY 4.0",access:"19 GB speech, transcripts and metadata archive; separate storage/selection required, not imported"},
 {id:"issai-ksc2",title:"ISSAI Kazakh Speech Corpus 2",status:"storage_required",type:"speech",url:"https://issai.nu.edu.kz/kz-speech-corpus/",licence:"CC BY 4.0",access:"Large multipart download; no audio imported or claimed"},
 {id:"apertium-kaz",title:"Apertium Kazakh",status:"candidate",type:"morphological_analyzer",url:"https://github.com/apertium/apertium-kaz",licence:"GPL-3.0",access:"Open code and linguistic data; runtime integration and licence review pending"},
 {id:"tatoeba",title:"Tatoeba",status:"snapshot_adapter",type:"parallel",languages:["kaz","rus","eng","tur","kir","uzb"],url:"https://tatoeba.org/en/downloads",api:"https://api.tatoeba.org/v1/sentences",documentation:"https://api.tatoeba.org/",licence:"Per record: CC BY 2.0 FR or CC0",access:"Official downloadable language and direct-link exports; API documented but Worker upstream unavailable at first test",scope:"Attributed community-contributed sentences and direct translation links, no morphological annotation. Search published export snapshot."},
 {id:"kazparc",title:"ISSAI KazParC",status:"access_required",type:"parallel",url:"https://huggingface.co/datasets/issai/kazparc",licence:"CC BY 4.0 stated by authors",evidence:"https://issai.nu.edu.kz/2024/07/01/kazparc-kazakh-parallel-corpus-for-machine-translation/",access:"Dataset terms must be accepted by account owner; no bypass"},
 {id:"kazlit",title:"KazLit-Parallel",status:"rights_review",type:"literary_parallel",url:"https://huggingface.co/datasets/SagiAbd/KazLit-Parallel",licence:"CC BY 4.0 subject to underlying literary rights",access:"No ingestion pending rights and provenance review"},
 {id:"flores-plus",title:"FLORES+",status:"access_required",type:"evaluation",url:"https://huggingface.co/datasets/openlanguagedata/flores_plus",licence:"CC BY-SA 4.0; provider asks against public unprotected redistribution",access:"Gated; no ingestion"},
 {id:"official-qazcorpus",title:"Қазақ тілінің ұлттық корпусы",status:"not_connected",type:"national_corpus",url:"https://qazcorpus.kz/",access:"Public website; documented reusable API and permission for database reuse not established"}
];
export const parallelTool={name:"search_parallel",description:"Search the imported official Tatoeba export for Kazakh sentences or their direct Russian, English, Turkish, Kyrgyz or Uzbek translations. Literal substring search; returns source IDs, attribution, licence, snapshot coverage and direct links; not grammatical annotation.",inputSchema:{type:"object",properties:{q:{type:"string",minLength:1,maxLength:120},language:{enum:["kaz","rus","eng","tur","kir","uzb"]},target:{enum:["kaz","rus","eng","tur","kir","uzb"]},limit:{type:"integer",minimum:1,maximum:10}},required:["q"],additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:true}};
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

export async function searchParallelSnapshot(p,assets,origin){
 if(!p||typeof p!=="object"||Array.isArray(p)||Object.keys(p).some(k=>!Object.hasOwn(parallelTool.inputSchema.properties,k)))bad("Invalid arguments");
 const q=typeof p.q==="string"?p.q.trim().normalize("NFC"):"",language=p.language||"kaz",target=p.target||"rus",limit=p.limit===undefined?5:Number(p.limit);
 if(!q||q.length>120||!codes.has(language)||!codes.has(target)||language===target||!(language==="kaz"||target==="kaz")||!Number.isInteger(limit)||limit<1||limit>10)bad("Require query, distinct language pair including kaz, limit 1–10");
 const pair=language==="kaz"?target:language;
 async function read(path){const r=await assets.fetch(new Request(new URL("/data/"+path,origin)));if(!r.ok)bad("Snapshot unavailable",503);return r.json()}
 const [data,manifest]=await Promise.all([read("tatoeba-"+pair+".json"),read("tatoeba-manifest.json")]);
 const from=language==="kaz"?data.kaz:data.other,to=language==="kaz"?data.other:data.kaz,query=q.toLowerCase(),matches=[];
 for(const [id,row] of Object.entries(from))if(row[0].normalize("NFC").toLowerCase().includes(query))matches.push(+id);
 const wanted=new Set(matches.slice(0,limit)),links=new Map();
 for(const [k,o] of data.links){const [a,b]=language==="kaz"?[k,o]:[o,k];if(wanted.has(a)){if(!links.has(a))links.set(a,[]);links.get(a).push(b)}}
 const make=(id,row,lang)=>({id:"tatoeba:"+id,sourceId:id,text:row[0],author:row[1],modified:row[2],language:lang,license:"CC BY 2.0 FR",licenseUrl:"https://creativecommons.org/licenses/by/2.0/fr/",url:"https://tatoeba.org/en/sentences/show/"+id,annotation:"none"});
 const results=matches.slice(0,limit).map(id=>({...make(id,from[id],language),translations:(links.get(id)||[]).slice(0,8).map(j=>({...make(j,to[j],target),relation:"direct_translation_link"}))}));
 return {source:registry[0],query:{q,language,target,limit},snapshotFetchedAt:manifest.snapshotFetchedAt,coverage:manifest.pairs[pair],matchMode:"literal_substring",total:matches.length,returned:results.length,results,limitation:"Official export snapshot. Only records with attributable owners and direct links. No approval flags or grammatical annotation. Counts describe the imported linked subset only."};
}

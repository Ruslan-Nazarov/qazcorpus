// Shared read-only service contract. No provider calls or remote scraping.
export function makeCore(data){
 const {corpus,editorial,revision}=data;
 const norm=s=>String(s??"").normalize("NFC").toLowerCase();
 const fail=(message,status=400)=>{throw Object.assign(new Error(message),{status})};
 const str=(v,name,max=160)=>{if(typeof v!=="string"||!v.trim()||v.length>max)fail("Invalid "+name);return v.trim()};
 const opt=(v,n,max)=>v===undefined||v===""?"":str(v,n,max);
 const int=(v,def,min,max)=>{if(v===undefined||v==="")return def;if(typeof v!=="number"&&!(typeof v==="string"&&/^\d+$/.test(v)))fail("Invalid integer");const n=Number(v);if(!Number.isSafeInteger(n)||n<min||n>max)fail("Integer outside bounds");return n};
 const byId=new Map(corpus.map(s=>[s.id,s])),edById=new Map(editorial.sentences.map(s=>[s.id,s])),cards=new Map(editorial.cards.map(c=>[c.tokenId,c])),topics=new Map(editorial.topics.map(t=>[t.id,t])),sources=new Map(editorial.sources.map(s=>[s.id,s]));
 const ud={id:"ud-kk-ktb-r2.18",title:"UD Kazakh-KTB",version:"r2.18",url:"https://github.com/UniversalDependencies/UD_Kazakh-KTB/tree/r2.18",license:"CC BY-SA 4.0",licenseUrl:"https://creativecommons.org/licenses/by-sa/4.0/",status:"source_annotation"};
 const ed={id:"editorial",title:"QazCorpus editorial grammar",version:"1.0.0",status:"editorial_review",limitation:"Independent linguistic review incomplete; not corpus evidence"};
 const scope={id:ud.id,sentences:corpus.length,tokenUnits:corpus.reduce((n,s)=>n+s.tokens.length,0),official:false};
 const indexed=corpus.map(s=>({s,text:norm(s.text),tokens:s.tokens.map(t=>({t,form:norm(t[1]),lemma:norm(t[2]),features:new Set(t[4].split("|"))}))}));
 const evidence=s=>({id:s.id,text:s.text,source:{...ud,recordId:s.id,document:s.id.split(":")[0]},annotation:"source_UD"});
 const token=t=>({id:t[0],form:t[1],lemma:t[2],upos:t[3],features:t[4],head:t[5],deprel:t[6]});
 const envelope=(result)=>({revision,readOnly:true,official:false,...result});
 function search(p={}){
  const q=norm(opt(p.q,"q",160)),mode=p.mode||"lemma";
  if(!["lemma","form","text"].includes(mode))fail("Invalid mode");
  const pos=opt(p.pos,"pos",20),feat=opt(p.feature,"feature",80),rel=opt(p.relation,"relation",50);
  if(!q&&!pos&&!feat&&!rel)fail("Provide q or a filter");
  const limit=int(p.limit,10,1,20),offset=int(p.offset,0,0,1000),results=[];let total=0,matchedTokens=0;
  for(const row of indexed){
   if(mode==="text"&&q&&!row.text.includes(q))continue;
   const filtered=row.tokens.filter(x=>x.t[3]!=="PUNCT"&&(!q||mode==="text"||x[mode]===q)&&(!pos||x.t[3]===pos)&&(!feat||x.features.has(feat))&&(!rel||x.t[6]===rel));
   if(!filtered.length&&!(mode==="text"&&q&&!pos&&!feat&&!rel))continue;
   const matches=mode==="text"&&!pos&&!feat&&!rel?[]:filtered.map(x=>x.t[0]);
   matchedTokens+=matches.length;
   if(total>=offset&&results.length<limit)results.push({...evidence(row.s),matchTokenIds:matches});
   total++;
  }
  return envelope({scope,query:{q,mode,pos,feature:feat,relation:rel},total,matchedTokens:mode==="text"&&!pos&&!feat&&!rel?null:matchedTokens,offset,limit,nextOffset:offset+limit<total&&offset+limit<=1000?offset+limit:null,results});
 }
 function observations(p){
  const q=norm(str(p.q,"q")),mode=p.mode||"form";
  if(!["form","lemma"].includes(mode))fail("Invalid mode");
  const limit=int(p.limit,10,1,20),groups=new Map();let total=0;
  for(const row of indexed)for(const x of row.tokens){
   if(x.t[3]==="PUNCT"||x[mode]!==q)continue;
   const t=token(x.t),key=JSON.stringify([t.form,t.lemma,t.upos,t.features]);
   if(!groups.has(key))groups.set(key,{form:t.form,lemma:t.lemma,upos:t.upos,features:t.features,count:0,examples:[]});
   const g=groups.get(key);g.count++;total++;
   if(g.examples.length<3)g.examples.push({sentence:evidence(row.s),token:t,head:row.s.tokens.filter(y=>y[0]===t.head).map(token)});
  }
  const all=[...groups.values()].sort((a,b)=>b.count-a.count);
  return envelope({query:{q,mode},scope,source:ud,status:total?"attested":"not_attested",matchedTokens:total,distinctObservations:all.length,observations:all.slice(0,limit),productiveAnalysis:{status:"not_connected",analyses:[]},limitation:"Observed source annotations only; absence is not proof of invalidity. Counts are sample counts, not national probabilities. No morpheme segmentation inferred."});
 }
 function context(p){
  const id=str(p.id,"id"),s=byId.get(id);
  if(!s)fail("Unknown corpus sentence",404);
  const parts=id.split(":"),n=Number(parts[1]),doc=parts[0];
  const neighbors=corpus.filter(x=>{const a=x.id.split(":");return a[0]===doc&&Math.abs(Number(a[1])-n)===1}).slice(0,4).map(evidence);
  return envelope({sentence:{...evidence(s),tokens:s.tokens.map(token)},neighbors,limitation:"Adjacent source records, not guaranteed uninterrupted original context"});
 }
 function sentence(p){const id=str(p.id,"id");if(byId.has(id))return context({id});const s=edById.get(id);if(!s)fail("Unknown sentence",404);return envelope({sentence:s,source:ed});}
 function word(p){const id=str(p.id,"id");if(cards.has(id)){const c=cards.get(id);return envelope({card:c,source:ed,grammar:c.knowledgeIds.map(id=>topics.get(id)).filter(Boolean)});}
 const s=byId.get(id);if(!s)fail("Unknown sentence or editorial token",404);const t=s.tokens.find(t=>t[0]===int(p.tokenId,0,1,10000));if(!t)fail("Unknown token",404);
 return envelope({sentence:evidence(s),token:token(t),head:s.tokens.filter(x=>x[0]===t[5]).map(token),dependents:s.tokens.filter(x=>x[5]===t[0]).map(token),source:ud,limitation:"UD features are not a verified morpheme segmentation"});
 }
 function grammar(p){const id=str(p.id,"id"),t=topics.get(id);if(!t)fail("Unknown grammar topic",404);return envelope({topic:t,source:ed,bibliography:(t.sources||[]).map(r=>({locator:r.locator,source:sources.get(r.sourceId)||{id:r.sourceId}}))});}
 function statistics(p={}){if(!p.q&&!p.pos&&!p.feature&&!p.relation)return envelope({scope,source:ud,limitation:"Counts describe this sample only"});const x=search({...p,limit:1,offset:0});return envelope({scope,query:x.query,matchedSentences:x.total,matchedTokens:x.matchedTokens,denominatorSentences:scope.sentences,denominatorTokenUnits:scope.tokenUnits,limitation:"Token units include punctuation; no national frequency inference"});}
 const source=p=>{const id=str(p.id,"id");const x=id===ud.id?ud:id===ed.id?ed:sources.get(id);if(!x)fail("Unknown source",404);return envelope({source:x});};
 const catalogue=()=>envelope({scope,corpus:ud,editorial:{...ed,sentences:editorial.sentences.length,cards:editorial.cards.length,topics:editorial.topics.length},externalOfficialCorpus:"not_connected",paidModels:false});
 const string={type:"string",minLength:1,maxLength:160},idSchema={type:"object",properties:{id:string},required:["id"],additionalProperties:false};
 const searchSchema={type:"object",properties:{q:string,mode:{enum:["lemma","form","text"]},pos:{type:"string"},feature:{type:"string"},relation:{type:"string"},limit:{type:"integer",minimum:1,maximum:20},offset:{type:"integer",minimum:0,maximum:1000}},additionalProperties:false};
 const defs=[
 ["get_catalogue","Sources, versions and coverage", {type:"object",additionalProperties:false},catalogue],
 ["search_corpus","Search attested UD sentences; exact lemma/form or substring text. Filters apply to the same token.",searchSchema,search],
 ["get_form_observations","Exact form or lemma: observed morphological variants, counts and syntactic evidence; no productive analysis.",{type:"object",properties:{q:string,mode:{enum:["form","lemma"]},limit:{type:"integer",minimum:1,maximum:20}},required:["q"],additionalProperties:false},observations],
 ["get_context","Corpus sentence and adjacent source records",idSchema,context],
 ["get_sentence_analysis","Existing UD or editorial sentence analysis",idSchema,sentence],
 ["get_word_analysis","Editorial token ID, or corpus sentence ID plus numeric tokenId", {type:"object",properties:{id:string,tokenId:{type:"integer",minimum:1}},required:["id"],additionalProperties:false},word],
 ["get_grammar_concept","Editorial grammar topic by ID, with sources",idSchema,grammar],
 ["get_statistics","Counts with explicit denominators; no national frequency inference",searchSchema,statistics],
 ["get_source","Source provenance, bibliography or licence",idSchema,source]];
 const tools=defs.map(([name,description,inputSchema])=>({name,description,inputSchema,annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}}));
 function call(name,args={}){const d=defs.find(x=>x[0]===name);if(!d)fail("Unknown tool",404);if(!args||typeof args!=="object"||Array.isArray(args))fail("Invalid arguments");for(const k of Object.keys(args))if(!Object.hasOwn(d[2].properties||{},k))fail("Unknown argument "+k);return d[3](args);}
 return {tools,call,catalogue};
}

// Bounded morphology service; injected loader keeps runtime independent of Node.
export const morphologyTools=["analyze","generate"].map(mode=>({name:mode+"_morphology",description:"Apertium HFST "+mode+"; raw lexical tags, not UD or contextual disambiguation",inputSchema:{type:"object",properties:{q:{type:"string",minLength:1,maxLength:160}},required:["q"],additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false}}));
export function makeMorphology(load){return async(mode,args)=>{
 const fail=(message,status)=>{throw Object.assign(Error(message),{status})};
 if(!["analyze","generate"].includes(mode)||!args||Object.keys(args).length!==1||typeof args.q!=="string"||!args.q.trim()||args.q.length>160||/[\u0000-\u001f]/u.test(args.q))fail("Invalid morphology query",400);
 const q=args.q.trim().normalize("NFC");if(mode==="analyze"&&/\s/u.test(q))fail("Single word required",400);
 if(mode==="generate"&&!/^[^<>\s]+(?:<[^<>\s]+>)+$/u.test(q))fail("Use Apertium lexical form, e.g. кітап<n><pl><dat>",400);
 let model;try{model=await load(mode)}catch{fail("Morphology model unavailable",503)}
 try{const rows=model.transducer.lookup(q,{limit:51,timeLimitMs:50});const seen=new Set(),results=[];for(const row of rows){if(seen.has(row.output))continue;seen.add(row.output);if(results.length<50)results.push({output:row.output,weight:Number.isFinite(row.weight)?row.weight:null})}return {query:q,mode,status:results.length?"candidate_results":"no_result_within_bounds",results,source:model.source,readOnly:true,limit:50,searchTimeLimitMs:50,possiblyIncomplete:true,limitation:"Raw bounded HFST lookup; no contextual disambiguation or probability interpretation. No result does not prove invalidity."}}catch{fail("Morphology lookup failed",503)}
}}

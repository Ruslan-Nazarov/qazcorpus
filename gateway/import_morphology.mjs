// Build-time import; fixed Debian archive version, no runtime upstream calls.
// The archive includes corresponding source; preserve it and copyright.
import {mkdirSync,readFileSync,writeFileSync,readdirSync,copyFileSync,statSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {join} from "node:path";
const root="gateway/public/morphology",tmp="gateway/.morph-build",base="https://archive.debian.org/debian/pool/main/a/apertium-kaz/",pkg="apertium-kaz_0.1.0~r61338-2_all.deb";
mkdirSync(root,{recursive:true});mkdirSync(tmp,{recursive:true});
const download=async(name,path)=>{const r=await fetch(base+name,{signal:AbortSignal.timeout(120000)});if(!r.ok)throw Error("Download "+name+": "+r.status);writeFileSync(path,Buffer.from(await r.arrayBuffer()));};
await download(pkg,join(tmp,pkg));execFileSync("dpkg-deb",["-x",join(tmp,pkg),tmp]);
const walk=p=>readdirSync(p,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(join(p,x.name)):[join(p,x.name)]);
const files=walk(tmp),models={};
for(const [mode,name] of [["analyze","kaz.automorf.hfst"],["generate","kaz.autogen.hfst"]]){
 const path=files.find(p=>p.endsWith("/"+name));if(!path)throw Error("Missing "+name);
 const bytes=readFileSync(path);if(bytes.length>25*1024*1024)throw Error("Model exceeds Worker asset limit");
 writeFileSync(join(root,name),bytes);models[mode]={file:name,bytes:bytes.length,sha256:createHash("sha256").update(bytes).digest("hex")};
}
const sourceFiles=["apertium-kaz_0.1.0~r61338.orig.tar.bz2","apertium-kaz_0.1.0~r61338-2.debian.tar.xz","apertium-kaz_0.1.0~r61338-2.dsc"];
for(const name of sourceFiles)await download(name,join(root,name));
const copyright=files.find(p=>p.endsWith("/apertium-kaz/copyright"));if(!copyright)throw Error("Missing copyright");copyFileSync(copyright,join(root,"copyright.txt"));
writeFileSync(join(root,"manifest.json"),JSON.stringify({id:"apertium-kaz-debian-r61338",version:"0.1.0~r61338-2",upstream:"https://github.com/apertium/apertium-kaz",packageUrl:base+pkg,packageSha256:createHash("sha256").update(readFileSync(join(tmp,pkg))).digest("hex"),sourceFiles,licenseNotice:"/morphology/copyright.txt",models},null,2));
console.log("Morphology assets",models);


import {chromium} from "playwright";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {resolve,extname} from "node:path";
import data from "./generated.mjs";
import {makeCore} from "./core.mjs";
const root=resolve("gateway/public"),core=makeCore(data);
const server=createServer(async(req,res)=>{const u=new URL(req.url,"http://localhost");try{
 if(u.pathname.startsWith("/api/")){const args=Object.fromEntries(u.searchParams),path=u.pathname.split("/").pop();let d;
 if(path==="grammar")d=core.call("get_grammar_concept",args);
 else if(path==="search")d=core.call("search_corpus",args);
 else if(path==="context")d=core.call("get_context",args);
 else if(path==="observations")d=core.call("get_form_observations",args);
 else if(path==="analyze")d={results:[]};
 else if(path==="dictionary")d={total:0,entries:[]};
 else throw Error("Unknown path");
 res.writeHead(200,{"Content-Type":"application/json"});res.end(JSON.stringify(d));return;
 }
 const p=resolve(root,"."+u.pathname);if(!p.startsWith(root+"/"))throw Error("path");
 const bytes=await readFile(p);res.writeHead(200,{"Content-Type":extname(p)===".mjs"?"application/javascript":"text/html; charset=utf-8"});res.end(bytes);
 }catch{res.writeHead(404);res.end("Not found")}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const browser=await chromium.launch({headless:true});
try{for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
 const page=await browser.newPage({viewport}),errors=[];await page.route("**/*",route=>{const url=new URL(route.request().url());return url.hostname==="127.0.0.1"?route.continue():route.abort()});page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:"+server.address().port+"/expression.html");await page.locator("#study .sentence button").first().waitFor();
 assert.equal(await page.locator("#examples option").count(),15);assert.equal(await page.locator("#compare").isChecked(),false);
 for(let i=0;i<15;i++){
 await page.locator("#examples").selectOption(String(i));
 assert.ok(await page.locator("#study .sentence button").count()>=2);
 await page.locator("#study .sentence button").first().click();assert.equal(await page.locator("#study #word").isVisible(),true);
 await page.locator("#closeword").click();
 await page.locator("#next").click();
 assert.ok((await page.locator("#study").innerText()).includes("2 / "));
 await page.locator("#prev").click();
 await page.locator("#usage summary").first().click();
 assert.ok(await page.locator("#curated .sentence button").count()>=2);
 await page.locator("#curated .sentence button").first().click();
 assert.equal(await page.locator("#curated #word").isVisible(),true);
 await page.locator("#curated [data-next-ref]").click();
 assert.equal(await page.locator("#word").count(),1);
 assert.equal(await page.locator("#word").isVisible(),false);
 await page.locator("#extra > details").nth(2).locator("summary").first().click();
 assert.ok(await page.locator("#genre-results .sentence button").count()>=2);
 await page.locator("#extra > details").nth(3).locator("summary").first().click();
 assert.ok(await page.locator("#historical .sentence button").count()>=2);
 assert.ok((await page.locator("#historical").innerText()).match(/1894|1923/));
 }
 await page.locator("#examples").selectOption("0");await page.locator("#study [data-word='терезеге']").click();await page.locator("#word [data-part='1']").click();
 await page.locator("#word-topic h2").first().waitFor();assert.ok((await page.locator("#partnote").innerText()).length>3);
 await page.locator("#compare").check();assert.equal(await page.locator("#comparison").isVisible(),true);
 await page.locator("#fav").click();assert.equal(await page.locator("#fav").getAttribute("aria-pressed"),"true");
 await page.reload();await page.locator("#favorites").click();assert.ok(await page.locator("#saved [data-visit]").count()>0);
 await page.locator("#saved [data-visit]").first().click();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 assert.deepEqual(errors,[]);console.log("EXPRESSION BROWSER PASS",viewport.width,"15 studies, corpus, history, morphology, favorites");
 await page.close();
 }}finally{await browser.close();await new Promise(r=>server.close(r))}

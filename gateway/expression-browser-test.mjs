
import {chromium} from "playwright";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {resolve,extname} from "node:path";
import data from "./generated.mjs";
import {makeCore} from "./core.mjs";
import {makeResearch} from "./research.mjs";
const root=resolve("gateway/public"),core=makeCore(data),research=makeResearch(data);
const server=createServer(async(req,res)=>{const u=new URL(req.url,"http://localhost");try{
 if(u.pathname.startsWith("/api/")){const args=Object.fromEntries(u.searchParams),path=u.pathname.split("/").pop();let d;
 if(u.pathname.startsWith("/api/v1/research/"))d=research.call(({catalogue:"get_research_catalogue",list:"list_research_knowledge",knowledge:"get_research_knowledge",literacy:"inspect_literacy_patterns",analyze:"analyze_corpus_sample"})[path],args);
 else if(path==="grammar")d=core.call("get_grammar_concept",args);
 else if(path==="search")d=core.call("search_corpus",args);
 else if(path==="context")d=core.call("get_context",args);
 else if(path==="observations")d=core.call("get_form_observations",args);
 else if(path==="analyze")d={results:[]};
 else if(path==="dictionary")d={total:0,entries:[]};
 else throw Error("Unknown path");
 res.writeHead(200,{"Content-Type":"application/json"});res.end(JSON.stringify(d));return;
 }
 const p=resolve(root,"."+u.pathname);if(!p.startsWith(root+"/"))throw Error("path");
 const bytes=await readFile(p);res.writeHead(200,{"Content-Type":extname(p)===".png"?"image/png":extname(p)===".mjs"?"application/javascript":"text/html; charset=utf-8"});res.end(bytes);
 }catch{res.writeHead(404);res.end("Not found")}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const browser=await chromium.launch({headless:true});
try{for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
 const page=await browser.newPage({viewport}),errors=[];const navigateTab=async tab=>{if(viewport.width<650&&!(await page.locator("#nav").isVisible()))await page.locator("#menu").click();await page.locator("[data-tab=\'"+tab+"\']").click()};await page.route("**/*",route=>{const url=new URL(route.request().url());return url.hostname==="127.0.0.1"?route.continue():route.abort()});page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:"+server.address().port+"/index.html#nature");await page.waitForURL("**/expression.html");assert.equal(await page.locator("header .brand").count(),1);assert.equal(await page.locator("#section-title").innerText(),"Природа языка");assert.equal(await page.locator("#study").evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(112, 199, 219)");await page.locator("#study .sentence button").first().waitFor();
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
 await page.goto("http://127.0.0.1:"+server.address().port+"/index.html#practice");await page.waitForURL("**/research-workspace.html#literacy");assert.equal(await page.locator("header .brand").count(),1);
 await page.locator("#check").click();assert.ok((await page.locator("#check-result").innerText()).includes("мектепке"));
 await page.locator("[data-fix]").first().click();assert.ok((await page.locator("#owntext").inputValue()).includes("мектепке"));
 assert.equal(await page.locator(".case-list [data-case]").count(),12);for(const b of await page.locator(".case-list [data-case]").all()){await b.click();assert.ok(await page.locator("#case .sentence button").count()>0);await page.locator("#case [data-piece]").first().click();assert.ok((await page.locator("#case-note").innerText()).length>10)}
 await navigateTab("culture");await page.locator("#reading .sentence").waitFor();assert.equal(await page.locator("[data-culture]").count(),12);for(const b of await page.locator("[data-culture]").all()){await b.click();await page.locator("#reading .sentence").waitFor();assert.ok(await page.locator("#reading .sentence button").count()>0)}
 await page.locator("#reading .sentence button").first().click();assert.equal(await page.locator("#reading #word").isVisible(),true);
 await navigateTab("lab");await page.locator("#lab-form button.primary").click();await page.locator("#export-json").waitFor();assert.ok((await page.locator("#result").innerText()).includes("8440"));
 await page.locator("#result [data-context]").first().click();await page.locator("#result .sentence").first().waitFor();
 await navigateTab("ai");await page.locator("#ai-id option").first().waitFor({state:"attached"});await page.locator("#ai-get").click();await page.locator("#ai-export:not([disabled])").waitFor();assert.ok((await page.locator("#ai-output").innerText()).includes("expression-1"));
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 assert.deepEqual(errors,[]);console.log("RESEARCH WORKSPACE PASS",viewport.width,"literacy, culture, laboratory, machine knowledge");
 await page.goto("http://127.0.0.1:"+server.address().port+"/index.html");await page.locator(".mosaic .nature").click();await page.waitForURL("**/expression.html");await page.locator("#study .sentence button").first().waitFor();await page.locator("#legacy-tools").click();await page.waitForURL("**/index.html?tools=1#nature");assert.equal(await page.locator("#app").isVisible(),true);console.log("SITE SHELL PASS",viewport.width,"home navigation, primary sections, original palette, legacy fallback");await page.goto("http://127.0.0.1:"+server.address().port+"/index.html");if(viewport.width<650&&!(await page.locator("#nav").isVisible()))await page.locator("#menu").click();await page.locator("#nav a[href='./about.html']").click();await page.waitForURL("**/about.html");assert.equal(await page.locator(".about-copy section").count(),13);const pics=page.locator(".about-copy img");assert.equal(await pics.count(),8);for(const pic of await pics.all()){await pic.scrollIntoViewIfNeeded();await pic.evaluate(async el=>{await el.decode();});assert.ok(await pic.evaluate(el=>el.complete&&el.naturalWidth>0));}assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);assert.deepEqual(errors,[]);await page.locator(".about-lang a[hreflang=kk]").click();await page.waitForURL("**/about-kk.html");assert.equal(await page.locator("html").getAttribute("lang"),"kk");assert.equal(await page.locator(".about-copy section").count(),13);assert.equal(await page.locator(".about-copy img").count(),8);for(const pic of await page.locator(".about-copy img").all()){await pic.evaluate(el=>el.decode());assert.ok(await pic.evaluate(el=>el.naturalWidth>0));}assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);await page.locator(".about-lang a[hreflang=ru]").click();await page.waitForURL("**/about.html");console.log("ABOUT PAGE PASS",viewport.width,"13 sections, eight real images, bilingual navigation, responsive layout");await page.locator(".about-copy a[href='./publications.html']").click();await page.waitForURL("**/publications.html");await page.locator("a[href='./article-corpus.html']").click();await page.waitForURL("**/article-corpus.html");assert.equal(await page.locator(".article-refs li").count(),12);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);await page.locator(".about-lang a[lang=en]").click();await page.waitForURL("**/article-corpus-en.html");assert.equal(await page.locator("html").getAttribute("lang"),"en");assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);console.log("PUBLICATIONS PASS",viewport.width);await page.close();
 }}finally{await browser.close();await new Promise(r=>server.close(r))}

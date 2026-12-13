import {chromium} from "playwright";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
const base="https://qazcorpus.papanda-runaz.workers.dev/";
const out="about-assets";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1000,height:900},deviceScaleFactor:1,locale:"ru-RU",colorScheme:"light"});
page.setDefaultTimeout(20000);
const captions={expression:"Сопоставление способов выражения переживания",functions:"Дательный падеж в разных корпусных контекстах",construction:"Смысловые связи внутри языковой конструкции",word:"Морфемная карточка слова сұрақтарым",change:"Последовательное образование формы терезеге",corpus:"Корпусное свидетельство из UD Kazakh-KTB"};
async function study(i){await page.goto(base+"expression.html",{waitUntil:"domcontentloaded"});await page.locator("#examples option").nth(i).waitFor({state:"attached"});await page.locator("#examples").selectOption(String(i));await page.locator("#study .sentence button").first().waitFor();}
async function shot(name,locator){await locator.waitFor({state:"visible"});await page.evaluate(()=>document.fonts.ready);await locator.screenshot({path:out+"/"+name+".png",animations:"disabled",timeout:20000});console.log("Captured "+name);}
try{
 await study(2);await page.locator("#next").click();await page.locator("#previous").check();await shot("expression",page.locator("#study"));
 await study(0);await page.locator("#study [data-word='терезеге']").click();await page.locator("#formexamples").click();await page.locator("#attest [data-context]").first().waitFor();await shot("functions",page.locator("#attest"));
 await study(2);await page.locator("#study details summary").first().click();await shot("construction",page.locator("#study"));await page.locator("#extra > details").first().locator("summary").click();await shot("construction-links",page.locator("#extra > details").first());
 await study(10);await page.locator("#study [data-word='сұрақтарым']").click();await page.locator("#word [data-part]").nth(1).click();await page.locator("#word-topic h2").first().waitFor();await shot("word",page.locator("#word"));
 await study(0);await page.locator("#study [data-word='терезеге']").click();await page.locator("#word summary").filter({hasText:"Как образовалась форма?"}).click();await page.locator("#formation").focus();await page.keyboard.press("End");await shot("change",page.locator("#word"));await page.locator("#closeword").click();await page.locator("#next").click();await page.locator("#next").click();await page.locator("#previous").check();await shot("change-compare",page.locator("#study"));
 await study(2);await page.locator("#usage > summary").click();await page.locator("#curated .sentence button").first().waitFor();await shot("corpus",page.locator("#curated"));
 let html=await readFile("about.html","utf8");
 for(const [key,alt] of Object.entries(captions)){
  const marker='<figure class="screenshot-slot" data-shot="'+key+'">';
  assert(html.includes(marker),"Missing illustration slot "+key);
  let images='<img src="./'+out+'/'+key+'.png" alt="'+alt+'" loading="lazy">';
  if(key==="construction")images+='<img src="./'+out+'/construction-links.png" alt="Смысловые связи слов" loading="lazy">';
  if(key==="change")images+='<img src="./'+out+'/change-compare.png" alt="Сравнение вариантов выражения" loading="lazy">';
  html=html.replace(new RegExp('(<figure class="screenshot-slot" data-shot="'+key+'">)(?:<img[^>]*>)*'),(_m,opening)=>opening+images);
 }
 await writeFile("about.html",html);
 console.log("Eight real screenshots inserted");
}finally{await browser.close()}

"""Build bounded, sharded Kazakh lexical snapshots from published Kaikki export."""
import datetime, hashlib, json, pathlib, unicodedata, urllib.request, collections
URL="https://kaikki.org/dictionary/Kazakh/kaikki.org-dictionary-Kazakh.jsonl"
OUT=pathlib.Path(__file__).parent/"public"/"data"/"lexicon"
OUT.mkdir(parents=True,exist_ok=True)
def norm(v): return unicodedata.normalize("NFC",v).lower()
def write(path,data):
    path.write_text(json.dumps(data,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
def select(obj,keys):
    return {k:obj[k] for k in keys if k in obj}
shards=collections.defaultdict(lambda:collections.defaultdict(list))
h=hashlib.sha256(); size=0; entries=0; senses=0; forms=0; skipped=0
req=urllib.request.Request(URL,headers={"User-Agent":"QazCorpus/0.3 open-data import"})
with urllib.request.urlopen(req,timeout=90) as r:
    if not r.geturl().startswith("https://kaikki.org/"): raise RuntimeError("Unexpected redirect")
    modified=r.headers.get("Last-Modified")
    for line in r:
        size+=len(line);h.update(line)
        if size>100*1024*1024: raise RuntimeError("Oversized export")
        row=json.loads(line)
        word=row.get("word")
        if row.get("lang_code")!="kk" or not isinstance(word,str) or not word.strip() or len(word)>160:
            skipped+=1;continue
        key=norm(word);shard=hashlib.sha256(key.encode()).hexdigest()[:2]
        item=select(row,["word","pos","etymology_number","etymology_text","head_templates","tags","categories","derived","related","synonyms","antonyms","forms"])
        item["senses"]=[select(s,["glosses","raw_glosses","tags","topics","form_of","alt_of","examples","synonyms","antonyms","senseid"]) for s in row.get("senses",[]) if isinstance(s,dict)]
        # Audio, image and externally licensed media omitted; text selected, not rewritten.
        for s in item["senses"]:
            if "examples" in s:s["examples"]=[select(e,["text","english","translation","ref","type"]) for e in s["examples"] if isinstance(e,dict)]
        shards[shard][key].append(item);entries+=1;senses+=len(item["senses"]);forms+=len(item.get("forms",[]))
if entries<1000 or senses<1000: raise RuntimeError("Unexpectedly small Kazakh export")
for i in range(256):
    key=f"{i:02x}"
    write(OUT/(key+".json"),shards.get(key,{}))
manifest={"source":"wiktionary-kaikki","sourceUrl":URL,"sourcePage":"https://kaikki.org/dictionary/Kazakh/index.html","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","attribution":"English Wiktionary contributors; extracted by Wiktextract / Kaikki.org. QazCorpus selects fields and partitions the data; definitions are not translated or rewritten.","snapshotFetchedAt":datetime.datetime.now(datetime.timezone.utc).isoformat(),"lastModified":modified,"sha256":h.hexdigest(),"bytes":size,"distinctLookupKeys":sum(len(v) for v in shards.values()),"entries":entries,"senseRecords":senses,"formRecords":forms,"skipped":skipped,"shards":256,"limitations":["English glosses; community dictionary, not independently verified","Exact normalized headword lookup, not a morphological analyzer","Counts of form records may include duplicates; not a count of distinct word forms","Derived selection distributed under CC BY-SA; original page history links returned per entry"]}
write(OUT/"manifest.json",manifest)
print("LEXICON",json.dumps(manifest,ensure_ascii=False),flush=True)

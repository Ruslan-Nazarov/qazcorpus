"""Import published Tatoeba language exports. Keep only direct Kazakh-linked
sentences with attributable owners. No HTML scraping or gated access."""
import bz2, hashlib, json, datetime, pathlib, tempfile, urllib.request, shutil
BASE="https://downloads.tatoeba.org/exports/per_language/"
LANGS=("rus","eng","tur","kir","uzb")
OUT=pathlib.Path(__file__).parent/"public"/"data"
OUT.mkdir(parents=True,exist_ok=True)
meta={}
def fetch(rel,folder):
    url=BASE+rel
    dest=folder/rel.replace("/","_")
    h=hashlib.sha256(); size=0
    req=urllib.request.Request(url,headers={"User-Agent":"QazCorpus/0.2 open-data import"})
    with urllib.request.urlopen(req,timeout=60) as response, dest.open("wb") as f:
        if not response.geturl().startswith(BASE): raise RuntimeError("Unexpected redirect")
        modified=response.headers.get("Last-Modified")
        while True:
            chunk=response.read(1<<20)
            if not chunk: break
            size+=len(chunk)
            if size>80*1024*1024: raise RuntimeError("Export too large")
            h.update(chunk);f.write(chunk)
    meta[rel]={"url":url,"sha256":h.hexdigest(),"bytes":size,"lastModified":modified}
    return dest
def records(path,lang,wanted=None):
    out={}
    with bz2.open(path,"rt",encoding="utf-8") as f:
        for line in f:
            row=line.rstrip("\r\n").split("\t")
            if len(row)!=6 or not row[0].isdigit() or row[1]!=lang: continue
            id=int(row[0])
            if wanted is not None and id not in wanted: continue
            if not row[2].strip() or len(row[2])>3000 or not row[3].strip() or row[3]=="\\N": continue
            out[id]=[row[2],row[3],row[5]]
    return out
def write(name,obj):
    (OUT/name).write_text(json.dumps(obj,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
with tempfile.TemporaryDirectory() as d:
    folder=pathlib.Path(d)
    kk=records(fetch("kaz/kaz_sentences_detailed.tsv.bz2",folder),"kaz")
    if not kk: raise RuntimeError("No attributable Kazakh records")
    counts={}
    for lang in LANGS:
        path=fetch(f"kaz/kaz-{lang}_links.tsv.bz2",folder)
        links=set()
        with bz2.open(path,"rt",encoding="utf-8") as f:
            for line in f:
                a=line.strip().split("\t")
                if len(a)==2 and all(x.isdigit() for x in a):
                    i,j=map(int,a)
                    if i in kk: links.add((i,j))
        if not links: raise RuntimeError(f"No direct links {lang}")
        other=records(fetch(f"{lang}/{lang}_sentences_detailed.tsv.bz2",folder),lang,{j for i,j in links})
        valid=sorted((i,j) for i,j in links if j in other)
        if not valid: raise RuntimeError(f"No usable pairs {lang}")
        # Separate compact pair file, loaded only for that language. Shared source IDs.
        kset={i for i,j in valid};oset={j for i,j in valid}
        rows={"language":lang,"kaz":{i:kk[i] for i in sorted(kset)},"other":{j:other[j] for j in sorted(oset)},"links":valid}
        write(f"tatoeba-{lang}.json",rows)
        counts[lang]={"directLinks":len(valid),"kazakhSentences":len(kset),"otherSentences":len(oset)}
        print("TATOEBA",lang,counts[lang],flush=True)
    write("tatoeba-manifest.json",{"source":"Tatoeba","snapshotFetchedAt":datetime.datetime.now(datetime.timezone.utc).isoformat(),"license":"CC BY 2.0 FR (detailed sentence export)","licenseUrl":"https://creativecommons.org/licenses/by/2.0/fr/","files":meta,"pairs":counts,"limitations":["Only records with attributable owner and direct links","Export does not provide approval status or per-record license; CC BY export is used","No morphological annotation","Different source update dates possible"]})

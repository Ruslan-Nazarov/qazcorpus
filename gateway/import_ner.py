"""Import the pinned published KazNERD test split; preserve token/IOB2 annotation."""
import hashlib,json,pathlib,datetime,urllib.request,collections,unicodedata
REV="bd4333d0f5952b9fafb2ef2ac2fefa0ad3c0333f"
URL=f"https://raw.githubusercontent.com/IS2AI/KazNERD/{REV}/KazNERD/IOB2_test.txt"
OUT=pathlib.Path(__file__).parent/"public"/"data"/"ner"
OUT.mkdir(parents=True,exist_ok=True)
req=urllib.request.Request(URL,headers={"User-Agent":"QazCorpus/0.4 open-data import"})
with urllib.request.urlopen(req,timeout=60) as r: raw=r.read(10*1024*1024+1)
if len(raw)>10*1024*1024: raise RuntimeError("Oversized source")
blob=hashlib.sha1(f"blob {len(raw)}\0".encode()+raw).hexdigest()
if blob!="e27122ded0a211f0daf830b88cf63d6604211c4a": raise RuntimeError("Pinned Git blob mismatch")
rows=[];tokens=[];labels=set()
def flush():
    if tokens:
        rows.append({"id":f"kaznerd:test:{len(rows)+1}","tokens":tokens.copy()})
        tokens.clear()
for line in raw.decode("utf-8-sig").splitlines():
    if not line.strip():flush();continue
    parts=line.split()
    if len(parts)!=2 or not(parts[1]=="O" or parts[1].startswith(("B-","I-"))): raise RuntimeError("Unexpected CoNLL line "+repr(line[:80]))
    tokens.append(parts)
    if parts[1]!="O":labels.add(parts[1][2:])
flush()
if len(rows)<1000: raise RuntimeError("Unexpectedly small source")
def write(name,obj): (OUT/name).write_text(json.dumps(obj,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
def key(s):return unicodedata.normalize("NFC",s).lower()
postings=collections.defaultdict(lambda:{"total":0,"ids":[]})
for i,row in enumerate(rows):
    keys=set("token:"+key(t[0]) for t in row["tokens"])
    keys.update("entity:"+t[1][2:].lower() for t in row["tokens"] if t[1]!="O")
    for k in keys:
        z=postings[k];z["total"]+=1
        if len(z["ids"])<20:z["ids"].append(i)
shards=collections.defaultdict(dict)
for k,v in postings.items():shards[hashlib.sha256(k.encode()).hexdigest()[:2]][k]=v
for i in range(256):write(f"index-{i:02x}.json",shards.get(f"{i:02x}",{}))
for i in range(0,len(rows),128):write(f"rows-{i//128}.json",rows[i:i+128])
manifest={"source":"kaznerd","revision":REV,"sourceUrl":URL,"repository":"https://github.com/IS2AI/KazNERD","citation":"Yeshpanov, Khassanov, Varol (2022). KazNERD: Kazakh Named Entity Recognition Dataset. LREC, 417–426. https://aclanthology.org/2022.lrec-1.44/","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0/","sha256":hashlib.sha256(raw).hexdigest(),"gitBlob":blob,"split":"test","genre":"television news text","annotation":"source IOB2 named entity labels","sentences":len(rows),"tokenUnits":sum(len(r["tokens"]) for r in rows),"labels":sorted(labels),"lookupKeys":len(postings),"chunkSize":128,"snapshotFetchedAt":datetime.datetime.now(datetime.timezone.utc).isoformat(),"limitations":["Test split only; not all 112702 sentences of published corpus","Text is reconstructed from source tokens with spaces, not original punctuation spacing","Entity labels from source; no morphological or syntactic inference","Search returns first 20 records per key, total counts all matching sentences in the imported split"]}
write("manifest.json",manifest);print("KAZNERD",json.dumps(manifest,ensure_ascii=False),flush=True)

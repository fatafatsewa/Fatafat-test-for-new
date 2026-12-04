#!/usr/bin/env python3
"""Staging-only editorial intake worker. Python 3.9+, standard library.
Never writes to the storefront or live catalog. Output is a review queue."""
import argparse
import datetime as dt
import hashlib
import json
import sqlite3
import tempfile
import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET
from decimal import Decimal, InvalidOperation
from pathlib import Path

MAX_BYTES = 2_000_000
NEPAL = dt.timezone(dt.timedelta(hours=5, minutes=45))
def now():
    return dt.datetime.now(dt.timezone.utc).isoformat()
def key(*parts):
    return hashlib.sha256(json.dumps(parts, ensure_ascii=False).encode()).hexdigest()
def https_url(value):
    p = urllib.parse.urlsplit(value)
    if p.scheme != "https" or not p.hostname or p.username or p.password or p.fragment:
        raise ValueError("An HTTPS URL without credentials or fragments is required")
    return value
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None
def get_feed(url):
    req = urllib.request.Request(https_url(url), headers={"User-Agent":"FatafatEditorialMonitor/1.0", "Accept":"application/rss+xml, application/atom+xml, application/xml, text/xml"})
    with urllib.request.build_opener(NoRedirect()).open(req, timeout=15) as res:
        data = res.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise ValueError("Feed too large")
    return data
def parse_feed(raw):
    if len(raw) > MAX_BYTES or b"\x00" in raw or b"<!DOCTYPE" in raw.upper() or b"<!ENTITY" in raw.upper():
        raise ValueError("Unsupported or unsafe XML")
    root = ET.fromstring(raw)
    tag = lambda el: el.tag.rsplit("}",1)[-1]
    def first(el, *names):
        for child in el:
            if tag(child) in names:
                return "".join(child.itertext()).strip()
        return ""
    rows = []
    for item in root.iter():
        if tag(item) not in ("item", "entry"):
            continue
        title = first(item,"title")[:300]
        link = ""
        for child in item:
            if tag(child) == "link" and child.get("rel","alternate") == "alternate":
                link = child.get("href") or (child.text or "").strip()
                if link:
                    break
        try:
            https_url(link)
        except ValueError:
            continue
        if title:
            rows.append({"title":title,"url":link,"source_date":first(item,"pubDate","published","updated")[:100]})
        if len(rows) >= 100:
            break
    return rows
def connect(path):
    db = sqlite3.connect(path, timeout=20)
    db.execute("PRAGMA busy_timeout=20000")
    db.executescript("""
    CREATE TABLE IF NOT EXISTS tasks(id TEXT PRIMARY KEY, kind TEXT NOT NULL,
      topic TEXT NOT NULL, evidence TEXT NOT NULL, created_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'research_required');
    CREATE TABLE IF NOT EXISTS prices(sku TEXT PRIMARY KEY, name TEXT NOT NULL,
      cents INTEGER NOT NULL, observed_at TEXT NOT NULL, version INTEGER NOT NULL);
    """)
    return db
def task(db, ident, kind, topic, evidence):
    return db.execute("INSERT OR IGNORE INTO tasks(id,kind,topic,evidence,created_at) VALUES(?,?,?,?,?)",
        (ident,kind,topic,json.dumps(evidence,ensure_ascii=False),now())).rowcount
def ingest_feed(db, source, raw):
    count = 0
    for row in parse_feed(raw):
        ident = key("discovery",row["url"])
        count += task(db,ident,"news_discovery",row["title"],{
            **row,"source":source,"verified":False,
            "next_step":"Verify independently with official brand/distributor, then write original content. Do not copy this headline into a published article."})
    return count
def cents(value):
    try:
        n = Decimal(str(value))
        if not n.is_finite() or n <= 0 or n > 100_000_000 or n != n.quantize(Decimal("0.01")):
            raise ValueError("Invalid positive NPR amount")
        return int(n*100)
    except InvalidOperation as exc:
        raise ValueError("Invalid price") from exc
def ingest_prices(db, snapshot):
    # Input contract is deliberately explicit: an approved internal variant-level export.
    if snapshot.get("currency") != "NPR" or snapshot.get("approved") is not True:
        raise ValueError("Require an approved NPR catalog snapshot")
    stamp = dt.datetime.fromisoformat(snapshot["observed_at"].replace("Z","+00:00"))
    if stamp.tzinfo is None or stamp > dt.datetime.now(dt.timezone.utc)+dt.timedelta(minutes=5):
        raise ValueError("Invalid snapshot timestamp")
    observed = stamp.astimezone(dt.timezone.utc).isoformat()
    products = snapshot["products"]
    if not isinstance(products,list) or len(products)>100_000:
        raise ValueError("Invalid catalog size")
    seen=set()
    checked=[]
    for p in products:
        sku=str(p["variant_id"]).strip()
        name=str(p["name"]).strip()
        if not sku or not name or sku in seen:
            raise ValueError("Duplicate or missing variant identity")
        seen.add(sku)
        checked.append((sku,name,cents(p["approved_selling_price"])))
    count=0
    for sku,name,price in checked:
        old=db.execute("SELECT cents,observed_at,version FROM prices WHERE sku=?",(sku,)).fetchone()
        if old and observed<=old[1]:
            continue
        version=(old[2]+1) if old else 1
        if old and old[0]!=price:
            change="price_drop" if price<old[0] else "price_hike"
            count+=task(db,key("price",sku,version),change,name,{
                "variant_id":sku,"previous_npr":str(Decimal(old[0])/100),
                "current_npr":str(Decimal(price)/100),"observed_at":observed,
                "currency":"NPR","source":"operator-approved catalog export",
                "next_step":"Verify mapping and update related blog drafts, EMI and offer schema through the existing authorized backend."})
        db.execute("INSERT OR REPLACE INTO prices VALUES(?,?,?,?,?)",(sku,name,price,observed,version))
    return count
def plan(db, month):
    dt.datetime.strptime(month,"%Y-%m")
    topics=[("mobile","Compare in-stock phones by budget"),("laptops","Student laptop buying guide"),("news","Verified Nepal technology launches"),("camera","Camera and drone buying guide"),("price","Review price changes from approved catalog"),("emi","Compare verified EMI eligibility and fees"),("repair","Device care and warranty guidance")]
    for i,(category,topic) in enumerate(topics):
        task(db,key("plan",month,category),"monthly_plan",topic,{
            "category":category,"month":month,"suggested_day":1+i*4,
            "verified":False,"next_step":"Check existing content, keyword demand, current catalog and official evidence before drafting."})
def export(db,path):
    rows=db.execute("SELECT id,kind,topic,evidence,created_at,status FROM tasks ORDER BY created_at DESC,id").fetchall()
    result=[dict(zip(("id","kind","topic","evidence","created_at","status"),row)) for row in rows]
    for row in result:
        row["evidence"]=json.loads(row["evidence"])
    target=Path(path)
    tmp=target.with_suffix(target.suffix+".tmp")
    tmp.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding="utf-8")
    tmp.replace(target)
def selftest():
    with tempfile.TemporaryDirectory() as directory:
        db=connect(str(Path(directory)/"test.db"))
        raw=b'<rss><channel><item><title>Test news</title><link>https://example.com/news</link></item></channel></rss>'
        assert ingest_feed(db,"fixture",raw)==1
        assert ingest_feed(db,"fixture",raw)==0
        def snap(price, day):
            return {"currency":"NPR","approved":True,"observed_at":"2025-01-%02dT00:00:00+00:00"%day,"products":[{"variant_id":"SKU-1","name":"Test only","approved_selling_price":price}]}
        assert ingest_prices(db,snap("10000",1))==0
        assert ingest_prices(db,snap("9000",2))==1
        assert ingest_prices(db,snap("9000",2))==0
        assert ingest_prices(db,snap("10000",3))==1
        assert ingest_prices(db,snap("9000",4))==1
        assert ingest_prices(db,snap("8000",2))==0
        plan(db,"2025-01"); plan(db,"2025-01")
        assert db.execute("SELECT COUNT(*) FROM tasks").fetchone()[0]==11
        try:
            parse_feed(b'<!DOCTYPE foo><rss/>')
        except ValueError:
            pass
        else:
            raise AssertionError("DOCTYPE accepted")
        export(db,str(Path(directory)/"queue.json"))
        assert len(json.loads((Path(directory)/"queue.json").read_text()))==11
        db.close()
    print("Self-tests passed: duplicate news, baseline, drop, hike, recurring drop, stale snapshot, planner, unsafe XML, export.")
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--self-test",action="store_true")
    parser.add_argument("--db",default="editorial-preview.sqlite")
    parser.add_argument("--sources",help="Operator-reviewed local JSON source list")
    parser.add_argument("--snapshot",help="Approved local NPR catalog snapshot")
    parser.add_argument("--export",default="editorial-review-queue.json")
    args=parser.parse_args()
    if args.self_test:
        selftest(); return
    if not args.sources and not args.snapshot:
        parser.error("Supply an approved source configuration or catalog snapshot")
    db=connect(args.db)
    failures=0
    with db:
        plan(db,dt.datetime.now(NEPAL).strftime("%Y-%m"))
        if args.sources:
            cfg=json.loads(Path(args.sources).read_text(encoding="utf-8"))
            for src in cfg:
                if src.get("enabled") is not True or src.get("permission_verified") is not True:
                    continue
                try:
                    raw=get_feed(src["feed_url"])
                    print("Discovery tasks added:",ingest_feed(db,src["name"],raw))
                except (OSError,ValueError,ET.ParseError,KeyError):
                    failures+=1
                    print("A configured feed failed. Review URL and permissions; no content published.")
        if args.snapshot:
            print("Price tasks added:",ingest_prices(db,json.loads(Path(args.snapshot).read_text(encoding="utf-8"))))
    export(db,args.export)
    db.close()
    print("Review queue exported. Live publishing disabled.")
    if failures:
        raise SystemExit(1)
if __name__=="__main__":
    main()

#!/usr/bin/env python3
"""מושך את פיד ה-RSS של ערוץ יוטיוב של כיסופים, כותב data/latest.json (15 האחרונים)
ומעדכן את data/lessons.json עם כל סרטון חדש שלא היה בקטלוג."""
import json, os, sys, time, re, datetime, urllib.request
import xml.etree.ElementTree as ET

CHANNEL = "UCarFl_c_N1X-PqpiStJxwHA"
URL = "https://www.youtube.com/feeds/videos.xml?channel_id=" + CHANNEL
HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "data")
OUT = os.path.join(DATA, "latest.json")
LESSONS = os.path.join(DATA, "lessons.json")

NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}


def fetch_root(tries=4):
    req = urllib.request.Request(URL, headers={"User-Agent": "kisufim-site-feed/1.0"})
    for i in range(tries):
        try:
            return ET.fromstring(urllib.request.urlopen(req, timeout=30).read())
        except Exception as e:
            print("attempt", i + 1, "failed:", e)
            if i == tries - 1:
                return None
            time.sleep(20 * (i + 1))
    return None


FINAL = str.maketrans("ךםןףץ", "כמנפצ")


def norm(s):
    s = re.sub(r"[\u0591-\u05C7]", "", s or "")
    s = s.replace("״", '"').replace("׳", "'")
    s = re.sub(r"[\"'`’“”]", "", s)
    s = s.translate(FINAL)
    return re.sub(r"\s+", " ", s).strip().lower()


def match_series(title, series):
    t = norm(title)
    exact = [(len(norm(n)), i) for i, n in enumerate(series) if norm(n) and norm(n) in t]
    if exact:
        exact.sort(reverse=True)
        return exact[0][1]
    best, bestc = None, 0
    for i, name in enumerate(series):
        ws = [w for w in norm(name).split() if len(w) >= 3]
        if not ws:
            continue
        c = sum(1 for w in ws if w in t)
        if c > bestc:
            bestc, best = c, i
    return best if bestc >= 2 else None


def clean_title(t):
    parts = [p.strip() for p in (t or "").split("|")]
    keep = [p for p in parts if "הרב דוד גבירצמן" not in p and "הרב דוד גבירצמאן" not in p]
    return " | ".join(keep).strip() or (t or "").strip()


def merge_lessons(items):
    try:
        j = json.load(open(LESSONS, encoding="utf-8"))
    except Exception as e:
        print("lessons.json unreadable:", e)
        return
    idx = {c: i for i, c in enumerate(j.get("cols") or [])}
    yt_i = idx.get("yt", 8)
    se_i = idx.get("se", 3)
    ti_i = idx.get("ti", 2)
    series = j.get("series") or []
    places = j.get("places") or []
    rows = j.get("rows") or []
    changed = False
    if "מעשה מבערגיר ועני" in series and "סיפורי מעשיות" in series:
        good, bad = series.index("מעשה מבערגיר ועני"), series.index("סיפורי מעשיות")
        for r in rows:
            if len(r) > max(se_i, ti_i) and r[se_i] == bad and "בערגיר" in norm(r[ti_i]):
                r[se_i] = good
                changed = True
    have_yt = set((r[yt_i] or "").strip() for r in rows if len(r) > yt_i and r[yt_i])
    have_ids = set(r[0] for r in rows)
    new_rows = []
    for it in reversed(items):
        vid = (it.get("id") or "").strip()
        if not vid or vid in have_yt:
            continue
        title = clean_title(it.get("title") or "")
        si = match_series(title, series)
        if si is None:
            si = 2 if len(series) > 2 else 0
        place = ""
        for p in places:
            if p and p in title:
                place = p
                break
        date = (it.get("published") or "")[:10]
        row = ["y" + vid, 0, title, si, 0, place, 0, date, vid, "", "", 7 if it.get("short") else 6, [], ""]
        if row[0] in have_ids:
            continue
        new_rows.append(row)
        have_yt.add(vid)
        have_ids.add(row[0])
    if not new_rows and not changed:
        print("no new lessons")
        return
    if new_rows:
        j["rows"] = new_rows + rows
    j["generated"] = datetime.date.today().isoformat()
    with open(LESSONS, "w", encoding="utf-8") as f:
        json.dump(j, f, ensure_ascii=False, separators=(",", ":"))
    print("added", len(new_rows), "new lessons to lessons.json; fixed" if changed else "added", len(new_rows))


def main():
    root = fetch_root()
    if root is None:
        print("feed unavailable; leaving data/latest.json unchanged")
        return 0
    items = []
    for e in root.findall("a:entry", NS):
        vid = (e.findtext("yt:videoId", "", NS) or "").strip()
        title = (e.findtext("a:title", "", NS)) or ""
        published = e.findtext("a:published", "", NS)
        link = ""
        for l in e.findall("a:link", NS):
            if l.get("rel") == "alternate":
                link = l.get("href", "")
        if not vid:
            continue
        items.append({"id": vid, "title": title, "published": published, "short": "/shorts/" in link})
    if not items:
        print("empty feed; leaving data unchanged")
        return 0
    out = {"updated": datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"), "channel": CHANNEL, "items": items}
    try:
        old = json.load(open(OUT, encoding="utf-8"))
    except Exception:
        old = None
    if old and old.get("items") == out["items"]:
        print("no change to latest")
    else:
        os.makedirs(DATA, exist_ok=True)
        with open(OUT, "w", encoding="utf-8") as f:
            json.dump(out, f, ensure_ascii=False, indent=0)
        print("updated", len(items), "items in latest.json")
    merge_lessons(items)
    return 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""מושך את פיד ה-RSS של ערוץ היוטיוב של כיסופים וכותב data/latest.json (15 הפריטים האחרונים)."""
import json, os, sys, time, urllib.request
import xml.etree.ElementTree as ET
import datetime

CHANNEL = "UCarFl_c_N1X-PqpiStJxwHA"
URL = "https://www.youtube.com/feeds/videos.xml?channel_id=" + CHANNEL
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "latest.json")

NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}


def fetch_root(tries=4):
    """מביא את הפיד עם ניסיונות חוזרים; 503 מיוטיוב קורה הרבה."""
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
        print("empty feed; leaving data/latest.json unchanged")
        return 0
    out = {"updated": datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"), "channel": CHANNEL, "items": items}
    try:
        old = json.load(open(OUT, encoding="utf-8"))
    except Exception:
        old = None
    if old and old.get("items") == out["items"]:
        print("no change")
        return 0
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=0)
    print("updated", len(items), "items")
    return 0


if __name__ == "__main__":
    sys.exit(main())

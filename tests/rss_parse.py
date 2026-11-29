#!/usr/bin/env python3
"""Dump RSS/Atom item facts as JSON for tests/rss.test.js."""
import json
import sys
from pathlib import Path
from urllib.parse import urlparse
import xml.etree.ElementTree as ET

root = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent)
ATOM = "{http://www.w3.org/2005/Atom}"
MEDIA = "{http://search.yahoo.com/mrss/}"
rss = ET.parse(root / "rss.xml").getroot()
ch = rss.find("channel")
items = ch.findall("item")
atom_self = ch.find(ATOM + "link")
out = {
    "version": rss.get("version"),
    "title": ch.findtext("title"),
    "link": ch.findtext("link"),
    "description": ch.findtext("description"),
    "language": ch.findtext("language"),
    "lastBuildDate": ch.findtext("lastBuildDate"),
    "self_href": atom_self.get("href") if atom_self is not None else None,
    "self_rel": atom_self.get("rel") if atom_self is not None else None,
    "self_type": atom_self.get("type") if atom_self is not None else None,
    "items": [],
}
for it in items:
    enc = it.find("enclosure")
    media = it.find(MEDIA + "content")
    rec = {
        "title": it.findtext("title"),
        "link": it.findtext("link"),
        "guid": it.findtext("guid"),
        "guid_permalink": (it.find("guid").get("isPermaLink") if it.find("guid") is not None else None),
        "description": it.findtext("description"),
        "pubDate": it.findtext("pubDate"),
        "enclosure": dict(enc.attrib) if enc is not None else None,
        "media": dict(media.attrib) if media is not None else None,
    }
    if enc is not None:
        parsed = urlparse(enc.get("url") or "")
        local = root / parsed.path.lstrip("/")
        rec["enclosure_file_exists"] = local.is_file()
        rec["enclosure_file_size"] = local.stat().st_size if local.is_file() else None
        rec["enclosure_length_int"] = int(enc.get("length") or "0")
    out["items"].append(rec)

atom = ET.parse(root / "feed.xml")
ns = {"a": "http://www.w3.org/2005/Atom"}
out["atom_ids"] = [e.findtext("a:id", namespaces=ns) for e in atom.getroot().findall("a:entry", ns)]
json.dump(out, sys.stdout)

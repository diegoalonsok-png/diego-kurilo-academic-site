"""Refresh the HELIOS Smithsonian volcanic catalogue. Fail closed on partial data."""
import datetime as dt
import html
import json
import pathlib
import re
import urllib.parse
import urllib.request

BASE = "https://webservices.volcano.si.edu/geoserver/GVP-VOTW/ows"
ROOT = pathlib.Path(__file__).resolve().parents[1]
DEST = ROOT / "helios" / "data" / "volcano-catalog.json"
def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "HELIOS educational volcano atlas (GitHub Pages)"})
    with urllib.request.urlopen(req, timeout=90) as response:
        return response.read()
def layer(epoch, minimum):
    q = urllib.parse.urlencode({"service":"WFS", "version":"2.0.0", "request":"GetFeature",
        "typeName":"GVP-VOTW:Smithsonian_VOTW_"+epoch+"_Volcanoes",
        "outputFormat":"application/json","srsName":"EPSG:4326"})
    obj = json.loads(fetch(BASE+"?"+q))
    features = obj.get("features", [])
    if len(features) < minimum:
        raise RuntimeError(f"{epoch}: only {len(features)} features")
    return obj
def activity():
    page = fetch("https://volcano.si.edu/gvp_currenteruptions.cfm").decode("utf-8", errors="replace")
    plain = html.unescape(re.sub(r"<[^>]+>", " ", page))
    m = re.search(r"continuing eruption status as of\s+(\d{1,2}\s+[A-Za-z]+\s+\d{4})", plain, re.I)
    if not m:
        raise RuntimeError("No dated GVP eruption status")
    date = dt.datetime.strptime(m[1], "%d %B %Y").date().isoformat()
    ids, names = [], []
    for row in re.findall(r"<tr\b[^>]*>(.*?)</tr>", page, re.I|re.S):
        if "continuing" not in row.lower():
            continue
        a = re.search(r'<a\b[^>]*href=["\'][^"\']*?(?:vn|volcnum)=(\d+)["\'][^>]*>(.*?)</a>', row, re.I|re.S)
        if a:
            ids.append(a[1])
            names.append(html.unescape(re.sub(r"<[^>]+>", "", a[2])).strip())
    if len(set(ids)) < 10:
        raise RuntimeError("Could not verify continuing-eruption table")
    return {"date": date,"ids":list(dict.fromkeys(ids)),"names":list(dict.fromkeys(names))}
def main():
    h,p = layer("Holocene",1000),layer("Pleistocene",1000)
    try:
        a=activity()
    except Exception as e:
        # Preserve an older explicitly dated report rather than mislabel unverified activity.
        print("Activity source unavailable:", e)
        a=json.loads(DEST.read_text()).get("activity") if DEST.exists() else None
    result={"source":"Smithsonian GVP Volcanoes of the World","fetched":dt.date.today().isoformat(),
            "holocene":h,"pleistocene":p,"activity":a}
    DEST.parent.mkdir(parents=True, exist_ok=True)
    tmp=DEST.with_suffix(".tmp")
    tmp.write_text(json.dumps(result,ensure_ascii=False,separators=(",",":"))+"\n")
    tmp.replace(DEST)
    print("Holocene:",len(h["features"]),"Pleistocene:",len(p["features"]),"report:",a and a["date"])
if __name__=="__main__":
    main()

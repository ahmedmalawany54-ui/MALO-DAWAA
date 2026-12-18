#!/usr/bin/env python3
"""Malo Dwaa: add up to 2000 Egyptian medicines to the project.

Put this file in the project folder (next to the 'data' folder) and run:
    python import_catalog.py

It downloads the public eg-drugs list, merges it into data/drugs.json and
data/drug_info.json, and keeps a backup of your old dataset (data/drugs.starter.json).

Source data: eg-drugs by Mahmoud Mohamed, license CC BY 4.0
https://github.com/mahmoudfalous/eg-drugs
"""
import csv
import json
import re
import shutil
import sys
import urllib.request
from pathlib import Path

LIMIT = 40000         # how many medicine records to import (raise it to import more)
SOURCE_URL = "https://raw.githubusercontent.com/mahmoudfalous/eg-drugs/main/data/eg_drugs.csv"
EDA = "https://eservices.edaegypt.gov.eg/EDASearch/SearchRegDrugs.aspx"
ORIGIN = "eg-drugs (CC BY 4.0)"

HERE = Path(__file__).resolve().parent
ROOT = HERE if (HERE / "data").is_dir() else HERE.parent
DATA = ROOT / "data"
CSV_PATH = DATA / "eg_drugs_source.csv"


# ---- same cleaning rules as the C++ normalizeName, so names match exactly ----
def norm(s):
    s = (s or "").lower()
    s = re.sub(r"[\u064B-\u0652\u0670\u0640]", "", s)          # tashkeel + tatweel
    for a in "أإآٱ":
        s = s.replace(a, "ا")
    s = s.replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي")
    return re.sub(r"[^a-z0-9\u0621-\u064a]+", " ", s).strip()


UNIT = re.compile(r"^\d+([.,]\d+)?(mg|mcg|mgm|gm|g|ml|iu|%|mg/ml)?$", re.I)
FORMS = {
    "tablet", "tablets", "tab", "tabs", "capsule", "capsules", "cap", "caps",
    "syrup", "susp", "suspension", "inj", "injection", "amp", "amps", "ampoule",
    "ampoules", "vial", "vials", "cream", "gel", "oint", "ointment", "drops",
    "drop", "supp", "suppositories", "suppository", "sachet", "sachets", "spray",
    "lotion", "solution", "sol", "film", "coated", "fc", "f.c", "effervescent",
    "chewable", "oral", "nasal", "ophthalmic", "infusion", "powder", "granules",
    "inhaler", "patch", "shampoo",
    "mg", "mcg", "mgm", "gm", "g", "ml", "iu", "gram", "grams",
    "اقراص", "أقراص", "قرص", "كبسولات", "كبسول", "شراب", "حقن", "امبول", "أمبول",
    "كريم", "نقط", "لبوس", "معلق", "محلول", "مرهم", "فوار", "اكياس", "أكياس", "بخاخ",
}
SALTS = {
    "hcl", "hydrochloride", "hbr", "hydrobromide", "sulfate", "sulphate", "maleate",
    "besylate", "besilate", "mesylate", "tartrate", "succinate", "fumarate",
    "phosphate", "acetate", "citrate", "dihydrate", "monohydrate", "anhydrous",
}


def clean_brand(raw):
    """'PANADOL 500 mg 24 tablets' -> 'PANADOL' (strength and form words removed)."""
    toks = [t for t in re.split(r"[\s/_()\-]+", (raw or "").strip()) if t]
    keep = [t for t in toks
            if not UNIT.match(t.lower()) and t.lower().strip(".") not in FORMS]
    out = " ".join(keep).strip()
    return out if norm(out) else (raw or "").strip()


def parse_active(raw):
    """'Metformin HCl 500mg + X' -> 'metformin + x' (sorted, lowercase, no salts)."""
    raw = re.sub(r"\(.*?\)", " ", raw or "")
    parts = [p.strip() for p in re.split(r"[+;/,،]|\band\b", raw) if p.strip()]
    clean = []
    for p in parts:
        toks = [t for t in p.split() if not UNIT.match(t.lower())]
        while len(toks) > 1 and toks[-1].lower().strip(".") in SALTS:
            toks.pop()
        w = " ".join(toks).strip().lower()
        if norm(w):
            clean.append(w)
    return " + ".join(sorted(set(clean)))


def has_arabic(s):
    return bool(re.search(r"[\u0600-\u06FF]", s or ""))


def load_records():
    """Download (once) and read the public CSV, then pick LIMIT records spread over the whole list."""
    if not CSV_PATH.exists():
        print("Downloading the Egyptian medicines list (needs internet)...")
        try:
            req = urllib.request.Request(SOURCE_URL, headers={"User-Agent": "MaloDwaa/1.0"})
            with urllib.request.urlopen(req, timeout=120) as resp:
                CSV_PATH.write_bytes(resp.read())
        except Exception as e:
            raise SystemExit(
                f"Could not download: {e}\n"
                f"Open this link in your browser, save the file as {CSV_PATH} and run again:\n{SOURCE_URL}")

    with CSV_PATH.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        rows = list(reader)
        headers = set(reader.fieldnames or [])
    if not {"name", "arabic", "active", "company"}.issubset(headers):
        raise SystemExit(f"Unexpected CSV columns: {sorted(headers)}")

    g = lambda row, k: (row.get(k) or "").strip()
    unique, seen = [], set()
    for row in rows:
        key = tuple(g(row, k).casefold() for k in ("name", "arabic", "active", "company", "units", "barcode"))
        if key in seen or not any(key):
            continue
        seen.add(key)
        unique.append(row)
    if len(unique) > LIMIT:                       # spread evenly, not just the first rows
        step = len(unique) / LIMIT
        unique = [unique[int(i * step)] for i in range(LIMIT)]

    return [{
        "name_en": g(r, "name"), "name_ar": g(r, "arabic"),
        "active_ingredients": g(r, "active"), "company": g(r, "company"),
        "uses_source": g(r, "uses"), "category": g(r, "description"),
    } for r in unique]


def main():
    drugs_path = DATA / "drugs.json"
    info_path = DATA / "drug_info.json"
    if not drugs_path.exists():
        raise SystemExit(f"Could not find {drugs_path}. Put this file in the project folder (next to 'data').")

    records = load_records()

    backup = DATA / "drugs.starter.json"
    if not backup.exists():
        shutil.copyfile(drugs_path, backup)
        print("Backup saved:", backup)

    base = json.loads(drugs_path.read_text(encoding="utf-8-sig"))
    info_doc = (json.loads(info_path.read_text(encoding="utf-8-sig"))
                if info_path.exists() else {"meta": {}, "info": {}})
    info = info_doc.setdefault("info", {})
    drugs = base["drugs"]

    # norm(name) -> drug index, for EVERY name (generic or brand, any language)
    owner, generic = {}, {}
    for i, d in enumerate(drugs):
        for n in [d.get("name"), d.get("name_ar")]:
            k = norm(n)
            if k:
                owner.setdefault(k, i)
                generic.setdefault(k, i)
        for n in (d.get("brands") or []) + (d.get("brands_ar") or []):
            k = norm(n)
            if k:
                owner.setdefault(k, i)

    old_count = len(drugs)
    stats = {"no_active": 0, "name_clash": 0, "brand_clash": 0, "brands_added": 0}

    for r in records:
        active = parse_active(r.get("active_ingredients"))
        if not active:
            stats["no_active"] += 1
            continue
        key = norm(active)
        idx = generic.get(key)
        if idx is None:
            if key in owner:                 # this ingredient name is already a brand of another drug
                stats["name_clash"] += 1
                continue
            idx = len(drugs)
            drugs.append({"name": active, "name_ar": "", "brands": [], "brands_ar": []})
            generic[key] = idx
            owner[key] = idx

        d = drugs[idx]
        for raw, field in ((r.get("name_en"), "brands"), (r.get("name_ar"), "brands_ar")):
            b = clean_brand(raw)
            k = norm(b)
            if not k:
                continue
            if k in owner:
                if owner[k] != idx:
                    stats["brand_clash"] += 1    # same brand name for another ingredient: keep the first
                continue
            d.setdefault(field, []).append(b)
            owner[k] = idx
            stats["brands_added"] += 1

        # ---- information card (only what the source really contains) ----
        rec = info.setdefault(d["name"], {"reviewed": False})
        uses = (r.get("uses_source") or "").strip()[:600]
        if uses and not (rec.get("uses_en") or rec.get("uses_ar")):
            rec["uses_ar" if has_arabic(uses) else "uses_en"] = uses
        cat = (r.get("category") or "").strip()[:200]
        if cat and not rec.get("category"):
            rec["category"] = cat
        comp = (r.get("company") or "").strip()
        companies = rec.setdefault("companies", [])
        if comp and comp not in companies and len(companies) < 4:
            companies.append(comp)
        rec.setdefault("source", EDA)
        rec.setdefault("origin", ORIGIN)

    meta = base.setdefault("meta", {})
    meta["version"] = "0.3-eg-drugs"
    meta["dataSource"] = ("Brand names, ingredients and companies: eg-drugs by Mahmoud Mohamed, "
                          "CC BY 4.0, https://github.com/mahmoudfalous/eg-drugs")
    info_doc.setdefault("meta", {})["dataSource"] = meta["dataSource"]
    info_doc["meta"].setdefault("defaultSource", "https://medlineplus.gov/druginformation.html")

    drugs_path.write_text(json.dumps(base, ensure_ascii=False, indent=1), encoding="utf-8")
    info_path.write_text(json.dumps(info_doc, ensure_ascii=False, indent=1), encoding="utf-8")

    print(f"Records read              : {len(records)}")
    print(f"Drugs before / after      : {old_count} / {len(drugs)}")
    print(f"Brand names added         : {stats['brands_added']}")
    print(f"Skipped (no ingredient)   : {stats['no_active']}")
    print(f"Skipped (name clash)      : {stats['name_clash']}")
    print(f"Brand names kept as first : {stats['brand_clash']}")
    print("Done. Now run build.ps1 and refresh the page with Ctrl+F5.")


if __name__ == "__main__":
    main()
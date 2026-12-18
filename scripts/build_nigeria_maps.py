"""Build verified North-East Nigeria (6 states) and National Nigeria (36 states + FCT)
interactive SVG map datasets from official geoBoundaries ADM1 data (source GRID3 2022, CC BY 4.0).

Input : scripts/geo/NGA-ADM1.geojson
Output: src/data/nigeria-maps.json
"""
import json
import math
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
GEO = os.path.join(HERE, "geo")
OUT = os.path.join(HERE, "..", "src", "data", "nigeria-maps.json")

# Canonical 36 Nigerian States + Federal Capital Territory with geopolitical zones
# Tuple: (slug, shortName, officialName, abbr, zone, matchKey)
STATES = [
    # North-East (6)
    ("borno", "Borno", "Borno State", "BO", "North-East", "borno"),
    ("adamawa", "Adamawa", "Adamawa State", "AD", "North-East", "adamawa"),
    ("yobe", "Yobe", "Yobe State", "YO", "North-East", "yobe"),
    ("gombe", "Gombe", "Gombe State", "GO", "North-East", "gombe"),
    ("bauchi", "Bauchi", "Bauchi State", "BA", "North-East", "bauchi"),
    ("taraba", "Taraba", "Taraba State", "TA", "North-East", "taraba"),
    # North-West (7)
    ("jigawa", "Jigawa", "Jigawa State", "JI", "North-West", "jigawa"),
    ("kaduna", "Kaduna", "Kaduna State", "KD", "North-West", "kaduna"),
    ("kano", "Kano", "Kano State", "KN", "North-West", "kano"),
    ("katsina", "Katsina", "Katsina State", "KT", "North-West", "katsina"),
    ("kebbi", "Kebbi", "Kebbi State", "KE", "North-West", "kebbi"),
    ("sokoto", "Sokoto", "Sokoto State", "SO", "North-West", "sokoto"),
    ("zamfara", "Zamfara", "Zamfara State", "ZA", "North-West", "zamfara"),
    # North-Central (6 + FCT)
    ("benue", "Benue", "Benue State", "BE", "North-Central", "benue"),
    ("fct-abuja", "FCT Abuja", "Federal Capital Territory (Abuja)", "FCT", "North-Central", "abujafederalcapitalterritory"),
    ("kogi", "Kogi", "Kogi State", "KO", "North-Central", "kogi"),
    ("kwara", "Kwara", "Kwara State", "KW", "North-Central", "kwara"),
    ("nasarawa", "Nasarawa", "Nasarawa State", "NA", "North-Central", "nasarawa"),
    ("niger", "Niger", "Niger State", "NI", "North-Central", "niger"),
    ("plateau", "Plateau", "Plateau State", "PL", "North-Central", "plateau"),
    # South-West (6)
    ("ekiti", "Ekiti", "Ekiti State", "EK", "South-West", "ekiti"),
    ("lagos", "Lagos", "Lagos State", "LA", "South-West", "lagos"),
    ("ogun", "Ogun", "Ogun State", "OG", "South-West", "ogun"),
    ("ondo", "Ondo", "Ondo State", "ON", "South-West", "ondo"),
    ("osun", "Osun", "Osun State", "OS", "South-West", "osun"),
    ("oyo", "Oyo", "Oyo State", "OY", "South-West", "oyo"),
    # South-East (5)
    ("abia", "Abia", "Abia State", "AB", "South-East", "abia"),
    ("anambra", "Anambra", "Anambra State", "AN", "South-East", "anambra"),
    ("ebonyi", "Ebonyi", "Ebonyi State", "EB", "South-East", "ebonyi"),
    ("enugu", "Enugu", "Enugu State", "EN", "South-East", "enugu"),
    ("imo", "Imo", "Imo State", "IM", "South-East", "imo"),
    # South-South (6)
    ("akwa-ibom", "Akwa Ibom", "Akwa Ibom State", "AK", "South-South", "akwaibom"),
    ("bayelsa", "Bayelsa", "Bayelsa State", "BY", "South-South", "bayelsa"),
    ("cross-river", "Cross River", "Cross River State", "CR", "South-South", "crossriver"),
    ("delta", "Delta", "Delta State", "DE", "South-South", "delta"),
    ("edo", "Edo", "Edo State", "ED", "South-South", "edo"),
    ("rivers", "Rivers", "Rivers State", "RI", "South-South", "rivers"),
]


def norm(s: str) -> str:
    return re.sub(r"[^a-z]", "", s.lower())


def rings_of(geom):
    if geom["type"] == "Polygon":
        return [geom["coordinates"]]
    if geom["type"] == "MultiPolygon":
        return geom["coordinates"]
    return []


def dp(points, tol):
    if len(points) < 4:
        return points
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    stack = [(0, len(points) - 1)]
    tol2 = tol * tol
    while stack:
        a, b = stack.pop()
        ax, ay = points[a]
        bx, by = points[b]
        dx, dy = bx - ax, by - ay
        L = dx * dx + dy * dy
        best, idx = -1.0, -1
        for i in range(a + 1, b):
            px, py = points[i]
            if L == 0:
                d = (px - ax) ** 2 + (py - ay) ** 2
            else:
                t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / L))
                d = (px - (ax + t * dx)) ** 2 + (py - (ay + t * dy)) ** 2
            if d > best:
                best, idx = d, i
        if best > tol2 and idx > 0:
            keep[idx] = True
            stack.append((a, idx))
            stack.append((idx, b))
    return [p for p, k in zip(points, keep) if k]


def ring_area_centroid(ring):
    a = cx = cy = 0.0
    for i in range(len(ring) - 1):
        x0, y0 = ring[i]
        x1, y1 = ring[i + 1]
        c = x0 * y1 - x1 * y0
        a += c
        cx += (x0 + x1) * c
        cy += (y0 + y1) * c
    a *= 0.5
    if abs(a) < 1e-12:
        return 0.0, ring[0][0], ring[0][1]
    return abs(a), cx / (6 * a), cy / (6 * a)


def build_layer(records, by_norm, W=1000.0, pad=26.0, tol=0.7):
    allpolys = [poly for r in records for poly in rings_of(by_norm[r[5]]["geometry"])]
    xs = [p[0] for poly in allpolys for p in poly[0]]
    ys = [p[1] for poly in allpolys for p in poly[0]]
    minx, maxx, miny, maxy = min(xs), max(xs), min(ys), max(ys)
    k = math.cos(math.radians((miny + maxy) / 2))
    scale = (W - 2 * pad) / ((maxx - minx) * k)
    H = (maxy - miny) * scale + 2 * pad

    def proj(p):
        return ((p[0] - minx) * k * scale + pad, (maxy - p[1]) * scale + pad)

    def to_path(polys):
        parts = []
        for poly in polys:
            for ri, ring in enumerate(poly):
                pr = dp([proj(p) for p in ring], tol)
                if len(pr) < 4:
                    continue
                area, _, _ = ring_area_centroid(pr)
                if area < 4.0 and ri > 0:
                    continue
                parts.append("M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in pr[:-1]) + "Z")
        return "".join(parts)

    items = []
    for slug, name, official, abbr, zone, match_key in records:
        f = by_norm[match_key]
        polys = rings_of(f["geometry"])
        best = (0.0, 0.0, 0.0)
        total = 0.0
        for poly in polys:
            a, cx, cy = ring_area_centroid([proj(p) for p in poly[0]])
            total += a
            if a > best[0]:
                best = (a, cx, cy)
        items.append({
            "slug": slug,
            "name": name,
            "officialName": official,
            "abbr": abbr,
            "zone": zone,
            "d": to_path(polys),
            "cx": round(best[1], 1),
            "cy": round(best[2], 1),
            "area": round(total, 1),
        })

    return {
        "viewBox": [0, 0, W, round(H, 1)],
        "states": items,
    }


def main():
    adm1 = json.load(open(os.path.join(GEO, "NGA-ADM1.geojson"), encoding="utf-8"))
    by_norm = {norm(f["properties"]["shapeName"]): f for f in adm1["features"]}

    missing = [s[1] for s in STATES if s[5] not in by_norm]
    if missing:
        raise SystemExit(f"Could not match states: {missing}")

    ne_records = [s for s in STATES if s[4] == "North-East"]
    out = {
        "source": "geoBoundaries gbOpen NGA ADM1 — boundary source GRID3 (2022), CC BY 4.0",
        "northeast": build_layer(ne_records, by_norm, W=1000.0, pad=28.0, tol=0.65),
        "national": build_layer(STATES, by_norm, W=1000.0, pad=28.0, tol=0.8),
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(out, fh, separators=(",", ":"))
    print(
        f"Wrote {OUT}: NE={len(out['northeast']['states'])} states (vb={out['northeast']['viewBox']}), "
        f"National={len(out['national']['states'])} states (vb={out['national']['viewBox']}), "
        f"{os.path.getsize(OUT)} bytes"
    )


if __name__ == "__main__":
    main()

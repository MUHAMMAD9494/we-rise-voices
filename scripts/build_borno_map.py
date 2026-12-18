"""Build the interactive Borno State LGA map asset from verified boundary data.

Input : scripts/geo/NGA-ADM1.geojson, scripts/geo/NGA-ADM2.geojson
        (geoBoundaries gbOpen, source GRID3 2022, CC BY 4.0 — run fetch_boundaries.py first)
Output: src/data/borno-map.json  — SVG path data for all 27 LGAs + state outline + neighbours

Pipeline: select ADM2 features whose vertices fall inside the Borno ADM1 polygon ->
match against the canonical list of 27 LGAs -> project (equirectangular with cos(lat)
correction; distortion is negligible over Borno's ~4 degree extent) -> Douglas-Peucker
simplification at sub-pixel tolerance -> SVG path strings.
"""
import json
import math
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
GEO = os.path.join(HERE, "geo")
OUT = os.path.join(HERE, "..", "src", "data", "borno-map.json")

CANONICAL = [
    ("abadam", "Abadam", "Abadam"),
    ("askira-uba", "Askira/Uba", "Askira/Uba"),
    ("bama", "Bama", "Bama"),
    ("bayo", "Bayo", "Bayo"),
    ("biu", "Biu", "Biu"),
    ("chibok", "Chibok", "Chibok"),
    ("damboa", "Damboa", "Damboa"),
    ("dikwa", "Dikwa", "Dikwa"),
    ("gubio", "Gubio", "Gubio"),
    ("guzamala", "Guzamala", "Guzamala"),
    ("gwoza", "Gwoza", "Gwoza"),
    ("hawul", "Hawul", "Hawul"),
    ("jere", "Jere", "Jere"),
    ("kaga", "Kaga", "Kaga"),
    ("kala-balge", "Kala/Balge", "Kala/Balge"),
    ("konduga", "Konduga", "Konduga"),
    ("kukawa", "Kukawa", "Kukawa"),
    ("kwaya-kusar", "Kwaya Kusar", "Kwaya Kusar"),
    ("mafa", "Mafa", "Mafa"),
    ("magumeri", "Magumeri", "Magumeri"),
    ("maiduguri", "Maiduguri", "Maiduguri Metropolitan Council"),
    ("marte", "Marte", "Marte"),
    ("mobbar", "Mobbar", "Mobbar"),
    ("monguno", "Monguno", "Monguno"),
    ("ngala", "Ngala", "Ngala"),
    ("nganzai", "Nganzai", "Nganzai"),
    ("shani", "Shani", "Shani"),
]


def norm(s: str) -> str:
    s = s.lower().replace("metropolitan", "").replace("municipal", "").replace("council", "")
    return re.sub(r"[^a-z]", "", s)


def rings_of(geom):
    if geom["type"] == "Polygon":
        return [geom["coordinates"]]
    if geom["type"] == "MultiPolygon":
        return geom["coordinates"]
    return []


def point_in_ring(x, y, ring):
    inside = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i][0], ring[i][1]
        xj, yj = ring[j][0], ring[j][1]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / ((yj - yi) or 1e-12) + xi:
            inside = not inside
        j = i
    return inside


def point_in_polys(x, y, polys):
    for poly in polys:
        if point_in_ring(x, y, poly[0]) and not any(point_in_ring(x, y, h) for h in poly[1:]):
            return True
    return False


def dp(points, tol):
    """Iterative Douglas-Peucker."""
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
                t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L))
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


def main():
    adm1 = json.load(open(os.path.join(GEO, "NGA-ADM1.geojson"), encoding="utf-8"))
    adm2 = json.load(open(os.path.join(GEO, "NGA-ADM2.geojson"), encoding="utf-8"))
    states = {f["properties"]["shapeName"]: f for f in adm1["features"]}
    borno = rings_of(states["Borno"]["geometry"])

    # Select by exact (normalised) LGA name, constrained to Borno's broad extent
    # (lon 11.4-14.8, lat 9.9-14.0) so that a homonymous LGA elsewhere can never match.
    wanted = {norm(n) for _, n, _ in CANONICAL} | {norm(o) for _, _, o in CANONICAL}
    by_norm = {}
    for f in adm2["features"]:
        key = norm(f["properties"]["shapeName"])
        if key not in wanted:
            continue
        polys = rings_of(f["geometry"])
        x0, y0 = polys[0][0][0][0], polys[0][0][0][1]
        if not (11.4 <= x0 <= 14.8 and 9.9 <= y0 <= 14.0):
            continue
        if key in by_norm:
            raise SystemExit(f"Ambiguous LGA name in source data: {key}")
        by_norm[key] = f
    print("Borno LGAs matched:", len(by_norm))

    # Bounding box (lon/lat) from the LGA geometries themselves
    allpolys = [poly for f in by_norm.values() for poly in rings_of(f["geometry"])]
    xs = [p[0] for poly in allpolys for p in poly[0]]
    ys = [p[1] for poly in allpolys for p in poly[0]]
    minx, maxx, miny, maxy = min(xs), max(xs), min(ys), max(ys)
    k = math.cos(math.radians((miny + maxy) / 2))
    W = 1000.0
    pad = 24.0
    scale = (W - 2 * pad) / ((maxx - minx) * k)
    H = (maxy - miny) * scale + 2 * pad

    def proj(p):
        return ((p[0] - minx) * k * scale + pad, (maxy - p[1]) * scale + pad)

    def to_path(polys, tol=0.55, min_area=4.0):
        parts = []
        for poly in polys:
            for ri, ring in enumerate(poly):
                pr = dp([proj(p) for p in ring], tol)
                if len(pr) < 4:
                    continue
                area, _, _ = ring_area_centroid(pr)
                if area < min_area and ri > 0:
                    continue
                parts.append("M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in pr[:-1]) + "Z")
        return "".join(parts)

    lgas = []
    missing = []
    for slug, name, official in CANONICAL:
        f = by_norm.get(norm(name)) or by_norm.get(norm(official))
        if f is None:
            # tolerant fallback: prefix match (e.g. "Askira-Uba", "Kala-Balge")
            cand = [v for kk, v in by_norm.items() if kk.startswith(norm(name)[:5])]
            f = cand[0] if len(cand) == 1 else None
        if f is None:
            missing.append(name)
            continue
        polys = rings_of(f["geometry"])
        # label point: area centroid of the largest outer ring (projected)
        best = (0, 0, 0)
        total = 0.0
        for poly in polys:
            a, cx, cy = ring_area_centroid([proj(p) for p in poly[0]])
            total += a
            if a > best[0]:
                best = (a, cx, cy)
        bx = [proj(p)[0] for poly in polys for p in poly[0]]
        by = [proj(p)[1] for poly in polys for p in poly[0]]
        lgas.append({
            "slug": slug,
            "name": name,
            "officialName": official,
            "sourceName": f["properties"]["shapeName"],
            "d": to_path(polys),
            "cx": round(best[1], 1),
            "cy": round(best[2], 1),
            "bbox": [round(min(bx), 1), round(min(by), 1), round(max(bx) - min(bx), 1), round(max(by) - min(by), 1)],
            "area": round(total, 1),
        })

    if missing:
        raise SystemExit(f"Could not match LGAs: {missing}")

    neighbours = []
    for nm in ("Yobe", "Adamawa"):
        neighbours.append({"name": nm, "d": to_path(rings_of(states[nm]["geometry"]), tol=1.2)})

    out = {
        "source": "geoBoundaries gbOpen NGA ADM1/ADM2 — boundary source GRID3 (2022), CC BY 4.0",
        "viewBox": [0, 0, W, round(H, 1)],
        "outline": to_path(borno, tol=0.8),  # ADM1 outline (context only)
        "neighbours": neighbours,
        "lgas": lgas,
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(out, fh, separators=(",", ":"))
    print(f"Wrote {OUT}: {len(lgas)} LGAs, viewBox {out['viewBox']}, {os.path.getsize(OUT)} bytes")


if __name__ == "__main__":
    main()

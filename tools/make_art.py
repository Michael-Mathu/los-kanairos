"""
Los Kanairos — generated art + mockup kit.

1. Topographic contour lines ("the terrain of Kanairo") -> assets/art/topo-symbol.svg
   (an SVG <symbol id="lk-topo"> injected into index.html between LK:TOPO markers)
2. Mockup kit: every colourway's front + side marks as transparent 3000px PNGs and
   colour-baked SVGs -> assets/mockup-kit/  (for Photoshop smart objects, AI image
   tools, or the manufacturer's tech pack)

Usage:  python tools/make_art.py
"""
from pathlib import Path
import re
import numpy as np
import cv2

ROOT = Path(__file__).resolve().parents[1]
SPRITE = ROOT / "assets/logo/sprite.svg"
ART = ROOT / "assets/art"
KIT = ROOT / "assets/mockup-kit"
ART.mkdir(parents=True, exist_ok=True)
(KIT / "svg").mkdir(parents=True, exist_ok=True)

# ---------------------------------------------------------------- topo
def topo():
    rng = np.random.default_rng(1795)  # metres above sea level
    W, H, q = 1600, 1000, 4
    w, h = W // q, H // q
    field = np.zeros((h, w), np.float32)
    for cells, amp in [(5, 1.0), (9, 0.55), (17, 0.28), (33, 0.12)]:
        g = rng.random((max(2, int(cells * h / w)) + 2, cells + 2)).astype(np.float32)
        field += amp * cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC)
    field = cv2.GaussianBlur(field, (0, 0), 3.5)
    field = (field - field.min()) / (field.max() - field.min())

    def smooth_path(pts, closed):
        pts = pts * q
        if len(pts) < 3:
            return ""
        mids = (pts[:-1] + pts[1:]) / 2
        d = f"M{mids[0][0]:.0f} {mids[0][1]:.0f}"
        for i in range(1, len(mids)):
            c = pts[i]
            m = mids[i]
            d += f"Q{c[0]:.0f} {c[1]:.0f} {m[0]:.0f} {m[1]:.0f}"
        if closed:
            d += "Z"
        return d

    paths = []
    for lv in np.linspace(0.06, 0.94, 24):
        mask = (field > lv).astype(np.uint8)
        cs, _ = cv2.findContours(mask, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
        for c in cs:
            if len(c) < 40:
                continue
            a = cv2.approxPolyDP(c, 0.8, False).reshape(-1, 2).astype(np.float32)
            onedge = (a[:, 0] <= 1) | (a[:, 0] >= w - 2) | (a[:, 1] <= 1) | (a[:, 1] >= h - 2)
            if not onedge.any():
                paths.append(smooth_path(np.vstack([a, a[:2]]), True))
                continue
            # split into open runs that avoid the frame edge
            run = []
            for p, e in zip(a, onedge):
                if e:
                    if len(run) > 4:
                        paths.append(smooth_path(np.array(run), False))
                    run = []
                else:
                    run.append(p)
            if len(run) > 4:
                paths.append(smooth_path(np.array(run), False))
    d = "".join(p for p in paths if p)
    sym = f'<symbol id="lk-topo" viewBox="0 0 {W} {H}"><path d="{d}" fill="none" vector-effect="non-scaling-stroke"/></symbol>'
    (ART / "topo-symbol.svg").write_text(sym, encoding="utf-8")
    print(f"topo: {len(paths)} lines, {len(d)//1024} KB")
    return sym


# ---------------------------------------------------------------- marks
def read_marks():
    txt = SPRITE.read_text(encoding="utf-8")
    marks = {}
    for m in re.finditer(r'<symbol id="lk-(\w+)" viewBox="0 0 (\d+) (\d+)">(.*?)</symbol>', txt, re.S):
        name, w, h, body = m.group(1), int(m.group(2)), int(m.group(3)), m.group(4)
        layers = {}
        for p in re.finditer(r'class="lk-(\w+)"[^>]*d="([^"]+)"', body):
            polys = []
            for sub in p.group(2).split("M")[1:]:
                nums = [float(v) for v in re.findall(r"-?\d+(?:\.\d+)?", sub)]
                if len(nums) >= 6:
                    polys.append(np.array(nums, np.float64).reshape(-1, 2))
            layers[p.group(1)] = (p.group(2), polys)
        marks[name] = (w, h, layers)
    return marks


def hex_rgb(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)


def render_png(mark, colors, out, height=3000, pad=0.06):
    w, h, layers = mark
    s = height * (1 - 2 * pad) / h
    W, H = int(round(w * s + 2 * pad * height)), height
    off = np.array([(W - w * s) / 2, pad * height])
    rgb = np.zeros((H, W, 3), np.float32)
    alpha = np.zeros((H, W), np.float32)
    for key in ("line", "fill", "ka"):
        if key not in layers or not colors.get(key):
            continue
        m = np.zeros((H, W), np.uint8)
        pts = [np.round((p * s + off) * 16).astype(np.int32) for p in layers[key][1]]
        cv2.fillPoly(m, pts, 255, lineType=cv2.LINE_AA, shift=4)
        a = m.astype(np.float32) / 255
        c = hex_rgb(colors[key])
        rgb = rgb * (1 - a[..., None]) + c * a[..., None]
        alpha = alpha * (1 - a) + a
    # un-premultiply for straight-alpha PNG
    safe = np.maximum(alpha, 1e-4)[..., None]
    out_rgb = np.clip(rgb / safe, 0, 255)
    bgra = np.dstack([out_rgb[..., ::-1], alpha * 255]).astype(np.uint8)
    cv2.imwrite(str(out), bgra)


def render_svg(name, mark, colors, out):
    w, h, layers = mark
    body = "".join(
        f'<path fill="{colors[k]}" fill-rule="evenodd" d="{layers[k][0]}"/>'
        for k in ("line", "fill", "ka") if k in layers and colors.get(k)
    )
    out.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{body}</svg>', encoding="utf-8")


def render_roundel(mark, c, out_png, out_svg, size=3000):
    """Side patch: crown-colour disc, ring, single-colour wordmark (ka may differ)."""
    w, h, layers = mark
    D = size
    cx = cy = D / 2
    R, ring_r, ring_t = D * 0.5 - 2, D * 0.455, D * 0.034
    word_h = D * 0.70
    s = word_h / h
    off = np.array([cx - w * s / 2, cy - word_h / 2])
    rgb = np.zeros((D, D, 3), np.float32)
    alpha = np.zeros((D, D), np.float32)

    def paint(mask_u8, color):
        nonlocal rgb, alpha
        a = mask_u8.astype(np.float32) / 255
        rgb = rgb * (1 - a[..., None]) + hex_rgb(color) * a[..., None]
        alpha = alpha * (1 - a) + a

    m = np.zeros((D, D), np.uint8)
    cv2.circle(m, (int(cx * 16), int(cy * 16)), int(R * 16), 255, -1, cv2.LINE_AA, shift=4)
    paint(m, c["disc"])
    m = np.zeros((D, D), np.uint8)
    cv2.circle(m, (int(cx * 16), int(cy * 16)), int(ring_r * 16), 255, int(ring_t), cv2.LINE_AA, shift=4)
    paint(m, c["ring"])
    for key, col in (("line", c["word"]), ("ka", c.get("ka", c["word"]))):
        if key not in layers:
            continue
        m = np.zeros((D, D), np.uint8)
        pts = [np.round((p * s + off) * 16).astype(np.int32) for p in layers[key][1]]
        cv2.fillPoly(m, pts, 255, lineType=cv2.LINE_AA, shift=4)
        paint(m, col)
    safe = np.maximum(alpha, 1e-4)[..., None]
    bgra = np.dstack([np.clip(rgb / safe, 0, 255)[..., ::-1], alpha * 255]).astype(np.uint8)
    cv2.imwrite(str(out_png), bgra)

    k = 1000 / D
    g = f'<g transform="translate({off[0] * k:.2f} {off[1] * k:.2f}) scale({s * k:.5f})">'
    g += f'<path fill="{c["word"]}" fill-rule="evenodd" d="{layers["line"][0]}"/>'
    if "ka" in layers:
        g += f'<path fill="{c.get("ka", c["word"])}" fill-rule="evenodd" d="{layers["ka"][0]}"/>'
    g += "</g>"
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">'
           f'<circle cx="500" cy="500" r="{R * k:.1f}" fill="{c["disc"]}"/>'
           f'<circle cx="500" cy="500" r="{ring_r * k:.1f}" fill="none" stroke="{c["ring"]}" stroke-width="{ring_t * k:.1f}"/>'
           f"{g}</svg>")
    out_svg.write_text(svg, encoding="utf-8")


BONE, INK, WHITE = "#f6f1e7", "#120f0f", "#f6f1e7"
# Matched to the user's eight renders (assets/mockups/*-34.webp): raised NBO on the
# front (fill = letter colour, line = contrast edge), Los Kanairos roundel on the left side.
KITS = {
    "maroon": {"crown": "#6e1520", "front": {"line": WHITE, "fill": WHITE}, "roundel": {"disc": "#6e1520", "ring": WHITE, "word": WHITE}},
    "navy": {"crown": "#1e2a55", "front": {"line": WHITE, "fill": "#e0489f"}, "roundel": {"disc": "#1e2a55", "ring": "#e0489f", "word": WHITE, "ka": "#e0489f"}},
    "green": {"crown": "#163d2b", "front": {"line": WHITE, "fill": "#d9a441"}, "roundel": {"disc": "#163d2b", "ring": "#d9a441", "word": WHITE, "ka": "#d9a441"}},
    "black": {"crown": "#1a1c1c", "front": {"line": WHITE, "fill": "#e0473a"}, "roundel": {"disc": "#1a1c1c", "ring": "#a7a49f", "word": "#e8e4de", "ka": "#a7a49f"}},
    "tan": {"crown": "#c4b195", "front": {"line": "#5a3c2a", "fill": "#5a3c2a"}, "roundel": {"disc": "#c4b195", "ring": "#5a3c2a", "word": "#5a3c2a"}},
    "blue": {"crown": "#1f4aa8", "front": {"line": WHITE, "fill": "#f07a2a"}, "roundel": {"disc": "#1f4aa8", "ring": "#f07a2a", "word": "#f07a2a"}},
    "red": {"crown": "#c42a24", "front": {"line": INK, "fill": WHITE}, "roundel": {"disc": "#c42a24", "ring": WHITE, "word": WHITE}},
    "olive": {"crown": "#5f6438", "front": {"line": "#c9a14f", "fill": "#eee2c4"}, "roundel": {"disc": "#5f6438", "ring": "#c9a14f", "word": "#d9a441"}},
}


def kit():
    marks = read_marks()
    for cw, spec in KITS.items():
        base = f"{cw}-front-nbo"
        render_png(marks["nbo"], spec["front"], KIT / f"{base}.png")
        render_svg("nbo", marks["nbo"], spec["front"], KIT / "svg" / f"{base}.svg")
        base = f"{cw}-side-roundel"
        render_roundel(marks["wordmark"], spec["roundel"], KIT / f"{base}.png", KIT / "svg" / f"{base}.svg")
        print("kit:", cw)


def inject(sym):
    index = ROOT / "index.html"
    if not index.exists():
        return
    html = index.read_text(encoding="utf-8")
    pat = re.compile(r"(<!-- LK:TOPO:START -->).*?(<!-- LK:TOPO:END -->)", re.S)
    if pat.search(html):
        wrapped = '<svg width="0" height="0" aria-hidden="true" style="position:absolute">' + sym + "</svg>"
        index.write_text(pat.sub(lambda m: m.group(1) + wrapped + m.group(2), html), encoding="utf-8")
        print("topo injected into index.html")


if __name__ == "__main__":
    sym = topo()
    kit()
    inject(sym)

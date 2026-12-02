"""
Los Kanairos — logo extraction + vectorisation.

Takes the flat JPG artwork (maroon version) and produces layered, recolourable
SVG marks:

  wordmark  -> .lk-line (outline + everything), .lk-fill (letter faces), .lk-ka (the script "ka")
  nbo       -> .lk-line (outline), .lk-fill (letter faces)

Every layer reads its colour from a CSS custom property, so one file covers
every colourway:  --lk-line, --lk-fill, --lk-ka

Usage:  python tools/extract_logos.py
Swap in higher-resolution or vector source art later and rerun; output paths stay the same.
"""
from pathlib import Path
import re
import numpy as np
import cv2
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "assets/source/lk-maroon-original.jpg"
OUT = ROOT / "assets/logo"
OUT.mkdir(parents=True, exist_ok=True)

BG = np.array([135, 16, 20], dtype=np.float32)  # sampled maroon ground
SCALE = 5  # upsample factor before tracing

# crop boxes in source pixels (x0, y0, x1, y1) with a margin
BOXES = {
    "wordmark": (668, 172, 964, 716),
    "nbo": (172, 252, 494, 590),
}
# region (source px) where the script "ka" lives
KA_BOX = (722, 300, 880, 412)


def soft_masks(rgb):
    f = rgb.astype(np.float32)
    dist = np.sqrt(((f - BG) ** 2).sum(-1))
    sil = np.clip((dist - 45) / 70, 0, 1)
    lum = 0.299 * f[..., 0] + 0.587 * f[..., 1] + 0.114 * f[..., 2]
    sat = f.max(-1) - f.min(-1)
    white = np.clip((lum - 140) / 70, 0, 1) * np.clip((120 - sat) / 60, 0, 1)
    dark = np.clip((95 - f[..., 0]) / 45, 0, 1) * sil
    return sil, white, dark


def upscale_binary(mask, blur=1.1):
    h, w = mask.shape
    up = cv2.resize(mask, (w * SCALE, h * SCALE), interpolation=cv2.INTER_CUBIC)
    up = cv2.GaussianBlur(up, (0, 0), blur * SCALE * 0.55)
    return (up > 0.5).astype(np.uint8)


def to_path(binary, min_area=6 * SCALE * SCALE, eps=0.55):
    contours, hier = cv2.findContours(binary, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    parts = []
    for c in contours:
        if abs(cv2.contourArea(c)) < min_area:
            continue
        a = cv2.approxPolyDP(c, eps, True).reshape(-1, 2) / SCALE
        if len(a) < 3:
            continue
        pts = " ".join(f"{x:.2f} {y:.2f}" for x, y in a)
        parts.append(f"M{pts}Z")
    d = "".join(parts)
    # compact: drop trailing zeros
    d = re.sub(r"\.?0+(?=[ MZ])", "", d)
    return d


def process(name):
    x0, y0, x1, y1 = BOXES[name]
    rgb = np.array(Image.open(SRC).convert("RGB"))[y0:y1, x0:x1]
    sil, white, dark = soft_masks(rgb)
    h, w = sil.shape

    sil_b = upscale_binary(sil)
    # close tiny pinholes in the silhouette
    sil_b = cv2.morphologyEx(sil_b, cv2.MORPH_CLOSE, np.ones((SCALE, SCALE), np.uint8))
    white_b = upscale_binary(white) & sil_b

    layers = {"line": to_path(sil_b), "fill": to_path(white_b)}

    if name == "wordmark":
        dark_b = upscale_binary(dark)
        kx0, ky0, kx1, ky1 = [(v - o) * SCALE for v, o in zip(KA_BOX, (x0, y0, x0, y0))]
        box = np.zeros_like(dark_b)
        box[ky0:ky1, kx0:kx1] = 1
        k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(3.2 * SCALE), int(3.2 * SCALE)))
        core = cv2.morphologyEx(dark_b & box, cv2.MORPH_OPEN, k)
        # geodesic regrow so hairlines of the script come back without
        # leaking into the letter outlines
        g = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
        for _ in range(int(1.2 * SCALE)):
            core = cv2.dilate(core, g) & dark_b & box
        layers["ka"] = to_path(core, min_area=10 * SCALE * SCALE)

    return w, h, layers


def svg_doc(name, w, h, layers):
    body = []
    for key in ("line", "fill", "ka"):
        if key in layers:
            default = {"line": "#0b0909", "fill": "#ffffff", "ka": "var(--lk-line,#0b0909)"}[key]
            body.append(
                f'<path class="lk-{key}" fill-rule="evenodd" style="fill:var(--lk-{key},{default})" d="{layers[key]}"/>'
            )
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="'
        + ("Los Kanairos" if name == "wordmark" else "NBO")
        + '">' + "".join(body) + "</svg>"
    )


def symbol(name, w, h, layers):
    body = []
    for key in ("line", "fill", "ka"):
        if key in layers:
            body.append(f'<path class="lk-{key}" fill-rule="evenodd" d="{layers[key]}"/>')
    return f'<symbol id="lk-{name}" viewBox="0 0 {w} {h}">' + "".join(body) + "</symbol>"


def main():
    symbols = []
    for name in BOXES:
        w, h, layers = process(name)
        (OUT / f"{name}.svg").write_text(svg_doc(name, w, h, layers), encoding="utf-8")
        symbols.append(symbol(name, w, h, layers))
        sizes = {k: len(v) for k, v in layers.items()}
        print(f"{name}: {w}x{h}  path chars {sizes}")

    sprite = (
        '<svg class="lk-sprite" width="0" height="0" aria-hidden="true" style="position:absolute">'
        + "".join(symbols)
        + "</svg>"
    )
    (OUT / "sprite.svg").write_text(sprite, encoding="utf-8")

    # inject into index.html between markers if present
    index = ROOT / "index.html"
    if index.exists():
        html = index.read_text(encoding="utf-8")
        pat = re.compile(r"(<!-- LK:SPRITE:START -->).*?(<!-- LK:SPRITE:END -->)", re.S)
        if pat.search(html):
            html = pat.sub(lambda m: m.group(1) + sprite + m.group(2), html)
            index.write_text(html, encoding="utf-8")
            print("sprite injected into index.html")


if __name__ == "__main__":
    main()

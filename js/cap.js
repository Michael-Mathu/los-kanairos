/*!
 * Los Kanairos — procedural 3D fitted cap
 * Three.js (r158 UMD build, global THREE). No model files: crown, visor,
 * embroidery, stitching and the brim sticker are all generated here, and the
 * logos are read straight from the inline SVG sprite (#lk-nbo, #lk-wordmark).
 *
 * Public API (window.LKCap):
 *   LKCap.COLORWAYS              colourway specs
 *   LKCap.whenReady              Promise, resolves once fonts + marks are ready
 *   new LKCap.Stage(host, opts)  live, draggable cap rendered into host
 *       .setColorway(id)  .setView(name)  .setScrollYaw(rad)  .dispose()
 *   LKCap.renderShots(jobs, w, h)  -> Promise<string[]> object URLs (transparent PNG)
 */
(function () {
  'use strict';
  const T = window.THREE;
  const LK = (window.LKCap = { ok: false });
  if (!T) return;

  /* ------------------------------------------------------------------ */
  /* Colourways                                                          */
  /* ------------------------------------------------------------------ */
  const BONE = '#f6f1e7', INK = '#120f0f', ROSE = '#e6048a', KIJANI = '#0f5c33';
  const COLORWAYS = {
    damu: {
      id: 'damu', name: 'Damu', gloss: 'blood', ground: '#871014', ink: BONE,
      crown: '#6c0b11', visor: '#6c0b11', under: KIJANI, button: '#6c0b11',
      front: { mark: 'nbo', fill: BONE, line: INK },
      side: { mark: 'wordmark', fill: BONE, line: INK, ka: INK },
      back: { text: '254', color: BONE },
    },
    usiku: {
      id: 'usiku', name: 'Usiku', gloss: 'night', ground: '#21366f', ink: BONE,
      crown: '#1d2f63', visor: '#1d2f63', under: KIJANI, button: '#1d2f63',
      front: { mark: 'nbo', fill: ROSE, line: BONE },
      side: { mark: 'wordmark', fill: BONE, line: ROSE, ka: ROSE },
      back: { text: '254', color: ROSE },
    },
    kanairo: {
      id: 'kanairo', name: 'Kanairo', gloss: 'the city', ground: '#100d0d', ink: BONE,
      crown: '#141111', visor: '#141111', under: KIJANI, button: '#141111',
      front: { mark: 'wordmark', fill: BONE, line: '#141111', ka: ROSE },
      side: { mark: 'nbo', fill: BONE, line: ROSE },
      back: { text: '254', color: ROSE },
    },
    mawingu: {
      id: 'mawingu', name: 'Mawingu', gloss: 'clouds', ground: '#ebe4d6', ink: INK,
      crown: '#e6dfd0', visor: '#e6dfd0', under: KIJANI, button: '#e6dfd0',
      front: { mark: 'nbo', fill: '#871014', line: INK },
      side: { mark: 'wordmark', fill: '#871014', line: INK, ka: INK },
      back: { text: '254', color: '#871014' },
    },
  };
  // the site's colourway ids (named by colour) -> the closest 3D spec
  Object.assign(COLORWAYS, { maroon: COLORWAYS.damu, navy: COLORWAYS.usiku, black: COLORWAYS.kanairo });
  LK.COLORWAYS = COLORWAYS;

  /* ------------------------------------------------------------------ */
  /* Shape                                                               */
  /* ------------------------------------------------------------------ */
  // crown = super-ellipsoid dome, front panels raised (structured high crown)
  const A = 1.0, B = 1.15, H = 1.3, K = 0.07, P = 2.75, Q = 2.25;
  const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

  function surf(th, t, out) {
    const r = Math.pow(Math.max(Math.cos(t), 0), 2 / P);
    const yN = Math.pow(Math.max(Math.sin(t), 0), 2 / P);
    const x = A * r * spow(Math.sin(th), 2 / Q);
    const z = B * r * spow(Math.cos(th), 2 / Q);
    return out.set(x, H * yN * (1 + K * (z / B)), z);
  }

  const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _d = new T.Vector3();
  function surfNormal(th, t, out) {
    const e = 1e-3;
    surf(th + e, t, _a); surf(th - e, t, _b); _a.sub(_b);
    const t0 = Math.max(t - e, 0), t1 = Math.min(t + e, Math.PI / 2 - 1e-4);
    surf(th, t1, _c); surf(th, t0, _d); _c.sub(_d);
    return out.crossVectors(_a, _c).normalize();
  }

  function gridIndex(nu, nv, flip) {
    const idx = [];
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        if (flip) idx.push(a, c, b, b, c, d);
        else idx.push(a, b, c, b, d, c);
      }
    }
    return idx;
  }

  function crownGeometry(nu, nv) {
    const n = (nu + 1) * (nv + 1);
    const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    const p = new T.Vector3();
    let k = 0, m = 0;
    for (let j = 0; j <= nv; j++) {
      const v = j / nv, t = v * Math.PI / 2;
      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        surf((u - 0.5) * Math.PI * 2, t, p);
        pos[k++] = p.x; pos[k++] = p.y; pos[k++] = p.z;
        uv[m++] = u; uv[m++] = v;
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setIndex(gridIndex(nu, nv, false));
    g.computeVertexNormals();
    return g;
  }

  // decal patch hugging the crown, lifted along the normal, planar-projected UVs
  function patchGeometry(th0, th1, t0, t1, nu, nv, lift, uvFn) {
    const n = (nu + 1) * (nv + 1);
    const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    const p = new T.Vector3(), nn = new T.Vector3();
    let k = 0, m = 0;
    for (let j = 0; j <= nv; j++) {
      const t = t0 + (t1 - t0) * (j / nv);
      for (let i = 0; i <= nu; i++) {
        const th = th0 + (th1 - th0) * (i / nu);
        surf(th, t, p); surfNormal(th, t, nn);
        p.addScaledVector(nn, lift);
        pos[k++] = p.x; pos[k++] = p.y; pos[k++] = p.z;
        const q = uvFn(p);
        uv[m++] = q[0]; uv[m++] = q[1];
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setIndex(gridIndex(nu, nv, false));
    g.computeVertexNormals();
    return g;
  }

  // flat visor: crescent lofted out from the front of the crown base
  const THM = 1.52, DMAX = 0.8, THICK = 0.034;
  function brimPoint(w, s, out) {
    const th = w * THM;
    const bx = A * spow(Math.sin(th), 2 / Q) * 0.965;
    const bz = B * spow(Math.cos(th), 2 / Q) * 0.965;
    let nx = Math.sin(th) * 0.5, nz = Math.cos(th);
    const nl = Math.hypot(nx, nz); nx /= nl; nz /= nl;
    const D = DMAX * Math.pow(Math.max(1 - Math.pow(Math.abs(w), 2.4), 0), 0.62);
    const y = -0.015 - 0.085 * Math.pow(s, 1.35) * (1 - 0.35 * w * w) - 0.03 * w * w * s;
    return out.set(bx + nx * D * s, y, bz + nz * D * s);
  }

  function brimGeometries(nw, ns) {
    const make = (dy, flip) => {
      const n = (nw + 1) * (ns + 1);
      const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2);
      const p = new T.Vector3();
      let k = 0, m = 0;
      for (let j = 0; j <= ns; j++) {
        const s = j / ns;
        for (let i = 0; i <= nw; i++) {
          const w = -1 + 2 * (i / nw);
          brimPoint(w, s, p);
          pos[k++] = p.x; pos[k++] = p.y + dy; pos[k++] = p.z;
          uv[m++] = i / nw; uv[m++] = s;
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.BufferAttribute(uv, 2));
      g.setIndex(gridIndex(nw, ns, flip));
      g.computeVertexNormals();
      return g;
    };
    // rounded outer edge (piping)
    const ring = 6, ep = [], euv = [], eidx = [];
    const p = new T.Vector3(), q = new T.Vector3(), out = new T.Vector3();
    for (let i = 0; i <= nw; i++) {
      const w = -1 + 2 * (i / nw);
      brimPoint(w, 1, p); brimPoint(w, 0.98, q);
      out.subVectors(p, q).setY(0).normalize();
      for (let r = 0; r <= ring; r++) {
        const a = Math.PI / 2 - (r / ring) * Math.PI; // top -> bottom around the lip
        const rad = THICK / 2;
        ep.push(p.x + out.x * Math.cos(a) * rad * 0.9, p.y - rad + Math.sin(a) * rad, p.z + out.z * Math.cos(a) * rad * 0.9);
        euv.push(i / nw, r / ring);
      }
    }
    for (let i = 0; i < nw; i++) {
      for (let r = 0; r < ring; r++) {
        const a = i * (ring + 1) + r, b = a + 1, c = a + ring + 1, d = c + 1;
        eidx.push(a, b, c, b, d, c);
      }
    }
    const edge = new T.BufferGeometry();
    edge.setAttribute('position', new T.Float32BufferAttribute(ep, 3));
    edge.setAttribute('uv', new T.Float32BufferAttribute(euv, 2));
    edge.setIndex(eidx);
    edge.computeVertexNormals();
    return { top: make(0, true), bottom: make(-THICK, false), edge };
  }

  /* ------------------------------------------------------------------ */
  /* Marks + canvas helpers                                              */
  /* ------------------------------------------------------------------ */
  const MARKS = {};
  function mark(id) {
    if (MARKS[id]) return MARKS[id];
    const sym = document.getElementById('lk-' + id);
    if (!sym) return null;
    const vb = sym.getAttribute('viewBox').split(/[\s,]+/).map(Number);
    const get = (c) => {
      const el = sym.querySelector('.lk-' + c);
      return el ? new Path2D(el.getAttribute('d')) : null;
    };
    return (MARKS[id] = { w: vb[2], h: vb[3], line: get('line'), fill: get('fill'), ka: get('ka') });
  }

  const canvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  };
  const col = (hex) => new T.Color(hex);
  const mix = (a, b, t) => '#' + col(a).lerp(col(b), t).getHexString();
  const lum = (hex) => { const c = col(hex); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; };
  const threadOf = (hex) => (lum(hex) > 0.45 ? mix(hex, '#000000', 0.16) : mix(hex, '#ffffff', 0.16));

  function satin(g, w, h, angle, gap, light, dark) {
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(angle);
    const R = Math.hypot(w, h);
    g.lineWidth = gap * 0.42;
    for (let x = -R; x < R; x += gap) {
      g.strokeStyle = light;
      g.beginPath(); g.moveTo(x, -R); g.lineTo(x, R); g.stroke();
      g.strokeStyle = dark;
      g.beginPath(); g.moveTo(x + gap / 2, -R); g.lineTo(x + gap / 2, R); g.stroke();
    }
    g.restore();
  }

  function tex(c, srgb) {
    const t = new T.CanvasTexture(c);
    if (srgb) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  }

  // embroidered logo -> { map, bump }
  function markTextures(id, colors, pxW, pxH) {
    const mk = mark(id);
    const c = canvas(pxW, pxH), b = canvas(pxW, pxH);
    const g = c.getContext('2d'), gb = b.getContext('2d');
    gb.fillStyle = '#000'; gb.fillRect(0, 0, pxW, pxH);
    if (!mk) return { map: tex(c, true), bump: tex(b) };
    const s = Math.min(pxW / mk.w, pxH / mk.h) * 0.96;
    const ox = (pxW - mk.w * s) / 2, oy = (pxH - mk.h * s) / 2;
    for (const ctx of [g, gb]) { ctx.translate(ox, oy); ctx.scale(s, s); }
    // soft contact shadow, offset down-right as if lit from the upper left
    const sc = canvas(pxW, pxH), gs = sc.getContext('2d');
    gs.filter = `blur(${Math.max(3, Math.round(s * 2.4))}px)`;
    gs.translate(ox + s * 1.6, oy + s * 2.6); gs.scale(s, s);
    gs.fillStyle = 'rgba(0,0,0,.62)'; gs.fill(mk.line, 'evenodd');
    if (mk.ka) gs.fill(mk.ka, 'evenodd');
    const gap = 1.25;
    g.fillStyle = colors.line; g.fill(mk.line, 'evenodd');
    g.save(); g.clip(mk.line, 'evenodd'); satin(g, mk.w, mk.h, -0.7, gap, 'rgba(255,255,255,.08)', 'rgba(0,0,0,.14)'); g.restore();
    g.fillStyle = colors.fill; g.fill(mk.fill, 'evenodd');
    g.save(); g.clip(mk.fill, 'evenodd'); satin(g, mk.w, mk.h, 0.78, gap, 'rgba(255,255,255,.10)', 'rgba(0,0,0,.09)'); g.restore();
    if (mk.ka) {
      g.fillStyle = colors.ka || colors.line; g.fill(mk.ka, 'evenodd');
      g.save(); g.clip(mk.ka, 'evenodd'); satin(g, mk.w, mk.h, -0.2, gap * 0.8, 'rgba(255,255,255,.12)', 'rgba(0,0,0,.12)'); g.restore();
    }
    // inner shade on the raised fill edge
    g.lineWidth = 0.9; g.strokeStyle = 'rgba(0,0,0,.16)'; g.stroke(mk.fill);

    gb.fillStyle = '#6a6a6a'; gb.fill(mk.line, 'evenodd');
    gb.fillStyle = '#ffffff'; gb.fill(mk.fill, 'evenodd');
    if (mk.ka) { gb.fillStyle = '#d0d0d0'; gb.fill(mk.ka, 'evenodd'); }
    gb.save(); gb.clip(mk.line, 'evenodd'); satin(gb, mk.w, mk.h, 0.78, gap, 'rgba(255,255,255,.0)', 'rgba(0,0,0,.25)'); gb.restore();
    return { map: tex(c, true), bump: tex(b), shadow: tex(sc, true) };
  }

  function textTextures(text, colors, pxW, pxH, opts) {
    const c = canvas(pxW, pxH), b = canvas(pxW, pxH);
    const g = c.getContext('2d'), gb = b.getContext('2d');
    gb.fillStyle = '#000'; gb.fillRect(0, 0, pxW, pxH);
    const size = pxH * (opts.size || 0.8);
    for (const ctx of [g, gb]) {
      ctx.font = `${opts.weight || 900} ${size}px Archivo, "Arial Narrow", Arial, sans-serif`;
      try { ctx.fontStretch = opts.stretch || 'condensed'; } catch (e) { /* older browsers */ }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if ('letterSpacing' in ctx) ctx.letterSpacing = (opts.track || 0) + 'px';
      ctx.lineJoin = 'round';
    }
    const x = pxW / 2, y = pxH / 2 + size * 0.04;
    if (colors.line) {
      g.lineWidth = size * 0.16; g.strokeStyle = colors.line; g.strokeText(text, x, y);
      gb.lineWidth = size * 0.16; gb.strokeStyle = '#6a6a6a'; gb.strokeText(text, x, y);
    }
    g.fillStyle = colors.fill; g.fillText(text, x, y);
    gb.fillStyle = '#fff'; gb.fillText(text, x, y);
    g.save(); g.globalCompositeOperation = 'source-atop';
    satin(g, pxW, pxH, 0.78, 6, 'rgba(255,255,255,.10)', 'rgba(0,0,0,.10)');
    g.restore();
    return { map: tex(c, true), bump: tex(b) };
  }

  // woven wool twill, used as a tiling bump map
  let TWILL = null;
  function twill() {
    if (TWILL) return TWILL;
    const s = 256, c = canvas(s, s), g = c.getContext('2d');
    g.fillStyle = '#808080'; g.fillRect(0, 0, s, s);
    const im = g.getImageData(0, 0, s, s), d = im.data;
    let seed = 7;
    for (let i = 0; i < d.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      const n = ((seed / 2147483647) - 0.5) * 46;
      d[i] = d[i + 1] = d[i + 2] = 128 + n;
    }
    g.putImageData(im, 0, 0);
    g.lineWidth = 2.2;
    for (let i = -s; i < s * 2; i += 6) {
      g.strokeStyle = 'rgba(255,255,255,.22)';
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + s, s); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.18)';
      g.beginPath(); g.moveTo(i + 3, 0); g.lineTo(i + 3 + s, s); g.stroke();
    }
    return (TWILL = c);
  }
  function twillTex(rx, ry) {
    const t = new T.CanvasTexture(twill());
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(rx, ry);
    return t;
  }

  function crownTexture(cw) {
    const W = 2048, Hc = 1024, c = canvas(W, Hc), g = c.getContext('2d');
    const thread = threadOf(cw.crown);
    g.fillStyle = cw.crown; g.fillRect(0, 0, W, Hc);
    // soft light falloff toward the button, fabric gathers there
    const gr = g.createLinearGradient(0, 0, 0, Hc);
    gr.addColorStop(0, 'rgba(0,0,0,.10)'); gr.addColorStop(0.3, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, Hc);
    // six panels: seams + twin needle stitching
    for (let k = 0; k < 6; k++) {
      const u = (0.5 + k / 6) % 1;
      for (const x of u === 0 ? [0, W] : [u * W]) {
        g.fillStyle = mix(cw.crown, '#000', 0.38);
        g.fillRect(x - 2.5, 0, 5, Hc);
        g.strokeStyle = thread; g.lineWidth = 2.6; g.setLineDash([11, 7]);
        for (const dx of [-10, 10]) { g.beginPath(); g.moveTo(x + dx, Hc); g.lineTo(x + dx, 8); g.stroke(); }
        g.setLineDash([]);
      }
    }
    // embroidered eyelets
    const v = 0.74, t = v * Math.PI / 2, sx = 1 / Math.max(Math.pow(Math.cos(t), 2 / P), 0.2);
    for (let k = 0; k < 6; k++) {
      const u = (0.5 + (k + 0.5) / 6) % 1, x = u * W, y = (1 - v) * Hc;
      g.save(); g.translate(x, y); g.scale(sx * 0.5, 1);
      g.fillStyle = thread; g.beginPath(); g.arc(0, 0, 15, 0, Math.PI * 2); g.fill();
      g.fillStyle = mix(cw.crown, '#000', 0.65); g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    // sweatband stitch line
    g.strokeStyle = thread; g.lineWidth = 2.6; g.setLineDash([11, 7]);
    g.beginPath(); g.moveTo(0, Hc - 26); g.lineTo(W, Hc - 26); g.stroke();
    g.setLineDash([]);
    return tex(c, true);
  }

  function brimTexture(color) {
    const W = 2048, Hc = 512, c = canvas(W, Hc), g = c.getContext('2d');
    g.fillStyle = color; g.fillRect(0, 0, W, Hc);
    g.strokeStyle = threadOf(color); g.lineWidth = 3; g.setLineDash([12, 8]);
    for (let i = 0; i < 8; i++) {
      const v = 0.24 + i * 0.095, y = (1 - v) * Hc;
      g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    }
    return tex(c, true);
  }

  function stickerTexture() {
    const W = 640, Hc = 480, c = canvas(W, Hc), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, W, Hc);
    gr.addColorStop(0, '#f3dc9a'); gr.addColorStop(0.45, '#c9a14f'); gr.addColorStop(0.7, '#f1d98f'); gr.addColorStop(1, '#a9802f');
    g.fillStyle = gr; g.fillRect(0, 0, W, Hc);
    g.strokeStyle = 'rgba(40,26,6,.85)'; g.lineWidth = 10;
    g.beginPath(); g.ellipse(W / 2, Hc / 2, W / 2 - 26, Hc / 2 - 26, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#24180a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '800 46px Archivo, Arial, sans-serif';
    try { g.fontStretch = 'expanded'; } catch (e) { /* ok */ }
    g.fillText('LOS KANAIROS', W / 2, Hc / 2 - 112);
    g.font = '900 170px Archivo, Arial, sans-serif';
    try { g.fontStretch = 'condensed'; } catch (e) { /* ok */ }
    g.fillText('254', W / 2, Hc / 2 + 8);
    g.font = '700 38px Archivo, Arial, sans-serif';
    try { g.fontStretch = 'expanded'; } catch (e) { /* ok */ }
    g.fillText('AUTHENTIC · NBO', W / 2, Hc / 2 + 118);
    return tex(c, true);
  }

  function shadowTexture() {
    const s = 256, c = canvas(s, s), g = c.getContext('2d');
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.45, 'rgba(0,0,0,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
    return tex(c);
  }

  /* ------------------------------------------------------------------ */
  /* Cap assembly                                                        */
  /* ------------------------------------------------------------------ */
  let GEO = null;
  function geos() {
    if (GEO) return GEO;
    const brim = brimGeometries(140, 26);
    GEO = { crown: crownGeometry(200, 80), brim, decal: {} };
    return GEO;
  }

  const FRONT = {
    nbo: { w: 0.78, h: 0.81, y: 0.63 },
    wordmark: { w: 0.5, h: 0.92, y: 0.62 },
  };

  const SIDE = {
    nbo: { w: 0.38, h: 0.4, y: 0.54, z: -0.1 },
    wordmark: { w: 0.39, h: 0.72, y: 0.57, z: -0.08 },
    text: { w: 0.5, h: 0.24, y: 0.48, z: -0.1 },
  };

  function decalGeo(key, lift) {
    const G = geos();
    const id = key + '@' + lift;
    if (G.decal[id]) return G.decal[id];
    let geo;
    const [kind, sub] = key.split(':');
    if (kind === 'front') {
      const f = FRONT[sub];
      geo = patchGeometry(-1.15, 1.15, 0, 1.3, 96, 76, lift, (p) => [p.x / f.w + 0.5, (p.y - f.y) / f.h + 0.5]);
    } else if (kind === 'side') {
      const f = SIDE[sub];
      geo = patchGeometry(Math.PI / 2 - 0.95, Math.PI / 2 + 0.95, 0, 1.28, 70, 64, lift, (p) => [-(p.z - f.z) / f.w + 0.5, (p.y - f.y) / f.h + 0.5]);
    } else {
      const f = { w: 0.6, h: 0.2, y: 0.36 };
      geo = patchGeometry(Math.PI - 0.9, Math.PI + 0.9, 0, 0.95, 60, 40, lift, (p) => [-p.x / f.w + 0.5, (p.y - f.y) / f.h + 0.5]);
    }
    return (G.decal[id] = geo);
  }

  function shadowMaterial(tex) {
    tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping;
    return new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  }

  function decalMaterial(t) {
    t.map.wrapS = t.map.wrapT = T.ClampToEdgeWrapping;
    return new T.MeshStandardMaterial({
      map: t.map, bumpMap: t.bump, bumpScale: 3.2, transparent: true, alphaTest: 0.04,
      roughness: 0.62, metalness: 0, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    });
  }

  function fabric(color, map, bump, extra) {
    const c = col(color);
    return new T.MeshPhysicalMaterial(Object.assign({
      color: map ? 0xffffff : c, map: map || null,
      roughness: 0.9, metalness: 0,
      sheen: 0.7, sheenRoughness: 0.55, sheenColor: c.clone().lerp(new T.Color('#ffffff'), 0.12),
      bumpMap: bump || null, bumpScale: 0.9, envMapIntensity: 0.38,
    }, extra || {}));
  }

  function buildCap(cw) {
    const G = geos();
    const group = new T.Group();
    const disposables = [];
    const add = (geo, mat, opts) => {
      const m = new T.Mesh(geo, mat);
      m.castShadow = !(opts && opts.noCast);
      m.receiveShadow = true;
      if (opts && opts.order) m.renderOrder = opts.order;
      group.add(m);
      disposables.push(mat);
      if (mat.map) disposables.push(mat.map);
      if (mat.bumpMap) disposables.push(mat.bumpMap);
      return m;
    };

    add(G.crown, fabric(cw.crown, crownTexture(cw), twillTex(22, 9)));
    add(G.crown, new T.MeshStandardMaterial({ color: mix(cw.crown, '#000', 0.55), roughness: 1, side: T.BackSide }));
    add(G.brim.top, fabric(cw.visor, brimTexture(cw.visor), twillTex(26, 3)));
    add(G.brim.bottom, fabric(cw.under, null, twillTex(26, 3), { side: T.DoubleSide }));
    add(G.brim.edge, fabric(cw.visor, null, null, { side: T.DoubleSide }));

    // squatchee
    const btn = add(new T.SphereGeometry(1, 32, 16), fabric(cw.button, null, twillTex(3, 2)));
    btn.scale.set(0.085, 0.045, 0.085);
    btn.position.set(0, H + 0.005, 0);
    disposables.push(btn.geometry);

    // front embroidery
    const f = cw.front, F = FRONT[f.mark];
    const fpx = 1024;
    const ft = markTextures(f.mark, f, fpx, Math.round(fpx * F.h / F.w));
    add(decalGeo('front:' + f.mark, 0.003), shadowMaterial(ft.shadow), { noCast: true, order: 1 });
    add(decalGeo('front:' + f.mark, 0.011), decalMaterial(ft), { noCast: true, order: 2 });

    // side
    const s = cw.side;
    if (s.mark) {
      const S = SIDE[s.mark], spx = 640;
      const st2 = markTextures(s.mark, s, spx, Math.round(spx * S.h / S.w));
      add(decalGeo('side:' + s.mark, 0.0025), shadowMaterial(st2.shadow), { noCast: true, order: 1 });
      add(decalGeo('side:' + s.mark, 0.007), decalMaterial(st2), { noCast: true, order: 2 });
    } else {
      add(decalGeo('side:text', 0.006), decalMaterial(textTextures(s.text, s, 640, 308, { size: 0.82 })), { noCast: true, order: 2 });
    }

    // back
    const bk = cw.back;
    add(decalGeo('back', 0.006), decalMaterial(textTextures(bk.text, { fill: bk.color }, 1024, 342, { size: 0.72, weight: 900, stretch: 'condensed', track: 4 })), { noCast: true, order: 2 });

    // brim sticker
    const st = new T.Mesh(new T.CircleGeometry(0.15, 48), new T.MeshPhysicalMaterial({
      map: stickerTexture(), metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    }));
    st.geometry.rotateX(-Math.PI / 2);
    st.scale.set(1.3, 1, 1);
    const sw = 0.3, ss = 0.52, p = new T.Vector3(), pw = new T.Vector3(), ps = new T.Vector3();
    brimPoint(sw, ss, p); brimPoint(sw + 0.01, ss, pw); brimPoint(sw, ss + 0.01, ps);
    const X = pw.clone().sub(p).normalize(), Zs = ps.clone().sub(p).normalize();
    const Y = new T.Vector3().crossVectors(Zs, X).normalize();
    const Z = new T.Vector3().crossVectors(X, Y).normalize();
    st.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z));
    st.position.copy(p).addScaledVector(Y, 0.004);
    st.receiveShadow = true;
    group.add(st);
    disposables.push(st.geometry, st.material, st.material.map);

    group.position.z = -0.38; // pivot near the visual centre of crown + visor
    return {
      group,
      dispose() { disposables.forEach((d) => d && d.dispose && d.dispose()); },
    };
  }

  /* ------------------------------------------------------------------ */
  /* Lighting environment (soft studio, no HDR file needed)              */
  /* ------------------------------------------------------------------ */
  function studioEnv(renderer) {
    const pm = new T.PMREMGenerator(renderer);
    const sc = new T.Scene();
    const room = new T.Mesh(new T.BoxGeometry(12, 8, 12), new T.MeshBasicMaterial({ color: 0x3a3330, side: T.BackSide }));
    room.position.y = 2;
    sc.add(room);
    const panel = (w, h, pos, color, k) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k), side: T.DoubleSide }));
      m.position.set(pos[0], pos[1], pos[2]);
      m.lookAt(0, 0.5, 0);
      sc.add(m);
    };
    panel(7, 3, [0, 5.5, 2.5], '#ffffff', 4.5);
    panel(3, 5, [-5.5, 1.8, 2.5], '#ffe7d2', 3);
    panel(3, 5, [5.5, 1.5, -2.5], '#d9e4ff', 2.2);
    panel(9, 1.2, [0, -1.2, 5.5], '#ffffff', 0.9);
    const rt = pm.fromScene(sc, 0.035);
    pm.dispose();
    sc.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    return rt.texture;
  }

  /* ------------------------------------------------------------------ */
  /* Stage                                                               */
  /* ------------------------------------------------------------------ */
  const VIEWS = {
    hero: { yaw: -0.8, pitch: 0.2, zoom: 1 },
    front: { yaw: 0, pitch: 0.12, zoom: 1.08 },
    side: { yaw: -Math.PI / 2 + 0.05, pitch: 0.08, zoom: 1.18 },
    sideHero: { yaw: -1.15, pitch: 0.16, zoom: 1 },
    back: { yaw: Math.PI, pitch: 0.12, zoom: 1.1 },
    under: { yaw: -0.5, pitch: -0.62, zoom: 1.05 },
    sticker: { yaw: -0.35, pitch: 0.78, zoom: 1.12 },
    top: { yaw: -0.9, pitch: 1.0, zoom: 1.05 },
    product: { yaw: -0.74, pitch: 0.2, zoom: 1.24 },
    productBack: { yaw: 2.45, pitch: 0.16, zoom: 1.24 },
  };
  LK.VIEWS = VIEWS;

  const damp = (cur, tgt, k, dt) => cur + (tgt - cur) * (1 - Math.exp(-k * dt));

  class Stage {
    constructor(host, opts) {
      this.opts = opts = Object.assign({ colorway: 'damu', view: 'hero', sway: true, drag: true, maxDpr: 2 }, opts || {});
      this.host = host;
      const r = (this.renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!opts.preserve, powerPreference: 'high-performance' }));
      r.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxDpr));
      r.outputColorSpace = T.SRGBColorSpace;
      r.toneMapping = T.ACESFilmicToneMapping;
      r.toneMappingExposure = 1.0;
      r.shadowMap.enabled = true;
      r.shadowMap.type = T.PCFSoftShadowMap;
      r.setClearColor(0x000000, 0);
      if (host) host.appendChild(r.domElement);

      const sc = (this.scene = new T.Scene());
      sc.environment = studioEnv(r);
      this.camera = new T.PerspectiveCamera(24, 1, 0.1, 60);

      sc.add(new T.HemisphereLight(0xfff6ee, 0x2b1f1c, 0.55));
      const key = new T.DirectionalLight(0xfff1e2, 2.7);
      key.position.set(-3.2, 6, 4.5);
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      key.shadow.camera.left = -2.6; key.shadow.camera.right = 2.6;
      key.shadow.camera.top = 2.6; key.shadow.camera.bottom = -2.6;
      key.shadow.camera.near = 1; key.shadow.camera.far = 20;
      key.shadow.bias = -0.0004; key.shadow.normalBias = 0.025;
      key.shadow.radius = 4;
      sc.add(key);
      const rim = new T.DirectionalLight(0xdbe6ff, 2.2);
      rim.position.set(4, 3, -5);
      sc.add(rim);
      const fill = new T.DirectionalLight(0xffffff, 0.6);
      fill.position.set(3, 1, 5);
      sc.add(fill);

      this.pitchG = new T.Group();
      this.yawG = new T.Group();
      this.pitchG.add(this.yawG);
      sc.add(this.pitchG);

      const sh = new T.Mesh(new T.PlaneGeometry(4.6, 4.6), new T.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = -0.36;
      sh.scale.set(1, 1.05, 1);
      this.shadow = sh;
      sc.add(sh);

      const v = VIEWS[opts.view] || VIEWS.hero;
      this.s = { yaw: v.yaw, pitch: v.pitch, zoom: v.zoom };
      this.t = { yaw: v.yaw, pitch: v.pitch, zoom: v.zoom };
      this.user = 0; this.vel = 0; this.scrollYaw = 0; this.lastUser = -1e9;
      this.time = 0; this.visible = true; this.running = false;
      this.setColorway(opts.colorway);

      if (host) {
        this.ro = new ResizeObserver(() => this.resize());
        this.ro.observe(host);
        this.io = new IntersectionObserver((es) => { this.visible = es[0].isIntersecting; if (this.visible) this.start(); }, { rootMargin: '120px' });
        this.io.observe(host);
        if (opts.drag) this.bindDrag();
        this.resize();
        this.start();
      } else if (opts.size) {
        this.setSize(opts.size[0], opts.size[1]);
      }
    }

    setColorway(id) {
      const cw = COLORWAYS[id] || COLORWAYS.damu;
      if (this.cap) { this.yawG.remove(this.cap.group); this.cap.dispose(); }
      this.cap = buildCap(cw);
      this.yawG.add(this.cap.group);
      this.colorway = cw.id;
      this.dirty = true;
    }

    setView(name) {
      const v = VIEWS[name];
      if (!v) return;
      // turn the short way round
      const tau = Math.PI * 2, cur = this.s.yaw + this.user;
      let y = v.yaw;
      while (y - cur > Math.PI) y -= tau;
      while (y - cur < -Math.PI) y += tau;
      this.t.yaw = y - this.user; this.t.pitch = v.pitch; this.t.zoom = v.zoom;
      this.view = name;
    }

    setPose(yaw, pitch, zoom) {
      this.s.yaw = this.t.yaw = yaw; this.s.pitch = this.t.pitch = pitch;
      this.s.zoom = this.t.zoom = zoom || 1; this.user = 0; this.scrollYaw = 0;
    }

    setScrollYaw(v) { this.scrollYaw = v; }

    bindDrag() {
      const el = this.renderer.domElement;
      el.style.touchAction = 'pan-y';
      el.style.cursor = 'grab';
      let down = false, lx = 0, lt = 0;
      el.addEventListener('pointerdown', (e) => {
        down = true; lx = e.clientX; lt = performance.now(); this.vel = 0;
        el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing';
      });
      el.addEventListener('pointermove', (e) => {
        if (!down) return;
        const now = performance.now(), dx = e.clientX - lx;
        this.user += dx * 0.0085;
        this.vel = (dx * 0.0085) / Math.max((now - lt) / 1000, 0.008);
        lx = e.clientX; lt = now; this.lastUser = this.time;
      });
      const up = () => { down = false; el.style.cursor = 'grab'; this.lastUser = this.time; };
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    }

    resize() {
      if (!this.host) return;
      const w = this.host.clientWidth, h = this.host.clientHeight;
      if (w && h) this.setSize(w, h);
    }

    setSize(w, h) {
      this.renderer.setSize(w, h, false);
      this.renderer.domElement.style.width = '100%';
      this.renderer.domElement.style.height = '100%';
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.aspect = w / h;
    }

    frame(dt) {
      this.time += dt;
      const s = this.s, t = this.t;
      s.yaw = damp(s.yaw, t.yaw, 3.2, dt);
      s.pitch = damp(s.pitch, t.pitch, 3.2, dt);
      s.zoom = damp(s.zoom, t.zoom, 3, dt);
      // inertia after a drag
      if (Math.abs(this.vel) > 0.01) { this.user += this.vel * dt; this.vel *= Math.exp(-3.5 * dt); }
      const idle = this.time - this.lastUser > 2.5;
      const reduce = LK.reducedMotion;
      const sway = this.opts.sway && !reduce ? Math.sin(this.time * 0.45) * 0.26 : 0;
      const bob = this.opts.sway && !reduce ? Math.sin(this.time * 0.9) * 0.025 : 0;
      if (idle && Math.abs(this.vel) < 0.05 && this.opts.returnHome !== false) this.user = damp(this.user, 0, 0.8, dt);

      this.yawG.rotation.y = s.yaw + this.user + this.scrollYaw + sway;
      this.pitchG.rotation.x = s.pitch;
      this.pitchG.position.y = bob;
      this.shadow.material.opacity = Math.max(0.9 - Math.abs(s.pitch) * 1.1, 0);

      // frame the cap for any aspect ratio
      const a = this.aspect || 1, fovT = Math.tan((this.camera.fov * Math.PI) / 360);
      const needH = 2.7, needW = 3.9;
      const d = Math.max(needH / (2 * fovT), needW / (2 * fovT * a)) / s.zoom * (this.opts.fit || 1);
      const pan = this.opts.pan || [0, 0];
      const px = pan[0] * d, lookY = 0.5 + bob + pan[1] * d;
      this.camera.position.set(px, lookY + d * 0.14, d);
      this.camera.lookAt(px, lookY, 0);
      this.renderer.render(this.scene, this.camera);
    }

    renderOnce() { this.frame(0); }

    start() {
      if (this.running || !this.host) return;
      this.running = true;
      let last = performance.now();
      const tick = (now) => {
        if (!this.visible || document.hidden || this.disposed) { this.running = false; return; }
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        this.frame(dt);
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    }

    dispose() {
      this.disposed = true;
      cancelAnimationFrame(this.raf);
      if (this.ro) this.ro.disconnect();
      if (this.io) this.io.disconnect();
      if (this.cap) this.cap.dispose();
      this.scene.environment && this.scene.environment.dispose();
      this.renderer.dispose();
      if (this.renderer.forceContextLoss) this.renderer.forceContextLoss();
      if (this.host && this.renderer.domElement.parentNode) this.renderer.domElement.remove();
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) LK._stages.forEach((s) => s.visible && s.start());
  });
  LK._stages = [];
  LK.Stage = function (host, opts) { const s = new Stage(host, opts); LK._stages.push(s); return s; };

  /* ------------------------------------------------------------------ */
  /* Product shots                                                       */
  /* ------------------------------------------------------------------ */
  LK.renderShots = async function (jobs, w, h) {
    const st = new Stage(null, { preserve: true, size: [w, h], sway: false, maxDpr: 1 });
    const out = [];
    try {
      for (const j of jobs) {
        if (st.colorway !== j.colorway) st.setColorway(j.colorway);
        const v = VIEWS[j.view] || VIEWS.product;
        st.setPose(v.yaw, v.pitch, v.zoom);
        st.renderOnce();
        const url = await new Promise((res) => st.renderer.domElement.toBlob((b) => res(b ? URL.createObjectURL(b) : ''), 'image/png'));
        out.push(url);
        await new Promise((r) => setTimeout(r, 0));
      }
    } finally {
      st.dispose();
    }
    return out;
  };

  /* ------------------------------------------------------------------ */
  /* Ready                                                               */
  /* ------------------------------------------------------------------ */
  LK.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  LK.whenReady = (async () => {
    try {
      const probe = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
      if (!probe) throw new Error('no webgl');
      if (document.fonts) {
        await Promise.race([
          Promise.all(['900 100px Archivo', '800 100px Archivo', '700 100px Archivo'].map((f) => document.fonts.load(f))),
          new Promise((r) => setTimeout(r, 2500)),
        ]);
      }
      LK.ok = true;
    } catch (e) {
      LK.ok = false;
    }
    return LK.ok;
  })();
})();

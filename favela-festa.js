// Festa brasiliana: bandierine al vento, bandiere, murales, rete della porta e pallone.

// Tinte stinte dal sole
const FESTA_COLORS = [[0.10, 0.33, 0.17], [0.66, 0.49, 0.12], [0.12, 0.21, 0.42], [0.58, 0.56, 0.50]];

// Stoffa leggera delle bandierine: trama, piega sul filo, orlo sfilacciato, macchie di sole
function createBuntingTexture() {
    return festaCanvas(512, 256, (g, w, h) => {
        const rnd = sceneryRandom(77);
        for (let i = 0; i < 4; i++) { // quattro bandierine diverse, una accanto all'altra
            const x0 = i * 128;
            g.save();
            g.beginPath(); g.moveTo(x0 + 5, 0); g.lineTo(x0 + 123, 0);
            for (let y = 0; y <= h - 8; y += 12) g.lineTo(x0 + 123 - rnd() * 3, y);
            for (let k = 0; k <= 10; k++) { // coda a V con fili tirati
                const t = k / 10, x = x0 + 123 - t * 118, y = h - 4 - (1 - Math.abs(t - 0.5) * 2) * 78 - rnd() * 7;
                g.lineTo(x, y);
            }
            for (let y = h - 8; y >= 0; y -= 12) g.lineTo(x0 + 5 + rnd() * 3, y);
            g.closePath(); g.fillStyle = '#d2cfc8'; g.fill(); g.clip();
            for (let k = 0; k < 900; k++) { g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.07)'; if (k % 2) g.fillRect(x0, rnd() * h, 128, 1); else g.fillRect(x0 + rnd() * 128, 0, 1, h); }
            for (let k = 0; k < 7; k++) { // grinze
                const x = x0 + rnd() * 128, y = rnd() * h, a = rnd() * 3;
                [['rgba(0,0,0,0.13)', 0], ['rgba(255,255,255,0.16)', 2]].forEach(([c, o]) => { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(x - Math.cos(a) * 70, y - Math.sin(a) * 70 + o); g.quadraticCurveTo(x + 9, y - 7 + o, x + Math.cos(a) * 70, y + Math.sin(a) * 70 + o); g.stroke(); });
            }
            for (let k = 0; k < 5; k++) { const x = x0 + rnd() * 128, y = rnd() * h, r = 14 + rnd() * 34, s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, 'rgba(96,74,48,0.22)'); s.addColorStop(1, 'rgba(96,74,48,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); }
            g.fillStyle = 'rgba(0,0,0,0.20)'; g.fillRect(x0, 0, 128, 15); g.fillStyle = 'rgba(255,255,255,0.20)'; g.fillRect(x0, 15, 128, 2); // orlo cucito sul filo
            if (i === 2) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(x0 + 128, 150); g.lineTo(x0 + 84, 168); g.lineTo(x0 + 98, 184); g.lineTo(x0 + 128, 186); g.fill(); } // uno strappo
            g.restore();
        }
    });
}

// Fili di bandierine tesi tra le case: ogni pezzo di stoffa pende, si torce e si muove per conto suo
function createBunting() {
    const position = [], normal = [], uv = [], color = [], flutter = [], index = [], ropes = [], rnd = sceneryRandom(204);
    const cord = new THREE.MeshLambertMaterial({ color: new THREE.Color(0.30, 0.27, 0.21) });
    [
        // [inizio, fine, quanto pende]: uno dietro, tra i tetti, e uno lungo la rete del campo
        [[-0.62, 2.12, -3.55], [6.75, 2.42, -2.85], 0.46],
        [[5.15, -2.35, -1.6], [5.15, -2.35, 5.6], 0.26]
    ].forEach(([a, b, sag]) => {
        const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), length = A.distanceTo(B);
        const along = B.clone().sub(A).setY(0).normalize(), out = new THREE.Vector3(-along.z, 0, along.x);
        if (out.z - out.x < 0) out.negate(); // verso il campo
        const at = s => A.clone().lerp(B, s).add(new THREE.Vector3(0, -Math.sin(Math.PI * s) * sag - Math.abs(Math.sin(s * length * 2.1)) * 0.012, 0));
        const curve = new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => at(i / 40)));
        ropes.push(new THREE.Mesh(new THREE.TubeGeometry(curve, 90, 0.007, 5), cord));
        [[A, 1], [B, -1]].forEach(([p, s]) => { // nodo e capo del filo che avanza
            const knot = new THREE.Mesh(new THREE.SphereGeometry(0.02, 7, 6), cord);
            knot.position.copy(p);
            const tail = new THREE.CatmullRomCurve3([p, p.clone().addScaledVector(along, s * 0.03).add(new THREE.Vector3(0, -0.09, 0)), p.clone().addScaledVector(along, s * 0.012).add(new THREE.Vector3(0, -0.2, 0))]);
            ropes.push(knot, new THREE.Mesh(new THREE.TubeGeometry(tail, 8, 0.005, 4), cord));
        });
        let d = 0.14, last = -1;
        while (d < length - 0.3) {
            const w = 0.185 + rnd() * 0.035, h = 0.235 + rnd() * 0.05;
            if (rnd() < 0.05) { d += w + 0.05; continue; } // qualcuna si è persa
            let pick = Math.floor(rnd() * 4); if (pick === last) pick = (pick + 1) % 4; last = pick;
            const fade = 0.78 + rnd() * 0.34, dust = rnd() * 0.16, c = FESTA_COLORS[pick].map((v, k) => (v * (1 - dust) + [0.42, 0.38, 0.31][k] * dust) * fade * 1.12);
            const lean = (rnd() - 0.5) * 0.5, twist = (rnd() - 0.5) * 0.9, curl = 0.02 + rnd() * 0.05, side = rnd() < 0.5 ? 1 : -1, phase = rnd() * 6.28, cell = Math.floor(rnd() * 4);
            const base = position.length / 3, NX = 4, NY = 6;
            for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
                const u = i / NX, v = j / NY, top = at((d + u * w) / length), mid = at((d + w / 2) / length);
                const turn = twist * v * v, x = (u - 0.5) * w;
                const p = top.clone().lerp(mid.clone().addScaledVector(along, x * Math.cos(turn)).addScaledVector(out, x * Math.sin(turn)), v);
                p.y -= h * v * (1 - 0.05 * Math.abs(lean));
                p.addScaledVector(out, lean * h * v * 0.55 + side * curl * Math.sin(Math.PI * u) * (0.3 + v) + 0.006);
                position.push(p.x, p.y, p.z);
                normal.push(out.x, out.y, out.z);
                uv.push((cell + 0.02 + u * 0.96) / 4, 1 - v);
                color.push(...c);
                flutter.push(v, phase);
                if (i < NX && j < NY) { const k = base + j * (NX + 1) + i; index.push(k, k + NX + 1, k + 1, k + 1, k + NX + 1, k + NX + 2); }
            }
            d += w + 0.045 + rnd() * 0.035;
        }
    });
    const geo = new THREE.BufferGeometry();
    [['position', position, 3], ['uv', uv, 2], ['color', color, 3], ['flutter', flutter, 2]].forEach(([n, data, size]) => geo.setAttribute(n, new THREE.Float32BufferAttribute(data, size)));
    geo.setIndex(index);
    geo.computeVertexNormals();
    geo.setAttribute('outward', new THREE.Float32BufferAttribute(normal, 3));
    const material = new THREE.MeshLambertMaterial({ map: createBuntingTexture(), vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.5 });
    material.onBeforeCompile = shader => {
        shader.uniforms.windTime = timeUniform;
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', `#include <common>
                attribute vec2 flutter; attribute vec3 outward; uniform float windTime;`)
            .replace('#include <beginnormal_vertex>', `
                // La raffica corre lungo il filo; ogni bandierina risponde con il suo ritardo
                float gust = 0.55 + 0.45 * sin(windTime * 0.7 + position.x * 0.5 + position.z * 0.4);
                float swing = gust * (0.22 + 0.20 * sin(windTime * 1.9 + flutter.y)) + 0.05 * sin(windTime * 3.7 + flutter.y * 2.0);
                float ripple = gust * 0.016 * sin(windTime * 6.5 + flutter.y - flutter.x * 4.5);
                vec3 objectNormal = normalize(normal + sign(dot(normal, outward)) * vec3(0.0, swing * 0.9 + ripple * 14.0 * flutter.x, 0.0));`)
            .replace('#include <begin_vertex>', `
                float reach = 0.26 * flutter.x;
                vec3 transformed = position + outward * (sin(swing) * reach + ripple * flutter.x) + vec3(0.0, (1.0 - cos(swing)) * reach, 0.0);`);
    };
    material.customProgramCacheKey = () => 'bandierine';
    const flags = new THREE.Mesh(geo, material);
    flags.name = 'festa-bandierine';
    flags.renderOrder = 1;
    return [flags, ...ropes];
}

function festaCanvas(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
}

// Bandiera dipinta a mano, mossa dal vento. Proporzioni ufficiali: 20 × 14 moduli
function drawBrazilFlag(g, w, h) {
    const flat = document.createElement('canvas'), M = Math.floor(w * 0.92 / 20), W = M * 20, H = M * 14;
    flat.width = W; flat.height = H;
    const f = flat.getContext('2d'), rnd = sceneryRandom(91), cx = W / 2, cy = H / 2, r = 3.5 * M;
    // Pennellate dentro la forma corrente
    const paint = (color, count, light) => {
        f.fillStyle = color; f.fill();
        f.save(); f.clip(); f.lineCap = 'round';
        for (let i = 0; i < count; i++) {
            const x = rnd() * W, y = rnd() * H, l = M * (0.6 + rnd() * 2.4);
            f.strokeStyle = rnd() < 0.5 ? `rgba(0,0,0,${0.07 * light})` : `rgba(255,255,255,${0.045 * light})`;
            f.lineWidth = M * (0.06 + rnd() * 0.22);
            f.beginPath(); f.moveTo(x, y); f.quadraticCurveTo(x + l / 2, y + (rnd() - 0.5) * M * 0.5, x + l, y + (rnd() - 0.5) * M * 0.4); f.stroke();
        }
        f.restore();
    };
    f.beginPath(); f.rect(0, 0, W, H); paint('#0b7a3b', 900, 1);
    f.beginPath(); f.moveTo(cx, 1.7 * M); f.lineTo(W - 1.7 * M, cy); f.lineTo(cx, H - 1.7 * M); f.lineTo(1.7 * M, cy); f.closePath(); paint('#efbd1c', 800, 1);
    f.beginPath(); f.arc(cx, cy, r, 0, 7); paint('#1c3f86', 500, 0.8);
    f.save();
    f.beginPath(); f.arc(cx, cy, r, 0, 7); f.clip();
    const ax = cx - 2 * M, ay = H, ar = 8.25 * M;
    f.strokeStyle = '#eeeadd'; f.lineWidth = 0.56 * M;
    f.beginPath(); f.arc(ax, ay, ar, Math.PI, 0); f.stroke();
    // Motto lungo la fascia
    f.fillStyle = '#0b7a3b'; f.font = `800 ${0.42 * M}px 'Outfit', Arial, sans-serif`; f.textAlign = 'center'; f.textBaseline = 'middle';
    const motto = 'ORDEM E PROGRESSO';
    [...motto].forEach((c, i) => {
        const a = -0.105 + 0.71 * i / (motto.length - 1);
        f.save(); f.translate(ax + Math.sin(a) * ar, ay - Math.cos(a) * ar); f.rotate(a); f.fillText(c, 0, 0); f.restore();
    });
    // Costellazioni (Croce del Sud al centro)
    f.fillStyle = '#f4f1e6';
    [[0.12, -0.62, 9], [-0.72, 0.02, 9], [-0.66, 0.40, 10], [-0.52, 0.28, 6], [-0.50, 0.50, 7], [-0.38, 0.36, 6], [-0.42, 0.62, 6], [-0.24, 0.62, 10],
        [0, 0.24, 8], [-0.13, 0.38, 8], [0.12, 0.36, 7], [0.05, 0.46, 5], [0, 0.56, 10], [0.02, 0.86, 5], [0.20, 0.68, 7], [0.30, 0.62, 6], [0.24, 0.80, 6],
        [0.44, 0.30, 7], [0.60, 0.26, 10], [0.66, 0.38, 6], [0.62, 0.50, 7], [0.54, 0.58, 6], [0.44, 0.60, 7]].forEach(([x, y, s]) => drawStar(f, cx + x * r, cy + y * r, s * M / 38));
    f.restore();
    // Stoffa mossa: ogni colonna scorre in verticale e prende luce o ombra
    const x0 = (w - W) / 2, y0 = (h - H) / 2, k = Math.PI * 2 / W;
    for (let x = 0; x < W; x++) {
        const free = 0.25 + 0.75 * x / W, dy = Math.sin(x * k * 1.6 + 0.5) * M * 0.55 * free, light = Math.cos(x * k * 1.6 + 0.5) * free;
        g.drawImage(flat, x, 0, 1, H, x0 + x, y0 + dy, 1, H);
        g.fillStyle = light > 0 ? `rgba(0,12,20,${light * 0.30})` : `rgba(255,246,214,${-light * 0.16})`;
        g.fillRect(x0 + x, y0 + dy, 1, H);
    }
    // Colature di vernice
    for (let i = 0; i < 16; i++) {
        const x = x0 + W * (0.03 + rnd() * 0.94), y = y0 + H + Math.sin((x - x0) * k * 1.6 + 0.5) * M * 0.4 - M * 0.3, l = M * (0.5 + rnd() * 1.1);
        g.strokeStyle = 'rgba(9,92,46,0.85)'; g.lineWidth = 3 + rnd() * 5; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + l); g.stroke();
    }
    // Vernice saltata a chiazze, soprattutto sui bordi, e velo di polvere
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    for (let i = 0; i < 46; i++) {
        const edge = rnd() < 0.7, px = edge && rnd() < 0.5 ? x0 + (rnd() < 0.5 ? 0 : W) : x0 + rnd() * W, py = edge ? y0 + (rnd() < 0.4 ? 0 : H) + (rnd() - 0.5) * M : y0 + rnd() * H;
        const size = M * (0.15 + rnd() * rnd() * 0.9);
        for (let j = 0; j < 9; j++) {
            g.globalAlpha = 0.5 + rnd() * 0.5;
            g.beginPath(); g.ellipse(px + (rnd() - 0.5) * size * 2, py + (rnd() - 0.5) * size * 1.4, size * (0.2 + rnd() * 0.5), size * (0.12 + rnd() * 0.35), rnd() * 3, 0, 7); g.fill();
        }
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-atop';
    const dust = g.createLinearGradient(0, 0, 0, h);
    dust.addColorStop(0, 'rgba(60,52,40,0.10)'); dust.addColorStop(0.6, 'rgba(120,104,80,0.06)'); dust.addColorStop(1, 'rgba(96,74,50,0.38)');
    g.fillStyle = dust; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
}

// Vernice consumata: toglie macchioline dal disegno
function wearPaint(g, w, h, amount) {
    const rnd = sceneryRandom(58);
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    for (let i = 0; i < amount; i++) {
        g.globalAlpha = 0.25 + rnd() * 0.6;
        g.beginPath();
        g.ellipse(rnd() * w, rnd() * h, 1 + rnd() * rnd() * 9, 1 + rnd() * 3, rnd() * 3, 0, 7);
        g.fill();
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
}

function drawStar(g, x, y, r) {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.42 : r;
        g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
    }
    g.fill();
}

const MURALS = {
    stelle: [1024, 256, (g, w, h) => {
        g.fillStyle = '#ffd91a';
        for (let i = 0; i < 5; i++) drawStar(g, w * (0.18 + i * 0.16), h * 0.26, 44);
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = "900 128px 'Outfit', Arial Black, sans-serif";
        g.fillStyle = '#ffffff'; g.fillText('BRASIL', w / 2, h * 0.72, w * 0.8);
        wearPaint(g, w, h, 900);
    }],
    bandiera: [1400, 1040, (g, w, h) => { drawBrazilFlag(g, w, h); wearPaint(g, w, h, 1500); }]
};

// Dove si dipinge: punto dell'inquadratura iniziale (px, py su 1280x720) larghezza in metri, quota facoltativa.
// Un raggio dalla camera trova il muro giusto e la sua inclinazione.
const MURAL_SPOTS = [
    ['stelle', 1060, 655, 4.8, -4.55],
    ['bandiera', 1158, 325, 2.0, 0.42]
];

function createMurals(model) {
    const eye = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 200);
    eye.position.set(-6.59, 0.1, 14.12);
    eye.lookAt(0, 0.05, 0);
    eye.updateMatrixWorld();
    const walls = [];
    model.updateMatrixWorld(true);
    model.traverse(o => { if (o.isMesh && /^favela-(?!rete|telaio|finestre|campo)/.test(o.name)) walls.push(o); });
    const ray = new THREE.Raycaster(), textures = {}, made = [];
    MURAL_SPOTS.forEach(([kind, px, py, width, height]) => {
        ray.setFromCamera({ x: px / 640 - 1, y: 1 - py / 360 }, eye);
        const hit = ray.intersectObjects(walls)[0];
        if (!hit) return;
        const [cw, ch, draw] = MURALS[kind];
        const map = textures[kind] = textures[kind] || festaCanvas(cw, ch, draw);
        const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
        if (n.dot(ray.ray.direction) > 0) n.negate();
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, width * ch / cw), new THREE.MeshLambertMaterial({
            map, color: 0x9a9a9a, transparent: true, opacity: 0.9, // i mattoni si intravedono sotto
             depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
        }));
        mesh.position.copy(hit.point).addScaledVector(n, 0.03);
        if (height !== undefined) mesh.position.y = height; // centrato sul muro del campo
        mesh.lookAt(mesh.position.clone().add(n));
        mesh.receiveShadow = true;
        mesh.name = 'festa-murale-' + kind;
        made.push(mesh);
    });
    return made;
}

// Rete della porta: consumata, con buchi, fili penzolanti e un angolo staccato
function createGoalNet() {
    const goal = { x0: -3.18, x1: 0.51, front: -0.87, backTop: -1.32, backLow: -1.55, top: -3.56, floor: -5.56 };
    const netTexture = (w, h, seed, holes) => festaCanvas(Math.round(w * 280), Math.round(h * 280), (g, cw, ch) => {
        const rnd = sceneryRandom(seed), cell = 0.13 * 280, cols = Math.ceil(cw / cell), rows = Math.ceil(ch / cell), knots = [];
        for (let i = 0; i <= cols; i++) {
            knots.push([]);
            for (let j = 0; j <= rows; j++) knots[i].push([i * cw / cols + (rnd() - 0.5) * 9, j * ch / rows + (rnd() - 0.5) * 9]);
        }
        const torn = p => holes.some(([x, y, r]) => Math.hypot(p[0] / 280 - x, (p[1] / 280 - y) * 0.8) < r * (0.8 + rnd() * 0.4));
        g.lineCap = 'round';
        const strand = (a, b) => {
            g.strokeStyle = `rgba(${212 - rnd() * 40},${206 - rnd() * 42},${186 - rnd() * 48},0.95)`;
            g.lineWidth = 3.4 + rnd() * 1.2;
            const ta = torn(a), tb = torn(b);
            if (ta && tb) return;
            g.beginPath();
            if (ta || tb) {
                // Filo spezzato che pende
                const k = ta ? b : a;
                g.moveTo(k[0], k[1]);
                g.quadraticCurveTo(k[0] + (rnd() - 0.5) * 26, k[1] + 14, k[0] + (rnd() - 0.5) * 30, k[1] + 20 + rnd() * 34);
            } else {
                g.moveTo(a[0], a[1]);
                g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 3, b[0], b[1]);
            }
            g.stroke();
        };
        knots.forEach((col, i) => col.forEach((k, j) => {
            if (i < cols) strand(k, knots[i + 1][j]);
            if (j < rows) strand(k, col[j + 1]);
        }));
    });
    // Pannello deformabile: point(u, v) con v = 0 in alto
    const panel = (w, h, seed, holes, point) => {
        const geo = new THREE.PlaneGeometry(1, 1, 16, 10), p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) p.setXYZ(i, ...point(p.getX(i) + 0.5, 0.5 - p.getY(i)));
        geo.computeVertexNormals();
        const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({
            map: netTexture(w, h, seed, holes), color: 0x8f8f8f, transparent: true, depthWrite: false, side: THREE.DoubleSide
        }));
        mesh.name = 'rete-porta';
        return mesh;
    };
    const { x0, x1, front, backTop, backLow, top, floor } = goal, W = x1 - x0, H = top - floor;
    const sag = (u, v) => Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, v * 1.1));
    const side = (x, seed, holes) => panel(0.62, H, seed, holes, (u, v) => {
        const back = backTop + (backLow - backTop) * v;
        return [x + Math.sin(Math.PI * u) * Math.sin(v * 5) * 0.05, top - H * v, front + (back - front) * u];
    });
    return [
        panel(W, H, 31, [[0.95, 0.75, 0.3], [2.75, 1.25, 0.42], [1.8, 1.75, 0.2], [3.4, 0.35, 0.16]], (u, v) => {
            // In basso a destra la rete è staccata e si solleva
            const loose = Math.pow(u, 3) * Math.pow(v, 3);
            return [x0 + W * u - loose * 0.3, top - H * v - Math.sin(Math.PI * u) * 0.10 * (1 - v) + loose * 0.42,
                backTop + (backLow - backTop) * v + sag(u, v) * 0.12 + loose * 0.3];
        }),
        panel(W, 0.46, 47, [[2.2, 0.25, 0.22]], (u, v) => [x0 + W * u, top - sag(u, v) * 0.16 - Math.sin(Math.PI * u) * 0.10 * v, front + (backTop - front) * v]),
        side(x0, 53, [[0.3, 1.3, 0.2]]),
        side(x1, 59, [[0.35, 0.8, 0.22]])
    ];
}

// Pallone classico a pentagoni, un po' impolverato, fermo accanto alla porta
function createBall(isMobile) {
    const g = (1 + Math.sqrt(5)) / 2, black = [], white = [];
    [-1, 1].forEach(a => [-1, 1].forEach(b => {
        black.push([0, a, b * g], [a, b * g, 0], [b * g, 0, a]);
        white.push([0, a / g, b * g], [a / g, b * g, 0], [b * g, 0, a / g], [a, b, 1], [a, b, -1]);
    }));
    const unit = v => { const l = Math.hypot(...v); return v.map(n => n / l); };
    const patches = [...black.map(v => [unit(v), 0.035]), ...white.map(v => [unit(v), 0])];
    const map = festaCanvas(256, 128, (ctx, w, h) => {
        const img = ctx.createImageData(w, h), rnd = sceneryRandom(70);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const th = (y + 0.5) / h * Math.PI, ph = (x + 0.5) / w * Math.PI * 2;
            const d = [-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)];
            let best = -9, second = -9, dark = false;
            patches.forEach(([c, minus], i) => {
                const s = d[0] * c[0] + d[1] * c[1] + d[2] * c[2] - minus;
                if (s > best) { second = best; best = s; dark = i < 12; } else if (s > second) second = s;
            });
            const seam = best - second < 0.012, dust = 0.86 + rnd() * 0.1 + d[1] * 0.06, k = (y * w + x) * 4;
            const c = dark ? [38, 37, 38] : seam ? [105, 99, 90] : [222, 214, 196];
            for (let j = 0; j < 3; j++) img.data[k + j] = c[j] * dust;
            img.data[k + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);
    });
    const radius = 0.17;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(radius, 28, 20), new THREE.MeshPhongMaterial({ map, color: 0x9c9c9c, specular: 0x111111, shininess: 12 }));
    ball.name = 'pallone';
    ball.position.set(1.25, FAVELA_PITCH.floorY + radius + 0.02, 0.15);
    ball.rotation.set(0.5, 0.9, 0.3);
    ball.castShadow = ball.receiveShadow = !isMobile;
    return ball;
}

// Tutto ciò che è decorazione sparisce con la favela quando si sale in cielo
function addFesta(scene, model, isMobile) {
    const group = new THREE.Group();
    group.name = 'festa';
    group.add(...createBunting(), ...createMurals(model), ...createStreetArt(), ...createChildMural(), ...createGoalNet(), createBall(isMobile));
    scene.add(group);
    return { group };
}

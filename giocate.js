// Migliori giocate: illustrazioni animate disegnate dal codice (nessun filmato), una dopo l'altra come in un carosello.
// Stile: forme spigolose, contorni a inchiostro, ombre a pennello secco e grana della carta.
// Il campo ha la porta in x = 0; x negativa = verso centrocampo, y = lato, z = altezza. Misure in metri, tempi in secondi.

const KITS = {
    giallo: { shirt: '#ffd51f', trim: '#12803c', shorts: '#2352b8', socks: '#f4f4ee' },
    blu58: { shirt: '#1f55b5', trim: '#f4f4ee', shorts: '#f4f4ee', socks: '#f4f4ee' },
    santos: { shirt: '#f6f6f2', trim: '#d9d9d2', shorts: '#f6f6f2', socks: '#f6f6f2' },
    svezia: { shirt: '#f2c81e', trim: '#1d4f9e', shorts: '#1d4f9e', socks: '#1d4f9e' },
    italia: { shirt: '#2a62c4', trim: '#f4f4ee', shorts: '#f4f4ee', socks: '#2a62c4' },
    vasco: { shirt: '#1c1d20', trim: '#f4f4ee', shorts: '#1c1d20', socks: '#1c1d20' },
    germania: { shirt: '#f4f4f0', trim: '#1b1b1d', shorts: '#1b1b1d', socks: '#f4f4f0' },
    olanda: { shirt: '#f27a1a', trim: '#1b1b1d', shorts: '#f4f4f0', socks: '#f27a1a' },
    bolivia: { shirt: '#1d8a4b', trim: '#f4f4ee', shorts: '#f4f4ee', socks: '#1d8a4b' },
    croazia: { shirt: '#d8323a', trim: '#f4f4f0', shorts: '#f4f4f0', socks: '#2a55b0' },
    messico: { shirt: '#0f7a4d', trim: '#f4f4f0', shorts: '#f4f4f0', socks: '#c8323a' },
    portiere: { shirt: '#5d6470', trim: '#2b2f36', shorts: '#2b2f36', socks: '#2b2f36' }
};

const CAM_SIDE = { from: [-13, -25, 3.3], to: [-6, 0, 1.3], zoom: 2.5 };
const CAM_BACK = { from: [-28, 4.2, 2.7], to: [0, 0, 1.5], zoom: 3.1 };

// who: maglia | path: [tempo, x, y] | acts: [inizio, fine, gesto] | ball: [tempo, x, y, z, altezza dell'arco]
const PLAYS = {
    sombrero: { sky: 'blu', cry: 'GOL!', look: 'pele', cam: CAM_SIDE, end: 4.2, goal: 3.0,
        actors: [
            { who: 'blu58', num: 10, path: [[0, -13, 1], [0.8, -10, 0.2], [1.5, -9.4, 0], [2.4, -5.9, -0.9], [3.2, -4.6, -0.9]], acts: [[0.75, 1.15, 'chest'], [1.35, 1.8, 'kick'], [2.2, 2.75, 'kick']] },
            { who: 'svezia', path: [[0, -5.5, 0.5], [1.4, -7.6, 0.1], [2.2, -8.1, 0.1], [3.2, -6.4, 0.2]], acts: [[1.6, 2.1, 'jump']] },
            { who: 'portiere', path: [[0, -0.8, 0], [2.5, -1, 0], [3, -0.9, -1.7]], acts: [[2.55, 4.2, 'dive']] }],
        ball: [[0, -19, -7, 0.4], [0.9, -9.6, 0.1, 1.35, 2], [1.45, -9, 0, 0.35], [2.4, -5.4, -0.9, 0.55, 2.7], [3, 0.9, -2.4, 0.4, 0.2], [3.3, 1.2, -2.4, 0.1], [4.2, 1.2, -2.4, 0.1]] },
    testa: { sky: 'verde', cry: 'GOL!', look: 'pele', cam: CAM_SIDE, end: 4, goal: 2.6,
        actors: [
            { who: 'giallo', num: 10, path: [[0, -12, 3], [1.6, -5.6, 1], [2.4, -5, 0.8]], acts: [[1.45, 2.3, 'header']] },
            { who: 'italia', path: [[0, -8, 1.6], [1.6, -5, 0.3], [2.6, -4.6, 0.2]], acts: [[1.6, 2.2, 'jump']] },
            { who: 'portiere', path: [[0, -0.8, 0.6], [2, -0.9, 0.2], [2.6, -0.8, -1.6]], acts: [[2.1, 4, 'dive']] }],
        ball: [[0, -14, 12, 0.2], [0.3, -14, 12, 0.2], [1.95, -5.3, 0.9, 2.75, 3], [2.6, 0.8, -2.7, 0.3, 0], [2.9, 1.2, -2.7, 0.1], [4, 1.2, -2.7, 0.1]] },
    rigore: { cam: CAM_BACK, close: 1.9, sky: 'rosso', cry: '1000!', look: 'pele', end: 4.2, goal: 2.75,
        actors: [
            { who: 'portiere', path: [[0, -0.2, 0], [2.2, -0.3, 0], [2.75, -0.5, -2.2]], acts: [[2.15, 4.2, 'dive']] },
            { who: 'santos', num: 10, path: [[0, -17, 2.6], [0.6, -17, 2.6], [1.5, -13.2, 1], [1.8, -12.7, 0.8], [2.15, -11.6, 0.4], [2.8, -11, 0.2]], acts: [[1.95, 2.6, 'kick']] }],
        ball: [[0, -11, 0, 0.11], [2.2, -11, 0, 0.11], [2.75, 0.7, -3, 0.5, 0.2], [3, 1.3, -3, 0.11], [4.2, 1.3, -3, 0.11]] },
    ribattuta: { sky: 'blu', cry: 'PENTA!', look: 'ronaldo', cam: CAM_SIDE, end: 4, goal: 2.7,
        actors: [
            { who: 'giallo', num: 10, path: [[0, -20, 5], [0.7, -17.6, 4], [2, -16, 3]], acts: [[0.5, 1.1, 'kick']] },
            { who: 'portiere', path: [[0, -1, 0.4], [1.2, -1.4, 0.3], [2.2, -1.6, 0]], acts: [[1.1, 4, 'dive']] },
            { who: 'germania', path: [[0, -9, -1], [2, -5.6, 0.8], [3, -4.6, 0.6]] },
            { who: 'giallo', num: 9, path: [[0, -15, -4], [2.1, -4.9, -1.7], [2.8, -3.6, -1.9]], acts: [[1.95, 2.5, 'kick']] }],
        ball: [[0, -17.4, 3.9, 0.11], [0.75, -17, 3.9, 0.11], [1.35, -1.7, 0.4, 0.4, 0.3], [2.15, -4.5, -1.8, 0.11, 0.3], [2.7, 0.8, -2.8, 0.15], [4, 1.2, -2.8, 0.11]] },
    corsa: { sky: 'rosso', cry: 'GOL!', look: 'ronaldo', cam: { from: [-17, -26, 3.3], to: [-9, 0, 1.3], zoom: 2.4 }, end: 4.3, goal: 3.2,
        actors: [
            { who: 'olanda', path: [[0, -23, 1.6], [2.4, -9.5, 1.5], [3.4, -7, 1.6]], fall: 2.7, acts: [[2.7, 4.3, 'slide']] },
            { who: 'giallo', num: 9, path: [[0, -24, -0.6], [2.6, -8, 0], [3.4, -5.6, -1.6]], acts: [[2.5, 3.05, 'kick']] },
            { who: 'portiere', path: [[0, -1, 0], [1.6, -1.4, 0], [2.7, -4.6, 0.2]], acts: [[2.65, 4.3, 'dive']] }],
        ball: [[0, -30, 4, 0.11], [1.1, -16.5, -0.4, 0.11], [1.8, -12, -0.2, 0.11], [2.65, -7.2, -0.1, 0.11], [3.2, 0.8, -0.9, 0.15], [4.3, 1.2, -0.9, 0.11]] },
    pallonetto: { sky: 'verde', cry: 'GOL!', look: 'ronaldo', cam: CAM_SIDE, end: 4.4, goal: 3.4,
        actors: [
            { who: 'bolivia', path: [[0, -11.5, 0.2], [0.9, -13.2, 0.1], [1.3, -13.4, 0.9], [2.4, -12.6, 1.2]], acts: [[1.1, 2.2, 'slide']] },
            { who: 'giallo', num: 9, path: [[0, -19, 0.4], [0.9, -14.8, 0.3], [1.25, -13.4, -1.4], [2.2, -9, -0.6], [3, -8, -0.6]], acts: [[2.1, 2.65, 'kick']] },
            { who: 'portiere', path: [[0, -1, 0], [2.2, -5.2, -0.3], [2.8, -5, -0.3]], acts: [[2.3, 2.9, 'jump']] }],
        ball: [[0, -18.2, 0.3, 0.11], [0.9, -14.1, 0.2, 0.11], [1.25, -12.8, -1.5, 0.11], [2.25, -8.4, -0.7, 0.11], [3.4, 0.6, 0.2, 0.9, 2.9], [3.7, 1.2, 0.2, 0.11], [4.4, 1.2, 0.2, 0.11]] },
    punizione: { close: 1.6, tilt: -12, cam: { from: [-36, 6.6, 3.0], to: [0, 0.8, 1.3], zoom: 3 }, sky: 'verde', cry: 'OURO!', look: 'neymar', end: 4.2, goal: 2.7,
        actors: [
            { who: 'portiere', path: [[0, -0.3, -0.6], [1.9, -0.3, -0.4], [2.6, -0.4, 2]], acts: [[2, 4.2, 'dive']] },
            ...[0, 0.75, 1.5, 2.25].map(k => ({ who: 'germania', path: [[0, -13.5, 0.4 + k]], acts: [[1.55, 2.15, 'jump']] })),
            { who: 'giallo', num: 10, path: [[0, -26, 6.4], [0.5, -26, 6.4], [1.4, -22.8, 3.9], [2.2, -22, 3.4]], acts: [[1.25, 1.9, 'kick']] }],
        ball: [[0, -22, 3.2, 0.11], [1.5, -22, 3.2, 0.11], [2.05, -13, 3.9, 2.9, 0.5], [2.7, 0.5, 3.1, 2.05, 0.7], [3.1, 1.2, 3, 0.11], [4.2, 1.2, 3, 0.11]] },
    triangolo: { sky: 'blu', cry: 'GOL!', look: 'neymar', cam: { from: [-15, -26, 3.3], to: [-7.5, 0, 1.3], zoom: 2.45 }, end: 4.8, goal: 3.8,
        actors: [
            { who: 'giallo', num: 11, path: [[0, -11.5, 4.2], [1.2, -11, 3.8], [2.2, -9.5, 4]], acts: [[0.95, 1.4, 'kick']] },
            { who: 'croazia', path: [[0, -14, 1.2], [1.2, -12.6, 1.6], [2.6, -8, 1.2], [3.6, -5, 0.6]] },
            { who: 'portiere', path: [[0, -1, 0], [1.8, -2, 0], [2.7, -4.8, -0.2]], acts: [[2.6, 4.8, 'dive']] },
            { who: 'giallo', num: 10, path: [[0, -21, -0.6], [0.5, -18, -0.4], [1.8, -10, -0.2], [2.7, -5.4, -2.2], [3.3, -3.2, -3], [4, -2.6, -3]], acts: [[0.35, 0.8, 'kick'], [3.15, 3.7, 'kick']] }],
        ball: [[0, -20.2, -0.6, 0.11], [0.5, -17.4, -0.3, 0.11], [1.1, -10.8, 3.6, 0.11], [1.75, -9.2, -0.2, 0.11], [2.6, -5, -2.4, 0.11], [3.3, -2.7, -3.1, 0.11], [3.8, 0.7, -1.2, 2.1, 0.2], [4.1, 1.2, -1.2, 0.11], [4.8, 1.2, -1.2, 0.11]] },
    volley: { sky: 'rosso', cry: 'GOLAÇO!', look: 'neymar', cam: CAM_SIDE, end: 4, goal: 2.45,
        actors: [
            { who: 'messico', path: [[0, -7.5, 1], [0.8, -7.2, 0.9], [2.4, -9, 0.4]], acts: [[0.45, 1.05, 'header']] },
            { who: 'giallo', num: 10, path: [[0, -15, 2.6], [1.7, -12.3, 0.8], [2.6, -11, 0.6]], acts: [[1.65, 2.3, 'volley']] },
            { who: 'portiere', path: [[0, -0.8, 0.4], [1.9, -0.9, 0.2], [2.45, -0.8, -1.5]], acts: [[1.95, 4, 'dive']] }],
        ball: [[0, -12, -13, 1], [0.8, -7.5, 0.7, 2.6, 2.4], [1.85, -11.7, 0.6, 0.8, 1.2], [2.45, 0.8, -2.8, 0.7, 0.3], [2.8, 1.2, -2.8, 0.11], [4, 1.2, -2.8, 0.11]] }
};

const SKIES = {
    blu: { sky: '#2d6cbb', deep: '#2158a3', grass: '#23905a', stripe: '#1b7a4c', crowd: ['#f2482b', '#1b3672', '#f2482b', '#f4b53a', '#17305f', '#f3ead8'] },
    rosso: { sky: '#ef5a35', deep: '#d94524', grass: '#1f8a5e', stripe: '#19754f', crowd: ['#1b3672', '#f7c343', '#17305f', '#2d6cbb', '#f3ead8', '#1b3672'] },
    verde: { sky: '#0f8a72', deep: '#0b7561', grass: '#2f9c55', stripe: '#268648', crowd: ['#f7c343', '#f2482b', '#124a52', '#f3ead8', '#123b48', '#f2482b'] }
};
// Volti: pelle (base, ombra, luce), capelli e barba
const LOOKS = {
    pele: { skin: ['#8d4c2e', '#5b2a1f', '#c9804f'], hair: '#1a1416', cut: 'corto' },
    ronaldo: { skin: ['#bd7347', '#8c4427', '#efac78'], hair: '#2a1d1a', cut: 'ciuffo' },
    neymar: { skin: ['#d68c58', '#ac552e', '#f8c594'], hair: '#33211b', cut: 'cresta', tips: '#e8b04a', beard: true },
    chiaro: { skin: ['#efa877', '#d3683c', '#fbd9b8'], hair: '#5a2f1d', cut: 'riga' },
    barba: { skin: ['#e59c6a', '#c65f36', '#f9d0a8'], hair: '#2c1d1a', cut: 'riga', beard: true }
};
const INK = '#14182b';
const PLAY_SIZE = { w: 640, h: 440 };
const CHEER = 2.6; // durata dell'esultanza

const mixAt = (keys, t) => {
    let i = 0;
    while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1] || a, k = b[0] > a[0] ? Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))) : 0;
    return { a, b, k };
};
// Come mixAt ma con partenze, frenate e cambi di direzione morbidi (curva che non supera mai le tappe)
function glide(keys, t) {
    const last = keys.length - 1;
    if (!last || t <= keys[0][0]) return keys[0].slice(1, 3);
    if (t >= keys[last][0]) return keys[last].slice(1, 3);
    let i = 0;
    while (t > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], h = b[0] - a[0], k = (t - a[0]) / h;
    return [1, 2].map(n => {
        const slope = j => (keys[j + 1][n] - keys[j][n]) / (keys[j + 1][0] - keys[j][0]);
        const at = j => { if (j === 0) return slope(0); if (j === last) return 0; const p = slope(j - 1), q = slope(j); return p * q <= 0 ? 0 : 2 * p * q / (p + q); };
        return a[n] * (1 + 2 * k) * (1 - k) * (1 - k) + at(i) * h * k * (1 - k) * (1 - k) + b[n] * k * k * (3 - 2 * k) - at(i + 1) * h * k * k * (1 - k);
    });
}
const clamp01 = v => Math.min(1, Math.max(0, v));
const easeOut = k => 1 - Math.pow(1 - clamp01(k), 3);

// ---------------------------------------------------------------- pennelli
const brush = { c: null, seed: 0, n: 0, tiles: {} };
// Tremolio della mano: cambia poche volte al secondo, come nei cartoni disegnati a mano
const wobble = () => { const v = Math.sin(++brush.n * 12.9898 + brush.seed * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; };

function outline(points, closed, rough) {
    const c = brush.c, last = closed ? points.length : points.length - 1;
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (let i = 0; i < last; i++) {
        const a = points[i], b = points[(i + 1) % points.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), steps = Math.max(1, Math.min(14, Math.round(len / 15)));
        for (let k = 1; k <= steps; k++) c.lineTo(a[0] + (b[0] - a[0]) * k / steps + wobble() * rough, a[1] + (b[1] - a[1]) * k / steps + wobble() * rough);
    }
    if (closed) c.closePath();
}
function paint(points, color, rough = 1.6) { outline(points, true, rough); brush.c.fillStyle = color; brush.c.fill(); }
function ink(points, width = 2, color = INK) {
    const c = brush.c;
    outline(points, false, Math.min(1.8, width * 0.7));
    c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.stroke();
}
// Colore dato con il pennello quasi asciutto: strisce e puntini lasciano vedere quello che c'è sotto
function dry(color, amount = 1) {
    const key = color + amount;
    if (!brush.tiles[key]) {
        const tile = document.createElement('canvas'), rnd = sceneryRandom(17), size = 384;
        tile.width = tile.height = size;
        const g = tile.getContext('2d');
        g.fillStyle = color; g.fillRect(0, 0, size, size);
        g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round';
        for (let i = 0; i < 210 * amount; i++) {
            const x = rnd() * size, y = rnd() * size, l = 14 + rnd() * 95, w = 0.5 + rnd() * rnd() * 2.6;
            g.strokeStyle = `rgba(0,0,0,${0.35 + rnd() * 0.65})`; g.lineWidth = w;
            [-size, 0, size].forEach(dx => [-size, 0, size].forEach(dy => { g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx + l * 0.5, y + dy - l * 0.87); g.stroke(); }));
        }
        g.fillStyle = '#000';
        for (let i = 0; i < 1500 * amount; i++) { const r = 0.4 + rnd() * rnd() * 1.7; g.globalAlpha = 0.4 + rnd() * 0.6; g.fillRect(rnd() * size, rnd() * size, r, r * 1.3); }
        brush.tiles[key] = brush.c.createPattern(tile, 'repeat');
    }
    return brush.tiles[key];
}
function within(points, draw) { const c = brush.c; c.save(); outline(points, true, 0); c.clip(); draw(); c.restore(); }

// Arto affusolato: luce da un lato, ombra a pennello e linea d'inchiostro dall'altro. La luce arriva da sinistra in alto
function limb(a, b, wa, wb, colors, line, belly = 0) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    let nx = -dy / l, ny = dx / l;
    if (nx * 0.72 + ny * 0.69 < 0) { nx = -nx; ny = -ny; } // n guarda verso l'ombra
    const at = (k, w) => [a[0] + dx * k + nx * w, a[1] + dy * k + ny * w], mid = (wa + wb) / 2 + belly;
    const dark = [at(-0.04, wa * 0.9), at(0.35, mid), at(1.03, wb)], lit = [at(1.03, -wb), at(0.4, -mid * 0.96), at(-0.04, -wa * 0.9)];
    const shape = [...dark, ...lit];
    paint(shape, colors[0]);
    paint([dark[0], dark[1], dark[2], at(1.03, wb * 0.1), at(0.4, mid * 0.05), at(-0.04, wa * 0.25)], dry(colors[1]), 0.8);
    if (colors[2]) paint([lit[0], lit[1], lit[2], at(0.05, -wa * 0.5), at(0.45, -mid * 0.62), at(0.95, -wb * 0.5)], dry(colors[2]), 0.6);
    if (line) ink(dark, line);
    return at;
}

// ---------------------------------------------------------------- volto (di profilo, guarda a destra); m porta i punti sullo schermo
function drawHead(m, look, line, joy = 0) {
    const L = LOOKS[look], [skin, dark, light] = L.skin, q = list => list.map(p => m(p[0], p[1]));
    const face = q([[6, -76], [30, -70], [43, -52], [44, -40], [40, -33], [54, -14], [67, -6], [64, 2], [51, 5], [56, 12], [49, 17 + joy * 3], [55, 25 + joy * 6], [46, 33 + joy * 6], [50, 48 + joy * 5], [40, 60 + joy * 4], [18, 60], [-18, 42], [-32, 20], [-52, 14], [-66, -14], [-62, -46], [-40, -70], [-14, -80]]);
    paint(face, skin);
    within(face, () => {
        paint(q([[-70, -84], [-16, -84], [-6, -30], [8, 14], [2, 40], [30, 66], [-70, 70]]), dry(dark), 1);
        paint(q([[12, -76], [44, -60], [45, -40], [28, -40], [14, -56]]), dry(light), 1);
        paint(q([[42, -30], [68, -6], [52, 0], [40, -10]]), dry(light), 0.8);
        paint(q([[10, -8], [32, -14], [36, 2], [18, 8]]), dry(look === 'pele' ? '#a8522f' : '#ec7650'), 0.8);
    });
    // Bocca: con la gioia si apre in un sorriso
    if (joy > 0.1) {
        paint(q([[54, 13], [28, 9], [24, 15], [34, 24 + joy * 3], [52, 25 + joy * 5]]), '#5c1420', 0.8);
        paint(q([[54, 13], [28, 9], [27, 13], [36, 18], [53, 18]]), '#fff8ea', 0.5);
    } else ink(q([[52, 17], [36, 15]]), line * 0.9);
    ink(q([[51, 4], [44, 2], [46, -3]]), line * 0.8);
    // Occhio e sopracciglio
    paint(q([[24, -29], [34, -31], [35, -22], [28, -20]]), INK, 0.5);
    ink(q([[18, -27], [27, -32], [37, -31]]), line);
    paint(q([[12, -42], [32, -47], [43, -41], [41, -37], [30, -41], [14, -37]]), L.hair, 0.8);
    // Barba
    if (L.beard) {
        const beard = q([[-22, 6], [-14, 26], [6, 34], [22, 30], [24, 38], [34, 42], [50, 34 + joy * 6], [52, 50 + joy * 5], [41, 63 + joy * 4], [16, 64], [-20, 45], [-33, 20]]);
        paint(beard, dry(L.hair, 0.7), 1.6);
        paint(q([[30, 5], [51, 6], [57, 12], [40, 11], [28, 13]]), dry(L.hair, 0.7), 1);
    }
    // Capelli
    const cap = [[8, -78], [30, -71], [26, -58], [6, -56], [-6, -40], [-10, -20], [-16, -4], [-26, -6], [-32, 16], [-54, 16], [-69, -14], [-65, -48], [-42, -73], [-14, -84]];
    if (L.cut === 'corto') {
        paint(q(cap.map(([x, y]) => [x * 1.05 - 1, y * 1.08])), L.hair, 2.4);
        paint(q([[4, -86], [-20, -88], [-48, -72], [-60, -50], [-40, -56], [-10, -70]]), dry('#59423d', 1.6), 1.5);
    } else if (L.cut === 'ciuffo') { // testa rasata con il triangolo davanti, come nel 2002
        paint(q(cap), dry(dark, 1.4), 1);
        paint(q([[34, -74], [40, -56], [22, -50], [2, -62], [-2, -80], [14, -84]]), L.hair, 1.6);
        paint(q([[30, -72], [14, -80], [4, -76], [18, -64]]), dry('#6b4a40', 1.5), 1);
    } else {
        const crest = L.cut === 'cresta';
        paint(q(cap), crest ? dry(L.hair, 1.1) : L.hair, 1.6);
        const top = crest ? [[36, -64], [58, -88], [40, -92], [44, -108], [16, -102], [4, -114], [-14, -100], [-38, -100], [-60, -72], [-48, -58], [-10, -66], [16, -60]] : [[40, -58], [50, -72], [30, -84], [4, -92], [-34, -86], [-62, -58], [-40, -56], [-8, -66], [14, -54]];
        paint(q(top), L.hair, 2);
        const shine = crest ? [[56, -88], [40, -92], [44, -108], [16, -102], [4, -114], [-14, -100], [4, -92], [24, -88], [38, -80]] : [[46, -72], [28, -82], [2, -88], [-24, -82], [6, -78], [30, -70]];
        paint(q(shine), dry(L.tips || '#c4512e', 0.8), 1.4);
    }
    // Orecchio e contorno
    const ear = q([[-28, -22], [-14, -28], [-5, -18], [-10, 0], [-20, 10], [-28, 2]]);
    paint(ear, skin, 0.9);
    paint(q([[-22, -16], [-14, -20], [-11, -12], [-17, 0], [-22, -2]]), dry(look === 'pele' ? '#4b2018' : '#e2502f', 0.7), 0.6);
    ink([...ear, ear[0]], line * 0.75);
    ink(q([[-32, 20], [-18, 43], [18, 62], [40, 61 + joy * 4], [50, 48 + joy * 5]]), line);
    ink(q([[44, -40], [40, -33], [54, -14], [67, -6], [64, 2], [51, 5]]), line * 0.8);
}

// ---------------------------------------------------------------- giocatore in azione
function blendPose(run, act, mix) {
    if (act) Object.keys(run).forEach(key => { run[key] += (act[key] - run[key]) * mix; });
    return run;
}
function playerPose(act, k, stride, speed, t) {
    const run = Math.min(1, speed / 4), s = Math.sin(stride), bend = Math.cos(stride), arc = Math.sin(Math.PI * k);
    const pose = {
        lean: 0.05 + 0.22 * run, hipA: 0.95 * run * s + 0.05, hipB: -0.95 * run * s - 0.05, kneeA: 0.15 + 1.35 * run * Math.max(0, bend), kneeB: 0.15 + 1.35 * run * Math.max(0, -bend),
        armA: -1.05 * run * s - 0.12, armB: 1.05 * run * s + 0.12, elbow: 0.35 + 1.15 * run, up: 0.05 * run * Math.abs(s), roll: 0
    };
    // Da fermo sta pronto sulle gambe e molleggia
    const rest = 1 - run, bob = Math.sin(t * 6);
    pose.hipA += 0.26 * rest; pose.hipB -= 0.10 * rest; pose.kneeA += (0.28 + 0.06 * bob) * rest; pose.kneeB += (0.24 + 0.06 * bob) * rest;
    pose.armA += (0.05 * bob - 0.15) * rest; pose.armB += (0.30 - 0.05 * bob) * rest; pose.elbow += 0.45 * rest; pose.lean += 0.10 * rest; pose.up -= (0.035 + 0.012 * bob) * rest;
    if (act === 'kick' || act === 'volley') {
        const swing = k < 0.35 ? -1.05 * (k / 0.35) : -1.05 + 2.6 * Math.min(1, (k - 0.35) / 0.3) - (k > 0.65 ? (k - 0.65) * 3 : 0);
        Object.assign(pose, { hipA: swing * (act === 'volley' ? 1.1 : 0.9), kneeA: k < 0.45 ? 1.4 * k / 0.45 : Math.max(0.1, 1.4 - (k - 0.45) * 7), hipB: -0.12, kneeB: 0.2, armA: 1.0 * arc, armB: -1.4 * arc, lean: act === 'volley' ? -0.38 * arc : 0.1 - 0.22 * arc, up: act === 'volley' ? 0.12 * arc : 0 });
    } else if (act === 'jump' || act === 'header') {
        const high = act === 'header' ? 0.95 : 0.55;
        Object.assign(pose, { up: high * arc, hipA: 0.25 * arc, hipB: -0.35 * arc, kneeA: 0.5 * arc, kneeB: 1.0 * arc, armA: 1.2 * arc, armB: -1.0 * arc, elbow: 0.8, lean: act === 'header' ? -0.25 + 0.7 * k : 0 });
    } else if (act === 'chest') {
        Object.assign(pose, { lean: -0.35 * arc, armA: 0.8 * arc, armB: -0.9 * arc, kneeA: 0.35 * arc, kneeB: 0.35 * arc, hipA: 0.15, hipB: -0.1 });
    } else if (act === 'dive') {
        const f = Math.min(1, k * 5);
        Object.assign(pose, { roll: 1.45 * f, up: 0.75 * Math.sin(Math.PI * Math.min(1, k * 3.2)) + 0.18 * f, armA: 2.9 * f, armB: 2.6 * f, elbow: 0.15, hipA: 0.25 * f, hipB: -0.2 * f, kneeA: 0.2, kneeB: 0.6 * f, lean: 0 });
    } else if (act === 'slide') {
        const f = Math.min(1, k * 4);
        Object.assign(pose, { roll: -1.15 * f, up: 0.12 * f, hipA: 0.9 * f, hipB: 0.3 * f, kneeA: 0.1, kneeB: 1.1 * f, armA: -0.9 * f, armB: 0.5, lean: 0 });
    }
    return pose;
}

// Tinte di ogni capo: base, ombra, luce
const TONES = {};
const toneOf = color => TONES[color] || (TONES[color] = (() => {
    const base = new THREE.Color(color), white = base.r + base.g + base.b > 2.55, hex = c => '#' + c.getHexString();
    return [color, white ? '#a9b4dc' : hex(base.clone().lerp(new THREE.Color(base.r > 0.6 && base.g > 0.5 ? 0xd9651a : 0x0e1745), 0.42)), white ? '#ffffff' : hex(base.clone().lerp(new THREE.Color(0xfff4d8), 0.42))];
})());

function drawPlayer(spot, dir, pose, kit, num, look) {
    const s = spot.s, cr = Math.cos(pose.roll), sr = Math.sin(pose.roll), line = Math.max(1, Math.min(2.6, s * 0.024));
    // Punto del corpo (x in avanti, y verso il basso, fianchi nell'origine) -> schermo
    const P = (x, y) => [spot.x + dir * s * (x * cr - y * sr), spot.y + s * (x * sr + y * cr - 0.9 - pose.up)];
    const polar = (o, a, l) => [o[0] + Math.sin(a) * l, o[1] + Math.cos(a) * l], S = p => P(p[0], p[1]);
    const skin = LOOKS[look].skin, shirt = toneOf(kit.shirt), shorts = toneOf(kit.shorts), socks = toneOf(kit.socks);
    const tilt = pose.lean, body = (x, y) => [Math.sin(tilt) * y + Math.cos(tilt) * x, -Math.cos(tilt) * y + Math.sin(tilt) * x]; // y = altezza dai fianchi
    const far = tones => [tones[1], tones[1]];

    const leg = (hipA, knee, back) => {
        const hip = [back ? 0.03 : -0.02, 0], k = polar(hip, hipA, 0.45), f = polar(k, hipA - knee, 0.43), t = v => back ? far(v) : v, a = hipA - knee;
        limb(S(polar(hip, hipA, 0.2)), S(k), s * 0.085, s * 0.062, t(skin), line);
        limb(S(k), S(f), s * 0.066, s * 0.04, t(skin), line, s * 0.012);
        limb(S(polar(k, a, 0.10)), S(f), s * 0.074, s * 0.046, t(socks), line, s * 0.012);
        const band = polar(k, a, 0.125);
        ink([P(band[0] - Math.cos(a) * 0.07, band[1] + Math.sin(a) * 0.07), P(band[0] + Math.cos(a) * 0.07, band[1] - Math.sin(a) * 0.07)], line * 2, kit.trim);
        // Scarpino spigoloso
        const ux = Math.cos(a), uy = -Math.sin(a), vx = Math.sin(a), vy = Math.cos(a), b = (u, v) => P(f[0] + ux * u + vx * v, f[1] + uy * u + vy * v);
        paint([b(-0.065, -0.05), b(0.05, -0.05), b(0.11, 0.0), b(0.215, 0.025), b(0.225, 0.065), b(-0.075, 0.065)], back ? '#0d1020' : INK, 0.8);
        if (!back) ink([b(0.03, 0.0), b(0.17, 0.035)], line * 0.8, '#f4f0e4');
        // Pantaloncino
        const w = 0.125, cut = polar(hip, hipA, 0.30), n = [Math.cos(hipA), -Math.sin(hipA)];
        const cloth = [P(-0.135, -0.05), P(0.135, -0.05), P(cut[0] + n[0] * w, cut[1] + n[1] * w), P(cut[0] - n[0] * w * 1.1, cut[1] - n[1] * w * 1.1)], T = t(shorts);
        paint(cloth, T[0]);
        if (!back) {
            within(cloth, () => paint([P(-0.16, -0.06), P(-0.01, -0.06), P(cut[0] - n[0] * 0.02, cut[1] - n[1] * 0.02), P(cut[0] - n[0] * 0.2, cut[1] - n[1] * 0.2)], dry(T[1]), 0.8));
            ink([cloth[3], cloth[2]], line); ink([P(0.02, 0.02), P(cut[0] * 0.6 + n[0] * 0.03, cut[1] * 0.6 + n[1] * 0.03)], line * 0.7);
        }
        ink([cloth[0], cloth[3]], line);
    };
    const shoulder = body(-0.01, 0.47);
    const arm = (a, back) => {
        const o = back ? body(0.05, 0.47) : shoulder, e = polar(o, a, 0.29), h = polar(e, a + pose.elbow, 0.26), t = v => back ? far(v) : v;
        limb(S(polar(o, a, 0.12)), S(e), s * 0.052, s * 0.043, t(skin), line);
        limb(S(e), S(h), s * 0.046, s * 0.03, t(skin), line);
        const hd = polar(h, a + pose.elbow, 0.035), g = kit === KITS.portiere;
        paint([-1, -0.2, 0.7, 1, 0.3, -0.7].map((v, i) => { const q = i / 6 * Math.PI * 2, r = g ? 0.075 : 0.052; return P(hd[0] + Math.cos(q) * r, hd[1] + Math.sin(q) * r); }), g ? '#f7c343' : t(skin)[0], 0.8);
        const cuff = polar(o, a, 0.2);
        limb(S(o), S(cuff), s * 0.085, s * 0.082, t(shirt), line);
        const n = [Math.cos(a) * 0.082, -Math.sin(a) * 0.082];
        ink([P(cuff[0] - n[0], cuff[1] - n[1]), P(cuff[0] + n[0], cuff[1] + n[1])], line * 1.9, kit.trim);
    };

    arm(pose.armB, true);
    leg(pose.hipB, pose.kneeB, true);
    leg(pose.hipA, pose.kneeA, false);
    // Collo
    limb(S(body(0.0, 0.48)), S(body(0.035, 0.64)), s * 0.062, s * 0.055, skin, line);
    // Maglia
    const B = (x, y) => S(body(x, y)), torso = [B(-0.07, 0.565), B(0.075, 0.56), B(0.155, 0.46), B(0.165, 0.28), B(0.14, 0.0), B(0.15, -0.07), B(-0.15, -0.075), B(-0.15, 0.05), B(-0.185, 0.32), B(-0.165, 0.49)];
    paint(torso, shirt[0]);
    within(torso, () => {
        paint([B(-0.25, 0.6), B(-0.06, 0.6), B(-0.02, 0.36), B(-0.07, 0.16), B(-0.01, -0.1), B(-0.25, -0.1)], dry(shirt[1]), 1);
        paint([B(0.17, 0.52), B(0.09, 0.5), B(0.1, 0.25), B(0.07, 0.02), B(0.17, 0.02)], dry(shirt[2]), 1);
        ink([B(0.16, 0.12), B(0.03, 0.05), B(-0.05, -0.01)], line * 0.8);
        ink([B(-0.17, 0.27), B(-0.08, 0.2)], line * 0.8);
    });
    ink([torso[9], torso[8], torso[7], torso[6], torso[5]], line);
    ink([torso[1], torso[2], torso[3], torso[4]], line * 0.7);
    ink([B(-0.07, 0.565), B(0.0, 0.525), B(0.075, 0.56)], line * 2, kit.trim);
    if (num) {
        const c = brush.c, o = B(0.025, 0.29);
        c.save(); c.translate(o[0], o[1]); c.rotate(dir * (pose.lean + pose.roll)); c.fillStyle = kit.trim === '#d9d9d2' ? INK : kit.trim;
        c.font = `700 ${s * 0.23}px Barlow, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(num, 0, 0); c.restore();
    }
    const top = body(0.045, 0.725), z = 0.142 / 62, ct = Math.cos(tilt * 0.4), st = Math.sin(tilt * 0.4);
    drawHead((x, y) => P(top[0] + (x * ct - y * st) * z, top[1] + (x * st + y * ct) * z), look, line * 0.8);
    arm(pose.armA, false);
}

// ---------------------------------------------------------------- scena
function playCamera(cam) {
    const F = new THREE.Vector3(...cam.to).sub(new THREE.Vector3(...cam.from)).normalize();
    // Campo destro: x avanti, y a sinistra, z in alto
    const R = new THREE.Vector3().crossVectors(F, new THREE.Vector3(0, 0, 1)).normalize(), U = new THREE.Vector3().crossVectors(R, F);
    const d = new THREE.Vector3(), from = new THREE.Vector3(...cam.from), unit = PLAY_SIZE.w / 2 * cam.zoom;
    const project = (x, y, z = 0) => {
        d.set(x, y, z).sub(from);
        const v = project.view, s = unit / Math.max(1.5, d.dot(F)) * v.zoom;
        return { x: PLAY_SIZE.w / 2 + d.dot(R) * s - v.x * v.zoom, y: PLAY_SIZE.h / 2 - d.dot(U) * s - v.y * v.zoom, s };
    };
    project.view = { x: 0, y: 0, zoom: 1 };
    project.right = R;
    return project;
}

function drawBackground(play, project, theme, side, t) {
    const c = brush.c, { w, h } = PLAY_SIZE, rnd = sceneryRandom(33), at = (...p) => { const q = project(...p); return [q.x, q.y]; };
    c.fillStyle = theme.sky; c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.45; c.fillStyle = dry(theme.deep, 2.4); c.fillRect(0, 0, w, h); c.globalAlpha = 1;
    // Pennellate chiare nel cielo
    for (let i = 0; i < 9; i++) { const x = rnd() * w, y = rnd() * h * 0.5, l = 20 + rnd() * 60; ink([[x, y], [x + l, y - l * 0.42]], 0.8, 'rgba(255,255,255,0.45)'); }
    // Il pubblico: pezzi di colore che saltano, molto di più dopo il gol
    const joy = easeOut((t - play.goal) / 0.3);
    const far = (along, z) => side ? at(along, 26, z) : at(13, along, z), start = side ? -62 : -34, end = side ? 34 : 36;
    paint([far(start, 0), far(end, 0), far(end, 5.4), far((start + end) / 2, 6.3), far(start, 5.2)], theme.crowd[4], 3);
    for (let i = 0; i < 230; i++) {
        const row = i % 5, x = start + rnd() * (end - start), z = 0.8 + row * 1.25 + rnd() + Math.max(0, Math.sin(t * 7 + i * 1.7)) * (0.22 + 0.75 * joy), a = 0.45 + rnd() * 0.6, b = 0.42 + rnd() * 0.55, k = rnd() * 0.6 - 0.3, color = theme.crowd[Math.floor(rnd() * 6)];
        const p = far(x, z);
        if (p[0] < -60 || p[0] > w + 60) { rnd(); continue; }
        paint([far(x - a, z - b + k), far(x + a, z - b - k), far(x + a * 0.9, z + b - k), far(x - a * 0.9, z + b + k)], rnd() > 0.5 ? color : dry(color), 1.6);
    }
    // Prato a fasce
    const near = side ? play.cam.from[1] + 4 : play.cam.from[0] + 2.5;
    const ground = side ? [at(-70, near), at(40, near), at(40, 26), at(-70, 26)] : [at(near, -40), at(near, 40), at(13, 40), at(13, -40)];
    paint(ground, theme.grass, 0);
    c.fillStyle = theme.grass; c.fillRect(0, Math.max(0, Math.min(...ground.slice(0, 2).map(p => p[1])) - 2), w, h);
    for (let x = -66; x < 14; x += 11) paint(side ? [at(x, near), at(x + 5.5, near), at(x + 5.5, 26), at(x, 26)] : [at(Math.max(near, x), -40), at(Math.max(near, x), 40), at(Math.max(near, x + 5.5), 40), at(Math.max(near, x + 5.5), -40)], dry(theme.stripe, 0.8), 1);
    // Bordo del campo
    paint(side ? [at(-70, 25.8, 0), at(40, 25.8, 0), at(40, 25.8, 1), at(-70, 25.8, 1)] : [at(12.8, -40, 0), at(12.8, 40, 0), at(12.8, 40, 1), at(12.8, -40, 1)], '#f3ead8', 1.5);
    paint(side ? [at(-70, 25.7, 0), at(40, 25.7, 0), at(40, 25.7, 0.35), at(-70, 25.7, 0.35)] : [at(12.7, -40, 0), at(12.7, 40, 0), at(12.7, 40, 0.35), at(12.7, -40, 0.35)], dry('#c9b99a'), 1);
    // Scritte dipinte sui cartelloni
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 9; i++) {
        const x = side ? -60 + i * 11 : 32 - i * 11, p = side ? project(x, 25.7, 0.67) : project(12.7, x, 0.67), q = side ? project(x + 1, 25.7, 0.67) : project(12.7, x - 1, 0.67);
        if (p.x < -200 || p.x > w + 200) continue;
        c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(q.y - p.y, q.x - p.x)); c.font = `800 ${p.s * 0.56}px "Bricolage Grotesque", Barlow, sans-serif`;
        c.fillStyle = i % 2 ? '#12803c' : '#1b3672'; c.fillText(i % 2 ? 'BRASIL' : 'JOGA BONITO', 0, 0); c.restore();
    }
    // Righe di gesso
    const chalk = (...points) => ink(points.map(p => at(...p)), 2.6, 'rgba(255,252,240,0.9)');
    chalk([0, -20], [0, 25]);
    if (side) chalk([-16.5, -20], [-16.5, 20.2], [0, 20.2]); else chalk([0, -20.2], [-16.5, -20.2], [-16.5, 20.2], [0, 20.2]);
    chalk([0, -9.2], [-5.5, -9.2], [-5.5, 9.2], [0, 9.2]);
    chalk(...Array.from({ length: 13 }, (_, i) => { const a = Math.PI - 0.93 + i / 12 * 1.86; return [-11 + 9.15 * Math.cos(a), 9.15 * Math.sin(a)]; }));
    const spot = project(-11, 0); c.fillStyle = '#fffcf0'; c.beginPath(); c.ellipse(spot.x, spot.y, spot.s * 0.13, spot.s * 0.04, 0, 0, 7); c.fill();
}

function drawGoal(project, bulge) {
    const c = brush.c, P = (x, y, z) => project(x, y, z), W = 3.66, H = 2.44;
    c.strokeStyle = 'rgba(255,252,240,0.5)'; c.lineWidth = 1.1;
    const strand = f => { c.beginPath(); for (let i = 0; i <= 8; i++) { const q = f(i / 8); i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); } c.stroke(); };
    const push = (y, z) => bulge.power * Math.exp(-((y - bulge.y) ** 2 + (z - bulge.z) ** 2) / 0.8);
    for (let i = 0; i <= 18; i++) { const y = -W + i / 18 * 2 * W; strand(t => P(1.7 - 0.7 * t + push(y, H * t), y, H * t)); strand(t => P(t, y, H)); }
    for (let i = 0; i <= 7; i++) { const z = i / 7 * H; strand(t => { const y = -W + t * 2 * W; return P(1.7 - 0.7 * i / 7 + push(y, z), y, z); }); [-W, W].forEach(y => strand(t => P(t * (1.7 - 0.7 * i / 7), y, z))); }
    const posts = [[0, -W, 0], [0, -W, H], [0, W, H], [0, W, 0]].map(p => { const q = P(...p); return [q.x, q.y]; }), width = Math.max(4, P(0, 0, 0).s * 0.13);
    ink(posts.map(([x, y]) => [x + width * 0.28, y + width * 0.2]), width, INK);
    ink(posts, width * 0.86, '#fffaf0');
}

function drawBall(project, ballAt, t) {
    const c = brush.c, ball = ballAt(t), floor = project(ball[0], ball[1], 0), p = project(...ball), r = Math.max(4.5, p.s * 0.15), old = project(...ballAt(Math.max(0, t - 0.13)));
    paint(Array.from({ length: 8 }, (_, i) => [floor.x + Math.cos(i / 8 * 6.283) * r * 1.2, floor.y + Math.sin(i / 8 * 6.283) * r * 0.38]), 'rgba(10,40,45,0.45)', 1);
    // Scia: una pennellata secca
    const dx = p.x - old.x, dy = p.y - old.y, l = Math.hypot(dx, dy);
    if (l > r) { const nx = -dy / l * r * 0.85, ny = dx / l * r * 0.85; paint([[p.x + nx, p.y + ny], [p.x - nx, p.y - ny], [old.x - dx * 0.5, old.y - dy * 0.5]], dry('#fffaf0', 2), 1.5); }
    const ring = k => Array.from({ length: 10 }, (_, i) => [p.x + Math.cos(i / 10 * 6.283) * r * k, p.y + Math.sin(i / 10 * 6.283) * r * k]);
    paint(ring(1.16), INK, 0.7); paint(ring(1), '#fffaf0', 0.5);
    within(ring(1), () => {
        // Gira in base alla strada fatta
        const a = p.x / Math.max(4.5, r) * 0.35 + ball[0] * 1.6;
        for (let i = 0; i < 4; i++) { const d = i ? r * 0.82 : 0, x = p.x + Math.cos(a + i * 2.1) * d, y = p.y + Math.sin(a + i * 2.1) * d; paint(Array.from({ length: 5 }, (_, j) => [x + Math.cos(a + j * 1.2566) * r * 0.36, y + Math.sin(a + j * 1.2566) * r * 0.36]), INK, 0.3); }
        paint([[p.x + r, p.y - r * 0.4], [p.x + r, p.y + r], [p.x - r * 0.6, p.y + r], [p.x + r * 0.4, p.y + r * 0.4]], dry('#8f9ed0'), 0.5);
    });
}

function drawAction(play, project, t) {
    const theme = SKIES[play.sky], side = play.cam.from[1] < -10;
    const ballAt = time => { const { a, b, k } = mixAt(play.ball, time); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k + 4 * (b[4] || 0) * k * (1 - k)]; };
    const place = (actor, time) => glide(actor.path, time);
    const hero = play.actors.filter(a => a.num).pop();
    // La ripresa segue l'azione da vicino e si allarga sul tiro
    project.view = { x: 0, y: 0, zoom: 1 };
    let fx = 0, fy = 0;
    const shot = clamp01((t - play.goal + 0.75) / 0.5), net = clamp01((t - play.goal + 0.35) / 0.5), zoom = (play.close || 4.7) * (1 - 0.13 * shot);
    for (let i = -4; i <= 4; i++) {
        const time = Math.max(0, Math.min(play.goal, t + i * 0.12)), q = project(...ballAt(time)), man = place(hero, time), m = project(man[0], man[1], 1), k = side ? 0.42 + 0.2 * shot + 0.18 * net : 0.4;
        fx += (q.x * k + m.x * (1 - k)) / 9; fy += (q.y * 0.3 + m.y * 0.7) / 9;
    }
    // Il protagonista resta nel quadro fino al tiro
    const man = place(hero, t), body = project(man[0], man[1], 1), room = PLAY_SIZE.w / 2 / zoom - body.s * 0.75, keep = clamp01((play.goal - 0.12 - t) / 0.25);
    fx += (Math.max(body.x - room, Math.min(body.x + room, fx)) - fx) * keep;
    // Poi tocca al pallone, fino in rete
    const fly = project(...ballAt(t)), edge = PLAY_SIZE.w / 2 / zoom * 0.72, chase = clamp01((t - play.goal + 0.42) / 0.2);
    fx += (Math.max(fly.x - edge, Math.min(fly.x + edge, fx)) - fx) * chase;
    project.view = { x: fx - PLAY_SIZE.w / 2, y: fy - PLAY_SIZE.h / 2 - (play.tilt || (side ? 22 : 12)) / zoom + 34 / zoom, zoom }; // più in alto: sotto c'è la didascalia
    // Il gol scuote la ripresa
    const after = t - play.goal, jolt = after > 0 ? 7 * Math.exp(-after * 9) / zoom : 0;
    project.view.x += jolt * Math.sin(after * 70); project.view.y += jolt * Math.cos(after * 58);
    drawBackground(play, project, theme, side, t);

    const ball = ballAt(t), since = t - play.goal, last = ballAt(play.goal);
    const things = play.actors.map((actor, i) => {
        const [x, y] = place(actor, t), [x2, y2] = place(actor, t + 0.05), [x1, y1] = place(actor, t - 0.05);
        const vx = (x2 - x1) / 0.1, vy = (y2 - y1) / 0.1, speed = Math.hypot(vx, vy), act = (actor.acts || []).find(a => t >= a[0] - 0.12 && t <= a[1] + 0.2);
        // Il gesto nasce dalla corsa e ci ritorna, senza scatti
        const w = act ? clamp01(Math.min((t - act[0] + 0.12) / 0.2, (act[1] + 0.2 - t) / 0.26)) : 0, mix = w * w * (3 - 2 * w);
        const heading = vx * project.right.x + vy * project.right.y, toBall = (ball[0] - x) * project.right.x + (ball[1] - y) * project.right.y;
        // Verso sullo schermo: quello della corsa, altrimenti verso il pallone
        const dir = (act && act[2] === 'dive' ? toBall : speed > 0.6 ? heading : toBall) < 0 ? -1 : 1;
        return { x, y, draw() {
            const spot = project(x, y, 0);
            if (spot.x < -spot.s * 1.6 || spot.x > PLAY_SIZE.w + spot.s * 1.6) return;
            paint(Array.from({ length: 10 }, (_, j) => [spot.x + spot.s * 0.12 + Math.cos(j / 10 * 6.283) * spot.s * 0.5, spot.y + Math.sin(j / 10 * 6.283) * spot.s * 0.1]), dry('#0b3f42', 0.7), 1.2);
            let gone = 0; // strada fatta: dà il ritmo ai passi
            for (let q = 0; q < t; q += 0.1) { const p = place(actor, q), n = place(actor, Math.min(t, q + 0.1)); gone += Math.hypot(n[0] - p[0], n[1] - p[1]); }
            const look = actor === hero ? play.look : actor.num ? (actor.num === 11 ? 'neymar' : 'barba') : i % 2 ? 'chiaro' : 'barba';
            drawPlayer(spot, dir, blendPose(playerPose(null, 0, gone * 1.9 + i, speed, t + i), act && playerPose(act[2], clamp01((t - act[0]) / (act[1] - act[0])), 0, 0, t), mix), KITS[actor.who], actor.num, look);
        } };
    });
    things.push({ x: ball[0], y: ball[1] - (side ? 0.05 : 0), draw: () => drawBall(project, ballAt, t) });
    things.push({ x: 0.85, y: 0, draw: () => drawGoal(project, { y: last[1], z: last[2], power: since > 0 ? 0.9 * Math.exp(-since * 3.2) * Math.cos(since * 9) : 0 }) });
    // Dal più lontano al più vicino alla camera
    const far = o => Math.hypot(o.x - play.cam.from[0], o.y - play.cam.from[1]);
    things.sort((p, q) => far(q) - far(p)).forEach(o => o.draw());
    // Colpo sul pallone: raggi d'inchiostro
    (hero.acts || []).forEach(([a, b, name]) => {
        const hit = a + (b - a) * (name === 'header' ? 0.55 : 0.5), k = (t - hit) / 0.16;
        if (k < 0 || k > 1) return;
        const p = project(...ballAt(hit));
        for (let i = 0; i < 9; i++) { const q = i / 9 * 6.283 + 0.3, r0 = p.s * (0.25 + 0.45 * k), r1 = p.s * (0.45 + 0.6 * k); ink([[p.x + Math.cos(q) * r0, p.y + Math.sin(q) * r0], [p.x + Math.cos(q) * r1, p.y + Math.sin(q) * r1]], 3.4 * (1 - k) + 0.6, i % 2 ? '#fffaf0' : '#f7c343'); }
    });
}

// ---------------------------------------------------------------- esultanza in primo piano
const CHEER_KITS = {
    sombrero: 'blu58', rigore: 'santos'
};
function drawCheer(play, name, t) {
    const c = brush.c, { w, h } = PLAY_SIZE, theme = SKIES[play.sky], rnd = sceneryRandom(name.length * 7 + 3), kit = KITS[CHEER_KITS[name] || 'giallo'], shirt = toneOf(kit.shirt), L = LOOKS[play.look], skin = L.skin;
    c.fillStyle = theme.sky; c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.45; c.fillStyle = dry(theme.deep, 2.4); c.fillRect(0, 0, w, h); c.globalAlpha = 1;
    for (let i = 0; i < 16; i++) { const x = rnd() * w, y = rnd() * h * 0.8, l = 12 + rnd() * 48; ink([[x, y], [x + l, y - l * 0.5]], 0.9, 'rgba(255,255,255,0.55)'); }
    // Scritta grande alle spalle
    const pop = easeOut((t - 0.12) / 0.35), size = { 4: 128, 5: 104, 6: 88 }[play.cry.length] || 76;
    c.save(); c.translate(w * 0.045, h * 0.31 + (1 - pop) * 60); c.rotate(-0.09); c.globalAlpha = pop;
    c.font = `800 ${size}px "Bricolage Grotesque", Barlow, sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillStyle = '#fff6e2'; c.fillText(play.cry, 0, 0); c.fillStyle = dry(theme.sky, 3.2); c.globalAlpha = pop * 0.16; c.fillText(play.cry, 0, 0);
    c.restore();
    // Coriandoli e bandiere in basso
    for (let i = 0; i < 34; i++) {
        const x = rnd() * w, low = i < 22, y = low ? h - rnd() * 96 + 8 * Math.sin(t * 6 + i) : (rnd() * h + t * (50 + rnd() * 90)) % (h * 0.9), a = low ? 18 + rnd() * 34 : 5 + rnd() * 9, q = rnd() * 3 + t * (low ? 0.3 : 3), color = theme.crowd[i % 6];
        paint([[-a, -a * 0.7], [a, -a * 0.8], [a * 0.9, a * 0.7], [-a * 0.8, a * 0.8]].map(([u, v]) => [x + u * Math.cos(q) - v * Math.sin(q), y + u * Math.sin(q) + v * Math.cos(q)]), i % 3 ? color : dry(color), 2);
    }
    // La ripresa si avvicina piano
    c.save(); const push = 1 + 0.05 * easeOut(t / CHEER); c.translate(w * 0.6, h * 0.35); c.scale(push, push); c.translate(-w * 0.6, -h * 0.35);
    // Figura: entra dal basso, respira e alza il braccio
    const rise = easeOut(t / 0.45), beat = Math.sin(t * 7) * 3, ox = w * 0.60, oy = h * 0.655 + (1 - rise) * 300 + beat, P = (x, y) => [ox + x * 0.9, oy + y * 0.9], Q = l => l.map(p => P(p[0], p[1])), line = 3;
    const raise = easeOut((t - 0.25) / 0.45), sway = Math.sin(t * 9) * 0.05 * raise;
    const polar = (o, a, l) => [o[0] + Math.sin(a) * l, o[1] - Math.cos(a) * l];
    // Braccio abbassato
    limb(P(-150, 128), P(-176, 250), 27, 22, skin, line, 3);
    limb(P(-112, 46), P(-152, 146), 42, 39, shirt, line, 2);
    ink(Q([[-190, 134], [-116, 163]]), 7, kit.trim);
    // Collo
    limb(P(-6, 26), P(8, -70), 38, 34, skin, line);
    // Maglia
    const chest = Q([[-46, -12], [-128, 26], [-138, 70], [-112, 150], [-104, 300], [120, 300], [118, 150], [140, 60], [122, 14], [44, -16], [2, 24]]);
    paint(chest, shirt[0], 2);
    within(chest, () => {
        paint(Q([[150, -20], [84, -10], [66, 60], [92, 130], [58, 210], [80, 300], [160, 300]]), dry(shirt[1]), 2);
        paint(Q([[-130, 20], [-70, 0], [-86, 70], [-60, 120], [-90, 190], [-112, 180]]), dry(shirt[2]), 2);
        paint(Q([[-110, 210], [30, 128], [70, 150], [-20, 230], [-104, 270]]), dry(shirt[1], 1.6), 2);
        ink(Q([[-112, 150], [-60, 176], [-40, 172]]), line); ink(Q([[118, 120], [60, 168], [20, 214]]), line); ink(Q([[104, 60], [74, 104]]), line * 0.8); ink(Q([[-88, 230], [-30, 206]]), line * 0.8);
    });
    // Colletto
    if (play.look === 'pele') { paint(Q([[-46, -14], [-30, -22], [4, 20], [40, -26], [50, -16], [36, 24], [4, 34], [-34, 24]]), kit.trim, 1.4); ink(Q([[-46, -14], [-34, 24], [4, 34], [36, 24], [50, -16]]), line * 0.8); }
    else { ink(Q([[-46, -14], [2, 26], [46, -18]]), 11, kit.trim); ink(Q([[-48, -8], [2, 34], [49, -11]]), line * 0.7); }
    // Stemma
    if (name !== 'rigore') {
        paint(Q([[46, 62], [84, 58], [84, 88], [66, 106], [48, 92]]), '#1c4fa0', 1); paint(Q([[52, 68], [78, 65], [78, 86], [66, 98], [54, 88]]), '#f7c343', 0.8); paint(Q([[61, 67], [69, 66], [70, 94], [64, 95]]), '#12803c', 0.6); paint(Q([[53, 76], [78, 74], [78, 81], [54, 83]]), '#12803c', 0.6);
        const stars = { ribattuta: 5, corsa: 4, pallonetto: 4, testa: 2 }[name] || (play.look === 'neymar' ? 5 : 0);
        for (let i = 0; i < stars; i++) { const x = 65 + (i - (stars - 1) / 2) * 10, y = 49 + Math.abs(i - (stars - 1) / 2) * 1.6; paint(Array.from({ length: 10 }, (_, j) => P(x + Math.sin(j * 0.6283) * (j % 2 ? 2 : 5), y - Math.cos(j * 0.6283) * (j % 2 ? 2 : 5))), '#12803c', 0.3); }
    }
    if (play.look !== 'pele') {
        const o = P(-12, 128); c.save(); c.translate(o[0], o[1]); c.rotate(-0.05); c.font = '700 92px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = kit.trim; c.fillText(play.look === 'ronaldo' ? '9' : '10', 0, 0); c.fillStyle = dry(shirt[0], 3.2); c.globalAlpha = 0.12; c.fillText(play.look === 'ronaldo' ? '9' : '10', 0, 0); c.restore();
    }
    ink(Q([[-46, -12], [-128, 26]]), line); ink([chest[3], chest[4]], line); ink([chest[5], chest[6]], line);
    // Testa rivolta al cielo
    const headTilt = -0.30 + 0.03 * Math.sin(t * 7), z = 1.22, hc = Math.cos(headTilt), hs = Math.sin(headTilt);
    drawHead((x, y) => P(16 + (x * hc - y * hs) * z, -128 + (x * hs + y * hc) * z), play.look, line * 0.9, play.look === 'neymar' ? 0.75 : 1);
    // Braccio alzato: spalla, gomito, mano
    const a1 = 2.3 - 1.78 * raise + sway, a2 = 2.0 - 2.06 * raise + sway * 1.4, shoulder = [116, 44], elbow = polar(shoulder, a1, 134), wrist = polar(elbow, a2, 130), pS = p => P(p[0], p[1]);
    limb(pS(polar(shoulder, a1, 50)), pS(elbow), 32, 27, skin, line, 3);
    limb(pS(elbow), pS(wrist), 28, 19, skin, line, 5);
    limb(pS(polar(shoulder, a1, -8)), pS(polar(shoulder, a1, 76)), 46, 41, shirt, line, 2);
    const cu = polar(shoulder, a1, 74), cn = [Math.cos(a1) * 41, Math.sin(a1) * 41];
    ink(Q([[cu[0] - cn[0], cu[1] - cn[1]], [cu[0] + cn[0], cu[1] + cn[1]]]), 7, kit.trim);
    // Mano: pugno (Pelé) oppure indice alzato
    const H = (u, v) => { const x = Math.cos(a2) * u + Math.sin(a2) * v, y = Math.sin(a2) * u - Math.cos(a2) * v; return P(wrist[0] + x, wrist[1] + y); };
    if (play.look !== 'pele') { const finger = [H(-14, 40), H(-15, 74), H(-14, 96), H(-7, 101), H(0, 96), H(2, 70), H(3, 40)]; paint(finger, skin[0], 1); paint([finger[0], finger[1], finger[2], H(-9, 92), H(-9, 44)], dry(skin[2]), 0.6); ink(finger.slice(2), line * 0.8); ink([H(-13, 72), H(1, 71)], 1.4, skin[1]); }
    const fist = [H(-20, -4), H(-27, 18), H(-22, 44), H(-4, 51), H(18, 48), H(29, 32), H(26, 10), H(18, -4)];
    paint(fist, skin[0], 1.4);
    within(fist, () => { paint([H(30, 60), H(6, 54), H(10, 24), H(2, -6), H(30, -8)], dry(skin[1]), 1); paint([H(-28, 14), H(-22, 46), H(-4, 52), H(-12, 34)], dry(skin[2]), 1); });
    ink([fist[2], fist[3], fist[4], fist[5], fist[6], fist[7]], line);
    [[-8, 50, -10, 30], [5, 51, 4, 29], [17, 48, 17, 28]].forEach(([a, b, d, e]) => ink([H(a, b), H(d, e)], line * 0.7));
    const thumb = [H(-24, 12), H(-34, 24), H(-24, 32), H(0, 28), H(4, 20), H(-8, 14)];
    paint(thumb, skin[0], 1); ink([thumb[1], thumb[2], thumb[3], thumb[4], thumb[5]], line * 0.8);
    c.restore();
}

// Grana della carta sopra a tutto
function drawGrain() {
    const c = brush.c, { w, h } = PLAY_SIZE;
    if (!brush.grain) {
        const tile = document.createElement('canvas'), rnd = sceneryRandom(91);
        tile.width = tile.height = 256;
        const g = tile.getContext('2d'), img = g.createImageData(256, 256);
        for (let i = 0; i < img.data.length; i += 4) { const v = rnd(), hard = v > 0.985, light = rnd() > 0.45; img.data[i] = img.data[i + 1] = img.data[i + 2] = light ? 255 : 10; img.data[i + 3] = hard ? 80 : v * 20; }
        g.putImageData(img, 0, 0);
        brush.grain = c.createPattern(tile, 'repeat');
    }
    c.save(); c.translate(-(brush.seed * 53 % 256), -(brush.seed * 97 % 256)); c.fillStyle = brush.grain; c.fillRect(0, 0, w + 256, h + 256); c.restore();
}

// Rallentatore sul tiro: per SLOW.span secondi l'azione va alla velocità SLOW.rate
const SLOW = { before: 0.75, span: 0.85, rate: 0.5 };
const slowExtra = SLOW.span / SLOW.rate - SLOW.span;
const actionTime = (play, t) => { const from = play.goal - SLOW.before, d = t - from; return d < 0 ? t : d < SLOW.span / SLOW.rate ? from + d * SLOW.rate : t - slowExtra; };
const actionLength = play => play.goal + 0.8 + slowExtra;
const playLength = play => actionLength(play) + CHEER;
function drawPlay(c, name, t) {
    const play = PLAYS[name], action = actionLength(play);
    play.project = play.project || playCamera(play.cam);
    brush.c = c; brush.seed = Math.floor(t * 6) % 40; brush.n = 0;
    c.globalAlpha = 1;
    if (t < action) drawAction(play, play.project, actionTime(play, t)); else drawCheer(play, name, t - action);
    // Cambio scena: una larga pennellata attraversa il quadro
    const wipe = (time, color) => {
        const k = (t - time) / 0.26;
        if (k < -1 || k > 1) return;
        const x = PLAY_SIZE.w * (k * 1.25 + 0.5), half = PLAY_SIZE.w * 0.72;
        paint([[x - half + 70, -20], [x + half + 70, -20], [x + half - 70, 460], [x - half - 70, 460]], color, 5);
        [-1, 1].forEach(s => paint([[x + s * half + 70, -20], [x + s * (half + 90) + 70, -20], [x + s * (half + 70) - 70, 460], [x + s * half - 70, 460]], dry(color, 2), 6));
    };
    wipe(0, '#f7c343'); wipe(action, '#fff6e2'); wipe(playLength(play), '#f7c343');
    drawGrain();
}

// ---------------------------------------------------------------- carosello
const playReel = { timer: 0, plays: [], index: 0, time: 0, paused: false };

function showPlays(stage, plays) {
    cancelAnimationFrame(playReel.timer);
    const still = reducedMotionQuery.matches, make = (tag, className, props = {}) => Object.assign(document.createElement(tag), { className }, props);
    const canvas = make('canvas', 'play-clip', { width: PLAY_SIZE.w * 1.25, height: PLAY_SIZE.h * 1.25 }), c = canvas.getContext('2d');
    canvas.setAttribute('role', 'img');
    const button = (className, label, name) => { const b = make('button', className, { type: 'button', innerHTML: icon(name) }); b.setAttribute('aria-label', label); return b; };
    const prev = button('play-arrow play-prev', 'Azione precedente', 'prev'), next = button('play-arrow play-next', 'Azione successiva', 'next'), pause = button('play-pause', 'Metti in pausa', 'pause');
    const caption = make('p', 'play-caption'), steps = document.getElementById('panel-play-steps'), frame = make('div', 'play-frame');
    const bars = plays.map(({ title }, i) => { const b = make('button', 'play-step', { type: 'button', innerHTML: '<span><i></i></span>' }); b.setAttribute('aria-label', `Azione ${i + 1} di ${plays.length}: ${title.replace(':', '')}`); b.addEventListener('click', () => go(i)); return b; });
    steps.replaceChildren(...bars);
    frame.append(canvas, caption, prev, next); if (!still) frame.append(pause);
    stage.replaceChildren(frame);
    Object.assign(playReel, { plays, index: 0, time: 0, paused: false });

    const draw = () => {
        const name = plays[playReel.index].clip, t = still ? actionLength(PLAYS[name]) + 1.4 : playReel.time;
        c.setTransform(1.25, 0, 0, 1.25, 0, 0);
        drawPlay(c, name, t);
        bars.forEach((b, i) => { b.querySelector('i').style.transform = `scaleX(${i < playReel.index ? 1 : i > playReel.index ? 0 : still ? 1 : playReel.time / playLength(PLAYS[name])})`; });
    };
    function go(index) {
        playReel.index = (index + plays.length) % plays.length;
        playReel.time = 0;
        const { title, text } = plays[playReel.index];
        caption.innerHTML = `<strong>${title.replace(':', '')}</strong><span>${text}</span>`; // elementi nuovi: l'entrata riparte
        canvas.setAttribute('aria-label', `Animazione: ${title} ${text}`);
        bars.forEach((b, i) => b.setAttribute('aria-current', i === playReel.index));
        draw();
    }
    prev.addEventListener('click', () => go(playReel.index - 1));
    next.addEventListener('click', () => go(playReel.index + 1));
    pause.addEventListener('click', () => {
        playReel.paused = !playReel.paused;
        pause.innerHTML = icon(playReel.paused ? 'play' : 'pause');
        pause.setAttribute('aria-label', playReel.paused ? 'Riprendi' : 'Metti in pausa');
        frame.classList.toggle('paused', playReel.paused);
    });
    // Sul telefono si scorre con il dito
    let from = null;
    frame.addEventListener('touchstart', e => { from = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
    frame.addEventListener('touchend', e => {
        if (!from) return;
        const dx = e.changedTouches[0].clientX - from[0], dy = e.changedTouches[0].clientY - from[1];
        from = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(playReel.index + (dx < 0 ? 1 : -1));
    }, { passive: true });
    go(0);
    if (document.fonts) Promise.all([document.fonts.load('700 40px Barlow'), document.fonts.load('800 40px "Bricolage Grotesque"')]).then(draw);
    if (still) return;

    // Va avanti solo quando si vede davvero; finita un'azione parte la successiva
    const panel = stage.closest('.jersey-details-panel'), scroller = stage.closest('.panel-info-scroll');
    const pace = window.innerWidth > 768 ? 0 : 1000 / 32; // fluido sul computer, più leggero sul telefono
    let before = performance.now();
    const tick = now => {
        playReel.timer = requestAnimationFrame(tick);
        if (now - before < pace) return;
        const delta = Math.min(0.1, Math.max(0, now - before) / 1000);
        before = now;
        if (playReel.paused || document.hidden || panel.style.pointerEvents !== 'auto' || document.body.classList.contains('cart-open')) return;
        const view = scroller.getBoundingClientRect(), box = canvas.getBoundingClientRect();
        if (box.bottom < view.top + 20 || box.top > view.bottom - 20) return;
        playReel.time += delta;
        if (playReel.time >= playLength(PLAYS[plays[playReel.index].clip])) go(playReel.index + 1); else draw();
    };
    playReel.timer = requestAnimationFrame(tick);
}

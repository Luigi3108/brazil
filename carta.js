// Carta di credito vissuta (modulo di prova): plastica graffiata, angoli consumati e impronte di dita.
// Tutto è disegnato dal codice la prima volta che si arriva al pagamento. Le impronte si accendono dove cade la luce.

const CARD_ART = { w: 1012, h: 638, radius: 44, ready: false };

// Rumore morbido, da 0 a 1
function cardNoise(seed) {
    const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v); };
    return (x, y) => {
        const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
        return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
    };
}

function cardOutline(c, inset = 0) {
    const { w, h, radius } = CARD_ART, r = radius - inset;
    c.beginPath();
    c.moveTo(inset + r, inset);
    c.arcTo(w - inset, inset, w - inset, h - inset, r);
    c.arcTo(w - inset, h - inset, inset, h - inset, r);
    c.arcTo(inset, h - inset, inset, inset, r);
    c.arcTo(inset, inset, w - inset, inset, r);
    c.closePath();
}

// Usura comune ai due lati: graffi, bordi sbiancati, angoli sbeccati e una piega su un angolo
function wearCard(c, seed, fold) {
    const { w, h } = CARD_ART, rnd = sceneryRandom(seed), noise = cardNoise(seed);
    c.save(); cardOutline(c); c.clip();
    // Graffi sottili da portafoglio, quasi tutti nel verso della lunghezza
    for (let i = 0; i < 190; i++) {
        const x = rnd() * w, y = rnd() * h, l = 20 + rnd() * rnd() * 330, a = (rnd() - 0.5) * (rnd() < 0.8 ? 0.35 : 2.6), light = rnd() < 0.72;
        c.strokeStyle = light ? `rgba(235,255,240,${0.04 + rnd() * 0.15})` : `rgba(0,18,8,${0.08 + rnd() * 0.18})`;
        c.lineWidth = 0.5 + rnd() * 1.1;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 + (rnd() - 0.5) * 12, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
    // Tre graffi profondi: solco scuro e bordo chiaro
    for (let i = 0; i < 3; i++) {
        const x = w * (0.12 + rnd() * 0.6), y = h * (0.2 + rnd() * 0.65), l = 90 + rnd() * 170, a = -0.5 + rnd() * 0.9;
        [['rgba(0,15,8,0.5)', 2.2, 0], ['rgba(240,255,244,0.5)', 1.1, 1.8]].forEach(([color, width, off]) => {
            c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(x, y + off);
            for (let k = 1; k <= 12; k++) c.lineTo(x + Math.cos(a) * l * k / 12, y + off + Math.sin(a) * l * k / 12 + (noise(k * 0.9, i * 7) - 0.5) * 9);
            c.stroke();
        });
    }
    // Il colore se ne va dai bordi e soprattutto dagli angoli: sotto spunta la plastica chiara
    const corners = [[0, 0, 0.8], [w, 0, 1.1], [w, h, 1.5], [0, h, 1.05]];
    for (let i = 0; i < 5200; i++) {
        let x, y;
        const side = rnd() * 2 * (w + h), depth = rnd() * rnd() * rnd() * 34;
        if (side < w) { x = side; y = depth; } else if (side < w + h) { x = w - depth; y = side - w; } else if (side < 2 * w + h) { x = side - w - h; y = h - depth; } else { x = depth; y = side - 2 * w - h; }
        const near = Math.max(...corners.map(([a, b, k]) => k * Math.max(0, 1 - Math.hypot(x - a, y - b) / 170)));
        if (rnd() > Math.pow(noise(x * 0.013, y * 0.013), 4) * 1.5 + near * near * 0.9) continue; // a chiazze, non tutto attorno
        const s = 0.6 + rnd() * (1.3 + near * 3);
        c.fillStyle = `rgba(${226 + rnd() * 20},${232 + rnd() * 16},${218 + rnd() * 18},${0.18 + rnd() * 0.5})`;
        c.beginPath(); c.ellipse(x, y, s * (1 + rnd()), s * 0.7, rnd() * 3, 0, 7); c.fill();
    }
    corners.forEach(([a, b, k], n) => {
        for (let i = 0; i < 46 * k; i++) { // schegge di vernice saltata
            const q = Math.atan2(h / 2 - b, w / 2 - a) + (rnd() - 0.5) * 1.5, d = 16 + rnd() * rnd() * 74 * k, x = a + Math.cos(q) * d, y = b + Math.sin(q) * d, s = (2 + rnd() * 9) * k * (1 - d / (110 * k));
            c.fillStyle = `rgba(232,236,224,${0.45 + rnd() * 0.45})`;
            c.beginPath();
            for (let j = 0; j < 7; j++) { const t = j / 7 * 6.283, r = s * (0.6 + noise(n * 9 + i, j) * 0.9); c.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); }
            c.fill();
        }
    });
    // Angolo piegato e raddrizzato: riga bianca di plastica stressata, ombra da un lato e luce dall'altro
    const [fx, fy] = fold, sx = Math.sign(w / 2 - fx), sy = Math.sign(h / 2 - fy), A = [fx + sx * 150, fy], B = [fx, fy + sy * 122];
    const shade = c.createLinearGradient(fx, fy, fx + sx * 62, fy + sy * 74);
    shade.addColorStop(0, 'rgba(255,255,255,0.30)'); shade.addColorStop(0.82, 'rgba(255,255,255,0.10)'); shade.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = shade; c.beginPath(); c.moveTo(fx, fy); c.lineTo(...A); c.lineTo(...B); c.fill();
    [['rgba(0,12,5,0.45)', 7, 5], ['rgba(238,244,232,0.35)', 6, 0], ['rgba(250,253,246,0.85)', 1.8, 0]].forEach(([color, width, off]) => {
        c.strokeStyle = color; c.lineWidth = width; c.beginPath();
        for (let k = 0; k <= 26; k++) { const t = k / 26, j = (noise(k * 0.7, 3) - 0.5) * 7; c.lineTo(A[0] + (B[0] - A[0]) * t + sx * (off + j), A[1] + (B[1] - A[1]) * t + sy * (off + j)); }
        c.stroke();
    });
    // Spessore: filo di luce in alto, ombra in basso
    const rim = c.createLinearGradient(0, 0, 0, h);
    rim.addColorStop(0, 'rgba(255,255,255,0.55)'); rim.addColorStop(0.5, 'rgba(255,255,255,0.08)'); rim.addColorStop(1, 'rgba(0,10,4,0.55)');
    cardOutline(c, 1.5); c.strokeStyle = rim; c.lineWidth = 3; c.stroke();
    c.restore();
    // Sbeccature vere: qui la sagoma non è più perfetta
    c.globalCompositeOperation = 'destination-out';
    [[w - 9, h - 15, 13], [w - 24, h - 5, 10], [w - 2, h - 46, 6], [10, h - 9, 9], [w - 12, 10, 8], [7, 13, 6], [w * 0.36, h + 1, 6], [w + 1, h * 0.4, 5]].forEach(([x, y, s], i) => {
        c.beginPath();
        for (let j = 0; j < 9; j++) { const t = j / 9 * 6.283, r = s * (0.55 + noise(i * 5 + seed, j * 1.3) * 0.8); c.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); }
        c.fill();
    });
    c.globalCompositeOperation = 'source-over';
}

function drawCardFront(c) {
    const { w, h } = CARD_ART, rnd = sceneryRandom(17);
    cardOutline(c); c.save(); c.clip();
    const base = c.createLinearGradient(0, 0, w, h);
    base.addColorStop(0, '#0f9a4c'); base.addColorStop(0.45, '#057238'); base.addColorStop(1, '#02381f');
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    // Onde del lungomare di Copacabana, stampate tono su tono
    for (let i = -1; i < 9; i++) {
        c.beginPath();
        const y = i * 84, wave = x => Math.sin(x / 92) * 34;
        for (let x = -10; x <= w + 10; x += 12) c.lineTo(x, y + wave(x));
        for (let x = w + 10; x >= -10; x -= 12) c.lineTo(x, y + 40 + wave(x) * 0.92);
        c.fillStyle = i % 2 ? 'rgba(255,235,90,0.055)' : 'rgba(0,30,14,0.20)'; c.fill();
        c.strokeStyle = 'rgba(210,255,215,0.09)'; c.lineWidth = 1.4; c.stroke();
    }
    // Rombo e cerchio della bandiera, grandi e tagliati dal bordo
    c.save(); c.translate(w * 0.80, h * 0.56); c.rotate(-0.12);
    const gold = c.createLinearGradient(-300, -200, 300, 200);
    gold.addColorStop(0, 'rgba(255,222,40,0.50)'); gold.addColorStop(1, 'rgba(214,150,10,0.34)');
    c.fillStyle = gold; c.beginPath(); c.moveTo(-370, 0); c.lineTo(0, -250); c.lineTo(370, 0); c.lineTo(0, 250); c.fill();
    c.fillStyle = 'rgba(12,42,120,0.55)'; c.beginPath(); c.arc(0, 0, 132, 0, 7); c.fill();
    c.strokeStyle = 'rgba(245,250,240,0.22)'; c.lineWidth = 17; c.beginPath(); c.arc(-46, 236, 262, -2.08, -0.98); c.stroke();
    c.restore();
    // Puntini di stampa e granello della plastica
    for (let i = 0; i < 9000; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)'; c.fillRect(rnd() * w, rnd() * h, 1.6, 1.6); }
    c.restore();
    // Chip: lamina dorata con le piste, consumata al centro
    const X = 74, Y = 186, W = 126, H = 98, foil = c.createLinearGradient(X, Y, X + W, Y + H);
    [[0, '#f7e3a0'], [0.3, '#c99a3a'], [0.5, '#fbeebb'], [0.72, '#b98427'], [1, '#e9c868']].forEach(([k, v]) => foil.addColorStop(k, v));
    const pad = (x, y, a, b, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + a, y, x + a, y + b, r); c.arcTo(x + a, y + b, x, y + b, r); c.arcTo(x, y + b, x, y, r); c.arcTo(x, y, x + a, y, r); c.closePath(); };
    c.fillStyle = 'rgba(0,20,8,0.55)'; pad(X - 3, Y - 1, W + 7, H + 7, 20); c.fill();
    c.fillStyle = foil; pad(X, Y, W, H, 18); c.fill();
    c.strokeStyle = 'rgba(70,42,4,0.75)'; c.lineWidth = 2.6;
    pad(X + 42, Y + 26, 42, 46, 12); c.stroke();
    c.beginPath();
    [[0, 33, 42, 33], [0, 65, 42, 65], [84, 33, W, 33], [84, 65, W, 65], [63, 0, 63, 26], [63, 72, 63, H]].forEach(([a, b, d, e]) => { c.moveTo(X + a, Y + b); c.lineTo(X + d, Y + e); });
    c.stroke();
    for (let i = 0; i < 60; i++) { const x = X + 10 + rnd() * (W - 40), y = Y + 8 + rnd() * (H - 16); c.strokeStyle = rnd() < 0.5 ? 'rgba(255,250,220,0.4)' : 'rgba(80,50,5,0.25)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8 + rnd() * 24, y + (rnd() - 0.5) * 8); c.stroke(); }
    // Simbolo senza contatto
    c.strokeStyle = 'rgba(240,255,240,0.75)'; c.lineWidth = 5.5; c.lineCap = 'round';
    [16, 30, 44, 58].forEach(r => { c.beginPath(); c.arc(X + W + 14, Y + H / 2, r, -0.62, 0.62); c.stroke(); });
    c.lineCap = 'butt';
    wearCard(c, 41, [w, h]);
}

function drawCardBack(c) {
    const { w, h } = CARD_ART, rnd = sceneryRandom(23);
    cardOutline(c); c.save(); c.clip();
    const base = c.createLinearGradient(w, 0, 0, h);
    base.addColorStop(0, '#066a35'); base.addColorStop(1, '#022a17');
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    // Banda magnetica rigata dalle strisciate
    const band = c.createLinearGradient(0, 62, 0, 186);
    [[0, '#0c0a09'], [0.35, '#2a2523'], [0.5, '#171413'], [1, '#0a0807']].forEach(([k, v]) => band.addColorStop(k, v));
    c.fillStyle = band; c.fillRect(0, 62, w, 124);
    for (let i = 0; i < 95; i++) { const y = 66 + rnd() * 116, x = rnd() * w * 0.7; c.strokeStyle = `rgba(210,200,190,${0.04 + rnd() * 0.16})`; c.lineWidth = 0.5 + rnd() * 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 100 + rnd() * 700, y + (rnd() - 0.5) * 3); c.stroke(); }
    // Striscia per la firma, ingiallita, con uno scarabocchio a penna
    c.fillStyle = '#e4dfcb'; c.fillRect(56, 250, 640, 92);
    for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? 'rgba(0,120,60,0.13)' : 'rgba(230,180,20,0.16)'; c.save(); c.beginPath(); c.rect(56, 250, 640, 92); c.clip(); c.translate(56 + i * 28, 250); c.transform(1, 0, -0.5, 1, 0, 0); c.fillRect(0, 0, 11, 92); c.restore(); }
    c.strokeStyle = 'rgba(20,32,92,0.82)'; c.lineWidth = 3.4; c.lineJoin = 'round'; c.beginPath();
    [[96, 318, 128, 214, 158, 262, 126, 316], [126, 316, 112, 336, 188, 268, 196, 296], [196, 296, 200, 322, 226, 276, 232, 298], [232, 298, 240, 318, 262, 252, 286, 260], [286, 260, 304, 268, 262, 336, 284, 318], [284, 318, 312, 292, 322, 284, 332, 304], [332, 304, 342, 318, 372, 276, 392, 296], [392, 296, 420, 318, 470, 270, 540, 286]]
        .forEach(([x0, y0, a, b, d, e, x, y], n) => { if (!n) c.moveTo(x0, y0); c.bezierCurveTo(a, b, d, e, x, y); });
    c.moveTo(130, 334); c.quadraticCurveTo(320, 312, 505, 324);
    c.stroke();
    c.fillStyle = '#f7f5ea'; c.fillRect(716, 258, 176, 76);
    // Righe di testo troppo piccole per leggerle
    for (let i = 0; i < 5; i++) for (let x = 56; x < 560 - (i === 4 ? 210 : 0);) { const l = 8 + rnd() * 46; c.fillStyle = 'rgba(225,245,228,0.34)'; c.fillRect(x, 412 + i * 24, l, 6); x += l + 9; }
    // Ologramma
    const holo = c.createLinearGradient(730, 420, 890, 550);
    ['#9fe8ff', '#ffe27a', '#ff9ac8', '#a6ffb8', '#9db4ff'].forEach((v, i) => holo.addColorStop(i / 4, v));
    c.globalAlpha = 0.75; c.fillStyle = holo; c.fillRect(730, 420, 162, 112); c.globalAlpha = 1;
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.2;
    for (let i = 1; i < 9; i++) { c.beginPath(); c.arc(811, 476, i * 9, 0, 7); c.save(); c.clip(); c.restore(); c.stroke(); }
    c.restore();
    wearCard(c, 67, [0, h]);
}

// Un'impronta: creste curve attorno a un centro, interrotte dove il dito non ha toccato bene
function drawFingerprint(c, x, y, size, angle, strength, seed, smear = 0) {
    const w = Math.round(size), h = Math.round(size * 1.34), tile = document.createElement('canvas'), noise = cardNoise(seed);
    tile.width = w; tile.height = h;
    const g = tile.getContext('2d'), img = g.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const u = i / w * 2 - 1, v = j / h * 2 - 1, edge = Math.hypot(u, v) + (noise(i * 0.035, j * 0.035) - 0.5) * 0.35;
        if (edge > 1) continue;
        const bend = (noise(i * 0.022 + 9, j * 0.022) - 0.5) * 0.55, up = v + 0.12;
        const loop = up < 0 ? Math.hypot(u * 1.08, up * 0.92) : Math.hypot(u * 1.08, up * 0.34); // archi sopra, anse che scendono sotto
        const ridge = 0.5 + 0.5 * Math.sin((loop + bend * 0.32) * 74);
        const touch = Math.min(1, Math.max(0, noise(i * 0.06, j * 0.06 + 40) * 1.7 - 0.25)), pores = noise(i * 0.55, j * 0.55) * 0.5 + 0.6;
        const oil = 0.20 + 0.80 * Math.min(1, Math.max(0, (ridge - 0.38) * 2.6)), k = (j * w + i) * 4;
        img.data[k] = 238; img.data[k + 1] = 250; img.data[k + 2] = 240;
        img.data[k + 3] = 255 * strength * oil * touch * pores * Math.min(1, (1 - edge) * 3.4);
    }
    g.putImageData(img, 0, 0);
    c.save(); c.translate(x, y); c.rotate(angle);
    for (let i = smear; i >= 0; i--) { c.globalAlpha = i ? 0.10 : 1; c.drawImage(tile, -w / 2 + i * 7, -h / 2 + i * 2.5); } // dito trascinato
    c.restore();
}

function drawSmudges(c, back) {
    const { w, h } = CARD_ART;
    cardOutline(c); c.clip();
    // Aloni di unto, larghi e sfocati
    const halo = (x, y, rx, ry, a, k) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(rx, ry); const f = c.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, `rgba(235,250,238,${k})`); f.addColorStop(0.7, `rgba(235,250,238,${k * 0.6})`); f.addColorStop(1, 'rgba(235,250,238,0)'); c.fillStyle = f; c.fillRect(-1, -1, 2, 2); c.restore(); };
    if (back) {
        halo(w * 0.24, h * 0.78, 190, 120, 0.3, 0.13);
        drawFingerprint(c, w * 0.20, h * 0.76, 168, 0.5, 0.62, 5);
        drawFingerprint(c, w * 0.60, h * 0.80, 150, -0.35, 0.5, 8, 9);
        return;
    }
    halo(w * 0.80, h * 0.32, 230, 130, -0.4, 0.13);
    halo(w * 0.34, h * 0.86, 260, 80, 0.1, 0.10);
    drawFingerprint(c, w * 0.835, h * 0.40, 190, 0.42, 0.70, 3);
    drawFingerprint(c, w * 0.655, h * 0.27, 158, -0.18, 0.46, 12);
    drawFingerprint(c, w * 0.135, h * 0.80, 176, -0.62, 0.55, 21);
    drawFingerprint(c, w * 0.47, h * 0.80, 150, 0.9, 0.42, 30, 11);
}

// Disegna la carta una volta sola e collega l'inclinazione al mouse
function prepareCreditCard() {
    if (CARD_ART.ready) return;
    CARD_ART.ready = true;
    const card = document.getElementById('credit-card-visual'), wrapper = card.parentNode;
    const layer = (side, className, draw) => {
        const canvas = Object.assign(document.createElement('canvas'), { width: CARD_ART.w, height: CARD_ART.h, className });
        draw(canvas.getContext('2d'));
        side.prepend(canvas);
    };
    [['.card-front', drawCardFront, false], ['.card-back', drawCardBack, true]].forEach(([name, draw, back]) => {
        const side = card.querySelector(name);
        layer(side, 'card-smudges card-smudges-lit', c => drawSmudges(c, back));
        layer(side, 'card-smudges', c => c.drawImage(side.querySelector('canvas'), 0, 0));
        layer(side, 'card-plastic', draw);
    });
    if (reducedMotionQuery.matches) return;
    const light = (x, y) => {
        card.style.setProperty('--lx', `${x * 100}%`); card.style.setProperty('--ly', `${y * 100}%`);
        card.style.setProperty('--ry', `${(x - 0.5) * 22}deg`); card.style.setProperty('--rx', `${(0.5 - y) * 16}deg`);
    };
    wrapper.addEventListener('pointermove', e => {
        const box = wrapper.getBoundingClientRect();
        light((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
    });
    wrapper.addEventListener('pointerleave', () => ['--lx', '--ly', '--rx', '--ry'].forEach(name => card.style.removeProperty(name)));
}

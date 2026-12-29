// Murales originali dipinti sulle case: Cristo Redentore, esultanza, "GINGA", coppa.
// Ogni opera è disegnata su canvas, consumata e applicata alla parete.

// Curva morbida chiusa che passa vicino ai punti
function artBlob(g, color, pts) {
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length, s = mid(pts[n - 1], pts[0]);
    g.fillStyle = color;
    g.beginPath(); g.moveTo(...s);
    pts.forEach((p, i) => g.quadraticCurveTo(...p, ...mid(p, pts[(i + 1) % n])));
    g.fill();
}
function artPoly(g, color, pts) {
    g.fillStyle = color;
    g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.closePath(); g.fill();
}
// Arto: cerchi [x, y, raggio] uniti tra loro
function artLimb(g, color, joints) {
    g.fillStyle = color;
    joints.forEach(([x, y, r], i) => {
        g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        if (!i) return;
        const [px, py, pr] = joints[i - 1], a = Math.atan2(y - py, x - px) + Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
        artPoly(g, color, [[px + c * pr, py + s * pr], [x + c * r, y + s * r], [x - c * r, y - s * r], [px - c * pr, py - s * pr]]);
    });
}
// Piega: tratto sottile alle estremità e pieno al centro
function artFold(g, color, a, c, b, width) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * width, ny = (b[0] - a[0]) / l * width;
    g.fillStyle = color;
    g.beginPath(); g.moveTo(...a);
    g.quadraticCurveTo(c[0] + nx, c[1] + ny, ...b);
    g.quadraticCurveTo(c[0] - nx, c[1] - ny, ...a);
    g.fill();
}
// Pennellata larga a setole
function artBrush(g, color, pts, width, rnd) {
    g.strokeStyle = color; g.lineJoin = 'round'; g.lineCap = 'butt';
    for (let i = 0; i < 26; i++) {
        const o = (i / 25 - 0.5) * width, j = () => (rnd() - 0.5) * width * 0.16;
        g.globalAlpha = 0.55 + rnd() * 0.45;
        g.lineWidth = width / 26 * (1 + rnd() * 1.4);
        g.beginPath();
        pts.forEach(([x, y], k) => {
            const p = pts[Math.max(0, k - 1)], q = pts[Math.min(pts.length - 1, k + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
            const ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, end = k === 0 ? -j() : k === pts.length - 1 ? j() * 1.6 : 0;
            g.lineTo(x - uy * o + ux * end, y + ux * o + uy * end);
        });
        g.stroke();
    }
    g.globalAlpha = 1;
}
// Grana da stampa: spruzzi di colore a grappoli
function artGrain(g, w, h, colors, clusters, rnd) {
    for (let i = 0; i < clusters; i++) {
        const x = rnd() * w, y = rnd() * h, sx = w * (0.03 + rnd() * 0.08), sy = h * (0.03 + rnd() * 0.10);
        g.fillStyle = colors[Math.floor(rnd() * colors.length)];
        for (let k = 0; k < 90; k++) {
            const s = 1 + rnd() * 5;
            g.fillRect(x + (rnd() + rnd() - 1) * sx, y + (rnd() + rnd() - 1) * sy, s, s * (0.5 + rnd()));
        }
    }
}

const STREET_ART = {
    cristo: [900, 1254, (g, w, h, rnd) => {
        const cream = '#efe6cb', brown = '#62380f', gold = '#e6b91c';
        g.fillStyle = '#2b5f30'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 22; i++) {
            const a = i / 22 * Math.PI * 2 + 0.07, d = 0.075;
            artPoly(g, gold, [[450, 640], [450 + Math.cos(a - d) * 1500, 640 + Math.sin(a - d) * 1500], [450 + Math.cos(a + d) * 1500, 640 + Math.sin(a + d) * 1500]]);
        }
        g.fillStyle = gold; g.beginPath(); g.arc(450, 640, 345, 0, 7); g.fill();
        artPoly(g, '#c48f3c', [[0, 890], [110, 850], [240, 780], [330, 840], [480, 900], [640, 880], [720, 905], [900, 850], [900, h], [0, h]]);
        artPoly(g, '#97702a', [[0, 1060], [150, 1030], [330, 1010], [520, 1020], [700, 960], [860, 870], [900, 880], [900, h], [0, h]]);
        artPoly(g, '#7a5a1f', [[0, 1190], [200, 1160], [420, 1175], [650, 1140], [900, 1185], [900, h], [0, h]]);
        artPoly(g, '#5b3410', [[322, 1254], [322, 1165], [345, 1165], [345, 1105], [565, 1105], [565, 1165], [588, 1165], [588, 1254]]);
        const figure = (color, o) => {
            const at = pts => pts.map(([x, y]) => [x + o, y + o]);
            // Braccia e maniche aperte
            artPoly(g, color, at([[385, 515], [300, 522], [195, 540], [200, 575], [232, 612], [290, 622], [372, 600]]));
            artPoly(g, color, at([[515, 515], [600, 522], [705, 540], [700, 575], [668, 612], [610, 622], [528, 600]]));
            artBlob(g, color, at([[205, 540], [150, 528], [96, 534], [84, 545], [110, 552], [92, 562], [140, 568], [205, 572]]));
            artBlob(g, color, at([[695, 540], [750, 528], [804, 534], [816, 545], [790, 552], [808, 562], [760, 568], [695, 572]]));
            // Tunica a pieghe e mantello
            artPoly(g, color, at([[356, 820], [546, 860], [560, 1106], [346, 1106]]));
            artPoly(g, color, at([[378, 512], [522, 512], [548, 600], [556, 780], [566, 965], [540, 950], [470, 890], [356, 846], [360, 640], [352, 590]]));
            artBlob(g, color, at([[404, 470], [404, 400], [428, 372], [472, 372], [496, 400], [496, 470], [506, 530], [394, 530]]));
        };
        figure(brown, 12); figure(cream, 0);
        // Volto semplice, in ombra
        artBlob(g, '#e0d2ad', [[424, 410], [430, 392], [470, 392], [476, 410], [474, 452], [450, 484], [426, 452]]);
        artFold(g, brown, [427, 421], [437, 415], [447, 422], 5); artFold(g, brown, [453, 422], [463, 415], [473, 421], 5);
        artFold(g, brown, [450, 424], [456, 440], [449, 450], 4); artFold(g, brown, [436, 460], [450, 455], [464, 460], 5);
        artBlob(g, brown, [[436, 468], [450, 464], [464, 468], [450, 488]]);
        artFold(g, brown, [420, 392], [408, 440], [414, 512], 5); artFold(g, brown, [480, 392], [492, 440], [486, 512], 5);
        // Pieghe della tunica
        for (let i = 0; i < 12; i++) {
            const x = 362 + i * 16.5;
            artPoly(g, brown, [[x, 862 + i * 7], [x + 5, 864 + i * 7], [x + 4 + (i - 6) * 0.9, 1104], [x - 3 + (i - 6) * 0.9, 1104]]);
        }
        [[[384, 530], [440, 600], [520, 560], 7], [[366, 620], [430, 700], [520, 660], 8], [[362, 700], [430, 800], [500, 840], 9], [[372, 780], [430, 840], [500, 880], 7],
            [[498, 520], [504, 700], [512, 900], 5], [[526, 540], [538, 720], [548, 930], 5], [[420, 640], [440, 740], [486, 800], 6],
            [[370, 530], [300, 560], [232, 604], 8], [[374, 565], [320, 590], [268, 616], 7], [[330, 528], [280, 545], [214, 566], 5],
            [[530, 530], [600, 560], [668, 604], 8], [[526, 565], [580, 590], [632, 616], 7], [[570, 528], [620, 545], [686, 566], 5],
            [[356, 846], [460, 870], [562, 962], 6]].forEach(f => artFold(g, brown, ...f));
        artGrain(g, w, h, [gold, '#2b5f30', cream], 46, rnd);
    }],

    esultanza: [1000, 980, (g, w, h, rnd) => {
        const skin = '#6e2f22', lit = '#e98a5c', yellow = '#ffd51f', green = '#23803f', blue = '#5fa6df', white = '#fff8e6';
        const sky = g.createLinearGradient(0, 0, 0, 520);
        sky.addColorStop(0, '#f67d5c'); sky.addColorStop(1, '#fbc22a');
        g.fillStyle = sky; g.fillRect(0, 0, w, h);
        // Raggi ondulati
        for (let i = 0; i < 9; i++) {
            const a = Math.PI + (i + 0.5) / 9 * Math.PI, L = [], R = [];
            for (let k = 0; k <= 8; k++) {
                const d = 60 + k * 105, wob = Math.sin(k * 1.5 + i) * 0.028;
                L.push([500 + Math.cos(a - 0.07 + wob) * d, 500 + Math.sin(a - 0.07 + wob) * d]);
                R.unshift([500 + Math.cos(a + 0.07 + wob) * d, 500 + Math.sin(a + 0.07 + wob) * d]);
            }
            artPoly(g, 'rgba(255,214,120,0.38)', [...L, ...R]);
        }
        // Stadio con la folla
        const tier = (y, height) => {
            g.fillStyle = green; g.fillRect(0, y - 26, w, 30);
            g.fillStyle = '#f3734f'; g.fillRect(0, y, w, height);
            for (let i = 0; i < 620; i++) {
                g.fillStyle = [yellow, yellow, white, '#fda43a', green][Math.floor(rnd() * 4.3)];
                g.beginPath(); g.ellipse(rnd() * w, y + rnd() * height, 5 + rnd() * 10, 5 + rnd() * 9, rnd() * 3, 0, 7); g.fill();
            }
            g.fillStyle = white; g.fillRect(0, y - 40, w, 16);
        };
        tier(450, 150); tier(640, 130);
        [70, 200, 800, 930].forEach(x => { g.fillStyle = white; g.fillRect(x, 340, 5, 72); artPoly(g, white, [[x + 5, 342], [x + 48, 352], [x + 40, 362], [x + 46, 376], [x + 5, 372]]); });
        [[70, 500, 150, 78], [740, 665, 190, 92]].forEach(([x, y, a, b]) => {
            g.fillStyle = green; g.fillRect(x, y, a, b);
            artPoly(g, yellow, [[x + a / 2, y + 6], [x + a - 10, y + b / 2], [x + a / 2, y + b - 6], [x + 10, y + b / 2]]);
            g.fillStyle = '#2d5fb0'; g.beginPath(); g.arc(x + a / 2, y + b / 2, b * 0.25, 0, 7); g.fill();
        });
        g.fillStyle = white; g.fillRect(0, 768, w, 34);
        g.fillStyle = yellow; g.fillRect(0, 802, w, h - 802);
        g.strokeStyle = white; g.lineWidth = 14; g.beginPath(); g.ellipse(840, 1010, 420, 130, 0, 0, 7); g.stroke();
        artBlob(g, green, [[330, 935], [470, 915], [640, 925], [720, 940], [560, 958], [400, 955]]);
        // Giocatore di spalle che salta con il pugno alzato
        const player = (o, only) => {
            const limb = (c, j) => artLimb(g, only || c, j.map(([x, y, r]) => [x, y, r + o])), poly = (c, p) => {
                if (only) { g.strokeStyle = only; g.lineWidth = o * 2; g.lineJoin = 'round'; g.beginPath(); p.forEach(q => g.lineTo(...q)); g.closePath(); g.stroke(); }
                artPoly(g, only || c, p);
            };
            limb(skin, [[468, 590, 46], [392, 690, 36], [372, 706, 32]]);                       // gamba piegata
            limb(white, [[372, 712, 30], [455, 800, 25]]); limb(skin, [[462, 806, 23], [500, 770, 19]]);
            limb(skin, [[545, 590, 47], [606, 712, 36]]);                                        // gamba tesa
            limb(white, [[608, 722, 33], [598, 850, 24]]); limb(skin, [[598, 868, 23], [650, 892, 17]]);
            limb(skin, [[432, 372, 34], [346, 440, 27], [286, 360, 22], [280, 340, 25]]);        // braccio largo
            limb(skin, [[575, 356, 34], [668, 268, 28], [650, 150, 23], [648, 118, 33]]);        // pugno alzato
            limb(yellow, [[440, 362, 44], [388, 408, 39]]); limb(yellow, [[566, 352, 44], [622, 300, 38]]);
            poly(blue, [[428, 540], [578, 534], [612, 640], [512, 660], [498, 624], [470, 662], [396, 640]]);
            poly(yellow, [[446, 318], [560, 312], [606, 372], [588, 560], [424, 566], [402, 380]]);
            limb(skin, [[502, 318, 30], [500, 262, 48], [500, 236, 46]]);
        };
        player(9, white); player(0);
        // Luci, ombre e dettagli
        artBlob(g, '#2b1511', [[452, 262], [450, 205], [500, 182], [550, 205], [549, 262], [500, 280]]);
        g.strokeStyle = green; g.lineWidth = 13; g.beginPath(); g.arc(502, 296, 42, 0.25, Math.PI - 0.25); g.stroke();
        artPoly(g, green, [[352, 402], [420, 456], [428, 444], [362, 390]]); artPoly(g, green, [[588, 262], [654, 330], [662, 320], [598, 252]]);
        [[[425, 400], [470, 470], [440, 555], 13], [[585, 390], [548, 470], [580, 550], 12], [[430, 565], [430, 610], [404, 638], 9]].forEach(f => artFold(g, '#f0a01c', ...f));
        [[[680, 262], [668, 210], [664, 165], 7], [[350, 420], [320, 392], [300, 366], 6], [[620, 640], [634, 680], [626, 712], 8], [[480, 640], [430, 680], [394, 704], 7], [[628, 100], [645, 92], [668, 104], 6]].forEach(f => artFold(g, lit, ...f));
        g.fillStyle = green; g.font = "900 176px 'Outfit', Arial Black, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('10', 503, 452);
        [[372, 712], [608, 726]].forEach(([x, y]) => { g.fillStyle = green; g.fillRect(x - 32, y - 2, 64, 13); });
    }],

    ginga: [1400, 904, (g, w, h, rnd) => {
        const cream = '#ece0c6', dark = '#2e1d2e', blue = '#2446b8', green = '#279a4c', field = '#eda22b';
        g.fillStyle = '#dccdb0'; g.fillRect(0, 0, w, h);
        artBrush(g, field, [[40, h / 2], [w - 40, h / 2]], h - 90, rnd);
        g.fillStyle = field; g.fillRect(56, 60, w - 112, h - 120);
        for (let i = 0; i < 70; i++) {
            const x = 90 + rnd() * (w - 180), y = 90 + rnd() * (h - 180), s = 22 + rnd() * 34;
            artBlob(g, '#e08a1d', Array.from({ length: 6 }, (_, k) => [x + Math.cos(k * 1.05) * s * (0.6 + rnd() * 0.8), y + Math.sin(k * 1.05) * s * (0.5 + rnd() * 0.6)]));
        }
        // Linee del campo
        [[[60, 200], [250, 200], [250, 700], [60, 700]], [[1340, 200], [1150, 200], [1150, 700], [1340, 700]], [[700, 70], [700, 834]]].forEach(p => artBrush(g, cream, p, 26, rnd));
        artBrush(g, cream, Array.from({ length: 25 }, (_, k) => [700 + Math.cos(k / 24 * 6.283) * 170, 452 + Math.sin(k / 24 * 6.283) * 170]), 24, rnd);
        // Giocatore in dribbling, forme allungate
        artLimb(g, dark, [[905, 255, 40], [1040, 330, 34], [1175, 262, 24], [1215, 236, 22]]);
        artLimb(g, dark, [[655, 500, 74], [455, 590, 58], [390, 610, 50]]);
        artLimb(g, blue, [[400, 606, 50], [205, 500, 32]]); artLimb(g, green, [[392, 602, 51], [362, 586, 50]]);
        artBlob(g, dark, [[215, 520], [180, 520], [120, 420], [138, 396], [176, 430], [222, 470]]);
        artLimb(g, dark, [[735, 505, 78], [960, 575, 58], [1000, 600, 52]]);
        artLimb(g, blue, [[995, 598, 52], [1130, 760, 31]]); artLimb(g, green, [[1000, 604, 53], [1020, 630, 51]]);
        artBlob(g, dark, [[1105, 760], [1150, 742], [1240, 790], [1262, 818], [1200, 826], [1100, 812]]);
        artPoly(g, '#b9aca4', [[610, 415], [805, 400], [850, 590], [735, 610], [700, 545], [640, 612], [540, 560]]);
        artPoly(g, blue, [[790, 405], [806, 402], [851, 590], [828, 594]]);
        artPoly(g, blue, [[742, 190], [905, 175], [945, 290], [815, 440], [600, 440], [640, 330]]);
        artLimb(g, green, [[900, 232, 52], [978, 288, 46]]); artLimb(g, green, [[745, 238, 52], [660, 290, 46]]);
        artLimb(g, dark, [[640, 302, 36], [530, 372, 30], [430, 300, 22], [408, 270, 20]]);
        artLimb(g, dark, [[838, 190, 28], [856, 122, 45], [862, 98, 44]]);
        for (let i = 0; i < 46; i++) {
            const side = i % 2, t = rnd(), x = (side ? 900 + 78 * t : 745 - 85 * t) + (rnd() - 0.5) * 70, y = (side ? 232 + 56 * t : 238 + 52 * t) + (rnd() - 0.5) * 66;
            artBlob(g, blue, Array.from({ length: 5 }, (_, k) => [x + Math.cos(k * 1.257) * (4 + rnd() * 8), y + Math.sin(k * 1.257) * (3 + rnd() * 6)]));
        }
        [[[870, 260], [800, 330], [700, 425], 9], [[800, 240], [740, 330], [650, 420], 8], [[900, 310], [860, 360], [810, 420], 7]].forEach(f => artFold(g, '#16308a', ...f));
        // Pallone
        g.fillStyle = cream; g.beginPath(); g.arc(1275, 740, 44, 0, 7); g.fill();
        [[1275, 740, 15], [1248, 712, 9], [1305, 718, 9], [1262, 772, 9], [1300, 766, 9]].forEach(([x, y, r]) => artPoly(g, dark, Array.from({ length: 5 }, (_, k) => [x + Math.cos(k * 1.257) * r, y + Math.sin(k * 1.257) * r])));
        // Scritta a pennello
        const letters = {
            G: [[[92, 22], [55, 4], [14, 34], [8, 90], [36, 134], [80, 126], [92, 82]], [[54, 80], [98, 80]]], I: [[[30, 0], [30, 138]]],
            N: [[[12, 138], [14, 2]], [[14, 4], [84, 134]], [[86, 138], [86, 0]]], A: [[[6, 138], [50, 0]], [[50, 0], [94, 138]], [[24, 92], [80, 92]]]
        };
        let x = 190;
        [...'GINGA'].forEach(c => {
            letters[c].forEach(p => artBrush(g, cream, p.map(([a, b]) => [x + a * 1.55, 560 + b * 1.55]), 40, rnd));
            x += c === 'I' ? 118 : 196;
        });
        g.fillStyle = cream; g.font = "700 30px 'Outfit', Arial, sans-serif"; g.textAlign = 'center';
        [[100, -1], [1300, 1]].forEach(([px, s]) => { g.save(); g.translate(px, 452); g.rotate(s * Math.PI / 2); g.fillText('A L E G R I A   D O   P O V O   ★ ★ ★ ★ ★', 0, 10, 440); g.restore(); });
        artGrain(g, w, h, ['rgba(236,224,198,0.7)', 'rgba(200,120,20,0.6)'], 34, rnd);
    }],

    coppa: [900, 1136, (g, w, h, rnd) => {
        const line = '#5c3a10', gold = '#f0ad22', skin = '#8a5538', shade = '#5f3524';
        artPoly(g, '#59b9ea', [[24, 40], [300, 22], [620, 34], [872, 18], [884, 420], [872, 800], [886, 1112], [560, 1100], [260, 1118], [20, 1104], [32, 700], [16, 330]]);
        for (let i = 0; i < 16; i++) { // raggi a pennello dietro la coppa
            const a = i / 16 * 6.283 + 0.2;
            artBrush(g, 'rgba(255,255,255,0.33)', [[450 + Math.cos(a) * 270, 330 + Math.sin(a) * 270], [450 + Math.cos(a) * (350 + (i % 2) * 60), 330 + Math.sin(a) * (350 + (i % 2) * 60)]], 24, rnd);
        }
        const cup = [[330, 330], [318, 420], [372, 520], [398, 640], [392, 740], [512, 740], [506, 640], [534, 520], [586, 420], [572, 330]];
        const outline = (o, color) => {
            artLimb(g, color, [[610, 1150, 74 + o], [560, 880, 58 + o], [520, 720, 52 + o]]);
            artLimb(g, color, [[270, 1150, 78 + o], [330, 880, 60 + o], [385, 700, 56 + o]]);
            g.fillStyle = color; g.beginPath(); g.arc(450, 270, 158 + o, 0, 7); g.fill();
            g.strokeStyle = color; g.lineWidth = o * 2; g.beginPath(); cup.forEach(p => g.lineTo(...p)); g.closePath(); g.stroke();
        };
        outline(20, '#fdf6e4'); outline(8, line);
        artLimb(g, shade, [[610, 1150, 74], [560, 880, 58], [520, 720, 52]]);
        // Base a fasce verdi e gialle
        [['#1f8a3f', 0], ['#ffd51f', 1], ['#1f8a3f', 2]].forEach(([c, i]) => artPoly(g, c, [[390 - i * 14, 740 + i * 42], [514 + i * 14, 740 + i * 42], [528 + i * 14, 782 + i * 42], [376 - i * 14, 782 + i * 42]]));
        artBlob(g, gold, cup);
        artPoly(g, gold, cup);
        g.fillStyle = gold; g.beginPath(); g.arc(450, 270, 156, 0, 7); g.fill();
        artBlob(g, '#ffd766', [[340, 220], [380, 150], [450, 124], [420, 170], [372, 230], [350, 290]]);
        artBlob(g, '#c9820f', [[596, 230], [600, 320], [540, 400], [520, 520], [500, 640], [540, 520], [590, 420], [612, 310]]);
        // Spicchi del pallone e nastri che salgono
        g.strokeStyle = line; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round';
        [[[400, 235], [450, 200], [500, 235], [482, 290], [418, 290], [400, 235]], [[450, 200], [450, 116]], [[500, 235], [592, 212]], [[482, 290], [520, 350]], [[418, 290], [376, 352]], [[400, 235], [306, 214]],
            [[326, 372], [400, 430], [440, 560], [430, 700]], [[576, 372], [500, 420], [470, 540], [474, 700]], [[360, 440], [404, 540], [412, 660]]].forEach(p => {
            g.beginPath(); g.moveTo(...p[0]); p.slice(1).forEach(q => g.lineTo(...q)); g.stroke();
        });
        // Mano in primo piano
        artLimb(g, skin, [[270, 1150, 78], [330, 880, 60], [378, 706, 56]]);
        [[0, 640], [1, 684], [2, 726], [3, 764]].forEach(([i, y]) => {
            artLimb(g, line, [[392, y + 6, 27], [470, y - 6, 25], [528 - i * 6, y + 2, 21]]);
            artLimb(g, skin, [[392, y + 6, 22], [470, y - 6, 20], [526 - i * 6, y + 2, 16]]);
            artFold(g, '#c58a63', [400, y - 6], [450, y - 18], [500, y - 12], 4);
        });
        artLimb(g, line, [[352, 690, 33], [372, 606, 25]]); artLimb(g, skin, [[352, 694, 28], [372, 608, 20]]);
        artFold(g, shade, [330, 1130], [372, 960], [400, 800], 16); artFold(g, '#c58a63', [226, 1120], [270, 960], [312, 800], 9);
        // Braccialetti e colature di vernice
        [['#1f8a3f', 930], ['#ffd51f', 952], ['#2d5fb0', 974]].forEach(([c, y]) => { g.strokeStyle = c; g.lineWidth = 15; g.beginPath(); g.moveTo(252 - (y - 930) * 0.2, y - 14); g.lineTo(384 - (y - 930) * 0.2, y + 18); g.stroke(); });
        for (let i = 0; i < 12; i++) { const x = 60 + rnd() * 780; g.strokeStyle = '#59b9ea'; g.lineWidth = 4 + rnd() * 6; g.beginPath(); g.moveTo(x, 1095); g.lineTo(x, 1110 + rnd() * 26); g.stroke(); }
    }]
};

// [opera, centro sulla parete, normale, larghezza in metri, vernice consumata]
const STREET_ART_SPOTS = [
    ['cristo', [7.6, -1.46, 2.58], [0, 0, 1], 1.22, 1500],
    ['ginga', [6.59, -1.68, 1.42], [-1, 0, 0], 1.74, 1500],
    ['coppa', [7.47, 1.80, -1.36], [0, 0, 1], 0.94, 1300],
    ['esultanza', [3.14, -1.63, -4.17], [-0.03, 0, 1], 0.88, 900]
];

function createStreetArt() {
    return STREET_ART_SPOTS.map(([name, at, normal, width, wear], i) => {
        const [w, h, draw] = STREET_ART[name], n = new THREE.Vector3(...normal).normalize();
        const map = festaCanvas(w, h, (g, cw, ch) => {
            const rnd = sceneryRandom(120 + i * 17);
            draw(g, cw, ch, rnd);
            // Velo di polvere, poi vernice saltata a chiazze
            g.globalCompositeOperation = 'source-atop';
            g.fillStyle = 'rgba(92,74,52,0.13)'; g.fillRect(0, 0, cw, ch);
            g.globalCompositeOperation = 'destination-out';
            g.fillStyle = '#000';
            for (let k = 0; k < 34; k++) {
                const onX = rnd() < 0.5, x = onX ? rnd() * cw : (rnd() < 0.5 ? 0 : cw), y = onX ? (rnd() < 0.3 ? 0 : ch) : rnd() * ch, s = 8 + rnd() * rnd() * 46;
                for (let j = 0; j < 8; j++) {
                    g.globalAlpha = 0.6 + rnd() * 0.4;
                    g.beginPath(); g.ellipse(x + (rnd() - 0.5) * s * 2, y + (rnd() - 0.5) * s * 1.6, s * (0.2 + rnd() * 0.5), s * (0.15 + rnd() * 0.4), rnd() * 3, 0, 7); g.fill();
                }
            }
            g.globalAlpha = 1;
            g.globalCompositeOperation = 'source-over';
            wearPaint(g, cw, ch, wear);
        });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, width * h / w), new THREE.MeshLambertMaterial({
            map, color: 0x9a9a9a, transparent: true, opacity: 0.92, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
        }));
        mesh.position.set(...at).addScaledVector(n, 0.03);
        mesh.lookAt(mesh.position.clone().add(n));
        mesh.receiveShadow = true;
        mesh.name = 'murale-' + name;
        return mesh;
    });
}

// Il bambino davanti alla bandiera: riempie la facciata verde e prosegue attorno all'angolo.
// La tela è la parete srotolata: parete rientrante, fianco, facciata (misure in metri).
const CHILD_MURAL = { left: -4.86, corner: -2.93, right: -0.87, backZ: -4.703, frontZ: -3.692, bottom: 0.55, top: 2.32, rib: 0.21 };

function createChildMural() {
    const photo = favelaTextures.murale_bambino, M = CHILD_MURAL;
    if (!photo) return [];
    const back = M.corner - M.left, side = M.frontZ - M.backZ, front = M.right - M.corner;
    const total = back + side + front, height = M.top - M.bottom, w = 2048, h = Math.round(w * height / total), px = w / total;
    const map = festaCanvas(w, h, g => {
        const rnd = sceneryRandom(77), start = (back + side) * px;
        g.fillStyle = '#1d5a45'; g.fillRect(0, 0, w, h);
        // Il rombo giallo della bandiera finisce a punta sul fianco
        artPoly(g, '#d69a32', [[start + 4, h * 0.02], [start + 4, h * 0.94], [start - side * px * 0.92, h * 0.5]]);
        // Scarabocchi, schizzi e colature nello stile dell'opera
        const inks = ['#3f9c86', '#d8c670', '#2b57b8', '#5fb59a', '#1b2f7c', '#8d5a2a'];
        g.lineCap = g.lineJoin = 'round';
        for (let i = 0; i < 74; i++) {
            const color = inks[Math.floor(rnd() * inks.length)];
            let x = rnd() * start, y = rnd() * h;
            g.strokeStyle = g.fillStyle = color;
            g.globalAlpha = 0.75 + rnd() * 0.25;
            g.lineWidth = 1.5 + rnd() * 3;
            g.beginPath(); g.moveTo(x, y);
            const turn = rnd() * 6.3, zig = rnd() < 0.6;
            for (let k = 0; k < 5 + rnd() * 9; k++) {
                const a = turn + (zig ? (k % 2 ? 1.2 : -1.1) : k * 0.6), s = 10 + rnd() * 34;
                x += Math.cos(a) * s; y += Math.sin(a) * s;
                if (zig) g.lineTo(x, y); else g.quadraticCurveTo(x + rnd() * 20, y - rnd() * 20, x, y);
            }
            g.stroke();
            if (i % 2) {
                g.beginPath(); g.ellipse(x, y, 6 + rnd() * 13, 6 + rnd() * 11, rnd() * 3, 0, 7); g.fill();
                g.fillRect(x - 1.5, y, 3, 14 + rnd() * 34);
            }
        }
        g.globalAlpha = 1;
        g.drawImage(photo.image, start, 0, w - start, h);
        // Doghe della lamiera sotto la vernice
        const rib = M.rib * px;
        for (let y = 0; y < h; y += rib) {
            const shade = g.createLinearGradient(0, y, 0, y + rib);
            shade.addColorStop(0, 'rgba(0,0,0,0.42)'); shade.addColorStop(0.14, 'rgba(0,0,0,0.05)');
            shade.addColorStop(0.4, 'rgba(255,255,255,0.09)'); shade.addColorStop(1, 'rgba(0,0,0,0.14)');
            g.fillStyle = shade; g.fillRect(0, y, w, rib);
        }
        // Polvere e ruggine che scendono dal tetto e salgono dal basso
        [[0, h * 0.22], [h, h * 0.8]].forEach(([from, to]) => {
            const dirt = g.createLinearGradient(0, from, 0, to);
            dirt.addColorStop(0, 'rgba(70,48,28,0.38)'); dirt.addColorStop(1, 'rgba(70,48,28,0)');
            g.fillStyle = dirt; g.fillRect(0, 0, w, h);
        });
        for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(74,44,22,${0.08 + rnd() * 0.16})`; g.fillRect(rnd() * w, 0, 2 + rnd() * 5, h * (0.08 + rnd() * 0.3)); }
    });
    // Tre pannelli: [x, z, posizione sulla tela, altezza del bordo sotto il tetto]
    const slope = x => 2.095 + 0.17 * (x + 4.3), geo = new THREE.BufferGeometry(), position = [], normal = [], uv = [];
    const panel = (a, b, n) => {
        const corner = ([x, z, u, top], high) => { const y = high ? top : M.bottom; position.push(x, y, z); normal.push(...n); uv.push(u / total, (y - M.bottom) / height); };
        [[a, 0], [b, 0], [b, 1], [a, 0], [b, 1], [a, 1]].forEach(([p, high]) => corner(p, high));
    };
    panel([M.left, M.backZ, 0, slope(M.left)], [M.corner, M.backZ, back, slope(M.corner) - 0.02], [0, 0, 1]);
    panel([M.corner - 0.008, M.backZ, back, slope(M.corner) - 0.02], [M.corner - 0.008, M.frontZ, back + side, M.top - 0.02], [-1, 0, 0]);
    panel([M.corner - 0.008, M.frontZ, back + side, M.top - 0.02], [M.right, M.frontZ, total, M.top], [0, 0, 1]);
    geo.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map, color: 0x8c8c8c, side: THREE.DoubleSide }));
    map.anisotropy = 8;
    mesh.receiveShadow = true;
    mesh.name = 'murale-bambino';
    return [mesh];
}

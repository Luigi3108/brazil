// Sfondo della favela: strada sotto le case, collina con altre case e cielo.
// Chiude i vuoti del modello originale, dove prima si vedeva lo sfondo.

// Colore dell'orizzonte: usato anche per la foschia
const FAVELA_HORIZON = 0xbde6fa;

const SCENERY = {
    streetY: -4.47,          // quota della strada attorno al campo
    center: { x: 0, z: -3 }, // centro del quartiere
    flatRadius: 17,          // zona piana occupata dalle case del modello
    size: 95                 // estensione del terreno
};

// Generatore casuale con seme fisso: la collina è identica a ogni visita
function sceneryRandom(seed) {
    return () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
    };
}

function hillHeight(x, z) {
    const dx = x - SCENERY.center.x, dz = z - SCENERY.center.z;
    const d = Math.max(0, Math.hypot(dx, dz) - SCENERY.flatRadius);
    const angle = Math.atan2(dz, dx);
    // Più alta a sinistra e dietro, più bassa alle spalle della camera
    const side = 0.31 + 0.05 * Math.sin(angle * 3 + 1.2) - 0.05 * Math.cos(angle);
    const front = THREE.MathUtils.smoothstep(z, 8, 30);
    const bumps = Math.sin(x * 0.21) * Math.cos(z * 0.17) * Math.min(1, d / 12);
    return SCENERY.streetY + Math.min(d, 60) * side * (1 - 0.6 * front) + bumps;
}

function createSceneryBuffer() {
    return { position: [], normal: [], uv: [], color: [] };
}

function pushTriangle(buf, pts, normal, uvs, colors) {
    pts.forEach((p, i) => {
        buf.position.push(p[0], p[1], p[2]);
        buf.normal.push(normal[0], normal[1], normal[2]);
        buf.uv.push(uvs[i][0], uvs[i][1]);
        buf.color.push(colors[i][0], colors[i][1], colors[i][2]);
    });
}

function pushQuad(buf, p, normal, uv, colors) {
    pushTriangle(buf, [p[0], p[1], p[2]], normal, [uv[0], uv[1], uv[2]], [colors[0], colors[1], colors[2]]);
    pushTriangle(buf, [p[0], p[2], p[3]], normal, [uv[0], uv[2], uv[3]], [colors[0], colors[2], colors[3]]);
}

function sceneryMesh(buf, textureName, name) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(buf.position, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(buf.normal, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(buf.uv, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(buf.color, 3));
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({
        map: (textureName && favelaTextures[textureName]) || null,
        vertexColors: true,
        side: THREE.DoubleSide
    }));
    mesh.name = mesh.material.name = name;
    return mesh;
}

// Strada e terreno, con l'apertura per il campo
function createTerrain() {
    const p = FAVELA_PITCH;
    const lines = (cuts) => {
        const set = new Set(cuts);
        for (let i = -SCENERY.size; i <= SCENERY.size; i += Math.abs(i) < 30 ? 2.5 : 5) set.add(i);
        return [...set].sort((a, b) => a - b);
    };
    const xs = lines([p.minX, p.maxX]), zs = lines([p.minZ, p.maxZ]);
    const buf = createSceneryBuffer();
    const a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();

    const point = (x, z) => [x, hillHeight(x, z), z];
    const color = (x, z) => {
        const d = Math.hypot(x - SCENERY.center.x, z - SCENERY.center.z);
        const k = THREE.MathUtils.smoothstep(d, 17, 26);
        const patch = 0.5 + 0.5 * Math.sin(x * 0.7 + Math.cos(z * 0.5) * 2);
        // Cemento in strada, terra e vegetazione sulla collina
        return [0.33 + k * (-0.08 - 0.10 * patch), 0.31 + k * (-0.05), 0.275 + k * (-0.13)];
    };
    const tri = (q) => {
        a.set(q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]);
        b.set(q[2][0] - q[0][0], q[2][1] - q[0][1], q[2][2] - q[0][2]);
        n.crossVectors(a, b).normalize();
        if (n.y < 0) n.negate();
        pushTriangle(buf, q, [n.x, n.y, n.z], q.map(v => [v[0] / 5, v[2] / 5]), q.map(v => color(v[0], v[2])));
    };

    for (let i = 0; i < xs.length - 1; i++) {
        for (let j = 0; j < zs.length - 1; j++) {
            const mx = (xs[i] + xs[i + 1]) / 2, mz = (zs[j] + zs[j + 1]) / 2;
            if (mx > p.minX && mx < p.maxX && mz > p.minZ && mz < p.maxZ) continue;
            const q = [point(xs[i], zs[j]), point(xs[i], zs[j + 1]), point(xs[i + 1], zs[j + 1]), point(xs[i + 1], zs[j])];
            tri([q[0], q[1], q[2]]);
            tri([q[0], q[2], q[3]]);
        }
    }
    // Angolo smussato del campo
    tri([point(p.minX, p.minZ), point(p.minX, 1.1), point(-4.2, p.minZ)]);

    const mesh = sceneryMesh(buf, 'strada', 'sfondo-strada');
    mesh.receiveShadow = true;
    return mesh;
}

// ---------------------------------------------------------------------------
// Case di sfondo: ogni piano ha materiale, misura e posizione propri
// ---------------------------------------------------------------------------
const HOUSE_COLORS = {
    brick: [0.46, 0.37, 0.31],
    slab: [0.40, 0.38, 0.345],
    plaster: [
        [0.52, 0.42, 0.20], [0.23, 0.37, 0.37], [0.47, 0.29, 0.28], [0.50, 0.33, 0.20],
        [0.27, 0.38, 0.27], [0.28, 0.36, 0.45], [0.56, 0.54, 0.49], [0.50, 0.47, 0.42]
    ],
    sheet: [[0.42, 0.41, 0.39], [0.40, 0.30, 0.24], [0.32, 0.39, 0.47], [0.36, 0.43, 0.33]],
    cloth: [[0.55, 0.12, 0.10], [0.62, 0.60, 0.55], [0.60, 0.48, 0.10], [0.12, 0.25, 0.48], [0.14, 0.38, 0.22]]
};

// Sistema locale di una casa: x = larghezza, z = profondità (verso il campo)
function houseFrame(x, z, turn) {
    const cos = Math.cos(turn), sin = Math.sin(turn);
    return {
        at: (lx, y, lz) => [x + lx * cos + lz * sin, y, z - lx * sin + lz * cos],
        dir: (lx, ly, lz) => [lx * cos + lz * sin, ly, -lx * sin + lz * cos]
    };
}

const scaleColor = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

// Parallelepipedo con texture in scala reale. low = quanto è scura la base
function pushBox(buf, f, x0, x1, y0, y1, z0, z1, color, tile, low = 0.8) {
    const dark = scaleColor(color, low), u0 = (x0 * 7.3 + y0) % 1;
    const wall = (ax, az, bx, bz, nx, nz) => {
        const len = Math.hypot(bx - ax, bz - az) / tile[0], hgt = (y1 - y0) / tile[1];
        pushQuad(buf, [f.at(ax, y0, az), f.at(bx, y0, bz), f.at(bx, y1, bz), f.at(ax, y1, az)], f.dir(nx, 0, nz),
            [[u0, 0], [u0 + len, 0], [u0 + len, hgt], [u0, hgt]], [dark, dark, color, color]);
    };
    wall(x0, z1, x1, z1, 0, 1);
    wall(x1, z1, x1, z0, 1, 0);
    wall(x0, z0, x0, z1, -1, 0);
    wall(x1, z0, x0, z0, 0, -1);
    const w = (x1 - x0) / tile[0], d = (z1 - z0) / tile[0];
    pushQuad(buf, [f.at(x0, y1, z1), f.at(x1, y1, z1), f.at(x1, y1, z0), f.at(x0, y1, z0)], [0, 1, 0],
        [[0, 0], [w, 0], [w, d], [0, d]], [color, color, color, color]);
}

// Finestra presa dall'atlante textures/finestre.webp (fila in alto: 4 finestre complete)
function pushWindow(buf, f, side, cx, cy, w, h, plane, cell) {
    const u0 = cell / 4 + 0.002, u1 = (cell + 1) / 4 - 0.002, c = [0.52, 0.52, 0.52];
    const p = side === 'front'
        ? [[cx - w / 2, plane], [cx + w / 2, plane]]
        : side === 'right' ? [[plane, cx + w / 2], [plane, cx - w / 2]] : [[plane, cx - w / 2], [plane, cx + w / 2]];
    const n = side === 'front' ? f.dir(0, 0, 1) : f.dir(side === 'right' ? 1 : -1, 0, 0);
    pushQuad(buf, [f.at(p[0][0], cy - h / 2, p[0][1]), f.at(p[1][0], cy - h / 2, p[1][1]), f.at(p[1][0], cy + h / 2, p[1][1]), f.at(p[0][0], cy + h / 2, p[0][1])],
        n, [[u0, 0.502], [u1, 0.502], [u1, 0.998], [u0, 0.998]], [c, c, c, c]);
}

// Lamiera inclinata con spessore visibile
function pushSheet(buf, f, x0, x1, zBack, zFront, yBack, yFront, color) {
    const len = Math.hypot(zFront - zBack, yFront - yBack), n = f.dir(0, (zFront - zBack) / len, (yBack - yFront) / len);
    const w = (x1 - x0) / 1.5, l = len / 1.5, dark = scaleColor(color, 0.45);
    pushQuad(buf, [f.at(x0, yFront, zFront), f.at(x1, yFront, zFront), f.at(x1, yBack, zBack), f.at(x0, yBack, zBack)], n,
        [[0, 0], [w, 0], [w, l], [0, l]], [color, color, color, color]);
    pushQuad(buf, [f.at(x0, yFront - 0.07, zFront), f.at(x1, yFront - 0.07, zFront), f.at(x1, yFront, zFront), f.at(x0, yFront, zFront)], f.dir(0, 0, 1),
        [[0, 0], [w, 0], [w, 0.05], [0, 0.05]], [dark, dark, dark, dark]);
}

function pushTank(buf, f, cx, y, cz) {
    const blue = [0.09, 0.19, 0.36], dark = scaleColor(blue, 0.6), R = 0.5, sides = 10, yt = y + 0.8;
    for (let k = 0; k < sides; k++) {
        const a0 = k / sides * Math.PI * 2, a1 = (k + 1) / sides * Math.PI * 2, am = (a0 + a1) / 2;
        const p = (a, r, yy) => f.at(cx + Math.cos(a) * r, yy, cz + Math.sin(a) * r);
        const uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
        pushQuad(buf, [p(a0, R * 0.86, y), p(a1, R * 0.86, y), p(a1, R, yt), p(a0, R, yt)], f.dir(Math.cos(am), 0, Math.sin(am)), uv, [dark, dark, blue, blue]);
        pushTriangle(buf, [p(a0, R * 1.06, yt), p(a1, R * 1.06, yt), f.at(cx, yt + 0.2, cz)], f.dir(Math.cos(am) * 0.4, 0.9, Math.sin(am) * 0.4), uv, [blue, blue, blue]);
    }
}

function pushHouse(bufs, rnd, x, z, turn, floors, groundY, detail) {
    const f = houseFrame(x, z, turn), C = HOUSE_COLORS;
    const pick = list => list[Math.floor(rnd() * list.length)];
    const brickTile = [2.6, 1.3], wallTile = [3, 3];
    let w = 3 + rnd() * 1.6, d = 2.8 + rnd() * 1.1, cx = 0, cz = 0;
    let y = groundY;
    // Fondazione che entra nel pendio
    pushBox(bufs.cement, f, -w / 2, w / 2, y - 2.6, y, -d / 2, d / 2, C.slab, wallTile, 0.45);

    for (let i = 0; i < floors; i++) {
        const h = 1.75 + rnd() * 0.3, x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
        const isBrick = rnd() < 0.5, open = i === floors - 1 && floors > 1 && rnd() < 0.16;
        if (open) {
            // Ultimo piano ancora in costruzione: pilastri e parapetto
            [[x0, z1], [x1 - 0.2, z1], [x0, z0 + 0.2], [x1 - 0.2, z0 + 0.2]].forEach(([px, pz]) =>
                pushBox(bufs.cement, f, px, px + 0.2, y, y + h, pz - 0.2, pz, C.slab, wallTile));
            pushBox(bufs.brick, f, x0, x1, y, y + 0.55, z1 - 0.12, z1, C.brick, brickTile);
            pushBox(bufs.brick, f, x0, x1, y, y + h, z0, z0 + 0.12, scaleColor(C.brick, 0.7), brickTile);
        } else {
            pushBox(isBrick ? bufs.brick : bufs.plaster, f, x0, x1, y, y + h, z0, z1, isBrick ? C.brick : pick(C.plaster), isBrick ? brickTile : wallTile, 0.72);
            // Pilastri in cemento a vista negli angoli delle pareti in mattoni
            if (isBrick && detail) {
                pushBox(bufs.cement, f, x0 - 0.03, x0 + 0.2, y, y + h, z1 - 0.2, z1 + 0.03, C.slab, wallTile);
                pushBox(bufs.cement, f, x1 - 0.2, x1 + 0.03, y, y + h, z1 - 0.2, z1 + 0.03, C.slab, wallTile);
            }
            // Finestre e porta
            const slots = w > 3.7 ? 3 : 2;
            for (let k = 0; k < slots; k++) {
                const wx = x0 + (k + 0.5) / slots * w, r = rnd();
                if (r < 0.15) continue;
                if (i === 0 && r < 0.4) {
                    pushWindow(bufs.window, f, 'front', wx, y + 0.72, 0.68, 1.44, z1 + 0.04, 3);
                    continue;
                }
                const cell = Math.floor(rnd() * 4), ww = 0.7 + rnd() * 0.3;
                pushWindow(bufs.window, f, 'front', wx, y + 1.02, ww, 0.72, z1 + 0.04, cell);
                if (detail) pushBox(bufs.cement, f, wx - ww / 2 - 0.06, wx + ww / 2 + 0.06, y + 0.58, y + 0.65, z1, z1 + 0.13, C.slab, wallTile);
                if (rnd() < 0.18) pushSheet(bufs.sheet, f, wx - ww / 2 - 0.2, wx + ww / 2 + 0.2, z1, z1 + 0.6, y + 1.66, y + 1.45, pick(C.sheet));
            }
            if (rnd() < 0.6) pushWindow(bufs.window, f, 'right', cz, y + 1.02, 0.75, 0.7, x1 + 0.04, Math.floor(rnd() * 4));
            if (rnd() < 0.6) pushWindow(bufs.window, f, 'left', cz, y + 1.02, 0.75, 0.7, x0 - 0.04, Math.floor(rnd() * 4));
        }
        y += h;
        // Soletta sporgente
        const e = 0.08 + rnd() * 0.12;
        pushBox(bufs.cement, f, x0 - e, x1 + e, y, y + 0.14, z0 - 0.05, z1 + e, C.slab, wallTile, 0.9);
        y += 0.14;
        // Balcone
        if (detail && i > 0 && i < floors - 1 && rnd() < 0.4) {
            pushBox(bufs.cement, f, x0 + 0.2, x1 - 0.2, y - 0.14, y, z1, z1 + 0.8, C.slab, wallTile);
            pushBox(bufs.brick, f, x0 + 0.2, x1 - 0.2, y, y + 0.55, z1 + 0.7, z1 + 0.8, C.brick, brickTile);
        }
        if (i < floors - 1) {
            // Il piano successivo è più stretto o sporge di lato
            const nw = w * (0.72 + rnd() * 0.36), nd = d * (0.78 + rnd() * 0.24);
            cx += (rnd() - 0.5) * Math.abs(w - nw + 0.5);
            cz -= (d - nd) / 2 * rnd();
            w = nw; d = nd;
        }
    }

    // Copertura
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, roof = rnd();
    if (roof < 0.5) {
        const rise = 0.35 + rnd() * 0.45, back = rnd() < 0.7;
        const wallH = scaleColor(C.brick, 0.85);
        pushBox(bufs.brick, f, x0 + 0.05, x1 - 0.05, y, y + (back ? rise : 0.08), z0, z0 + 0.12, wallH, brickTile);
        pushBox(bufs.brick, f, x0 + 0.05, x1 - 0.05, y, y + (back ? 0.08 : rise), z1 - 0.12, z1, wallH, brickTile);
        pushSheet(bufs.sheet, f, x0 - 0.25, x1 + 0.25, z0 - 0.2, z1 + 0.4, y + (back ? rise + 0.06 : 0.1), y + (back ? 0.08 : rise + 0.12), pick(C.sheet));
    } else {
        const ph = 0.4 + rnd() * 0.25;
        const pb = rnd() < 0.7 ? [bufs.brick, C.brick, brickTile] : [bufs.cement, C.slab, wallTile];
        pushBox(pb[0], f, x0, x1, y, y + ph, z1 - 0.12, z1, pb[1], pb[2]);
        pushBox(pb[0], f, x0, x0 + 0.12, y, y + ph, z0, z1 - 0.12, pb[1], pb[2]);
        pushBox(pb[0], f, x1 - 0.12, x1, y, y + ph, z0, z1 - 0.12, pb[1], pb[2]);
        // Ferri d'attesa
        if (detail) [[x0 + 0.06, z1 - 0.06], [x1 - 0.06, z1 - 0.06]].forEach(([px, pz]) => {
            for (let k = 0; k < 3; k++) {
                const ox = (k - 1) * 0.045;
                pushBox(bufs.plain, f, px + ox - 0.012, px + ox + 0.012, y + ph, y + ph + 0.4 + k * 0.08, pz - 0.012, pz + 0.012, [0.16, 0.09, 0.06], wallTile);
            }
        });
        if (rnd() < 0.55) {
            const tx = cx + (rnd() - 0.5) * w * 0.4, tz = z0 + 0.75;
            pushBox(bufs.cement, f, tx - 0.5, tx + 0.5, y, y + 0.5, tz - 0.5, tz + 0.5, C.slab, wallTile);
            pushTank(bufs.plain, f, tx, y + 0.5, tz);
        } else if (detail && rnd() < 0.7) {
            // Panni stesi
            for (let k = 0; k < 5; k++) {
                const px = x0 + 0.4 + k * (w - 0.8) / 5, pw = 0.28 + rnd() * 0.16, ph2 = 0.4 + rnd() * 0.25, c = pick(C.cloth), top = y + 1.35;
                pushQuad(bufs.plain, [f.at(px, top - ph2, z1 - 0.4), f.at(px + pw, top - ph2 + 0.03, z1 - 0.36), f.at(px + pw, top, z1 - 0.4), f.at(px, top, z1 - 0.4)],
                    f.dir(0, 0, 1), [[0, 0], [1, 0], [1, 1], [0, 1]], [scaleColor(c, 0.75), scaleColor(c, 0.85), c, c]);
            }
            [x0 + 0.25, x1 - 0.25].forEach(px => pushBox(bufs.plain, f, px - 0.025, px + 0.025, y, y + 1.4, z1 - 0.425, z1 - 0.375, [0.2, 0.19, 0.18], wallTile));
        }
    }
    return f.at(cx, y + 0.9, cz);
}

// Cespugli e chiome tra le case
function pushBush(buf, rnd, x, y, z, size) {
    const rows = 4, cols = 7, pts = [];
    for (let i = 0; i <= rows; i++) for (let j = 0; j < cols; j++) {
        const a = i / rows * Math.PI * 0.62, b = j / cols * Math.PI * 2, r = size * (0.8 + rnd() * 0.4);
        pts.push([x + Math.sin(a) * Math.cos(b) * r, y + Math.cos(a) * r * 0.9, z + Math.sin(a) * Math.sin(b) * r]);
    }
    const g = 0.8 + rnd() * 0.4, tone = i => scaleColor([0.17 * g, 0.235 * g, 0.10 * g], 1.25 - i / rows * 0.85);
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
        const q = [pts[i * cols + j], pts[(i + 1) * cols + j], pts[(i + 1) * cols + (j + 1) % cols], pts[i * cols + (j + 1) % cols]];
        const mx = (q[1][0] + q[2][0]) / 2 - x, my = (q[0][1] + q[1][1]) / 2 - y, mz = (q[1][2] + q[2][2]) / 2 - z, l = Math.hypot(mx, my, mz) || 1;
        pushQuad(buf, q, [mx / l, my / l, mz / l], [[0, 0], [1, 0], [1, 1], [0, 1]], [tone(i), tone(i + 1), tone(i + 1), tone(i)]);
    }
}

function createBackgroundHouses(isMobile) {
    const rnd = sceneryRandom(2002);
    const bufs = { brick: createSceneryBuffer(), cement: createSceneryBuffer(), plaster: createSceneryBuffer(), sheet: createSceneryBuffer(), window: createSceneryBuffer(), plain: createSceneryBuffer() };
    const tops = [];
    const cam = { x: -6.6, z: 14.1 };

    // Case che chiudono gli spiazzi ai lati del campo [x, z, rotazione, piani]
    [
        [10.6, 9.4, -Math.PI / 2, 2], [10.9, 13.6, -Math.PI / 2 - 0.08, 3], [14.8, 7.6, -Math.PI / 2, 3], [15.2, 11.8, -Math.PI / 2 + 0.1, 2],
        [13.6, 1.8, -Math.PI / 2, 3], [-15.6, 1.2, Math.PI / 2, 3], [-14.4, -4.2, Math.PI / 2 - 0.4, 2], [-10.6, -9.6, 0.7, 3], [2.6, -15.4, 0, 2], [-4.4, -12.6, 0.15, 2]
    ].forEach(([x, z, turn, floors]) => tops.push(pushHouse(bufs, rnd, x, z, turn, floors, hillHeight(x, z), true)));

    for (let r = 20.5; r < (isMobile ? 48 : 62); r += 4.3) {
        const count = Math.floor(2 * Math.PI * r / 4.9), shift = rnd();
        for (let i = 0; i < count; i++) {
            const ang = (i + shift + (rnd() - 0.5) * 0.35) / count * Math.PI * 2, rr = r + (rnd() - 0.5) * 1.6;
            const x = SCENERY.center.x + Math.cos(ang) * rr, z = SCENERY.center.z + Math.sin(ang) * rr;
            const gap = rnd(), size = rnd();
            if (Math.hypot(x - cam.x, z - cam.z) < 12) continue;
            const y = hillHeight(x, z);
            if (gap < 0.13) {
                pushBush(bufs.plain, rnd, x, y + 0.5, z, 1 + size * 1.1);
                continue;
            }
            // Le facciate guardano il campo, seguendo il pendio
            const turn = Math.PI / 2 - ang + Math.PI + (rnd() - 0.5) * 0.45;
            const top = pushHouse(bufs, rnd, x, z, turn, size < 0.3 ? 1 : size < 0.78 ? 2 : 3, y, r < 34);
            if (r < 40) tops.push(top);
        }
    }
    const meshes = [
        sceneryMesh(bufs.brick, 'mattoni', 'sfondo-mattoni'),
        sceneryMesh(bufs.cement, 'cemento', 'sfondo-cemento'),
        sceneryMesh(bufs.sheet, 'lamiera_grigia', 'sfondo-lamiere'),
        sceneryMesh(bufs.window, 'finestre', 'sfondo-finestre'),
        sceneryMesh(bufs.plain, null, 'sfondo-dettagli'),
        sceneryMesh(bufs.plaster, 'intonaco_bianco', 'sfondo-intonaci')
    ];
    meshes.forEach(m => { m.receiveShadow = !isMobile; });
    // Le ombre dei volumi principali danno profondità, i dettagli non servono
    meshes[0].castShadow = meshes[1].castShadow = meshes[2].castShadow = meshes[5].castShadow = !isMobile;
    return { meshes, tops };
}

// Pali della luce e cavi tra i tetti
function createCables(tops) {
    const rnd = sceneryRandom(1970), pts = [];
    const cable = (a, b, sag) => {
        for (let k = 0; k < 10; k++) [k / 10, (k + 1) / 10].forEach(s =>
            pts.push(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s - Math.sin(Math.PI * s) * sag, a[2] + (b[2] - a[2]) * s));
    };
    const poles = [[-5.4, -9.4], [5.2, -10.8], [11.6, -5.2], [12.4, 4.6], [-10.6, -5.6]];
    const buf = createSceneryBuffer(), heads = poles.map(([x, z]) => {
        const y = hillHeight(x, z), f = houseFrame(x, z, 0.4);
        pushBox(buf, f, -0.09, 0.09, y, y + 11.4, -0.09, 0.09, [0.36, 0.34, 0.31], [3, 3]);
        pushBox(buf, f, -0.8, 0.8, y + 10.7, y + 10.82, -0.05, 0.05, [0.22, 0.17, 0.13], [3, 3]);
        return [x, y + 10.8, z];
    });
    [[4, 0], [0, 1], [1, 2], [2, 3]].forEach(([a, b]) => {
        for (let k = -1; k <= 1; k++) cable([heads[a][0] + k * 0.3, heads[a][1], heads[a][2] + k * 0.3], [heads[b][0] + k * 0.3, heads[b][1], heads[b][2] + k * 0.3], 0.9 + k * 0.12);
    });
    heads.forEach(h => {
        tops.map(t => [Math.hypot(t[0] - h[0], t[2] - h[2]), t]).sort((a, b) => a[0] - b[0]).slice(0, 5)
            .forEach(([dist, t]) => { if (dist < 24) cable(h, t, 0.4 + rnd() * 0.6); });
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x1a1a1a }));
    lines.name = lines.material.name = 'sfondo-cavi';
    return [sceneryMesh(buf, 'cemento', 'sfondo-pali'), lines];
}

// La rete del modello si interrompe a metà campo: la completa fino alla camera
function createFenceExtension() {
    const p = FAVELA_PITCH, y0 = -3.7, y1 = -2.5, z0 = 7.35, posts = createSceneryBuffer(), net = createSceneryBuffer();
    const f = houseFrame(0, 0, 0), dark = [0.12, 0.12, 0.115], white = [0.5, 0.5, 0.5];
    [p.minX - 0.05, p.maxX + 0.05].forEach(x => {
        const len = p.maxZ - z0;
        pushQuad(net, [[x, y0, z0], [x, y0, p.maxZ], [x, y1, p.maxZ], [x, y1, z0]], [x < 0 ? 1 : -1, 0, 0],
            [[0, 0], [len / 0.34, 0], [len / 0.34, (y1 - y0) / 0.34], [0, (y1 - y0) / 0.34]], [white, white, white, white]);
        for (let z = z0; z <= p.maxZ + 0.01; z += len / 4) pushBox(posts, f, x - 0.025, x + 0.025, y0, y1 + 0.03, z - 0.025, z + 0.025, dark, [3, 3], 1);
        pushBox(posts, f, x - 0.02, x + 0.02, y1 - 0.02, y1 + 0.02, z0, p.maxZ, dark, [3, 3], 1);
    });
    const netMesh = sceneryMesh(net, null, 'sfondo-rete');
    netMesh.material.map = createChainLinkTexture();
    netMesh.material.alphaTest = 0.3;
    return [sceneryMesh(posts, null, 'sfondo-rete-pali'), netMesh];
}

// Luce del cielo meno satura: evita che scale e pavimenti sembrino dipinti di blu
function softenSkyLight(scene) {
    scene.children.forEach(light => {
        if (light.isHemisphereLight) light.color.set(0xb4d6f2);
        else if (light.isDirectionalLight && !light.castShadow && light.color.b > light.color.r) light.color.set(0xa6bfdc);
    });
}

function addFavelaScenery(scene, model) {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const group = new THREE.Group();
    group.name = 'sfondo-favela';
    group.scale.setScalar(1 / model.scale.x);
    const houses = createBackgroundHouses(isMobile);
    group.add(createTerrain(), ...houses.meshes, ...createCables(houses.tops), ...createFenceExtension());
    softenSkyLight(scene);
    // Prima la favela, poi lo sfondo: le parti coperte non vengono calcolate
    group.children.forEach(m => { m.renderOrder = m.name === 'sfondo-strada' ? 3 : 2; });
    model.add(group);

    const sky = createSky(), clouds = createClouds();
    scene.add(sky, clouds);
    return { sky, clouds, materials: group.children.map(m => m.material) };
}

// Maglie appese: tessuto mosso dal vento e mollette.
// Una griglia di fili (CLOTH.nx × CLOTH.ny punti) viene simulata a ogni fotogramma: peso, vento di piatto, pieghe;
// la scheda grafica piega la maglia seguendo la griglia. Grafiche e numeri non vengono toccati.

const CLOTH = {
    nx: 23, ny: 19,
    pegs: [-0.23, 0.23], // due mollette sulle spalle: le maniche pendono libere
    slack: 0.008,     // le mollette sono un po' ravvicinate: la stoffa cede e fa le pieghe
    gravity: 9.8,
    breeze: 1.3,      // vento costante (metri al secondo)
    gusts: 3.4,       // raffiche
    drag: 2.6,        // quanto la stoffa prende il vento: conta solo quello che la colpisce di piatto
    iterations: 8,
    maxBack: 0.16     // quanto può andare indietro senza toccare il muro
};

const CLOTH_VERTEX = `
uniform sampler2D clothMap;
uniform vec2 clothSize;
uniform vec2 clothTime;
uniform float stiffNeck;    // 1 = colletto inamidato, che non fa pieghe
uniform float wornAmount;   // 0 = appesa al filo, 1 = piena come indossata
attribute vec3 worn;
attribute vec3 wornNormal;
vec3 clothPosition;
varying float vFold;

vec4 clothNode(vec2 c) {
    vec2 grid = vec2(${CLOTH.nx}.0, ${CLOTH.ny}.0);
    return texture2D(clothMap, (clamp(c, vec2(0.0), grid - 1.0) + 0.5) / grid);
}
// Spostamento morbido tra i punti della griglia (curva quadratica, senza spigoli)
vec4 clothMove(vec2 p) {
    vec2 c = vec2((p.x / clothSize.x + 0.5) * ${CLOTH.nx - 1}.0, -p.y / clothSize.y * ${CLOTH.ny - 1}.0);
    vec2 i = floor(c + 0.5), f = c - i;
    vec3 wx = vec3(0.5 * (0.5 - f.x) * (0.5 - f.x), 0.75 - f.x * f.x, 0.5 * (0.5 + f.x) * (0.5 + f.x));
    vec3 wy = vec3(0.5 * (0.5 - f.y) * (0.5 - f.y), 0.75 - f.y * f.y, 0.5 * (0.5 + f.y) * (0.5 + f.y));
    vec4 sum = vec4(0.0);
    for (int y = 0; y < 3; y++) for (int x = 0; x < 3; x++)
        sum += clothNode(i + vec2(float(x) - 1.0, float(y) - 1.0)) * wx[x] * wy[y];
    // Increspature fini, più forti verso l'orlo
    float soft = 1.0 - stiffNeck * (1.0 - smoothstep(0.12, 0.20, length(p - vec2(0.0, -0.06))));
    float free = soft * smoothstep(0.05, 1.0, -p.y / clothSize.y);
    sum.z += clothTime.y * free * (0.007 * sin(p.x * 17.0 + p.y * 6.0 - clothTime.x * 5.0) + 0.005 * sin(p.x * 9.0 - p.y * 13.0 + clothTime.x * 6.7));
    // Pieghe di tensione che si aprono a ventaglio dalle mollette
    for (int k = 0; k < 2; k++) {
        vec2 d = p - vec2(k == 0 ? ${CLOTH.pegs[0].toFixed(3)} : ${CLOTH.pegs[1].toFixed(3)}, 0.02);
        float r = length(d);
        sum.z += 0.0055 * soft * (1.0 - wornAmount) * smoothstep(0.03, 0.10, r) * (1.0 - smoothstep(0.12, 0.42, r)) * sin(atan(d.x, -d.y) * 13.0 + float(k) * 1.7);
    }
    return sum;
}`;

// Collega il tessuto simulato al materiale della maglia
function bendMaterial(material, uniforms) {
    material.onBeforeCompile = shader => {
        Object.assign(shader.uniforms, uniforms);
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\n' + CLOTH_VERTEX)
            .replace('#include <beginnormal_vertex>', `
                const float e = 0.012;
                vec3 rest = position + worn * wornAmount;
                vec3 restNormal = normalize(normal + wornNormal * wornAmount);
                float loose = 1.0 - 0.45 * wornAmount;
                vec4 bent = clothMove(rest.xy);
                vec3 move = bent.xyz * loose;
                vFold = bent.w * loose;
                vec3 tangentX = normalize(vec3(e, 0.0, 0.0) + clothMove(rest.xy + vec2(e, 0.0)).xyz * loose - move);
                vec3 tangentY = normalize(vec3(0.0, e, 0.0) + clothMove(rest.xy + vec2(0.0, e)).xyz * loose - move);
                vec3 out3 = normalize(cross(tangentX, tangentY));
                vec3 objectNormal = normalize(tangentX * restNormal.x + tangentY * restNormal.y + out3 * restNormal.z);
                // L'aria gonfia un po' la maglia quando il vento rinforza
                float puff = 1.0 + 0.12 * clothTime.y * smoothstep(0.1, 0.8, -rest.y / clothSize.y);
                clothPosition = vec3(rest.xy, 0.0) + move + out3 * rest.z * puff;`)
            .replace('#include <begin_vertex>', 'vec3 transformed = clothPosition;');
        // Trama a maglia fine e interno in ombra (scollo, maniche, orlo)
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <map_fragment>', `#include <map_fragment>
                vec2 knit = vUv * vec2(512.0, 256.0);
                float knitFade = 1.0 - smoothstep(0.35, 0.95, max(fwidth(knit.x), fwidth(knit.y)));
                float knitTone = 1.0 + knitFade * 0.09 * sin(knit.x * 6.2832) * sin((knit.y + 0.25 * sin(knit.x * 6.2832)) * 6.2832);
                float insideTone = gl_FrontFacing ? 1.0 : 0.5;
                // Le pieghe rientranti restano in ombra, quelle sporgenti prendono luce
                insideTone *= clamp(1.0 + vFold * (gl_FrontFacing ? 1.0 : -1.0), 0.55, 1.12);
                diffuseColor.rgb *= knitTone * insideTone;`)
            .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n                totalEmissiveRadiance *= knitTone * insideTone;')
            // Peluria del tessuto: un alone morbido dove la stoffa si vede di taglio
            .replace('#include <tonemapping_fragment>', `
                float edge = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
                gl_FragColor.rgb += diffuseColor.rgb * insideTone * 0.30 * edge * edge * edge;
                #include <tonemapping_fragment>`);
        shader.fragmentShader = 'varying float vFold;\n' + shader.fragmentShader;
    };
    material.customProgramCacheKey = () => 'maglia-tessuto';
    material.needsUpdate = true;
}

// La forma "indossata" arriva dal modello come seconda posa: diventa un attributo per la scheda grafica
function prepareWornShape(model) {
    model.traverse(o => {
        if (!o.isMesh) return;
        const g = o.geometry, morph = g.morphAttributes, count = g.attributes.position.count;
        const empty = () => new THREE.BufferAttribute(new Float32Array(count * 3), 3);
        g.setAttribute('worn', morph.position ? morph.position[0] : empty());
        g.setAttribute('wornNormal', morph.normal ? morph.normal[0] : empty());
        g.morphAttributes = {};
        o.morphTargetInfluences = undefined;
        o.material.morphTargets = o.material.morphNormals = false;
    });
}

function createJerseyCloth(model, seed, stiffCollar) {
    const { nx, ny } = CLOTH;
    const box = new THREE.Box3();
    const meshes = [];
    model.traverse(o => {
        if (!o.isMesh) return;
        o.geometry.computeBoundingBox();
        box.union(o.geometry.boundingBox);
        o.frustumCulled = false;
        meshes.push(o);
    });
    const width = Math.max(-box.min.x, box.max.x) * 2, height = -box.min.y;
    const count = nx * ny;
    const cloth = {
        width, height, seed,
        rest: new Float32Array(count * 3), pos: new Float32Array(count * 3), old: new Float32Array(count * 3),
        normal: new Float32Array(count * 3), pinned: new Uint8Array(count), leash: new Float32Array(count), leashTo: new Uint16Array(count),
        data: new Float32Array(count * 4), debt: 0, lastLift: 0, climb: 0, poke: { x: 0, y: 0, vx: 0, vy: 0, vz: 0, power: 0 }
    };
    const { rest, pinned } = cloth, id = (i, j) => j * nx + i;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        rest.set([(i / (nx - 1) - 0.5) * width, -j / (ny - 1) * height, 0], id(i, j) * 3);
    }
    cloth.pos.set(rest);
    CLOTH.pegs.forEach(x => {
        const column = (x / width + 0.5) * (nx - 1);
        [Math.floor(column), Math.ceil(column)].forEach(i => {
            pinned[id(i, 0)] = 1;
            cloth.pos[id(i, 0) * 3] -= Math.sign(x) * CLOTH.slack;
        });
    });
    cloth.old.set(cloth.pos);

    // Fili della stoffa: trama e ordito rigidi, diagonali cedevoli, pieghe morbide
    const links = [], span = (a, b) => Math.hypot(rest[a * 3] - rest[b * 3], rest[a * 3 + 1] - rest[b * 3 + 1]);
    const link = (a, b, stiffness) => links.push([a, b, span(a, b), stiffness]);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        if (i + 1 < nx) link(id(i, j), id(i + 1, j), 1);
        if (j + 1 < ny) link(id(i, j), id(i, j + 1), 1);
        if (i + 1 < nx && j + 1 < ny) { link(id(i, j), id(i + 1, j + 1), 0.22); link(id(i + 1, j), id(i, j + 1), 0.22); }
        if (i + 2 < nx) link(id(i, j), id(i + 2, j), 0.05);
        if (j + 2 < ny) link(id(i, j), id(i, j + 2), 0.035);
    }
    cloth.linkA = Uint16Array.from(links, l => l[0]);
    cloth.linkB = Uint16Array.from(links, l => l[1]);
    cloth.linkLength = Float32Array.from(links, l => l[2]);
    cloth.linkPull = Float32Array.from(links, l => l[3]);

    // Guinzaglio: nessun punto si allontana dalla sua molletta più della stoffa che c'è in mezzo
    const anchors = [];
    pinned.forEach((p, k) => { if (p) anchors.push(k); });
    for (let k = 0; k < count; k++) {
        const near = anchors.reduce((best, a) => span(a, k) < span(best, k) ? a : best);
        cloth.leashTo[k] = near;
        cloth.leash[k] = span(near, k) * 1.015;
    }
    const map = new THREE.DataTexture(cloth.data, nx, ny, THREE.RGBAFormat, THREE.FloatType);
    map.minFilter = map.magFilter = THREE.NearestFilter;
    cloth.uniforms = {
        clothMap: { value: map },
        clothSize: { value: new THREE.Vector2(width, height) },
        clothTime: { value: new THREE.Vector2(0, 0) },
        wornAmount: { value: 0 },
        stiffNeck: { value: stiffCollar ? 1 : 0 }
    };
    // Con il colletto rigido i punti attorno al collo si muovono tutti insieme
    cloth.neck = [];
    if (stiffCollar) for (let k = 0; k < count; k++) {
        const w = 1 - THREE.MathUtils.smoothstep(Math.hypot(rest[k * 3], rest[k * 3 + 1] + 0.06), 0.12, 0.2);
        if (w > 0 && !pinned[k]) cloth.neck.push([k, w]);
    }
    meshes.forEach(mesh => {
        bendMaterial(mesh.material, cloth.uniforms);
        if (mesh.material.map) mesh.material.map.anisotropy = 4;
    });
    cloth.mesh = meshes[0];
    cloth.pegs = createPegs(meshes[0]);
    // Parte già in movimento
    for (let k = 0; k < 70; k++) stepCloth(cloth, k / 60 - 1.2, 1);
    return cloth;
}

// Le mollette restano sul filo della favela quando la maglia sale in cielo
function createPegs(mesh) {
    const wood = new THREE.MeshLambertMaterial({ color: new THREE.Color(0.40, 0.26, 0.12) });
    const group = new THREE.Group();
    group.name = 'mollette';
    CLOTH.pegs.forEach((x, i) => {
        const peg = new THREE.Group();
        [-1, 1].forEach(side => {
            const half = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.078, 0.009), wood);
            half.position.z = side * 0.0095;
            half.rotation.x = side * -0.06;
            peg.add(half);
        });
        peg.position.set(x - Math.sign(x) * CLOTH.slack, -0.008, 0);
        peg.rotation.z = (i % 2 ? 1 : -1) * 0.05;
        group.add(peg);
    });
    mesh.updateWorldMatrix(true, false);
    mesh.matrixWorld.decompose(group.position, group.quaternion, group.scale);
    return group;
}

// Vento in un punto: raffiche lente e vortici che attraversano la maglia
function windAt(cloth, x, y, time, out) {
    const s = cloth.seed * 17.3;
    const gust = 0.5 + 0.5 * Math.sin(time * 0.55 + s) * Math.sin(time * 0.23 + s * 1.7);
    const wave = Math.sin(time * 1.7 + x * 3.4 + s) + 0.6 * Math.sin(time * 3.1 - x * 6.3 + y * 4.0 + s * 2.1);
    const power = CLOTH.breeze + CLOTH.gusts * gust * gust;
    if (out) {
        out.x = power * (0.5 * Math.sin(time * 0.37 + s) + 0.35 * Math.sin(time * 2.3 + y * 5.0 + s));
        out.y = power * 0.22 * Math.sin(time * 1.3 + x * 4.0 + s);
        out.z = power * (0.42 + 0.55 * wave);
    }
    return gust;
}

// Direzione della stoffa in ogni punto: serve a capire quanto vento prende e dove si piega
function measureCloth(cloth) {
    const { pos, normal } = cloth, { nx, ny } = CLOTH;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const l = (j * nx + Math.max(0, i - 1)) * 3, r = (j * nx + Math.min(nx - 1, i + 1)) * 3;
        const u = (Math.max(0, j - 1) * nx + i) * 3, d = (Math.min(ny - 1, j + 1) * nx + i) * 3, k = (j * nx + i) * 3;
        const ax = pos[r] - pos[l], ay = pos[r + 1] - pos[l + 1], az = pos[r + 2] - pos[l + 2];
        const bx = pos[u] - pos[d], by = pos[u + 1] - pos[d + 1], bz = pos[u + 2] - pos[d + 2];
        const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, len = Math.sqrt(x * x + y * y + z * z) || 1;
        normal[k] = x / len; normal[k + 1] = y / len; normal[k + 2] = z / len;
    }
}

const clothWind = { x: 0, y: 0, z: 0 };
function stepCloth(cloth, time, strength) {
    const { pos, old, rest, pinned, normal, poke, linkA, linkB, linkLength, linkPull, leash, leashTo } = cloth;
    const dt = 1 / 60, dt2 = dt * dt, count = pinned.length, wind = clothWind;
    measureCloth(cloth);
    for (let k = 0; k < count; k++) {
        if (pinned[k]) continue;
        const a = k * 3;
        windAt(cloth, rest[a], rest[a + 1], time, wind);
        const vx = pos[a] - old[a], vy = pos[a + 1] - old[a + 1], vz = pos[a + 2] - old[a + 2];
        // L'aria spinge solo di piatto, e frena la stoffa quando questa si muove da sola
        const flat = (wind.x * strength - vx / dt) * normal[a] + (wind.y * strength - cloth.climb - vy / dt) * normal[a + 1] + (wind.z * strength - vz / dt) * normal[a + 2];
        const push = THREE.MathUtils.clamp(flat * CLOTH.drag, -26, 26);
        old[a] = pos[a]; old[a + 1] = pos[a + 1]; old[a + 2] = pos[a + 2];
        pos[a] += vx * 0.992 + push * normal[a] * dt2;
        pos[a + 1] += vy * 0.992 + (push * normal[a + 1] - CLOTH.gravity) * dt2;
        pos[a + 2] += vz * 0.992 + push * normal[a + 2] * dt2;
        // Mano (mouse o dito) che sfiora la maglia
        if (poke.power > 0.01) {
            const dx = pos[a] - poke.x, dy = pos[a + 1] - poke.y, touch = Math.exp(-(dx * dx + dy * dy) / 0.012) * poke.power * dt;
            pos[a] += poke.vx * touch; pos[a + 1] += poke.vy * touch; pos[a + 2] += poke.vz * touch;
        }
    }
    poke.power *= 0.86;
    for (let n = 0; n < CLOTH.iterations; n++) {
        for (let l = 0; l < linkA.length; l++) {
            const p = linkA[l], q = linkB[l], wa = pinned[p] ? 0 : 1, wb = pinned[q] ? 0 : 1;
            if (wa + wb === 0) continue;
            const a = p * 3, b = q * 3;
            const dx = pos[b] - pos[a], dy = pos[b + 1] - pos[a + 1], dz = pos[b + 2] - pos[a + 2];
            const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
            const k = (d - linkLength[l]) / d * linkPull[l] / (wa + wb);
            pos[a] += dx * k * wa; pos[a + 1] += dy * k * wa; pos[a + 2] += dz * k * wa;
            pos[b] -= dx * k * wb; pos[b + 1] -= dy * k * wb; pos[b + 2] -= dz * k * wb;
        }
    }
    for (let k = 0; k < count; k++) {
        if (pinned[k]) continue;
        const a = k * 3, h = leashTo[k] * 3;
        const dx = pos[a] - pos[h], dy = pos[a + 1] - pos[h + 1], dz = pos[a + 2] - pos[h + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d > leash[k]) {
            const s = leash[k] / d;
            pos[a] = pos[h] + dx * s; pos[a + 1] = pos[h + 1] + dy * s; pos[a + 2] = pos[h + 2] + dz * s;
        }
        if (pos[a + 2] < -CLOTH.maxBack) pos[a + 2] = -CLOTH.maxBack;
        // Il bordo superiore resta vicino al filo
        if (k < CLOTH.nx) pos[a + 2] *= 0.94;
        // Le maniche pendono già: oscillano senza allungarsi verso il basso
        if (Math.abs(rest[a]) > 0.25) {
            pos[a] += (rest[a] - pos[a]) * 0.05;
            pos[a + 1] += (rest[a + 1] - pos[a + 1]) * 0.05;
        }
    }
    if (cloth.neck.length) stiffenNeck(cloth);
}

// Il colletto non si piega: i punti attorno al collo seguono un unico movimento (spostamento e inclinazione)
function stiffenNeck(cloth) {
    const { pos, rest, neck } = cloth;
    let sum = 0, mx = 0, my = 0, mz = 0, cy = 0, xx = 0, yy = 0, xz = 0, yz = 0;
    for (const [k, w] of neck) {
        const a = k * 3;
        sum += w; mx += w * (pos[a] - rest[a]); my += w * (pos[a + 1] - rest[a + 1]); mz += w * pos[a + 2]; cy += w * rest[a + 1];
    }
    mx /= sum; my /= sum; mz /= sum; cy /= sum;
    for (const [k, w] of neck) {
        const a = k * 3, x = rest[a], y = rest[a + 1] - cy, z = pos[a + 2] - mz;
        xx += w * x * x; yy += w * y * y; xz += w * x * z; yz += w * y * z;
    }
    const tiltX = xz / xx, tiltY = yz / yy, shortX = 1 / Math.sqrt(1 + tiltX * tiltX), shortY = 1 / Math.sqrt(1 + tiltY * tiltY);
    for (const [k, w] of neck) {
        const a = k * 3, x = rest[a] * shortX, y = (rest[a + 1] - cy) * shortY;
        pos[a] += (x + mx - pos[a]) * w;
        pos[a + 1] += (cy + y + my - pos[a + 1]) * w;
        pos[a + 2] += (mz + tiltX * x + tiltY * y - pos[a + 2]) * w;
    }
}

// Il puntatore smuove la stoffa quando la attraversa
const clothRay = new THREE.Raycaster(), clothPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
function pokeCloth(cloth, screen, view, now) {
    clothRay.setFromCamera(screen, view);
    const ray = clothRay.ray.applyMatrix4(new THREE.Matrix4().copy(cloth.mesh.matrixWorld).invert()), hit = new THREE.Vector3();
    const last = cloth.touch;
    cloth.touch = null;
    if (!ray.intersectPlane(clothPlane, hit) || Math.abs(hit.x) > cloth.width / 2 || hit.y > 0.05 || hit.y < -cloth.height - 0.05) return;
    cloth.touch = { x: hit.x, y: hit.y, now };
    if (!last || now - last.now > 200) return;
    const dt = Math.max(0.008, (now - last.now) / 1000), limit = v => THREE.MathUtils.clamp(v, -2.5, 2.5);
    const vx = limit((hit.x - last.x) / dt), vy = limit((hit.y - last.y) / dt);
    Object.assign(cloth.poke, { x: hit.x, y: hit.y, vx: vx * 0.5, vy: vy * 0.5, vz: -Math.sign(ray.origin.z) * Math.hypot(vx, vy) * 0.75, power: 1 });
}

function updateJerseyCloth(cloth, delta, time, strength, worn, lift) {
    const { pos, rest, data } = cloth, { nx, ny } = CLOTH;
    cloth.uniforms.wornAmount.value = worn;
    // Salendo in cielo l'aria le corre contro
    if (delta > 0) cloth.climb += (THREE.MathUtils.clamp((lift - cloth.lastLift) / delta, -5, 5) - cloth.climb) * 0.2;
    cloth.lastLift = lift;
    cloth.debt = Math.min(cloth.debt + delta, 3 / 60);
    while (cloth.debt >= 1 / 60) {
        stepCloth(cloth, time - cloth.debt, strength);
        cloth.debt -= 1 / 60;
    }
    if (!isFinite(pos[pos.length - 1])) {
        pos.set(rest);
        cloth.old.set(rest);
    }
    const { normal } = cloth;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const k = j * nx + i, a = k * 3;
        data[k * 4] = pos[a] - rest[a]; data[k * 4 + 1] = pos[a + 1] - rest[a + 1]; data[k * 4 + 2] = pos[a + 2] - rest[a + 2];
        // Quanto il punto sporge rispetto ai vicini: positivo sulle creste, negativo nelle pieghe
        const l = (i > 0 ? k - 1 : k) * 3, r = (i < nx - 1 ? k + 1 : k) * 3, u = (j > 0 ? k - nx : k) * 3, d = (j < ny - 1 ? k + nx : k) * 3;
        let out = 0;
        for (let c = 0; c < 3; c++) out += (pos[a + c] - (pos[l + c] + pos[r + c] + pos[u + c] + pos[d + c]) / 4) * normal[a + c];
        data[k * 4 + 3] = i > 0 && i < nx - 1 && j > 0 && j < ny - 1 ? out * 95 : 0;
    }
    cloth.uniforms.clothMap.value.needsUpdate = true;
    cloth.uniforms.clothTime.value.set(time % 1000, (0.35 + 0.65 * windAt(cloth, 0, 0, time)) * strength);
}

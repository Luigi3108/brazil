// Materiali della favela: texture leggere (cartella textures/) applicate in scala reale.
// Per ritoccare l'aspetto basta modificare la tabella FAVELA_LOOK:
//   map / normal = file in textures/   tile = metri coperti da una ripetizione [larghezza, altezza]
//   tint = colore [rosso, verde, blu] che moltiplica la texture: valori più alti = più chiaro

const FAVELA_LOOK = {
    mattoni:         { map: 'mattoni', normal: 'mattoni_n', tile: [2.6, 1.3], tint: [0.54, 0.41, 0.32], relief: 1.0 },
    mattoniAzzurri:  { map: 'mattoni_azzurri', normal: 'mattoni_azzurri_n', tile: [2.2, 2.2], tint: [0.36, 0.38, 0.40], relief: 0.8 },
    cemento:         { map: 'cemento', normal: 'cemento_n', tile: [3, 3], tint: [0.40, 0.375, 0.34], relief: 1.2 },
    intonacoVerde:   { map: 'intonaco_verde', normal: 'cemento_n', tile: [3.4, 3.4], tint: [0.42, 0.46, 0.38], relief: 1.0 },
    intonacoGiallo:  { map: 'intonaco_giallo', normal: 'cemento_n', tile: [3.4, 3.4], tint: [0.46, 0.41, 0.34], relief: 1.0 },
    // Facciate dipinte: stessa texture chiara, colore dato da tint
    dipintoGiallo:   { map: 'intonaco_bianco', normal: 'cemento_n', tile: [3.4, 3.4], tint: [0.52, 0.41, 0.17], relief: 0.9, grime: 0.95 },
    dipintoTurchese: { map: 'intonaco_bianco', normal: 'cemento_n', tile: [3.4, 3.4], tint: [0.20, 0.36, 0.36], relief: 0.9, grime: 0.95 },
    dipintoRosa:     { map: 'intonaco_bianco', normal: 'cemento_n', tile: [3.4, 3.4], tint: [0.48, 0.28, 0.27], relief: 0.9, grime: 0.95 },
    dipintoArancio:  { map: 'intonaco_bianco', normal: 'cemento_n', tile: [3.4, 3.4], tint: [0.52, 0.31, 0.18], relief: 0.9, grime: 0.95 },
    dipintoAzzurro:  { map: 'intonaco_bianco', normal: 'cemento_n', tile: [3.4, 3.4], tint: [0.26, 0.35, 0.45], relief: 0.9, grime: 0.95 },
    dipintoBianco:   { map: 'intonaco_bianco', normal: 'cemento_n', tile: [3.4, 3.4], tint: [0.48, 0.46, 0.41], relief: 0.9, grime: 0.95 },
    muroBlu:         { map: 'muro_blu', normal: 'cemento_n', tile: [7.68, 1.92], tint: [0.54, 0.52, 0.51], relief: 1.0, grime: 0.25 },
    campo:           { map: 'campo', normal: 'campo_n', tile: [12.3, 15.2], tint: [0.46, 0.44, 0.42], relief: 0.6, grime: 0 },
    telaioBianco:    { map: 'telaio_bianco', tile: [0.7, 0.7], tint: [0.46, 0.45, 0.43], grime: 0.3 },
    telaioRuggine:   { map: 'telaio_ruggine', tile: [0.7, 0.7], tint: [0.46, 0.42, 0.40], grime: 0.3 },
    finestre:        { map: 'finestre', tile: [1, 1], tint: [0.55, 0.55, 0.55], grime: 0 },
    lamieraVerde:    { map: 'lamiera_verde', normal: 'lamiera_n', tile: [1.5, 1.5], tint: [0.42, 0.44, 0.40], relief: 0.8, horizontal: true },
    lamieraBlu:      { map: 'lamiera_blu', normal: 'lamiera_n', tile: [1.5, 1.5], tint: [0.40, 0.40, 0.40], relief: 0.8 },
    lamieraGialla:   { map: 'lamiera_gialla', normal: 'lamiera_n', tile: [1.5, 1.5], tint: [0.42, 0.36, 0.32], relief: 0.8 },
    lamieraGrigia:   { map: 'lamiera_grigia', normal: 'lamiera_n', tile: [1.5, 1.5], tint: [0.40, 0.39, 0.38], relief: 0.8 },
    tettoVerde:      { map: 'tetto_verde', tile: [2.5, 2.5], tint: [0.36, 0.34, 0.35] },
    tettoBlu:        { map: 'tetto_blu', tile: [2.5, 2.5], tint: [0.40, 0.40, 0.40] },
    tettoGiallo:     { map: 'tetto_gialla', tile: [2.5, 2.5], tint: [0.36, 0.31, 0.28] },
    tettoGrigio:     { map: 'tetto_grigia', tile: [2.5, 2.5], tint: [0.38, 0.37, 0.36] }
};

// Dimensioni del campo nella scena centrata (metri)
const FAVELA_PITCH = { minX: -7.1, maxX: 5.2, minZ: -1.8, maxZ: 13.4, floorY: -5.6 };

// Da aumentare quando si rigenera una texture, così il browser non usa quella vecchia
const FAVELA_TEXTURE_VERSION = 5;

const favelaTextures = {};

// Carica le texture; se una manca il sito parte comunque
function loadFavelaTextures() {
    const files = new Set(['sporco', 'cielo', 'cielo_alto', 'strada', 'murale_bambino']);
    const phone = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent); // sui telefoni il rilievo non si usa
    Object.values(FAVELA_LOOK).forEach(l => {
        files.add(l.map);
        if (l.normal && !phone) files.add(l.normal);
    });
    files.add('nuvole');
    const loader = new THREE.TextureLoader();
    return Promise.all([...files].map(name => new Promise(resolve => {
        loader.load(`textures/${name}.webp?v=${FAVELA_TEXTURE_VERSION}`, async tex => {
            tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
            tex.anisotropy = 8;
            favelaTextures[name] = tex;
            // Pronta sulla scheda grafica già durante il caricamento (le ultime due vengono copiate altrove)
            try { await tex.image.decode(); } catch (e) { /* si decodifica al primo uso */ }
            if (name !== 'nuvole' && name !== 'murale_bambino') renderer.initTexture(tex);
            resolve();
        }, undefined, () => {
            console.error('Texture della favela non trovata:', name);
            resolve();
        });
    })));
}

// Rete metallica a rombi disegnata al volo
function createChainLinkTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    g.strokeStyle = '#77746c';
    g.lineWidth = 9;
    for (let i = -128; i <= 256; i += 64) {
        g.beginPath();
        g.moveTo(i, 0); g.lineTo(i + 128, 128);
        g.moveTo(i + 128, 0); g.lineTo(i, 128);
        g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    return tex;
}

// Aggiunge macchie a grande scala, così la ripetizione delle texture non si nota
function addGrime(material, amount) {
    const grime = favelaTextures.sporco;
    if (!grime || !amount) return;
    material.onBeforeCompile = shader => {
        shader.uniforms.grimeMap = { value: grime };
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nattribute vec2 grimeUv;\nvarying vec2 vGrimeUv;')
            .replace('#include <uv_vertex>', '#include <uv_vertex>\nvGrimeUv = grimeUv;');
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', '#include <common>\nuniform sampler2D grimeMap;\nvarying vec2 vGrimeUv;')
            .replace('#include <map_fragment>', `#include <map_fragment>
                diffuseColor.rgb *= mix(1.0, 0.45 + 1.1 * texture2D(grimeMap, vGrimeUv).g, ${amount.toFixed(2)});`);
    };
    material.customProgramCacheKey = () => 'favela-grime-' + amount.toFixed(2);
}

// Trova ogni finestra del modello: serve per dare a ciascuna il suo vetro e il suo telaio
function collectFavelaWindows(model) {
    const windows = [];
    const inverse = new THREE.Matrix4().copy(model.matrixWorld).invert();
    model.traverse(mesh => {
        if (!mesh.isMesh || mesh.material.name !== 'FINESTRA') return;
        const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
        const pos = geo.attributes.position;
        const toScene = new THREE.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld);
        const parent = [], owner = {}, points = [];
        const find = i => { while (parent[i] !== i) i = parent[i]; return i; };
        for (let i = 0; i < pos.count; i++) {
            const tri = Math.floor(i / 3);
            if (i % 3 === 0) parent[tri] = tri;
            const p = new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(toScene).multiplyScalar(model.scale.x);
            points.push(p);
            const key = `${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`;
            if (owner[key] === undefined) owner[key] = tri;
            else parent[find(tri)] = find(owner[key]);
        }
        const groups = {};
        points.forEach((p, i) => {
            const root = find(Math.floor(i / 3));
            (groups[root] = groups[root] || []).push(p);
        });
        Object.values(groups).forEach(pts => windows.push({
            id: windows.length,
            points: pts,
            box: new THREE.Box3().setFromPoints(pts),
            near: new THREE.Box3().setFromPoints(pts).expandByScalar(0.14)
        }));
    });
    return windows;
}

// Sceglie l'aspetto di ogni faccia partendo dal nome del materiale originale
// Molte pareti restano grezze: il colore risalta senza sembrare finto
const PAINTED = ['dipintoGiallo', 'cemento', 'dipintoTurchese', 'cemento', 'dipintoBianco', 'dipintoRosa', 'cemento', 'dipintoAzzurro', 'dipintoArancio'];
function pickFavelaLook(name, normal, center, islandArea, wall = '') {
    const flat = Math.abs(normal.y) > 0.5;
    switch (name) {
        case 'Mattoni':
            return 'mattoni';
        case 'MATTONI':
            // La facciata centrale in alto è intonacata, il resto è in mattoni
            return !flat && center.y > -0.4 ? 'intonacoGiallo' : 'mattoni';
        case 'Mattone blu':
            return 'mattoniAzzurri';
        case 'FINESTRA':
            return 'finestre';
        case 'Material':
            return 'muroBlu';
        case 'green':
            return flat ? 'tettoVerde' : 'lamieraVerde';
        case 'LAMIERE BLU':
            return flat ? 'tettoBlu' : 'lamieraBlu';
        case 'LAMIERE GIALLE':
            return flat ? 'tettoGiallo' : 'lamieraGialla';
        case 'LAMIERE GRIGIE':
            return flat ? 'tettoGrigio' : 'lamieraGrigia';
        case 'concrete': {
            const p = FAVELA_PITCH;
            if (normal.y > 0.9 && Math.abs(center.y - p.floorY) < 0.12 &&
                center.x > p.minX && center.x < p.maxX && center.z > p.minZ) return 'campo';
            // Pareti grandi della casa a sinistra: intonaco verde scrostato
            if (!flat && center.x < -6 && islandArea > 7) return 'intonacoVerde';
            // La casa in alto dietro resta in cemento grezzo
            if (center.z < -9 && center.x < 3.3) return 'cemento';
            // Le altre pareti grandi: un colore per ogni facciata, sempre lo stesso a ogni visita
            if (!flat && islandArea > 2.5) {
                const hash = Number(wall) * 4 + 1;
                return PAINTED[hash % PAINTED.length];
            }
            return 'cemento';
        }
    }
    return null;
}

// Sostituisce i materiali del modello. Ritorna l'elenco dei materiali in uso.
function applyFavelaMaterials(model, isMobile) {
    model.updateMatrixWorld(true);
    const toModel = new THREE.Matrix4().copy(model.matrixWorld).invert();
    const toScene = new THREE.Matrix4();
    const buckets = {};
    const replaced = [];
    const kept = new Set();
    const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const n = new THREE.Vector3(), e = new THREE.Vector3(), center = new THREE.Vector3(), corner = new THREE.Vector3();
    const t = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    const vn = new THREE.Vector3(), normalMatrix = new THREE.Matrix3();
    const sceneScale = model.scale.x;
    const windows = collectFavelaWindows(model);
    const interiors = { position: [], normal: [], roomPos: [], roomSize: [], roomSide: [], roomKind: [] };
    const frameSources = ['green', 'LAMIERE BLU', 'LAMIERE GIALLE', 'LAMIERE GRIGIE'];

    model.traverse(mesh => {
        if (!mesh.isMesh || Array.isArray(mesh.material)) return;
        const name = mesh.material.name;
        if (name !== 'griglia 1' && !pickFavelaLook(name, up, center, 0)) {
            restyleSmallParts(mesh.material);
            kept.add(mesh.material);
            return;
        }

        const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
        const pos = geo.attributes.position, nor = geo.attributes.normal;
        // Posizioni in metri, relative al modello già centrato
        toScene.multiplyMatrices(toModel, mesh.matrixWorld);
        normalMatrix.getNormalMatrix(toScene);

        const faces = [];
        const islands = {};
        const planes = []; // pareti riconosciute: le facce quasi complanari hanno lo stesso colore
        for (let i = 0; i < pos.count; i += 3) {
            v.forEach((p, k) => p.fromBufferAttribute(pos, i + k).applyMatrix4(toScene));
            n.subVectors(v[1], v[0]).cross(e.subVectors(v[2], v[0]));
            const area = n.length() / 2 * sceneScale * sceneScale;
            if (area < 1e-9) continue;
            n.normalize();
            const dist = n.dot(v[0]) * sceneScale;
            let plane = planes.findIndex(q => q.n.dot(n) > 0.985 && Math.abs(q.dist - dist) < 0.15);
            if (plane < 0) plane = planes.push({ n: n.clone(), dist }) - 1;
            const key = String(plane);
            islands[key] = (islands[key] || 0) + area;
            faces.push({ i, key, area });
        }

        faces.forEach(({ i, key, area }) => {
            v.forEach((p, k) => p.fromBufferAttribute(pos, i + k).applyMatrix4(toScene));
            n.subVectors(v[1], v[0]).cross(e.subVectors(v[2], v[0])).normalize();
            center.copy(v[0]).add(v[1]).add(v[2]).multiplyScalar(sceneScale / 3);
            let lookName = name === 'griglia 1' ? 'rete' : pickFavelaLook(name, n, center, islands[key], key);
            // Telai: metà bianchi scrostati, metà tutti arrugginiti
            if (frameSources.includes(name) && area < 0.15) {
                const w = windows.find(win => v.every(p => win.near.containsPoint(corner.copy(p).multiplyScalar(sceneScale))));
                if (w) lookName = w.id % 2 ? 'telaioRuggine' : 'telaioBianco';
            }
            const look = FAVELA_LOOK[lookName] || { tile: [0.34, 0.34] };
            const out = buckets[lookName] = buckets[lookName] || { position: [], normal: [], uv: [], grimeUv: [] };

            // Assi della texture: orizzontale lungo la parete, verticale verso l'alto
            const flat = Math.abs(n.y) > 0.5;
            if (flat) {
                t.set(1, 0, 0); b.set(0, 0, -1);
            } else {
                t.crossVectors(up, n).normalize();
                b.copy(up);
            }

            let pane = null;
            if (lookName === 'finestre') {
                const w = windows.find(win => win.near.containsPoint(center));
                if (w) {
                    const along = w.points.map(p => p.dot(t));
                    // Ogni tre finestre circa una ha il vetro rotto
                    const cell = [0, 3, 1, 0, 3, 2, 3, 0][w.id % 8];
                    pane = { cell, min: Math.min(...along), max: Math.max(...along), y0: w.box.min.y, y1: w.box.max.y, id: w.id };
                    const room = interiorRoom(w.box, cell, w.id);
                    if (room >= 0) {
                        v.forEach(p => {
                            interiors.position.push(p.x, p.y, p.z);
                            interiors.normal.push(n.x, n.y, n.z);
                            interiors.roomPos.push(p.dot(t) * sceneScale - pane.min, p.y * sceneScale - pane.y0);
                            interiors.roomSize.push(pane.max - pane.min, pane.y1 - pane.y0);
                            interiors.roomSide.push(t.x, t.y, t.z);
                            interiors.roomKind.push(room);
                        });
                        return;
                    }
                }
            }

            v.forEach((p, k) => {
                let s = p.dot(t) * sceneScale, r = p.dot(b) * sceneScale;
                out.position.push(p.x, p.y, p.z);
                if (nor) vn.fromBufferAttribute(nor, i + k).applyMatrix3(normalMatrix).normalize(); else vn.copy(n);
                out.normal.push(vn.x, vn.y, vn.z);
                out.grimeUv.push(s / 9, r / 9);
                if (lookName === 'campo') {
                    s = p.x * sceneScale - FAVELA_PITCH.minX;
                    r = FAVELA_PITCH.maxZ - p.z * sceneScale;
                } else if (lookName === 'muroBlu') {
                    r = p.y * sceneScale - FAVELA_PITCH.floorY;
                }
                if (pane) {
                    const fu = THREE.MathUtils.clamp((s - pane.min) / Math.max(0.01, pane.max - pane.min), 0.01, 0.99);
                    const fv = THREE.MathUtils.clamp((r - pane.y0) / Math.max(0.01, pane.y1 - pane.y0), 0.01, 0.99);
                    out.uv.push((pane.cell + fu) / 4, fv / 2);
                    return;
                }
                if (look.horizontal) out.uv.push(r / look.tile[0], s / look.tile[1]);
                else out.uv.push(s / look.tile[0], r / look.tile[1]);
            });
        });
        replaced.push(mesh);
    });

    Object.entries(buckets).forEach(([lookName, data]) => {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(data.position, 3));
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(data.normal, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(data.uv, 2));
        geo.setAttribute('grimeUv', new THREE.Float32BufferAttribute(data.grimeUv, 2));

        const look = FAVELA_LOOK[lookName];
        // Phong al posto di Standard: aspetto opaco uguale, ma più leggero per la scheda grafica
        let material;
        if (look) {
            material = new THREE.MeshPhongMaterial({
                map: favelaTextures[look.map] || null,
                color: new THREE.Color(...look.tint),
                specular: 0x000000,
                side: THREE.DoubleSide
            });
            if (look.normal && favelaTextures[look.normal] && !isMobile) {
                material.normalMap = favelaTextures[look.normal];
                material.normalScale.set(look.relief, look.relief);
            }
            addGrime(material, look.grime === undefined ? 0.6 : look.grime);
        } else {
            material = new THREE.MeshPhongMaterial({
                map: createChainLinkTexture(),
                color: 0x808080,
                specular: 0x000000,
                alphaTest: 0.3,
                side: THREE.DoubleSide
            });
            material.alphaToCoverage = !isMobile;
        }
        material.name = 'favela-' + lookName;
        kept.add(material);

        const mesh = new THREE.Mesh(geo, material);
        mesh.name = material.name;
        mesh.receiveShadow = true;
        mesh.castShadow = !isMobile && lookName !== 'campo';
        model.add(mesh);
    });

    if (interiors.position.length) model.add(createInteriorMesh(interiors));

    // Libera la memoria dei pezzi sostituiti
    replaced.forEach(mesh => {
        mesh.parent.remove(mesh);
        mesh.geometry.dispose();
        if (mesh.material.map) mesh.material.map.dispose();
        mesh.material.dispose();
    });

    return [...kept];
}

// La favela non si muove: via i pezzi vuoti e i calcoli ripetuti a ogni fotogramma.
// Sul computer i muri vengono prima "misurati" senza colore: così non si colorano i punti nascosti dietro altri muri.
function settleFavela(model, isMobile) {
    const empty = [];
    model.traverse(o => { if (o.type === 'Object3D' && !o.children.length) empty.push(o); });
    empty.forEach(o => { while (o !== model && o.type === 'Object3D' && !o.children.length) { const up = o.parent; up.remove(o); o = up; } });
    model.updateMatrixWorld(true);
    model.traverse(o => { o.matrixAutoUpdate = false; });
    if (isMobile) return; // le schede dei telefoni lo fanno già da sole

    const walls = [];
    model.traverse(o => {
        const m = o.material;
        if (o.isMesh && /^(favela|sfondo)-/.test(o.name) && !m.transparent && !m.alphaTest && !m.isShaderMaterial && o.matrixWorld.equals(model.matrixWorld)) walls.push(o);
    });
    const count = walls.reduce((sum, o) => sum + o.geometry.attributes.position.count, 0), position = new Float32Array(count * 3);
    let at = 0;
    walls.forEach(o => {
        const g = o.geometry;
        if (g.index) throw new Error('Geometria non prevista: ' + o.name);
        position.set(g.attributes.position.array, at);
        at += g.attributes.position.array.length;
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
    const depth = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    depth.name = 'profondita';
    depth.renderOrder = -1;
    depth.matrixAutoUpdate = false;
    model.add(depth);
}

// Finestre, antenne, pali e porta: niente effetto metallo nero/dorato
function restyleSmallParts(material) {
    material.metalness = 0;
    if (material.name === 'griglia 2') {
        material.color.setRGB(0.12, 0.12, 0.115);
        material.roughness = 0.7;
    } else if (material.name === '') {
        material.color.setRGB(0.3, 0.3, 0.29);
        material.roughness = 0.6;
    }
}

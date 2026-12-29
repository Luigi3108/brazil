// Interni di casa dietro le finestre vicine alle maglie.
// Ogni stanza è un'immagine renderizzata più la sua mappa di profondità: la scheda grafica
// segue lo sguardo dentro la stanza, così i mobili si spostano come se fossero veri.

const INTERIOR_NEAR = [[5.05, 0.2, -2.3], [0.31, -0.9, -2.3], [5.97, -0.4, 1.5]]; // vicino alle maglie
const INTERIOR_DISTANCE = 3.4;
const METER = 0.585; // un metro vero nella scala della favela (una porta è alta 2,1 m)

// La finestra della stanza con il quadro (vedi favela-stanza.js): spigoli del vetro frontale
const SECRET_WINDOW = {
    left: new THREE.Vector3(7.764, 1.977, -9.403),
    right: new THREE.Vector3(8.700, 1.977, -9.065),
    height: 0.698,
    center: new THREE.Vector3(8.232, 2.326, -9.234),
    out: new THREE.Vector3(-0.34, 0, 0.94).normalize()
};
const SECRET_ROOM = 4;

// Stanze dell'atlante: 0 salotto, 1 cucina, 2 camera, 3 tinello, 4 stanza del quadro. -1 = vetro normale
function interiorRoom(box, cell, id) {
    const c = box.getCenter(new THREE.Vector3());
    if (c.distanceTo(SECRET_WINDOW.center) < 0.8) return SECRET_ROOM;
    // La finestra al piano di sotto
    if (Math.hypot(c.x - SECRET_WINDOW.center.x, c.z - SECRET_WINDOW.center.z) < 0.8 && c.y > 0 && c.y < 1.5) return 1;
    if (cell === 3) return -1; // i vetri rotti restano com'erano
    return INTERIOR_NEAR.some(p => c.distanceTo(new THREE.Vector3(...p)) < INTERIOR_DISTANCE) ? id % 4 : -1;
}

function createInteriorMesh(data) {
    const geo = new THREE.BufferGeometry();
    [['position', 3], ['normal', 3], ['roomPos', 2], ['roomSize', 2], ['roomSide', 3], ['roomKind', 1]].forEach(([name, size]) => geo.setAttribute(name, new THREE.Float32BufferAttribute(data[name], size)));
    const loader = new THREE.TextureLoader();
    const rooms = loader.load('textures/interni.webp?v=4');
    rooms.anisotropy = 4;
    const depth = loader.load('textures/interni_profondita.png?v=3');
    depth.generateMipmaps = false;
    depth.minFilter = THREE.LinearFilter;
    const material = new THREE.ShaderMaterial({
        name: 'favela-interni',
        side: THREE.DoubleSide,
        toneMapped: false,
        precision: 'highp',
        extensions: { derivatives: true, shaderTextureLOD: true },
        uniforms: { rooms: { value: rooms }, depths: { value: depth }, time: timeUniform },
        vertexShader: `
            attribute vec2 roomPos; attribute vec2 roomSize; attribute vec3 roomSide; attribute float roomKind;
            varying vec2 vPos; varying vec2 vSize; varying vec3 vView; varying float vKind;
            void main() {
                vec4 world = modelMatrix * vec4(position, 1.0);
                vec3 d = world.xyz - cameraPosition;
                // Sguardo nello spazio della stanza: x verso destra, y in alto, z verso l'interno
                vec3 into = normal * sign(dot(d, normal));
                vec3 right = normalize(cross(into, vec3(0.0, 1.0, 0.0)));
                float same = sign(dot(right, roomSide));
                vView = vec3(dot(d, right), d.y, dot(d, into));
                vPos = vec2((roomPos.x - 0.5 * roomSize.x) * same, roomPos.y - 0.5 * roomSize.y) / ${METER};
                vSize = roomSize / ${METER}; vKind = roomKind;
                gl_Position = projectionMatrix * viewMatrix * world;
            }`,
        fragmentShader: `
            uniform sampler2D rooms; uniform sampler2D depths; uniform float time;
            varying vec2 vPos; varying vec2 vSize; varying vec3 vView; varying float vKind;
            const float DEPTH = 3.6;
            float grain(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
            // Da un punto della stanza (metri) al punto dell'atlante: camera a 5 m dal vetro, alta 1,4 m
            vec2 atlas(vec3 p, float kind) {
                vec2 q = vec2(p.x, p.y - 1.4) * 5.0 / (5.0 + p.z) / vec2(4.4, 2.9734) + 0.5;
                q = clamp(q, vec2(0.004, 0.035), vec2(0.996, 0.965));
                return vec2((mod(kind, 2.0) + q.x) / 2.0, (2.0 - floor(kind / 2.0) + q.y) / 3.0);
            }
            void main() {
                float kind = floor(vKind + 0.5);
                vec3 d = vView / max(vView.z, 0.08 * length(vView));
                vec3 p = vec3(vPos.x, vPos.y + 1.5, 0.0);
                // Avanza finché lo sguardo incontra un mobile o una parete
                float near = 0.0, far = DEPTH;
                for (int i = 1; i <= 14; i++) {
                    float z = DEPTH * float(i) / 14.0;
                    if (texture2D(depths, atlas(p + d * z, kind)).r * DEPTH <= z + 0.004) { far = z; break; }
                    near = z;
                }
                for (int i = 0; i < 5; i++) {
                    float z = 0.5 * (near + far);
                    if (texture2D(depths, atlas(p + d * z, kind)).r * DEPTH <= z + 0.004) far = z; else near = z;
                }
                float lod = log2(max(1.0, length(fwidth(vPos)) * 150.0));
                // Sul bordo di un mobile si prende il colore di ciò che c'è dietro, senza sbavature
                float back = max(0.0, far - 0.16);
                float jump = texture2D(depths, atlas(p + d * back, kind)).r - texture2D(depths, atlas(p + d * far, kind)).r;
                vec3 color = texture2DLodEXT(rooms, atlas(p + d * (jump > 0.11 ? back : far), kind), lod).rgb;
                color = mix(vec3(dot(color, vec3(0.3, 0.6, 0.1))), color, 1.12) * 0.92;

                float secret = step(3.5, kind);
                color = mix(color, pow(color, vec3(1.15)), secret);
                vec2 g = vPos / vSize + 0.5;
                // Tende leggere ai lati, appena dietro il vetro
                vec2 c = g + d.xy * 0.08 / vSize;
                float folds = 0.5 + 0.5 * sin(c.x * vSize.x * 42.0 + sin(c.y * 5.0) * 0.8);
                float open = mix(0.13 + 0.02 * sin(c.y * 3.0 + kind) - 0.03 * c.y, 0.05, secret);
                float curtain = 1.0 - smoothstep(open - 0.006, open + 0.006, min(c.x, 1.0 - c.x));
                vec3 cloth = mod(kind, 2.0) < 0.5 ? vec3(0.80, 0.70, 0.52) : vec3(0.62, 0.30, 0.20);
                color = mix(color, cloth * (0.42 + 0.42 * folds), curtain * 0.94);
                // Vetro: riflesso del cielo più forte di sbieco, righe di luce, polvere ai bordi
                float grazing = pow(1.0 - normalize(vView).z, 3.0);
                float streak = smoothstep(0.10, 0.0, abs(fract((g.x + g.y * 0.55) * 0.9 + kind * 0.37) - 0.5) - 0.07);
                color = mix(color, mix(vec3(0.72, 0.80, 0.88), vec3(0.45, 0.65, 0.86), g.y), 0.01 + 0.30 * grazing + 0.05 * streak);
                float border = min(min(g.x, 1.0 - g.x) * vSize.x, min(g.y, 1.0 - g.y) * vSize.y);
                float dust = (1.0 - smoothstep(0.0, 0.16, border)) * (0.28 + 0.2 * grain(vPos * 55.0)) + 0.025 * grain(vPos * 95.0);
                color = mix(color, vec3(0.55, 0.50, 0.42), dust);
                // Stanza del quadro: bagliore dorato e un riflesso che attraversa il vetro
                float sweep = fract(time * 0.22) * 3.4 - 0.9;
                float shine = exp(-pow((g.x + g.y * 0.35 - sweep) * 9.0, 2.0));
                float glow = (0.5 + 0.5 * sin(time * 1.7)) * (1.0 - smoothstep(0.0, 0.55, border));
                color += secret * (vec3(1.0, 0.86, 0.50) * shine * 0.40 + vec3(1.0, 0.72, 0.25) * 0.16 * glow);
                gl_FragColor = vec4(color, 1.0);
            }`
    });
    const mesh = new THREE.Mesh(geo, material);
    mesh.name = 'favela-interni';
    return mesh;
}

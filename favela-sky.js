// Cielo animato e salita tra le nuvole.
// textures/cielo.webp     = cielo visto dalla favela (elevazione -4..60 gradi)
// textures/cielo_alto.webp = mare di nuvole visto dall'alto (elevazione -40..50 gradi)
// textures/nuvole.webp    = 4 nuvole singole, attraversate durante la salita

const SKY_LIFT = 60;            // metri di salita della maglia
const SKY_DRIFT = 0.0035;       // velocità del vento (radianti al secondo)

function createSky() {
    const uniforms = {
        low: { value: favelaTextures.cielo || null },
        high: { value: favelaTextures.cielo_alto || null },
        horizon: { value: new THREE.Color(FAVELA_HORIZON) },
        time: { value: 0 },
        altitude: { value: 0 }
    };
    [uniforms.low.value, uniforms.high.value].forEach(tex => {
        if (!tex) return;
        // Niente mipmap: eviterebbe una riga verticale dove il panorama si richiude
        tex.generateMipmaps = false;
        tex.minFilter = THREE.LinearFilter;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.needsUpdate = true;
    });
    const material = new THREE.ShaderMaterial({
        uniforms,
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: `
            varying vec3 vDir;
            void main() {
                vDir = position;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }`,
        fragmentShader: `
            uniform sampler2D low, high;
            uniform vec3 horizon;
            uniform float time, altitude;
            varying vec3 vDir;

            // Due copie leggermente deformate che si danno il cambio: le nuvole si gonfiano senza scatti
            vec3 flowing(sampler2D map, vec2 uv, float strength) {
                vec2 flow = vec2(sin(uv.y * 31.0 + uv.x * 25.13) + 0.5 * sin(uv.x * 62.83 + 1.3),
                                 0.8 * cos(uv.x * 37.7 + uv.y * 17.0)) * strength;
                float p = fract(time * 0.035), q = fract(time * 0.035 + 0.5);
                vec3 a = texture2D(map, uv + flow * (p - 0.5)).rgb;
                vec3 b = texture2D(map, uv + flow * (q - 0.5) + vec2(0.0, 0.0)).rgb;
                return mix(a, b, abs(p * 2.0 - 1.0));
            }

            void main() {
                vec3 d = normalize(vDir);
                float el = degrees(asin(clamp(d.y, -1.0, 1.0)));
                float az = atan(d.z, d.x) / 6.2831853 + time * ${(SKY_DRIFT / (Math.PI * 2)).toFixed(6)};
                vec3 color = horizon;
                // Salendo, il cielo della favela scorre verso il basso e sotto compare il mare di nuvole
                if (altitude < 1.0) {
                    float e = el + altitude * 26.0;
                    color = mix(horizon, flowing(low, vec2(az, (e + 4.0) / 64.0), 0.006), smoothstep(-4.0, -1.0, e));
                }
                if (altitude > 0.0) {
                    float e = el - (1.0 - altitude) * 14.0;
                    vec3 top = flowing(high, vec2(az, (e + 40.0) / 90.0), 0.005);
                    color = mix(color, top, smoothstep(0.35, 1.0, altitude));
                }
                gl_FragColor = vec4(color, 1.0);
            }`
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 32), material);
    sky.name = material.name = 'sfondo-cielo';
    sky.frustumCulled = false;
    sky.renderOrder = 10; // per ultimo: si disegna solo dove non ci sono case
    return sky;
}

// Nuvole vere e proprie intorno al percorso di salita della maglia
function createClouds() {
    const group = new THREE.Group();
    group.name = 'nuvole';
    group.visible = false;
    if (!favelaTextures.nuvole) return group;
    const materials = [0, 1, 2, 3].map(i => {
        const map = favelaTextures.nuvole.clone();
        map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
        map.repeat.set(0.5, 0.5);
        map.offset.set((i % 2) * 0.5, i < 2 ? 0 : 0.5);
        map.needsUpdate = true;
        return new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false });
    });
    const rnd = sceneryRandom(1994);
    const add = (radius, y, size) => {
        const cloud = new THREE.Sprite(materials[Math.floor(rnd() * 4)]);
        const angle = rnd() * Math.PI * 2;
        cloud.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
        cloud.scale.set(size * 1.15, size, 1);
        cloud.renderOrder = 11;
        cloud.userData = { y, phase: rnd() * 6.28 };
        group.add(cloud);
    };
    for (let i = 0; i < 9; i++) add(6 + rnd() * 6, 14 + i * 4, 4 + rnd() * 4);              // si attraversano salendo
    for (let i = 0; i < 9; i++) add(20 + rnd() * 16, SKY_LIFT - 9 + rnd() * 16, 7 + rnd() * 8); // attorno alla maglia
    return group;
}

// Chiamata a ogni fotogramma. altitude: 0 = favela, 1 = sopra le nuvole
function updateSky(sky, clouds, camera, time, altitude) {
    sky.position.copy(camera.position);
    sky.material.uniforms.time.value = time;
    sky.material.uniforms.altitude.value = altitude;
    clouds.visible = altitude > 0;
    if (!clouds.visible) return;
    clouds.rotation.y = -time * 0.012;
    clouds.children.forEach(c => { c.position.y = c.userData.y + Math.sin(time * 0.35 + c.userData.phase) * 0.35; });
}

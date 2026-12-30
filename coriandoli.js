// Coriandoli dentro la favela quando un ordine è completato: partono dal campo, volteggiano e dopo pochi secondi spariscono.
// Il movimento è calcolato dalla scheda grafica: finita la festa non resta niente in memoria.

const CONFETTI = { count: 1100, countPhone: 480, life: 6.2, colors: ['#ffdf00', '#ffdf00', '#12a54a', '#12a54a', '#2256c4', '#ffffff', '#ff5a36'] };
let confettiMesh = null;

function launchConfetti() {
    if (reducedMotionQuery.matches || !scene) return;
    clearConfetti();
    const phone = window.innerWidth <= 768, count = phone ? CONFETTI.countPhone : CONFETTI.count, rnd = Math.random;
    const forward = new THREE.Vector3().subVectors(cameraTarget, cameraBase).setY(0).normalize(), right = new THREE.Vector3(-forward.z, 0, forward.x);
    const half = Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
    // Sei colpi, vicini e lontani. Sul computer più a sinistra: a destra c'è il pannello
    const shots = [[5.5, -0.62, 0], [8, -0.1, 0.18], [6.5, 0.32, 0.42], [11, -0.55, 0.62], [10, 0.12, 0.85], [7, -0.35, 1.15]];
    const start = new Float32Array(count * 3), speed = new Float32Array(count * 3), tint = new Float32Array(count * 3), random = new Float32Array(count * 4), delay = new Float32Array(count);
    const p = new THREE.Vector3(), color = new THREE.Color();
    for (let i = 0; i < count; i++) {
        const [far, side, when] = shots[i % shots.length], turn = rnd() * 6.283, spread = Math.sqrt(rnd()) * 0.42, power = far * (0.75 + rnd() * 0.75);
        p.copy(cameraBase).addScaledVector(forward, far).addScaledVector(right, side * half * far * (phone ? 1.1 : 1));
        start.set([p.x + (rnd() - 0.5) * 0.3, cameraBase.y - far * 0.30, p.z + (rnd() - 0.5) * 0.3], i * 3);
        speed.set([Math.cos(turn) * spread * power, power * (1.15 - spread * 0.5), Math.sin(turn) * spread * power], i * 3);
        color.set(CONFETTI.colors[Math.floor(rnd() * CONFETTI.colors.length)]).toArray(tint, i * 3);
        random.set([rnd(), rnd(), rnd(), far * 0.0068], i * 4);
        delay[i] = when + rnd() * 0.10;
    }
    const plane = new THREE.PlaneGeometry(1, 1, 1, 4), geometry = new THREE.InstancedBufferGeometry();
    geometry.index = plane.index;
    geometry.setAttribute('position', plane.attributes.position);
    geometry.setAttribute('uv', plane.attributes.uv);
    [['start', start, 3], ['speed', speed, 3], ['tint', tint, 3], ['random', random, 4], ['delay', delay, 1]].forEach(([name, data, size]) => geometry.setAttribute(name, new THREE.InstancedBufferAttribute(data, size)));
    geometry.instanceCount = count;
    const time = { value: 0 }, material = new THREE.ShaderMaterial({
        uniforms: { time, life: { value: CONFETTI.life } }, side: THREE.DoubleSide,
        vertexShader: `
            attribute vec3 start, speed, tint; attribute vec4 random; attribute float delay;
            uniform float time, life;
            varying vec3 vTint; varying vec2 vUv; varying float vRound, vShade;
            void main() {
                float t = max(0.0, time - delay), end = life - 1.2 * random.x - delay;
                // L'aria frena subito lo sparo, poi il foglietto scende piano
                float drag = 1.7 + random.y, gone = (1.0 - exp(-drag * t)) / drag, fall = 0.75 + 0.75 * random.z;
                vec3 p = start + speed * gone;
                p.y -= fall * (t - gone);
                float beat = t * (2.4 + 2.6 * random.x) + random.y * 6.283;
                p.x += (sin(beat) * 0.16 + t * 0.10) * smoothstep(0.3, 1.2, t);
                p.z += cos(beat * 0.8) * 0.13 * smoothstep(0.3, 1.2, t);
                float size = random.w * (0.8 + 0.6 * random.z) * smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(end - 0.9, end, t));
                bool strip = random.y > 0.86; // qualche stella filante
                vec3 q = vec3(position.x * (strip ? 0.38 : 1.0), position.y * (strip ? 4.2 : 1.45), 0.0);
                q.z = strip ? sin(position.y * 9.0 + beat) * 0.55 : position.y * position.y * 0.9;
                vec3 n = vec3(0.0, 0.0, 1.0);
                float a = beat * 1.7 + random.z * 6.0, b = random.x * 6.283 + t * (random.y - 0.5) * 5.0;
                mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cos(a), sin(a), 0.0, -sin(a), cos(a)), ry = mat3(cos(b), 0.0, -sin(b), 0.0, 1.0, 0.0, sin(b), 0.0, cos(b));
                q = ry * rx * q * size; n = ry * rx * n;
                float sun = dot(n, normalize(vec3(0.45, 0.8, 0.4)));
                vShade = 0.80 + 0.26 * abs(sun) + 0.35 * pow(abs(sun), 14.0);
                vTint = tint; vUv = uv; vRound = random.x > 0.72 && !strip ? 1.0 : 0.0;
                gl_Position = projectionMatrix * viewMatrix * vec4(p + q, 1.0);
            }`,
        fragmentShader: `
            varying vec3 vTint; varying vec2 vUv; varying float vRound, vShade;
            void main() {
                if (vRound > 0.5 && distance(vUv, vec2(0.5)) > 0.5) discard;
                gl_FragColor = vec4(vTint * vShade, 1.0);
            }`
    });
    confettiMesh = new THREE.Mesh(geometry, material);
    confettiMesh.name = 'coriandoli';
    confettiMesh.frustumCulled = false;
    const began = performance.now();
    confettiMesh.onBeforeRender = () => { time.value = (performance.now() - began) / 1000; };
    scene.add(confettiMesh);
    const mine = confettiMesh;
    setTimeout(() => { if (confettiMesh === mine) clearConfetti(); }, CONFETTI.life * 1000 + 300);
}

function clearConfetti() {
    if (!confettiMesh) return;
    scene.remove(confettiMesh);
    confettiMesh.geometry.dispose();
    confettiMesh.material.dispose();
    confettiMesh = null;
}

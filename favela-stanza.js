// La stanza del tesoro: luccichio sulla finestra, ingresso al clic, quadro nascosto nell'armadio e uscita.
// La stanza è un modello con le luci già calcolate (stanze/stanza_quadro.glb.gz), quindi pesa pochissimo.

const secretRoom = {
    busy: false,      // si sta entrando o uscendo
    inside: false,
    scene: null, camera: null, painting: null, loading: null, sparkles: null,
    x: 0, y: 0, goalX: 0, goalY: 0,  // spostamento della camera, da -1 a 1
    near: 0, goalNear: 0,
    found: false, open: 0, doors: null, glow: null, // il quadro è chiuso nell'armadio finché non lo si scopre
    drag: null, saved: null, passing: false
};
const ROOM_START = new THREE.Vector3(-0.15, 1.5, -0.45);
const ROOM_REACH = { x: 0.7, y: 0.28, yaw: 0.2, pitch: 0.07 }; // metri di spostamento e lieve rotazione: mai un giro completo
const ROOM_PAINTING = { x: 1.45, y: 1.22, z: -3.495, w: 1.10, h: 1.336 };
const ROOM_WARDROBE = { x: 1.45, front: -3.04, bottom: 0.115, height: 2.065, swing: 1.95 }; // ante chiuse e apertura in radianti
const ROOM_HINTS = {
    seek: 'In questa stanza è nascosto un tesoro. Riesci a trovarlo?',
    help: 'Indizio: guarda dove filtra un filo di luce',
    found: 'L’hai trovato! Clicca il quadro per avvicinarti'
};

// Scintille a stella che si accendono e si spengono
function createSparkles(points, size, color) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points.flatMap(p => [p.x, p.y, p.z]), 3));
    geo.setAttribute('seed', new THREE.Float32BufferAttribute(points.map((_, i) => (i * 0.618) % 1), 1));
    const material = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
        uniforms: { time: timeUniform, size: { value: size }, tint: { value: new THREE.Color(color) }, viewport: { value: window.innerHeight } },
        vertexShader: `
            attribute float seed; uniform float time; uniform float size; uniform float viewport; varying float vGlow;
            void main() {
                float t = fract(time * (0.24 + 0.16 * seed) + seed * 7.3);
                vGlow = pow(max(0.0, sin(3.14159 * min(1.0, t * 2.2))), 3.0);
                vec4 p = modelViewMatrix * vec4(position, 1.0);
                gl_Position = projectionMatrix * p;
                gl_PointSize = max(3.0, size * (0.5 + 0.5 * fract(seed * 5.7)) * (0.4 + 0.6 * vGlow) * viewport * projectionMatrix[1][1] * 0.5 / -p.z);
            }`,
        fragmentShader: `
            uniform vec3 tint; varying float vGlow;
            void main() {
                vec2 p = abs(gl_PointCoord - 0.5) * 2.0;
                float star = 0.035 / (p.x * p.y * 9.0 + 0.035) * (1.0 - smoothstep(0.35, 1.0, length(p)));
                float core = exp(-dot(p, p) * 26.0);
                gl_FragColor = vec4(mix(tint, vec3(1.0), core) * (star + core) * vGlow, 1.0);
            }`
    });
    const mesh = new THREE.Points(geo, material);
    mesh.frustumCulled = false;
    mesh.onBeforeRender = r => { material.uniforms.viewport.value = r.domElement.height; };
    return mesh;
}

// Scintille davanti alla finestra e porta nella nicchia della casa di mattoni
function addSecretWindow(model) {
    const rnd = sceneryRandom(12), W = SECRET_WINDOW;
    const points = Array.from({ length: 11 }, () => W.left.clone().lerp(W.right, 0.04 + rnd() * 0.92)
        .add(new THREE.Vector3(0, (0.05 + rnd() * 0.9) * W.height, 0)).addScaledVector(W.out, 0.07 + rnd() * 0.05));
    secretRoom.sparkles = createSparkles(points, 0.34, 0xffd977);
    model.add(secretRoom.sparkles);
}

function addDoor(model) {
    loadModel('stanze/porta.glb.gz?v=2').then(gltf => {
        const map = new THREE.TextureLoader().load('stanze/porta.webp?v=2');
        map.flipY = false;
        map.anisotropy = 8;
        gltf.scene.traverse(child => {
            if (!child.isMesh) return;
            child.material = new THREE.MeshPhongMaterial({ map, color: new THREE.Color(0.56, 0.54, 0.52), specular: 0x111111, shininess: 12 });
            child.receiveShadow = true;
        });
        gltf.scene.name = 'porta';
        gltf.scene.scale.set(METER, METER, METER);
        gltf.scene.position.set(-2.161, -2.866, -4.63);
        model.add(gltf.scene);
    }).catch(error => console.error('Porta non caricata:', error));
}

// Vero se il raggio colpisce il vetro della finestra segreta (solo dalle viste da cui si vede)
function isRayOnSecretWindow(ray) {
    if (!secretRoom.sparkles || (currentSlide !== 0 && currentSlide !== 3) || cameraFlight || scrollProgress > 0.05) return false;
    const W = SECRET_WINDOW, hit = new THREE.Vector3();
    if (!ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(W.out, W.left), hit)) return false;
    const side = W.right.clone().sub(W.left), u = hit.sub(W.left).dot(side) / side.lengthSq(), v = hit.y / W.height;
    const margin = window.innerWidth < 768 ? 0.7 : 0.04; // sul telefono si tocca con il dito: zona più ampia
    return u > -margin && u < 1 + margin && v > -margin && v < 1 + margin;
}

// A ogni visita il quadro torna nascosto
function resetWardrobe() {
    const s = secretRoom;
    s.found = false;
    s.open = 0;
    s.painting.visible = s.shine.visible = false;
    s.glow.visible = true;
    document.body.classList.remove('room-found');
    roomElement('.room-hint').innerText = ROOM_HINTS.seek;
}

// Clic sull'armadio: le ante si aprono e compare il quadro con la scheda per comprarlo
function openWardrobe() {
    const s = secretRoom;
    if (s.found) return;
    s.found = true;
    s.painting.visible = true;
    s.glow.visible = false;
    s.goalNear = 0.45;
    const visit = s.visit, calm = reducedMotionQuery.matches;
    gsap.to(s, {
        open: 1, duration: calm ? 0.01 : 1.7, ease: 'power2.inOut',
        onComplete: () => {
            if (s.visit !== visit || !s.inside) return;
            s.shine.visible = true;
            document.body.classList.add('room-found');
            roomElement('.room-hint').innerText = ROOM_HINTS.found;
        }
    });
}

// Carica la stanza solo quando serve, per non rallentare l'avvio del sito
function loadSecretRoom() {
    if (secretRoom.loading) return secretRoom.loading;
    const small = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || renderer.capabilities.maxTextureSize < 4096;
    const texture = url => new Promise((resolve, reject) => new THREE.TextureLoader().load(url, resolve, undefined, reject));
    secretRoom.loading = Promise.all([
        loadModel('stanze/stanza_quadro.glb.gz?v=8'),
        texture(`stanze/stanza_quadro${small ? '_2k' : ''}.webp?v=7`),
        texture('stanze/quadro.webp?v=1')
    ]).then(([gltf, light, picture]) => {
        const room = new THREE.Scene(), P = ROOM_PAINTING;
        room.background = new THREE.Color(0x0b0a08);
        light.flipY = false;
        light.anisotropy = picture.anisotropy = 8;
        const surface = new THREE.MeshBasicMaterial({ map: light, color: new THREE.Color(1.16, 1.13, 1.08), toneMapped: false, side: THREE.DoubleSide });
        gltf.scene.traverse(child => { if (child.isMesh) child.material = surface; });
        secretRoom.doors = ['anta_s', 'anta_d'].map(name => gltf.scene.getObjectByName(name));
        const painting = new THREE.Mesh(new THREE.PlaneGeometry(P.w, P.h), new THREE.MeshBasicMaterial({ map: picture, toneMapped: false }));
        painting.position.set(P.x, P.y, P.z);
        const rnd = sceneryRandom(8);
        const glints = Array.from({ length: 9 }, (_, i) => new THREE.Vector3(P.x + (rnd() - 0.5) * P.w, P.y + (i % 2 ? 0.5 : -0.5) * P.h * (0.9 + rnd() * 0.12), P.z + 0.03));
        const shine = createSparkles(glints, 0.16, 0xffe2a0);
        // Indizio: un filo di luce e qualche scintilla fra le due ante
        const W = ROOM_WARDROBE, glow = new THREE.Group();
        const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.16, W.height), new THREE.ShaderMaterial({
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
            uniforms: { time: timeUniform },
            vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
            fragmentShader: `
                uniform float time; varying vec2 vUv;
                void main() {
                    float d = abs(vUv.x - 0.5) * 2.0;
                    float ends = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
                    float pulse = 0.55 + 0.45 * sin(time * 1.7) * sin(time * 0.6);
                    gl_FragColor = vec4(vec3(1.0, 0.78, 0.36) * (exp(-d * d * 900.0) * 0.9 + exp(-d * 6.0) * 0.16 * pulse) * ends, 1.0);
                }`
        }));
        beam.position.set(W.x, W.bottom + W.height / 2, W.front + 0.004);
        glow.add(beam, createSparkles(Array.from({ length: 4 }, (_, i) => new THREE.Vector3(W.x + (rnd() - 0.5) * 0.02, W.bottom + (0.15 + i * 0.23) * W.height, W.front + 0.03)), 0.11, 0xffe2a0));
        room.add(gltf.scene, painting, shine, glow);
        secretRoom.shine = shine;
        secretRoom.glow = glow;
        secretRoom.painting = painting;
        secretRoom.camera = new THREE.PerspectiveCamera(56, 1, 0.05, 30);
        secretRoom.camera.rotation.order = 'YXZ';
        secretRoom.scene = room;
        resetWardrobe();
        // Prepara tutto in anticipo, così entrando non ci sono scatti
        renderer.compile(room, secretRoom.camera);
        renderer.initTexture(light);
        renderer.initTexture(picture);
    }).catch(error => {
        secretRoom.loading = null; // al prossimo clic si riprova
        throw error;
    });
    return secretRoom.loading;
}

function roomElement(selector) {
    if (!document.getElementById('room-ui')) {
        document.body.insertAdjacentHTML('beforeend', `
            <div id="room-ui">
                <div class="room-fade"></div>
                <button type="button" class="room-exit" aria-label="Esci dalla stanza">${icon('exit')}Esci dalla stanza</button>
                <div class="room-buy-card">
                    <span class="room-buy-tag">Edizione limitata · ${PAINTING_PRODUCT.pieces} pezzi</span>
                    <strong>${PAINTING_PRODUCT.name}</strong>
                    <button type="button" class="room-buy"><span>Acquista il quadro</span><b>${formatEuro(PAINTING_PRODUCT.price)}</b></button>
                    <p class="room-buy-note" role="status"></p>
                </div>
                <p class="room-hint" role="status"></p>
            </div>`);
    }
    return document.querySelector('#room-ui ' + selector);
}

const fadeRoom = (opacity, duration) => new Promise(done => gsap.to(roomElement('.room-fade'), { opacity, duration, ease: 'power1.inOut', onComplete: done }));

function moveToWindow(from, to, duration, ease) {
    const state = { t: 0 };
    return new Promise(done => gsap.to(state, {
        t: 1, duration, ease,
        onUpdate: () => {
            cameraBase.lerpVectors(from.base, to.base, state.t);
            cameraTarget.lerpVectors(from.target, to.target, Math.min(1, state.t * 1.25));
            cameraRig.homeness = from.homeness + (to.homeness - from.homeness) * state.t;
        },
        onComplete: done
    }));
}

const windowPose = () => ({
    base: SECRET_WINDOW.center.clone().addScaledVector(SECRET_WINDOW.out, 0.75),
    target: SECRET_WINDOW.center.clone().addScaledVector(SECRET_WINDOW.out, -1),
    homeness: 0
});

async function enterSecretRoom() {
    if (secretRoom.busy || secretRoom.inside) return;
    secretRoom.busy = true;
    const calm = reducedMotionQuery.matches, s = secretRoom;
    s.saved = { base: cameraBase.clone(), target: cameraTarget.clone(), homeness: cameraRig.homeness };
    roomElement('.room-fade');
    document.body.style.cursor = 'default';
    document.body.classList.add('room-open');
    const ready = loadSecretRoom().then(() => true, error => { console.error('Stanza non caricata:', error); return false; });
    const flight = moveToWindow(s.saved, windowPose(), calm ? 0.3 : 1.7, 'power2.in');
    await new Promise(r => setTimeout(r, calm ? 0 : 1250));
    await Promise.all([flight, fadeRoom(1, 0.45)]);
    if (await ready) {
        s.x = s.y = s.goalX = s.goalY = 0;
        roomElement('.room-buy-note').innerText = '';
        gsap.killTweensOf(s, 'open');
        resetWardrobe();
        const visit = s.visit = (s.visit || 0) + 1;
        setTimeout(() => { // chi non lo trova riceve un aiuto
            if (s.inside && s.visit === visit && !s.found) roomElement('.room-hint').innerText = ROOM_HINTS.help;
        }, 14000);
        s.near = calm ? 0 : -0.22; // si entra con un ultimo passo in avanti
        s.goalNear = 0;
        s.inside = true;
        document.body.classList.add('room-inside');
        roomElement('.room-exit').focus({ preventScroll: true });
        await fadeRoom(0, 0.7);
        s.busy = false;
    } else {
        await backToFavela();
    }
}

// Se la stanza non si carica si torna alla vista di prima
async function backToFavela() {
    const s = secretRoom;
    fadeRoom(0, 0.5);
    await moveToWindow(windowPose(), s.saved, reducedMotionQuery.matches ? 0.3 : 1.4, 'power2.out');
    document.body.classList.remove('room-open');
    s.busy = false;
}

// Uscita: si arretra dal quadro, si passa la finestra e l'inquadratura si allarga fino al campo
async function leaveSecretRoom() {
    const s = secretRoom, calm = reducedMotionQuery.matches;
    if (s.busy || !s.inside) return;
    s.busy = true;
    s.drag = null;
    s.goalX = s.goalY = 0;
    s.goalNear = calm ? 0 : -0.35;
    toggleCartDrawer(false);
    await new Promise(r => setTimeout(r, calm ? 0 : 250));
    await fadeRoom(1, 0.45);

    s.inside = false;
    document.body.classList.remove('room-inside');
    document.body.style.cursor = 'default';
    if (document.activeElement) document.activeElement.blur();
    const pose = windowPose();
    cameraBase.copy(pose.base);
    cameraTarget.copy(pose.target);
    cameraRig.homeness = 0;
    s.passing = true; // questo clic sul menu è nostro: non va bloccato
    if (currentSlide !== 0) triggerMenuClick(0);
    s.passing = false;
    const flight = flyCamera(null, {
        via: pose.base.clone().addScaledVector(SECRET_WINDOW.out, 9).add(new THREE.Vector3(0, 1.2, 0)),
        duration: calm ? 0.35 : 3.2
    });
    fadeRoom(0, 0.8);
    await new Promise(r => setTimeout(r, calm ? 350 : 2300)); // i pannelli tornano mentre si arriva
    document.body.classList.remove('room-open');
    await flight;
    s.busy = false;
}

// Cosa c'è sotto il puntatore: le ante chiuse, poi il quadro
function isOnTreasure(e) {
    const s = secretRoom, ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(e.clientX / window.innerWidth * 2 - 1, 1 - e.clientY / window.innerHeight * 2), s.camera);
    return ray.intersectObjects(s.found ? [s.painting] : s.doors, true).length > 0;
}

function renderSecretRoom(delta, time) {
    const s = secretRoom, cam = s.camera, P = ROOM_PAINTING;
    const slow = reducedMotionQuery.matches ? 1 : 1 - Math.exp(-delta * 3);
    s.x += (s.goalX - s.x) * slow;
    s.y += (s.goalY - s.y) * slow;
    s.near += (s.goalNear - s.near) * slow;

    s.doors[0].rotation.y = -s.open * ROOM_WARDROBE.swing;
    s.doors[1].rotation.y = s.open * ROOM_WARDROBE.swing;

    cam.aspect = window.innerWidth / window.innerHeight;
    cam.fov = cam.aspect < 1 ? 74 : 60;
    cam.updateProjectionMatrix();
    // Da vicino il quadro riempie lo schermo, qualunque sia la sua forma
    const half = Math.tan(cam.fov * Math.PI / 360);
    const distance = Math.max(P.h / 2 / half, P.w / 2 / (half * cam.aspect)) * 1.12;
    const breath = reducedMotionQuery.matches ? 0 : 0.012;
    cam.position.lerpVectors(ROOM_START, new THREE.Vector3(P.x, P.y, P.z + distance), s.near);
    cam.position.x += Math.sin(time * 0.31) * breath;
    cam.position.y += Math.sin(time * 0.43) * breath;
    // La camera si sposta di lato e lo sguardo la segue appena: si vede la profondità senza girarsi
    const k = THREE.MathUtils.clamp(s.near, 0, 1), free = 1 - 0.8 * k;
    cam.position.x += s.x * ROOM_REACH.x * free;
    cam.position.y += s.y * ROOM_REACH.y * free;
    const rest = cam.aspect < 1 ? -0.12 * cam.aspect - 0.12 : -0.12;
    cam.rotation.set(-0.01 * (1 - k) + s.y * ROOM_REACH.pitch * (1 - 2 * k), rest * (1 - k) - s.x * ROOM_REACH.yaw * (1 - 2 * k), 0);
    renderer.render(s.scene, cam);
}

// Dentro la stanza i comandi del sito sono sospesi: questi ascoltatori arrivano per primi
function setupSecretRoomControls() {
    const s = secretRoom, limit = v => THREE.MathUtils.clamp(v, -1, 1);
    const cart = document.getElementById('cart-checkout-panel');
    const isCartOpen = () => cart.classList.contains('visible');
    const on = (type, handler, options) => window.addEventListener(type, e => {
        if (s.passing || (!s.busy && !s.inside)) return;
        // Il carrello aperto sopra la stanza funziona normalmente
        if (!s.busy && e.composedPath().includes(cart) && e.key !== 'Escape') return;
        e.stopImmediatePropagation();
        if (!s.busy) handler(e);
    }, Object.assign({ capture: true }, options));

    const nearest = () => s.found ? 1 : 0.35; // prima di aprire l'armadio ci si avvicina solo un po'
    let wasDrag = false;
    on('pointerdown', e => { s.drag = { x: e.clientX, y: e.clientY, moved: 0 }; wasDrag = false; });
    on('pointermove', e => {
        if (e.pointerType === 'mouse') {
            // Con il mouse la camera segue il puntatore
            s.goalX = limit(e.clientX / window.innerWidth * 2 - 1);
            s.goalY = limit(1 - e.clientY / window.innerHeight * 2);
            const overUI = e.target.closest && e.target.closest('button');
            document.body.style.cursor = !overUI && isOnTreasure(e) ? 'pointer' : 'default';
        } else if (s.drag) {
            // Con il dito si trascina la stanza
            const dx = e.clientX - s.drag.x, dy = e.clientY - s.drag.y;
            s.drag = { x: e.clientX, y: e.clientY, moved: s.drag.moved + Math.abs(dx) + Math.abs(dy) };
            s.goalX = limit(s.goalX - dx / window.innerWidth * 2.2);
            s.goalY = limit(s.goalY + dy / window.innerHeight * 2.2);
        }
    });
    ['pointerup', 'pointercancel'].forEach(type => on(type, () => {
        wasDrag = !!s.drag && s.drag.moved > 8;
        s.drag = null;
    }));
    on('click', e => {
        const button = e.target.closest && e.target.closest('button');
        if (button && button.matches('.room-exit')) return leaveSecretRoom();
        if (button && button.matches('.room-buy')) return buyPainting();
        if (isCartOpen()) return toggleCartDrawer(false);
        if (wasDrag || button || !isOnTreasure(e)) return;
        if (!s.found) return openWardrobe();
        s.goalNear = s.goalNear > 0.5 ? 0 : 1;
    });
    on('wheel', e => {
        e.preventDefault();
        s.goalNear = THREE.MathUtils.clamp(s.goalNear - e.deltaY * 0.0012, 0, nearest());
    }, { passive: false });
    ['mousemove', 'touchstart', 'touchmove'].forEach(type => on(type, () => {}));
    on('keydown', e => {
        if (e.key === 'Escape') return isCartOpen() ? toggleCartDrawer(false) : leaveSecretRoom();
        if (e.key === 'ArrowLeft') s.goalX = limit(s.goalX - 0.35);
        else if (e.key === 'ArrowRight') s.goalX = limit(s.goalX + 0.35);
        else if (e.key === 'ArrowUp') { // da tastiera: arrivati davanti all'armadio, si apre
            if (!s.found && s.goalNear >= nearest()) openWardrobe();
            else s.goalNear = Math.min(nearest(), s.goalNear + 0.25);
        }
        else if (e.key === 'ArrowDown') s.goalNear = Math.max(0, s.goalNear - 0.25);
    });
}

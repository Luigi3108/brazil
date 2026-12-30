// Il foglietto del quiz: un pezzo di carta portato dal vento.
// La carta prende l'aria quasi solo di piatto: per questo plana, sbanda, si capovolge e si incurva.

const PAPER = {
    width: 0.6, height: 0.3,
    gravity: 2.6,      // la carta è leggera: l'aria la sostiene quasi del tutto
    flatDrag: 3.4,     // resistenza di piatto
    edgeDrag: 0.22,    // resistenza di taglio
    turn: 5.5,         // quanto l'aria la fa ruotare
    spinDrag: 1.5,
    distance: 7,       // metri davanti alla camera
    speed: 1.9,        // velocità media del vento che la trasporta
    grab: 0.32         // metri attorno al centro in cui il clic la prende
};

const paper = {
    mesh: null, active: false, wait: 8, age: 0,
    velocity: new THREE.Vector3(), spin: new THREE.Vector3(),
    curl: 0, curlSpeed: 0, seed: 0,
    origin: new THREE.Vector3(), along: new THREE.Vector3(), reach: 4
};

// Biglietto nello stile del sito: verde scuro, oro, stemma e tagliando dello sconto
function drawPaper() {
    const canvas = document.createElement('canvas'), texture = new THREE.CanvasTexture(canvas), crest = new Image();
    canvas.width = 1024; canvas.height = 512;
    const paint = () => {
        const c = canvas.getContext('2d'), gold = c.createLinearGradient(700, 0, 1024, 512), green = c.createLinearGradient(0, 0, 700, 512);
        c.globalCompositeOperation = 'source-over';
        c.clearRect(0, 0, 1024, 512);
        green.addColorStop(0, '#0b5a34'); green.addColorStop(1, '#04190f');
        gold.addColorStop(0, '#ffe11a'); gold.addColorStop(1, '#ffb800');
        c.fillStyle = green; c.fillRect(0, 0, 1024, 512);
        // Rombo della bandiera in filigrana
        c.fillStyle = 'rgba(255, 223, 0, 0.10)';
        c.beginPath(); c.moveTo(20, 256); c.lineTo(350, 50); c.lineTo(680, 256); c.lineTo(350, 462); c.fill();
        c.fillStyle = gold; c.fillRect(712, 0, 312, 512);
        c.strokeStyle = '#ffdf00'; c.lineWidth = 10; c.strokeRect(20, 20, 672, 472);
        c.textBaseline = 'alphabetic'; c.textAlign = 'left';
        c.fillStyle = '#ffdf00'; c.font = '700 34px Barlow, sans-serif'; c.fillText('Quiz della Seleção', 238, 142);
        c.fillStyle = '#ffffff'; c.font = '800 104px "Bricolage Grotesque", sans-serif';
        c.fillText('JOGA', 236, 236, 430); c.fillText('BONITO', 236, 316, 430);
        c.fillStyle = 'rgba(255, 255, 255, 0.85)'; c.font = '600 30px Barlow, sans-serif'; c.fillText('Prendimi se ci riesci', 238, 382, 430);
        c.fillStyle = '#ffdf00';
        for (let i = 0; i < 5; i++) drawStar(c, 252 + i * 42, 436, 16);
        if (crest.naturalWidth) { const h = 230, w = h * crest.naturalWidth / crest.naturalHeight; c.drawImage(crest, 140 - w / 2, 256 - h / 2, w, h); }
        // Tagliando
        c.fillStyle = '#06351b'; c.textAlign = 'center';
        c.font = '700 128px Barlow, sans-serif'; c.fillText('-10%', 868, 280, 270);
        c.font = '700 32px Barlow, sans-serif'; c.fillText('sulle maglie', 868, 336, 260);
        c.strokeStyle = '#06351b'; c.lineWidth = 5; c.setLineDash([16, 14]);
        c.beginPath(); c.moveTo(712, 40); c.lineTo(712, 472); c.stroke(); c.setLineDash([]);
        // Tacche del biglietto
        c.globalCompositeOperation = 'destination-out';
        [[712, 0], [712, 512], [0, 256], [1024, 256]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 34, 0, 7); c.fill(); });
        texture.needsUpdate = true;
    };
    paint();
    // Stemma e caratteri arrivano dopo: il biglietto si ridisegna quando sono pronti
    crest.onload = paint;
    crest.src = 'Brazilian_Football_Confederation_logo.svg.png';
    if (document.fonts) Promise.all(['800 104px "Bricolage Grotesque"', '700 128px Barlow', '600 30px Barlow', '900 176px Outfit', '700 32px Barlow'].map(f => document.fonts.load(f))).then(paint, () => {});
    texture.anisotropy = 8;
    return texture;
}

function createPaper(scene) {
    const map = drawPaper();
    const material = new THREE.MeshLambertMaterial({
        map, color: new THREE.Color(0.5, 0.5, 0.5), emissiveMap: map, emissive: new THREE.Color(0.1, 0.1, 0.1), side: THREE.DoubleSide, alphaTest: 0.5
    });
    // Anche il retro si legge dritto
    material.onBeforeCompile = shader => {
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <map_fragment>', 'vec2 side = vec2(gl_FrontFacing ? vUv.x : 1.0 - vUv.x, vUv.y);\n' + THREE.ShaderChunk.map_fragment.replace(/vUv/g, 'side'))
            .replace('#include <emissivemap_fragment>', THREE.ShaderChunk.emissivemap_fragment.replace(/vUv/g, 'side'));
    };
    paper.mesh = new THREE.Mesh(new THREE.PlaneGeometry(PAPER.width, PAPER.height, 14, 6), material);
    paper.mesh.name = 'foglietto';
    paper.mesh.visible = false;
    paper.flat = paper.mesh.geometry.attributes.position.array.slice();
    scene.add(paper.mesh);
}

// Entra da un lato dell'inquadratura e la attraversa
function launchPaper() {
    const { mesh, along } = paper, forward = new THREE.Vector3().subVectors(cameraTarget, cameraBase).setY(0).normalize();
    const side = Math.random() < 0.5 ? 1 : -1;
    along.set(-forward.z, 0, forward.x).multiplyScalar(side);
    paper.reach = PAPER.distance * Math.tan(camera.fov * Math.PI / 360) * camera.aspect + 0.6;
    paper.origin.copy(cameraBase).addScaledVector(forward, PAPER.distance);
    paper.origin.y = 1.1;
    paper.seed = Math.random() * 100;
    paper.age = paper.curl = paper.curlSpeed = 0;
    mesh.position.copy(paper.origin).addScaledVector(along, -paper.reach);
    mesh.position.y += Math.random() * 0.7;
    mesh.rotation.set(Math.random() * 2, Math.random() * 6, Math.random() * 2);
    paper.velocity.copy(along).multiplyScalar(PAPER.speed);
    paper.spin.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(3);
    paper.active = mesh.visible = true;
}

function hidePaper(wait) {
    paper.active = false;
    if (paper.mesh) paper.mesh.visible = false;
    if (wait !== undefined) paper.wait = wait;
}

const paperNormal = new THREE.Vector3(), paperAir = new THREE.Vector3(), paperForce = new THREE.Vector3();
const paperTwist = new THREE.Vector3(), paperTurn = new THREE.Quaternion(), paperEdge = new THREE.Vector3();
function stepPaper(dt) {
    const { mesh, velocity, spin, along, seed } = paper, p = mesh.position, t = paper.age;
    paper.age += dt;

    // Vento: spinta media, raffiche, vortici e correnti che la tengono all'altezza degli occhi
    const gust = Math.max(0.35, 0.95 + 0.45 * Math.sin(t * 1.8 + seed) + 0.3 * Math.sin(t * 4.1 + seed * 2));
    const height = p.y - paper.origin.y;
    const depth = (p.x - paper.origin.x) * -along.z + (p.z - paper.origin.z) * along.x;
    paperAir.copy(along).multiplyScalar(PAPER.speed * gust);
    paperAir.y += 0.75 + 1.7 * Math.sin(t * 3.0 + seed) - 2.0 * height;
    const drift = 1.1 * Math.sin(t * 2.4 + seed * 3) - 1.4 * depth;
    paperAir.x -= along.z * drift;
    paperAir.z += along.x * drift;
    paperAir.sub(velocity); // aria vista dal foglio

    // L'aria spinge forte di piatto e quasi nulla di taglio
    paperNormal.set(0, 0, 1).applyQuaternion(mesh.quaternion);
    const flat = paperAir.dot(paperNormal), press = flat * (0.6 + Math.abs(flat));
    paperForce.copy(paperNormal).multiplyScalar(press * PAPER.flatDrag).addScaledVector(paperAir, PAPER.edgeDrag);
    paperForce.y -= PAPER.gravity;
    velocity.addScaledVector(paperForce, dt);

    // La spinta cade più vicino al bordo che va incontro all'aria: il foglio si impenna e si ribalta
    paperEdge.copy(paperAir).addScaledVector(paperNormal, -flat).multiplyScalar(-1);
    paperTwist.crossVectors(paperEdge, paperNormal).multiplyScalar(press * PAPER.turn);
    paperTwist.x += 1.6 * Math.sin(t * 2.1 + seed);
    paperTwist.y += 1.2 * Math.sin(t * 1.4 + seed * 1.3);
    paperTwist.z += 1.6 * Math.sin(t * 1.8 + seed * 0.7);
    spin.addScaledVector(paperTwist, dt).multiplyScalar(Math.exp(-PAPER.spinDrag * dt)).clampLength(0, 11);
    p.addScaledVector(velocity, dt);
    const angle = spin.length() * dt;
    if (angle > 1e-6) mesh.quaternion.premultiply(paperTurn.setFromAxisAngle(paperEdge.copy(spin).normalize(), angle)).normalize();

    // La carta si incurva sotto la spinta e torna indietro come una molla
    paper.curlSpeed += (press * 26 - paper.curl * 130 - paper.curlSpeed * 7) * dt;
    paper.curl = THREE.MathUtils.clamp(paper.curl + paper.curlSpeed * dt, -1.5, 1.5);
}

function bendPaper() {
    const position = paper.mesh.geometry.attributes.position, flat = paper.flat, t = paper.age;
    const curl = (paper.curl + 0.35) * 1.9; // curvatura (1 / raggio), mai del tutto piatta
    for (let i = 0; i < position.count; i++) {
        const x = flat[i * 3], y = flat[i * 3 + 1];
        // Arrotolata attorno a un cilindro: la carta si piega ma non si allunga
        const along = x + y * 0.35, bend = curl * along;
        const px = Math.abs(curl) > 0.01 ? Math.sin(bend) / curl - y * 0.35 : x;
        const pz = Math.abs(curl) > 0.01 ? (Math.cos(bend) - 1) / curl : 0;
        position.setXYZ(i, px, y, pz + 0.007 * Math.sin(x * 16 + y * 9 - t * 9));
    }
    position.needsUpdate = true;
    paper.mesh.geometry.computeVertexNormals();
}

// playable: si è nella vista generale; frozen: il quiz è aperto e il foglietto aspetta
function updatePaper(delta, playable, frozen) {
    if (!paper.mesh) return;
    if (!playable) { hidePaper(); return; }
    if (frozen) return;
    if (!paper.active) {
        paper.wait -= delta;
        if (paper.wait <= 0) launchPaper();
        return;
    }
    const steps = Math.max(1, Math.ceil(delta * 120));
    for (let i = 0; i < steps; i++) stepPaper(delta / steps);
    bendPaper();
    const travelled = paperEdge.subVectors(paper.mesh.position, paper.origin).dot(paper.along);
    if (travelled > paper.reach || paper.age > 40) hidePaper(7 + Math.random() * 9);
}

// Si prende solo cliccando proprio sul foglietto
const paperBall = new THREE.Sphere();
function isRayOnPaper(ray) {
    if (!paper.active) return false;
    paperBall.set(paper.mesh.position, PAPER.grab);
    return ray.intersectsSphere(paperBall);
}

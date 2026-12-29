// Il foglietto del quiz: un pezzo di carta portato dal vento.
// La carta prende l'aria quasi solo di piatto: per questo plana, sbanda, si capovolge e si incurva.

const PAPER = {
    width: 0.6, height: 0.3,
    gravity: 2.6,      // la carta è leggera: l'aria la sostiene quasi del tutto
    flatDrag: 3.4,     // resistenza di piatto
    edgeDrag: 0.22,    // resistenza di taglio
    turn: 7.5,         // quanto l'aria la fa ruotare
    spinDrag: 1.5,
    distance: 7,       // metri davanti alla camera
    speed: 0.95        // velocità media del vento che la trasporta
};

const paper = {
    mesh: null, active: false, wait: 8, age: 0,
    velocity: new THREE.Vector3(), spin: new THREE.Vector3(),
    curl: 0, curlSpeed: 0, seed: 0,
    origin: new THREE.Vector3(), along: new THREE.Vector3(), reach: 4
};

function drawPaper() {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 256;
    const c = canvas.getContext('2d');
    c.scale(2, 2);
    c.fillStyle = '#009B3A';
    c.fillRect(0, 0, 256, 128);
    c.strokeStyle = '#FFDF00';
    c.lineWidth = 8;
    c.strokeRect(4, 4, 248, 120);
    // Tacche del biglietto ai lati
    c.globalCompositeOperation = 'destination-out';
    c.beginPath();
    c.arc(0, 64, 20, 0, Math.PI * 2);
    c.arc(256, 64, 20, 0, Math.PI * 2);
    c.fill();
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = 'rgba(255, 223, 0, 0.4)';
    c.lineWidth = 2;
    c.setLineDash([5, 5]);
    c.beginPath();
    c.moveTo(60, 8);
    c.lineTo(60, 120);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#FFDF00';
    c.font = 'bold 20px "Outfit", sans-serif';
    c.fillText('JOGA QUIZ', 75, 45);
    c.fillStyle = '#FFFFFF';
    c.font = '500 11px "Plus Jakarta Sans", sans-serif';
    c.fillText('CLICCA PER -10%', 75, 75);
    c.fillStyle = 'rgba(255, 255, 255, 0.6)';
    c.font = 'bold 12px monospace';
    c.fillText('10%', 12, 60);
    c.fillText('OFF', 12, 75);
    c.fillStyle = 'rgba(255, 223, 0, 0.8)';
    c.font = '8px monospace';
    c.fillText('CODE: JOGA10', 75, 105);
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 4;
    return texture;
}

function createPaper(scene) {
    const map = drawPaper();
    const material = new THREE.MeshLambertMaterial({
        map, color: new THREE.Color(0.5, 0.5, 0.5), emissiveMap: map, emissive: new THREE.Color(0.1, 0.1, 0.1), side: THREE.DoubleSide, alphaTest: 0.5
    });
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
    const gust = 0.75 + 0.45 * Math.sin(t * 0.9 + seed) + 0.25 * Math.sin(t * 2.3 + seed * 2);
    const height = p.y - paper.origin.y;
    const depth = (p.x - paper.origin.x) * -along.z + (p.z - paper.origin.z) * along.x;
    paperAir.copy(along).multiplyScalar(PAPER.speed * gust);
    paperAir.y += 0.75 + 0.8 * Math.sin(t * 1.35 + seed) - 1.1 * height;
    const drift = 0.45 * Math.sin(t * 0.8 + seed * 3) - 0.5 * depth;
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
    spin.addScaledVector(paperTwist, dt).multiplyScalar(Math.exp(-PAPER.spinDrag * dt)).clampLength(0, 9);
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
    if (travelled > paper.reach || paper.age > 40) hidePaper(15 + Math.random() * 25);
}

// Il foglietto è piccolo e si muove: si clicca anche appena fuori dal bordo
const paperBall = new THREE.Sphere();
function isRayOnPaper(ray) {
    if (!paper.active) return false;
    paperBall.set(paper.mesh.position, 0.38);
    return ray.intersectsSphere(paperBall);
}

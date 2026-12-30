// Carrello della spesa vissuto sul tetto del palazzo con la bandiera: si clicca e apre il carrello, come il tasto in alto.
// Il modello (stanze/carrello.glb.gz) ha luci e ombre già calcolate nella texture.
// Per spostarlo basta cambiare SHOP_CART (x, altezza del tetto, z, rotazione, dimensione).
const SHOP_CART = { x: 7.42, y: 1.58, z: 1.96, turn: -0.4, size: 0.8 };
// Sullo schermo stretto del telefono quel palazzo non si vede: il carrello sta sul palazzo giallo al centro
const SHOP_CART_PHONE = { x: 3.45, y: 1.76, z: -4.92, turn: -0.30, size: 0.95 };
const shopCart = { group: null, body: null, box: null, hover: 0, over: false };

function createShopCart(isMobile) {
    const group = new THREE.Group(), body = new THREE.Group();
    group.name = 'carrello-tetto';
    group.add(body);
    Object.assign(shopCart, { group, body, box: new THREE.Box3(new THREE.Vector3(-0.66, 0, -0.34), new THREE.Vector3(0.62, 1.3, 0.36)) });
    shopCart.box.expandByScalar(isMobile ? 0.35 : 0.16); // più facile da toccare con il dito
    placeShopCart();
    window.addEventListener('resize', placeShopCart);

    Promise.all([
        loadModel('stanze/carrello.glb.gz?v=2'),
        new Promise((resolve, reject) => new THREE.TextureLoader().load('stanze/carrello.webp?v=2', resolve, undefined, reject))
    ]).then(([gltf, light]) => {
        light.flipY = false;
        light.anisotropy = 8;
        const surface = new THREE.MeshBasicMaterial({ map: light, color: new THREE.Color(1.08, 1.06, 1.02), toneMapped: false, side: THREE.DoubleSide });
        gltf.scene.traverse(child => {
            if (!child.isMesh) return;
            child.material = surface;
            child.castShadow = !isMobile;
        });
        body.add(gltf.scene);
        // Ombra morbida a terra, più scura sotto le ruote
        const map = festaCanvas(256, 160, (g, w, h) => {
            const spot = (x, y, r, dark) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(14,16,30,${dark})`); f.addColorStop(1, 'rgba(14,16,30,0)'); g.fillStyle = f; g.fillRect(0, 0, w, h); };
            g.save(); g.translate(0, h * 0.2); g.scale(1, 0.6); spot(w / 2, h / 2, w * 0.48, 0.62); g.restore();
            [[0.19, 0.24], [0.19, 0.76], [0.81, 0.30], [0.81, 0.70]].forEach(([x, y]) => spot(x * w, y * h, 20, 0.7));
        });
        const shade = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.98), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }));
        shade.rotation.x = -Math.PI / 2;
        shade.position.y = 0.012;
        body.add(shade);
        if (renderer) renderer.shadowMap.needsUpdate = true;
    }).catch(error => {
        group.visible = false; // resta comunque il tasto in alto
        console.error('Carrello 3D non caricato:', error);
    });
    return group;
}

function placeShopCart() {
    const spot = window.innerWidth / window.innerHeight < 1 ? SHOP_CART_PHONE : SHOP_CART, group = shopCart.group;
    if (group.userData.spot === spot) return;
    group.userData.spot = spot;
    group.position.set(spot.x, spot.y, spot.z);
    group.rotation.y = spot.turn;
    group.scale.setScalar(spot.size);
    if (renderer) renderer.shadowMap.needsUpdate = true; // l'ombra lo segue
}

function isRayOnShopCart(ray) {
    const group = shopCart.group;
    if (!group || !group.visible || !group.parent || !group.parent.visible || currentSlide !== 0 || isZoomed || cameraFlight || secretRoom.inside) return false;
    return ray.clone().applyMatrix4(new THREE.Matrix4().copy(group.matrixWorld).invert()).intersectsBox(shopCart.box);
}

// Col mouse sopra scorre un poco in avanti, come se qualcuno lo spingesse, e poi torna al suo posto
function updateShopCart(delta, time) {
    if (!shopCart.group) return;
    shopCart.hover += ((shopCart.over ? 1 : 0) - shopCart.hover) * (1 - Math.exp(-delta * 5));
    shopCart.body.position.x = shopCart.hover * 0.24;
}

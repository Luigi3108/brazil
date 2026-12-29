// 3D Brazil Experience - Joga Bonito
// Main Application Logic using Three.js & GSAP

// Player/Slide Data
const SLIDES_DATA = [
    {
        name: "BRAZIL",
        year: "2002",
        title: "JOGA BONITO",
        subtitle: "La Stagione d'Oro del 2002",
        content: "Nel 2002 la Seleção incanta il mondo con il Joga Bonito. Ronaldo Nazário, reduce da infortuni devastanti, guida il Brasile alla conquista del quinto titolo mondiale a Yokohama, segnando una doppietta leggendaria in finale contro la Germania. Una redenzione calcistica eterna.",
        number: "10",
        color: "#FFDF00",
        accent: "#009B3A",
        cameraZ: 4.8,
        windStrength: 1.0,
        particleColor: 0x009B3A
    },
    {
        name: "PELÉ",
        year: "1958-70",
        title: "O REI",
        subtitle: "Il Re del Calcio Mondiale",
        content: "Edson Arantes do Nascimento, noto come Pelé. L'unico calciatore della storia ad aver vinto tre campionati del mondo (1958, 1962 e 1970). Ha reso il numero 10 un simbolo universale di classe e grandezza, segnando più di 1200 reti in carriera.",
        number: "10",
        color: "#FFDF00",
        accent: "#009B3A",
        cameraZ: 4.5,
        windStrength: 1.2,
        particleColor: 0x009B3A
    },
    {
        name: "RONALDO",
        year: "1998-06",
        title: "O FENÔMENO",
        subtitle: "Il Centravanti Perfetto",
        content: "Potenza devastante, velocità supersonica e una tecnica ultraterrena. Ronaldo Nazário de Lima ha ridefinito il ruolo di attaccante. Nel 2002 ha firmato la più grande redenzione dello sport, segnando 8 gol e trascinando la Seleção sul tetto del mondo dopo il dramma del 1998. Semplicemente, il Fenomeno.",
        number: "9",
        color: "#FFDF00",
        accent: "#C5A000",
        cameraZ: 4.4,
        windStrength: 1.2,
        particleColor: 0xFFDF00
    },
    {
        name: "NEYMAR JR",
        year: "2010-26",
        title: "NEYMAR JR",
        subtitle: "L'Ultimo Dribblatore",
        content: "L'erede diretto dei grandi artisti del pallone brasiliani. Fantasia anarchica, accelerazioni brucianti e una capacità unica di saltare l'uomo. È diventato il miglior marcatore all-time nella storia della nazionale brasiliana superando la leggenda Pelé, portando l'oro olimpico a Rio 2016.",
        number: "10",
        color: "#FFDF00",
        accent: "#00FFC2",
        cameraZ: 4.2,
        windStrength: 1.1,
        particleColor: 0x00FFC2
    }
];

// ==========================================
// MAGLIE 3D: per sostituirle basta mettere il nuovo GLB (es. da Meshy) e modificare questa tabella
// ==========================================
// file: modello GLB | slide: scheda collegata (1 Pelé, 2 Ronaldo, 3 Neymar) | x, y, z: posizione in metri
// rotY: rotazione in radianti (il fronte deve guardare verso la camera iniziale: lo zoom si allinea da solo)
// height: altezza in metri (null = dimensione originale del file)
const JERSEY_MODELS = [
    { file: 'maglie/maglia_neymar.glb?v=8',  slide: 3, x: 5.05, y: 0.258, z: -2.32, rotY: -0.96, height: null }, // Neymar
    { file: 'maglie/maglia_pele.glb?v=8',    slide: 1, x: 0.31, y: -0.866, z: -2.32, rotY: 0,  height: null }, // Pelé
    { file: 'maglie/maglia_ronaldo.glb?v=8', slide: 2, x: 5.97, y: -0.346, z: 1.46,  rotY: -1.571, height: null }  // Ronaldo
];

// Global State
let scene, camera, renderer;
let favelaModel = null;
let hangingJerseys = [];
let currentSlide = 0;
let windStrengthUniform = { value: 1.0 };
let timeUniform = { value: 0.0 };
let favelaRadius = 15.0;
let cameraTarget = new THREE.Vector3(0, 0.05, 0);

// Rig camera: GSAP, zoom e scroll scrivono solo su cameraBase e cameraTarget (posa "base").
// La parallasse viene sommata alla camera vera in animate(), senza mai toccare la base.
const cameraBase = new THREE.Vector3(-6.59, 0.1, 14.12);
const cameraRig = { homeness: 1, parX: 0, parY: 0 }; // homeness: 1 = vista generale, 0 = zoom sulla maglia
const viewShift = { x: 0, y: 0 };   // spostamento dell'inquadratura (frazione dello schermo)
let zoomLayout = null;              // spazio libero accanto ai pannelli
let cameraFlight = null;            // volo di camera in corso
let liftedJersey = null;             // maglia portata in cielo
const FLIGHT_VIA = new THREE.Vector3(-1, 0.5, 6); // i voli si curvano verso il centro del campo
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let isZoomed = false;
let mouseX = 0, mouseY = 0;
let scrollProgress = 0;
let targetScrollProgress = 0;
const scrollState = { value: 0 };
let favelaMaterials = [];
let favelaSky = null;
let skyClouds = null;
let festa = null;
let isDiscountApplied = false;

// Corrispondenza tra indice della maglia e indice della slide (ricavata da JERSEY_MODELS)
const TSHIRT_TO_SLIDE = {};
const SLIDE_TO_TSHIRT = {};
JERSEY_MODELS.forEach((cfg, idx) => {
    TSHIRT_TO_SLIDE[idx] = cfg.slide;
    SLIDE_TO_TSHIRT[cfg.slide] = idx;
});

// Loader Tips for user education during long loading times
const LOADER_TIPS = [
    "Il 'Joga Bonito' rappresenta l'essenza dell'espressione creativa del calcio brasiliano.",
    "Ronaldo Nazário ha segnato 8 gol nel Mondiale 2002, guidando la nazionale alla vittoria.",
    "Il termine 'Joga Bonito' è stato reso famoso in tutto il mondo da una celebre campagna pubblicitaria nel 2006.",
    "Ronaldinho era noto per il suo sorriso in campo e le giocate di pura fantasia come l'elastico.",
    "Neymar Jr ha superato Pelé diventando il miglior marcatore della storia della Seleção."
];

// Helper to update loading bar progress
function updateLoadingProgress(percent) {
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    if (progressBar && progressText) {
        progressBar.style.width = `${percent}%`;
        progressText.innerText = `${percent}%`;
    }
}

// Helper to simulate a click on a menu item
function triggerMenuClick(index) {
    const menuItems = document.querySelectorAll('.menu-item');
    if (menuItems[index]) {
        menuItems[index].click();
    }
}

// Initialize Application
window.addEventListener('DOMContentLoaded', () => {
    // Select a random tip to show in the loading screen
    const tipText = document.getElementById('loader-tip-text');
    if (tipText) {
        const randomTip = LOADER_TIPS[Math.floor(Math.random() * LOADER_TIPS.length)];
        tipText.innerText = randomTip;
    }

    init3D();
    loadAssets().then(() => {
        try {
            setupSceneObjects();
            setupInteractiveUI();
        } catch (err) {
            console.error('Error during scene setup:', err);
        }

        // Fade out and hide the loading overlay
        const loader = document.getElementById('loader-overlay');
        if (loader) {
            loader.classList.add('loaded');
            setTimeout(() => {
                loader.style.display = 'none';
            }, 800);
        }

        animate(0);
    }).catch((err) => {
        console.error('Error loading assets:', err);
        const loader = document.getElementById('loader-overlay');
        if (loader) {
            loader.classList.add('loaded');
            setTimeout(() => {
                loader.style.display = 'none';
            }, 800);
        }
    });
});

// Setup 3D Scene
// Risoluzione iniziale: piena sulle schede dedicate, più prudente su quelle integrate
function getStartPixelRatio(isMobile) {
    if (isMobile) return Math.min(window.devicePixelRatio, 1.3);
    const gl = renderer.getContext();
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    const integrated = /Intel|UHD|Iris|SwiftShader|Basic Render|Radeon\(TM\) Graphics/i.test(gpu) && !/Arc/i.test(gpu);
    return Math.min(window.devicePixelRatio, integrated ? 1 : 1.75);
}

// Se i fotogrammi arrivano in ritardo abbassa la risoluzione a piccoli passi
const quality = { last: 0, sum: 0, count: 0, slow: 0, warmup: 90, min: 0.7, max: 0, good: 0, retries: 2 };
function adaptQuality(now) {
    const dt = now - quality.last;
    quality.last = now;
    if (quality.warmup > 0) { quality.warmup--; return; }
    if (dt <= 0 || dt > 150) return; // scheda riaperta o pausa isolata
    quality.sum += dt;
    if (++quality.count < 50) return;
    const average = quality.sum / quality.count;
    quality.sum = quality.count = 0;
    quality.slow = average > 20.5 ? quality.slow + 1 : 0;
    quality.good = average < 17.5 ? quality.good + 1 : 0;
    const current = renderer.getPixelRatio();
    if (!quality.max) quality.max = current;
    // Due misure lente di fila: niente cambi per un rallentamento passeggero
    if (quality.slow >= 2 && current > quality.min) {
        renderer.setPixelRatio(Math.max(quality.min, current * 0.86));
        quality.slow = 0;
        quality.warmup = 20;
    } else if (quality.good >= 10 && current < quality.max && quality.retries > 0) {
        // Tutto fluido da un po': riprova un passo più nitido, al massimo due volte
        renderer.setPixelRatio(Math.min(quality.max, current / 0.86));
        quality.retries--;
        quality.good = 0;
        quality.warmup = 20;
    }
}

function init3D() {
    const container = document.getElementById('webgl-container');

    // Scene
    scene = new THREE.Scene();
    // Bright sunny day background color and soft atmospheric haze
    scene.background = new THREE.Color(FAVELA_HORIZON);
    scene.fog = new THREE.Fog(FAVELA_HORIZON, 26, 150);

    // Detect mobile device to apply high-performance compromises dynamically
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    // Camera - set FOV to 38 with wide far plane
    camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 1000);

    // Renderer - disabled antialias on mobile to save significant GPU fill-rate
    renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: false,
        powerPreference: "high-performance",
        precision: isMobile ? "mediump" : "highp"
    });
    renderer.setSize(window.innerWidth, window.innerHeight);

    renderer.setPixelRatio(getStartPixelRatio(isMobile));

    // Resa cinematografica con colori più accesi (l'ACES da solo li spegne)
    THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
        'vec3 CustomToneMapping( vec3 color ) { return color; }',
        `vec3 CustomToneMapping( vec3 color ) {
            vec3 c = ACESFilmicToneMapping( color );
            return clamp( mix( vec3( dot( c, vec3( 0.299, 0.587, 0.114 ) ) ), c, 1.15 ), 0.0, 1.0 );
        }`);
    renderer.toneMapping = THREE.CustomToneMapping;
    renderer.toneMappingExposure = 1.15;

    // Optimize shadow mapping: disabled shadows completely on weak mobile devices, or use cheap shadow mapping
    renderer.shadowMap.enabled = !isMobile;
    renderer.shadowMap.type = THREE.PCFShadowMap; // bordi morbidi, più leggero di PCFSoft
    // Scenario statico: le ombre si ricalcolano solo su richiesta (vedi animate)
    renderer.shadowMap.autoUpdate = false;
    renderer.setClearColor(FAVELA_HORIZON, 1.0);
    container.appendChild(renderer.domElement);

    // Window Resize
    window.addEventListener('resize', onWindowResize);
}

// Load Images and Textures
function loadAssets() {
    return new Promise((resolve) => {
        let loadedCount = 0;
        const totalToLoad = 3;

        function onAssetLoaded() {
            loadedCount++;
            if (loadedCount === totalToLoad) {
                resolve();
            }
        }

        // 0. Texture leggere della favela (vedi favela-materials.js)
        loadFavelaTextures().then(onAssetLoaded);

        const gltfLoader = new THREE.GLTFLoader();

        // 1. Modello della favela
        gltfLoader.load('favela_web.glb?v=2', (gltf) => {
            favelaModel = gltf.scene;
            updateLoadingProgress(100);
            onAssetLoaded();
        }, (xhr) => {
            let percent = 0;
            if (xhr.total) {
                percent = Math.round((xhr.loaded / xhr.total) * 100);
            } else {
                // Fallback estimate based on GLB size (2.4 MB)
                percent = Math.min(Math.round((xhr.loaded / 2443036) * 100), 99);
            }
            updateLoadingProgress(percent);
        }, (error) => {
            console.error('Error loading favela GLB model:', error);
            onAssetLoaded();
        });

        // 2. Carica i modelli GLB delle maglie appese (vedi JERSEY_MODELS)
        let jerseysLoaded = 0;
        const onJerseyDone = () => {
            jerseysLoaded++;
            if (jerseysLoaded === JERSEY_MODELS.length) {
                onAssetLoaded();
            }
        };
        const loadHangingJersey = (cfg, index) => {
            gltfLoader.load(cfg.file, (gltf) => {
                const model = gltf.scene;
                prepareWornShape(model);

                // Calculate bounding box and center of the loaded model safely
                model.updateMatrixWorld(true);
                const box = new THREE.Box3().setFromObject(model);
                const center = new THREE.Vector3();
                box.getCenter(center);
                const size = new THREE.Vector3();
                box.getSize(size);

                // Shift all children to visually center the model at [0,0,0], preventing NaN errors
                if (isFinite(center.x) && isFinite(center.y) && isFinite(center.z)) {
                    model.children.forEach((child) => {
                        child.position.sub(center);
                    });
                }

                model.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                        const mats = Array.isArray(child.material) ? child.material : [child.material];
                        mats.forEach((m) => {
                            if (!m) return;
                            m.side = THREE.DoubleSide;
                            m.shadowSide = THREE.DoubleSide;
                        });
                    }
                });

                // Scala uniforme solo se è indicata un'altezza in metri
                const scale = (cfg.height && size.y > 0) ? cfg.height / size.y : 1.0;
                model.scale.setScalar(scale);

                hangingJerseys[index] = model;
                onJerseyDone();
            }, (xhr) => {}, (error) => {
                console.error(`Error loading hanging jersey ${cfg.file}:`, error);
                onJerseyDone();
            });
        };

        JERSEY_MODELS.forEach(loadHangingJersey);
    });
}

// Build 3D Objects
function setupSceneObjects() {
    // Lights - configured for vibrant, high-contrast tropical colors and soft shadows (Yellow, Blue, Warm sand tones)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff6e0, 2.1);
    sunLight.position.set(20, 35, 15);

    // Check if device is mobile to configure light shadows efficiently
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    sunLight.castShadow = !isMobile;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 120;
    const d = 35;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0003;
    scene.add(sunLight);

    // Vibrant sky blue fill light from the opposite direction to fill shadow zones with saturated tropical sky color
    const fillLight = new THREE.DirectionalLight(0x66aaff, 0.55);
    fillLight.position.set(-20, 15, -20);
    scene.add(fillLight);

    // Hemisphere sky light simulating a bright blue tropical sky dome and warm neutral ground clay reflection
    const hemiLight = new THREE.HemisphereLight(0x33aaff, 0x8a7862, 1.1);
    hemiLight.position.set(0, 50, 0);
    scene.add(hemiLight);

    const rimLight = new THREE.PointLight(0xffdf00, 2.2, 15);
    rimLight.position.set(-3, 2, 2);
    scene.add(rimLight);
    window.rimLight = rimLight;

    // Load Favela Model
    if (favelaModel) {
        scene.add(favelaModel);

        // Calculate initial bounding box size of the loaded model
        const tempBox = new THREE.Box3().setFromObject(favelaModel);
        const tempSize = new THREE.Vector3();
        tempBox.getSize(tempSize);
        console.log("Loaded GLB Favela Model Size:", tempSize);

        // Auto-scale GLB model to fit standard world coordinates
        let scaleFactor = 1.0;
        if (tempSize.x > 800 || tempSize.z > 800) {
            scaleFactor = 0.01;
            favelaModel.scale.set(scaleFactor, scaleFactor, scaleFactor);
            console.log("Auto-scaled GLB model by 0.01 (cm to m). New size:", tempSize.clone().multiplyScalar(0.01));
        } else if (tempSize.x < 5 && tempSize.x > 0 && tempSize.z < 5 && tempSize.z > 0) {
            scaleFactor = 10.0;
            favelaModel.scale.set(scaleFactor, scaleFactor, scaleFactor);
            console.log("Auto-scaled GLB model by 10.0 (too small). New size:", tempSize.clone().multiplyScalar(10.0));
        }

        // Ensure parent and world matrices are fully calculated before computing bounding boxes
        favelaModel.updateMatrixWorld(true);

        let pitchMesh = null;
        favelaModel.traverse((child) => {
            if (child.isLight) {
                child.visible = false;
                if (typeof child.intensity !== 'undefined') child.intensity = 0;
            }
            if (child.isMesh) {
                child.receiveShadow = true;

                const name = child.name.toLowerCase();
                let isConcreteFloor = false;
                if (child.material) {
                    if (Array.isArray(child.material)) {
                        isConcreteFloor = child.material.some(m => m.name && m.name.toLowerCase().includes("concrete_floor"));
                    } else {
                        isConcreteFloor = child.material.name && child.material.name.toLowerCase().includes("concrete_floor");
                    }
                }

                const isPitch = name.includes("plane.036") || isConcreteFloor || name.includes("pitch") || name.includes("field") || name.includes("campo") || name.includes("soccer") || name.includes("football") || name.includes("grass") || name.includes("quadra") || name.includes("futebol");

                if (isPitch) {
                    pitchMesh = child;
                }

                if (!isMobile) {
                    child.castShadow = !isPitch;
                } else {
                    child.castShadow = false;
                }

                if (child.material) {
                    const adjustMat = (m) => {
                        if (!m) return;
                        const heavyKeys = ['normalMap', 'roughnessMap', 'metalnessMap', 'bumpMap', 'displacementMap', 'aoMap'];
                        heavyKeys.forEach(key => {
                            if (m[key]) {
                                if (typeof m[key].dispose === 'function') m[key].dispose();
                                m[key] = null;
                            }
                        });
                        m.side = THREE.DoubleSide;
                        if (!favelaMaterials.includes(m)) {
                            favelaMaterials.push(m);
                        }
                    };
                    if (Array.isArray(child.material)) {
                        child.material.forEach(adjustMat);
                    } else {
                        adjustMat(child.material);
                    }
                }
            }
        });

        if (!pitchMesh) {
            favelaModel.traverse((child) => {
                if (child.isMesh && !pitchMesh) {
                    const geom = child.geometry;
                    if (geom) {
                        geom.computeBoundingBox();
                        const size = new THREE.Vector3();
                        geom.boundingBox.getSize(size);
                        const scale = child.scale || new THREE.Vector3(1, 1, 1);
                        if (size.x * scale.x * scaleFactor > 8 && size.z * scale.z * scaleFactor > 8 && size.y * scale.y * scaleFactor < 3) {
                            pitchMesh = child;
                        }
                    }
                }
            });
        }

        const computedCenter = new THREE.Vector3(0, 0, 0);
        let centerFound = false;

        if (pitchMesh) {
            const box = new THREE.Box3().setFromObject(pitchMesh);
            const tempCenter = new THREE.Vector3();
            box.getCenter(tempCenter);

            if (isFinite(tempCenter.x) && isFinite(tempCenter.y) && isFinite(tempCenter.z) && (tempCenter.x !== 0 || tempCenter.y !== 0 || tempCenter.z !== 0)) {
                computedCenter.copy(tempCenter);
                centerFound = true;
                console.log("Computed World Center of Pitch:", pitchMesh.name, computedCenter);
            } else {
                if (pitchMesh.geometry) {
                    pitchMesh.geometry.computeBoundingBox();
                    const localBox = pitchMesh.geometry.boundingBox.clone();
                    const localCenter = new THREE.Vector3();
                    localBox.getCenter(localCenter);
                    localCenter.multiply(pitchMesh.scale);
                    if (pitchMesh.position) {
                        localCenter.add(pitchMesh.position);
                    }
                    if (isFinite(localCenter.x) && isFinite(localCenter.y) && isFinite(localCenter.z)) {
                        computedCenter.copy(localCenter);
                        centerFound = true;
                        console.log("Computed Local Center (Fallback):", pitchMesh.name, computedCenter);
                    }
                }
            }
        }

        if (!centerFound) {
            const box = new THREE.Box3().setFromObject(favelaModel);
            const tempCenter = new THREE.Vector3();
            box.getCenter(tempCenter);
            if (isFinite(tempCenter.x) && isFinite(tempCenter.y) && isFinite(tempCenter.z)) {
                computedCenter.copy(tempCenter);
                centerFound = true;
                console.log("Computed World Center of Favela Model:", computedCenter);
            }
        }

        if (!centerFound || (computedCenter.x === 0 && computedCenter.y === 0 && computedCenter.z === 0)) {
            computedCenter.set(3.50, -0.29, 2.07);
            console.log("Using hardcoded pitch center fallback:", computedCenter);
        }


        // Center the favelaModel at the origin
        const box = new THREE.Box3().setFromObject(favelaModel);
        const center = new THREE.Vector3();
        box.getCenter(center);

        // Shift favelaModel children so the model is visually centered at [0,0,0]
        const scale = favelaModel.scale;
        favelaModel.children.forEach((child) => {
            child.position.x -= center.x / scale.x;
            child.position.y -= center.y / scale.y;
            child.position.z -= center.z / scale.z;
        });
        favelaModel.position.set(0, 0, 0);
        favelaModel.updateMatrixWorld(true);


        // Compute the bounding sphere to dynamically position the camera to see the whole model
        const scaledBox = new THREE.Box3().setFromObject(favelaModel);
        const sphere = new THREE.Sphere();
        scaledBox.getBoundingSphere(sphere);
        const radius = sphere.radius;
        favelaRadius = radius;

        favelaMaterials = applyFavelaMaterials(favelaModel, isMobile);

        // Strada, collina e cielo (vedi favela-scenery.js)
        const scenery = addFavelaScenery(scene, favelaModel);
        favelaSky = scenery.sky;
        skyClouds = scenery.clouds;
        festa = addFesta(scene, favelaModel, isMobile);
        addSecretWindow(favelaModel);
        addDoor(favelaModel);
        favelaMaterials.push(...scenery.materials);

        console.log("Visual centered favela model radius:", radius);

        camera.position.set(-radius * 0.35, 0.1, radius * 0.75);
        camera.lookAt(0, 0.05, 0);
    } else {
        const radius = favelaRadius;
        camera.position.set(-radius * 0.35, 0.1, radius * 0.75);
        camera.lookAt(0, 0.05, 0);
    }

    cameraBase.copy(getHomePosition());

    createPaper(scene);
    positionHangingJerseys();
}

function positionHangingJerseys() {
    JERSEY_MODELS.forEach((cfg, idx) => {
        const model = hangingJerseys[idx];
        if (!model) return;

        model.position.set(cfg.x, cfg.y, cfg.z);
        model.rotation.set(0, cfg.rotY, 0);
        model.userData = {
            baseY: cfg.y,
            baseRotY: cfg.rotY
        };
        Object.assign(model.userData, computeJerseyFrame(model));

        model.traverse((child) => {
            if (child.isMesh && child.material) {
                const mats = Array.isArray(child.material) ? child.material : [child.material];
                mats.forEach(m => {
                    // Un filo di luce propria: il giallo resta acceso anche in ombra
                    if (m.map && m.emissive) {
                        m.emissive.setScalar(0.16);
                        m.emissiveMap = m.map;
                        m.needsUpdate = true;
                    }
                });
            }
        });

        model.userData.cloth = createJerseyCloth(model, idx + 1);
        scene.add(model.userData.cloth.pegs);

        scene.add(model);
    });
}

// Misura la maglia a riposo: normale frontale (asse più sottile in pianta, rivolto verso
// la camera iniziale), centro e dimensioni viste di fronte.
function computeJerseyFrame(model) {
    model.updateMatrixWorld(true);
    const meshes = [];
    let total = 0;
    model.traverse((child) => {
        if (child.isMesh && child.geometry && child.geometry.attributes.position) {
            meshes.push(child);
            total += child.geometry.attributes.position.count;
        }
    });

    const v = new THREE.Vector3();
    const forEachVertex = (step, fn) => {
        meshes.forEach((mesh) => {
            const attr = mesh.geometry.attributes.position;
            for (let i = 0; i < attr.count; i += step) {
                v.fromBufferAttribute(attr, i).applyMatrix4(mesh.matrixWorld);
                fn(v);
            }
        });
    };

    // Covarianza nel piano xz su un campione di vertici
    let n = 0, sx = 0, sz = 0, sxx = 0, szz = 0, sxz = 0;
    forEachVertex(Math.max(1, Math.floor(total / 6000)), (p) => {
        n++;
        sx += p.x; sz += p.z;
        sxx += p.x * p.x; szz += p.z * p.z; sxz += p.x * p.z;
    });
    if (!n) {
        return {
            normal: new THREE.Vector3(Math.sin(model.rotation.y), 0, Math.cos(model.rotation.y)),
            center: model.position.clone(),
            width: 0.65, height: 0.85, depth: 0.1
        };
    }
    const cxx = sxx / n - (sx / n) * (sx / n);
    const czz = szz / n - (sz / n) * (sz / n);
    const cxz = sxz / n - (sx / n) * (sz / n);
    const majorAngle = 0.5 * Math.atan2(2 * cxz, cxx - czz);
    const normal = new THREE.Vector3(-Math.sin(majorAngle), 0, Math.cos(majorAngle));
    const toHome = getHomePosition().sub(model.position);
    if (normal.x * toHome.x + normal.z * toHome.z < 0) normal.negate();

    // Estensione lungo larghezza, altezza e spessore
    const side = new THREE.Vector3(normal.z, 0, -normal.x);
    const min = new THREE.Vector3(Infinity, Infinity, Infinity);
    const max = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
    const local = new THREE.Vector3();
    forEachVertex(1, (p) => {
        local.set(p.x * side.x + p.z * side.z, p.y, p.x * normal.x + p.z * normal.z);
        min.min(local);
        max.max(local);
    });
    const mid = min.clone().add(max).multiplyScalar(0.5);
    const center = new THREE.Vector3(
        side.x * mid.x + normal.x * mid.z,
        mid.y,
        side.z * mid.x + normal.z * mid.z
    );

    return { normal, center, width: max.x - min.x, height: max.y - min.y, depth: max.z - min.z };
}

// User Interface and Interactions setup
function setupInteractiveUI() {
    setupSecretRoomControls();
    const menuItems = document.querySelectorAll('.menu-item');
    updateMenuIndicator(menuItems[0]);

    menuItems.forEach((item, idx) => {
        item.addEventListener('click', () => {
            if (currentSlide === idx) return;
            switchSlide(idx);

            menuItems.forEach(el => el.classList.remove('active'));
            item.classList.add('active');
            updateMenuIndicator(item);
        });
    });

    // Mouse movement listener for subtle 3D parallax effect and hover pointer detection
    const hoverRaycaster = new THREE.Raycaster();
    const hoverMouse = new THREE.Vector2();
    window.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(e.clientY / window.innerHeight) * 2 + 1;

        hoverMouse.set(mouseX, mouseY);
        hangingJerseys.forEach(jersey => jersey && jersey.visible && pokeCloth(jersey.userData.cloth, hoverMouse, camera, performance.now()));
        hoverRaycaster.setFromCamera(hoverMouse, camera);

        if (isZoomed || currentSlide !== 0) {
            // Dalla maglia di Neymar si vede la finestra della stanza del quadro
            document.body.style.cursor = isRayOnSecretWindow(hoverRaycaster.ray) ? 'pointer' : 'default';
            return;
        }

        if (isRayOnPaper(hoverRaycaster.ray) || isRayOnSecretWindow(hoverRaycaster.ray)) {
            document.body.style.cursor = 'pointer';
            return;
        }

        // Maglie: basta il rettangolo frontale, senza controllare ogni triangolo
        if (hangingJerseys.some(jersey => jersey && isRayOnJersey(hoverRaycaster.ray, jersey.userData))) {
            document.body.style.cursor = 'pointer';
            return;
        }

        document.body.style.cursor = 'default';
    });

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    window.addEventListener('click', (e) => {
        // composedPath resta valido anche se il click ha rimosso l'elemento (es. righe del carrello)
        const insideUI = e.composedPath().some(el => el.matches && el.matches(
            'button, .bottom-menu-container, .main-header, .story-card, #jersey-details-panel, #cart-checkout-panel, #cart-floating-btn, #quiz-modal'));
        if (insideUI || isQuizVisible()) {
            return;
        }

        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);

        if (isRayOnPaper(raycaster.ray)) {
            showQuizModal();
            return;
        }

        const activeHangingJerseys = hangingJerseys.filter(Boolean);
        const intersectsHanging = raycaster.intersectObjects(activeHangingJerseys, true);

        if (intersectsHanging.length > 0) {
            let clickedModel = intersectsHanging[0].object;
            while (clickedModel.parent && !activeHangingJerseys.includes(clickedModel)) {
                clickedModel = clickedModel.parent;
            }

            const index = hangingJerseys.indexOf(clickedModel);
            if (index !== -1) {
                const targetSlide = TSHIRT_TO_SLIDE[index];
                // Click a shirt to trigger zoom and slide menu transition
                if (isZoomed && currentSlide === targetSlide) {
                    triggerMenuClick(0); // Zoom out to Favelas
                } else {
                    triggerMenuClick(targetSlide); // Zoom in to corresponding slide
                }
                return;
            }
        }

        if (isRayOnSecretWindow(raycaster.ray)) {
            enterSecretRoom();
            return;
        }

        if (isZoomed) {
            triggerMenuClick(0);
        }
    });

    document.getElementById('story-cta').addEventListener('click', handleStoryCta);

    // Close button listener on the details panel
    const closeBtn = document.getElementById('panel-close-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            triggerMenuClick(0);
        });
    }

    // Rotella: ruota intorno alla maglia quando si è in zoom
    window.addEventListener('wheel', (e) => {
        if (!isZoomed || currentSlide === 0) return;
        if (isOverScrollableUI(e)) return;

        e.preventDefault();
        addScroll(e.deltaY * 0.0015);
    }, { passive: false });

    // Touch events for mobile swiping support (up/down swiping orbits the camera)
    let touchStartY = 0;
    window.addEventListener('touchstart', (e) => {
        if (!isZoomed || currentSlide === 0) return;
        touchStartY = e.touches[0].clientY;
    });

    window.addEventListener('touchmove', (e) => {
        if (!isZoomed || currentSlide === 0) return;
        if (isOverScrollableUI(e)) return;
        e.preventDefault();

        const touchY = e.touches[0].clientY;
        const deltaY = touchStartY - touchY;
        touchStartY = touchY;

        addScroll(deltaY * 0.003);
    }, { passive: false });

    // Tastiera: Esc chiude quiz, carrello, zoom (in quest'ordine); frecce cambiano slide
    window.addEventListener('keydown', (e) => {
        const cartPanel = document.getElementById('cart-checkout-panel');
        const isCartOpen = !!cartPanel && cartPanel.classList.contains('visible');

        if (e.key === 'Escape') {
            if (isQuizVisible()) closeQuizModal();
            else if (isCartOpen) toggleCartDrawer(false);
            else if (isZoomed) triggerMenuClick(0);
            return;
        }

        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
        const focused = document.activeElement;
        if (focused && (focused.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(focused.tagName))) return;
        if (isQuizVisible() || isCartOpen) return;

        const step = e.key === 'ArrowRight' ? 1 : -1;
        triggerMenuClick((currentSlide + step + SLIDES_DATA.length) % SLIDES_DATA.length);
    });
}

const hoverPlane = new THREE.Plane();
const hoverPoint = new THREE.Vector3();
function isRayOnJersey(ray, frame) {
    if (!frame.normal) return false;
    hoverPlane.setFromNormalAndCoplanarPoint(frame.normal, frame.center);
    if (!ray.intersectPlane(hoverPlane, hoverPoint)) return false;
    hoverPoint.sub(frame.center);
    const side = hoverPoint.x * frame.normal.z - hoverPoint.z * frame.normal.x;
    return Math.abs(side) < frame.width / 2 && Math.abs(hoverPoint.y) < frame.height / 2;
}

function isQuizVisible() {
    const modal = document.getElementById('quiz-modal');
    return !!modal && modal.classList.contains('visible');
}

// Vero se il gesto avviene su carrello, quiz o su un testo che può scorrere da solo
function isOverScrollableUI(e) {
    const el = e.target;
    if (!el || !el.closest) return false;
    if (el.closest('#cart-checkout-panel, #quiz-modal')) return true;
    const scroller = el.closest('.panel-info-scroll');
    return !!scroller && scroller.scrollHeight > scroller.clientHeight + 1;
}

function addScroll(delta) {
    targetScrollProgress = Math.max(0, Math.min(1, targetScrollProgress + delta));
    if (cameraFlight) {
        // Si accelera il volo: lo scroll richiesto parte appena arrivati
        cameraFlight.timeScale(2);
        return;
    }
    startScrollTween();
}

function startScrollTween() {
    gsap.killTweensOf(scrollState);
    const apply = () => {
        scrollProgress = scrollState.value;
        updateParallaxAndBackground();
    };
    if (Math.abs(scrollState.value - targetScrollProgress) < 0.001) {
        scrollState.value = targetScrollProgress;
        apply();
        return;
    }
    gsap.to(scrollState, {
        value: targetScrollProgress,
        duration: reducedMotionQuery.matches ? 0.2 : 0.8,
        ease: "power2.out",
        onUpdate: apply
    });
}

function getHomePosition() {
    return new THREE.Vector3(-favelaRadius * 0.35, 0.1, favelaRadius * 0.75);
}

// Calcola, al variare della finestra, quanto spazio resta libero accanto ai pannelli
function measureZoomLayout() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const panel = document.getElementById('jersey-details-panel');
    const panelCover = (panel && panel.offsetLeft > 0) ? w - panel.offsetLeft : 480;
    const layout = { cardX: 0, cardY: 0, panelX: 0, panelY: 0, freeW: 0.86, freeH: 0.5 };

    if (w > 1024) {
        const leftPanel = document.querySelector('.left-panel');
        const cardRight = (leftPanel && leftPanel.getBoundingClientRect().right) || w * 0.38;
        layout.cardX = -cardRight / (2 * w);
        layout.panelX = panelCover / (2 * w);
        layout.freeW = Math.max(0.3, Math.min(w - cardRight, w - panelCover) / w);
        layout.freeH = 0.68;
    } else if (w > 768) {
        layout.cardY = 0.12;
        layout.panelX = panelCover / (2 * w);
        layout.freeW = Math.max(0.35, (w - panelCover) / w);
        layout.freeH = 0.55;
    } else {
        // Su schermi stretti il pannello sta in basso: la maglia sale
        layout.freeW = 0.74;
        const freeTop = (h - 470) / h;
        layout.cardY = 0.12;
        layout.panelY = 0.5 - Math.max(0.24, freeTop / 2);
        layout.freeH = Math.max(0.34, Math.min(0.5, freeTop));
    }
    zoomLayout = layout;
}

function getOptimalZoomDistance(frame) {
    if (!zoomLayout) measureZoomLayout();
    const aspect = window.innerWidth / window.innerHeight;
    const tanHalfFov = Math.tan((camera.fov * Math.PI) / 360);

    const distHeight = frame.height / (2 * tanHalfFov * zoomLayout.freeH);
    const distWidth = frame.width / (2 * tanHalfFov * aspect * zoomLayout.freeW * 0.8);
    const dist = Math.max(distHeight, distWidth) + frame.depth / 2;

    // Limiti per non entrare nella maglia né finire dentro i palazzi
    return Math.max(1.0, Math.min(3.4, dist));
}

// Metri di salita in base allo scroll: tutta la salita avviene nella prima parte
function getLift(progress) {
    const t = Math.min(1, progress / 0.4);
    return SKY_LIFT * t * t * (3 - 2 * t);
}

// Posa frontale della maglia; progress (0-1) è il giro completo dello scroll
function getZoomPose(jersey, progress, outPosition, outTarget) {
    const frame = jersey.userData;
    const dist = getOptimalZoomDistance(frame);
    // Prima si sale, poi si gira: così la camera non attraversa le case
    const turn = Math.max(0, (progress - 0.07) / 0.93);
    const angle = Math.atan2(frame.normal.z, frame.normal.x) + turn * Math.PI * 2;
    const lift = getLift(progress);
    outPosition.set(
        frame.center.x + Math.cos(angle) * dist,
        frame.center.y + lift,
        frame.center.z + Math.sin(angle) * dist
    );
    outTarget.copy(frame.center);
    outTarget.y += lift;
}

// Scrive la posa dell'orbita sulla base della camera
function applyOrbit() {
    const jersey = hangingJerseys[SLIDE_TO_TSHIRT[currentSlide]];
    if (jersey) getZoomPose(jersey, scrollProgress, cameraBase, cameraTarget);
}

// Volo cinematografico verso una maglia (o verso la vista generale se jersey è null)
function flyCamera(jersey, options = {}) {
    const interrupted = !!cameraFlight;
    if (cameraFlight) cameraFlight.kill();

    const fromPos = cameraBase.clone();
    const fromTarget = cameraTarget.clone();
    const fromHomeness = cameraRig.homeness;
    const toHomeness = jersey ? 0 : 1;
    const toPos = new THREE.Vector3();
    const toTarget = new THREE.Vector3();
    const readDestination = () => {
        if (jersey) {
            getZoomPose(jersey, 0, toPos, toTarget);
        } else {
            toPos.copy(getHomePosition());
            toTarget.set(0, 0.05, 0);
        }
    };
    readDestination();

    // Punto di controllo della curva di Bezier, tirato verso il centro del campo
    const pull = (jersey && fromHomeness < 0.5) ? 0.85 : 0.5;
    const via = options.via || fromPos.clone().add(toPos).multiplyScalar(0.5);
    if (!options.via && fromPos.distanceTo(toPos) > 0.5) via.lerp(FLIGHT_VIA, pull);

    const state = { t: 0 };
    cameraFlight = gsap.to(state, {
        t: 1,
        duration: options.duration || (reducedMotionQuery.matches ? 0.35 : 1.8),
        // Se si interrompe un volo, si riparte senza fermarsi
        ease: interrupted && !options.via ? "power2.out" : "power2.inOut",
        onUpdate: () => {
            const t = state.t;
            const u = 1 - t;
            readDestination();
            cameraBase.copy(fromPos).multiplyScalar(u * u)
                .addScaledVector(via, 2 * u * t)
                .addScaledVector(toPos, t * t);
            // Lo sguardo arriva sul soggetto un po' prima della posizione
            cameraTarget.copy(fromTarget).lerp(toTarget, options.via ? t * t : t * (2 - t));
            cameraRig.homeness = fromHomeness + (toHomeness - fromHomeness) * t;
        },
        onComplete: () => {
            cameraFlight = null;
            if (isZoomed) {
                applyOrbit();
                if (Math.abs(scrollState.value - targetScrollProgress) > 0.001) startScrollTween();
            }
        }
    });
    return cameraFlight;
}

function toggleZoom(targetPos) {
    const zoomIndicator = document.getElementById('zoom-scroll-indicator');

    if (targetPos) {
        const tshirtIdx = SLIDE_TO_TSHIRT[currentSlide];
        isZoomed = true;
        measureZoomLayout();
        flyCamera(hangingJerseys[tshirtIdx]);

        // Show scroll indicator overlay immediately when zooming in
        if (zoomIndicator) zoomIndicator.classList.add('visible');
    } else {
        // Zoom out to default overview
        isZoomed = false;
        flyCamera(null);

        // Hide scroll indicator overlay when zooming out
        if (zoomIndicator) zoomIndicator.classList.remove('visible');
    }
}

function updateMenuIndicator(activeItem) {
    const indicator = document.getElementById('menu-indicator');
    const rect = activeItem.getBoundingClientRect();
    const parentRect = activeItem.parentNode.getBoundingClientRect();

    indicator.style.left = `${rect.left - parentRect.left}px`;
    indicator.style.width = `${rect.width}px`;
}

// Pulsante della scheda: dalla storia alla maglia, dalla maglia all'acquisto
function updateStoryCta(index) {
    const label = document.getElementById('story-cta-label');
    const price = document.getElementById('story-cta-price');
    const jersey = JERSEY_DETAILS_DATA[index];
    label.innerText = jersey ? 'Porta a casa la maglia' : 'Scegli la tua maglia';
    price.innerText = jersey ? jersey.price : '';
}

function handleStoryCta() {
    if (currentSlide === 0) triggerMenuClick(2);
    else addScroll(1);
}

function switchSlide(index) {
    if (index === 3) loadSecretRoom().catch(() => {}); // da qui si può entrare nella stanza del quadro
    currentSlide = index;
    const nextData = SLIDES_DATA[index];

    // Lo scroll torna a zero in modo graduale
    targetScrollProgress = 0;
    updateJerseyDetailsPanel(index);

    // Trigger zoom automatically based on slide index
    const tshirtIdx = SLIDE_TO_TSHIRT[index];
    if (index !== 0 && tshirtIdx !== undefined && hangingJerseys[tshirtIdx]) {
        toggleZoom(hangingJerseys[tshirtIdx].position);
    } else {
        toggleZoom(null);
    }
    // Il volo è già avviato: qui si aggiornano solo scenario e pannelli
    startScrollTween();

    const storyCard = document.getElementById('story-card');
    const storyTitle = document.getElementById('story-title');
    const storySubtitle = document.getElementById('story-subtitle');
    const storyContent = document.getElementById('story-content');

    const tickerPrimary = document.getElementById('ticker-primary');
    const tickerSecondary = document.getElementById('ticker-secondary');
    const yearSlider = document.getElementById('year-slider');

    gsap.timeline()
        .to(storyCard, { opacity: 0, y: 15, duration: 0.4, ease: "power2.in" })
        .to(windStrengthUniform, { value: nextData.windStrength, duration: 0.6 }, "<0.3")
        .call(() => {
            storyTitle.innerText = nextData.title;
            storySubtitle.innerText = nextData.subtitle;
            storyContent.innerText = nextData.content;
            updateStoryCta(index);

            storyCard.style.borderColor = `rgba(${index === 1 ? '197, 160, 0' : index === 3 ? '0, 255, 194' : '0, 155, 58'}, 0.25)`;

            tickerPrimary.innerText = nextData.name;
            tickerSecondary.innerText = nextData.name;

            gsap.to(yearSlider, { y: -index * 52, duration: 0.8, ease: "power3.inOut" });

            if (window.rimLight) {
                let targetLightColor = parseInt(nextData.accent.replace('#', '0x'), 16);
                if (index === 0) {
                    targetLightColor = 0xffdf00; // Yellow/Gold for Favelas
                } else if (index === 2) {
                    targetLightColor = 0xc5a000; // Gold for Ronaldo
                } else if (index === 3) {
                    targetLightColor = 0xffc400; // Oro anche per Neymar: il verde spegneva il giallo
                }
                gsap.to(window.rimLight.color, {
                    r: ((targetLightColor >> 16) & 255) / 255,
                    g: ((targetLightColor >> 8) & 255) / 255,
                    b: (targetLightColor & 255) / 255,
                    duration: 1.2
                });
            }
        })
        .to(storyCard, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);

    const activeItem = document.querySelector('.menu-item.active');
    if (activeItem) updateMenuIndicator(activeItem);

    measureZoomLayout();
    if (isZoomed) {
        updateParallaxAndBackground();
    }
}

// Sposta l'inquadratura (senza ruotare la camera) per lasciare la maglia nello spazio libero
function updateViewShift(delta) {
    const zoomed = isZoomed && currentSlide !== 0 && zoomLayout && !secretRoom.busy;
    let goalX = 0, goalY = 0;
    if (zoomed) {
        const s = Math.min(1, scrollProgress / 0.15);
        const k = s * s * (3 - 2 * s);
        goalX = zoomLayout.cardX + (zoomLayout.panelX - zoomLayout.cardX) * k;
        goalY = zoomLayout.cardY + (zoomLayout.panelY - zoomLayout.cardY) * k;
    }

    const a = reducedMotionQuery.matches ? 1 : 1 - Math.exp(-delta * 2.8);
    viewShift.x += (goalX - viewShift.x) * a;
    viewShift.y += (goalY - viewShift.y) * a;

    if (!zoomed && Math.abs(viewShift.x) < 0.0005 && Math.abs(viewShift.y) < 0.0005) {
        viewShift.x = viewShift.y = 0;
        if (camera.view && camera.view.enabled) camera.clearViewOffset();
        return;
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.setViewOffset(w, h, viewShift.x * w, viewShift.y * h, w, h);
}

// Ultimo passo del rig: camera vera = base + parallasse del mouse + lenta deriva
const rigRight = new THREE.Vector3();
function updateCameraRig(delta, time) {
    camera.position.copy(cameraBase);

    if (!reducedMotionQuery.matches) {
        const a = 1 - Math.exp(-delta * 2.5);
        cameraRig.parX += (mouseX - cameraRig.parX) * a;
        cameraRig.parY += (mouseY - cameraRig.parY) * a;

        // Ampiezze in metri: ampie nella vista generale, pochi centimetri in zoom
        const h = cameraRig.homeness;
        const ampX = 0.035 + (0.8 - 0.035) * h;
        const ampY = 0.02 + (0.3 - 0.02) * h;
        const drift = 0.01 + (0.09 - 0.01) * h;
        const offsetX = cameraRig.parX * ampX + (Math.sin(time * 0.13) + 0.5 * Math.sin(time * 0.071 + 1.7)) / 1.5 * drift;
        const offsetY = cameraRig.parY * ampY + Math.sin(time * 0.097 + 0.6) * drift * 0.45;

        rigRight.subVectors(cameraTarget, cameraBase).cross(camera.up).normalize();
        camera.position.addScaledVector(rigRight, offsetX);
        const floorY = Math.min(cameraBase.y - 0.1, -0.6);
        camera.position.y = Math.max(floorY, camera.position.y + offsetY);
    }

    camera.lookAt(cameraTarget);
}

let lastTime = 0;
let shadowWarmupFrames = 5;
function animate(currentTime) {
    requestAnimationFrame(animate);

    // Delta limitato per evitare salti al ritorno sulla scheda
    const delta = Math.max(0, Math.min((currentTime - lastTime) / 1000, 0.05));
    lastTime = currentTime;
    if (document.hidden) return;

    timeUniform.value = currentTime * 0.001;

    // Dentro la stanza del quadro si disegna solo quella (vedi favela-stanza.js)
    if (secretRoom.inside) {
        adaptQuality(currentTime);
        renderSecretRoom(delta, currentTime * 0.001);
        return;
    }
    hangingJerseys.forEach((jersey) => {
        if (jersey && jersey.userData) {
            const time = currentTime * 0.001;
            const calm = reducedMotionQuery.matches;
            const lift = jersey.userData.lift || 0;

            // Le mollette stanno ferme sul filo: si muove solo il tessuto
            jersey.position.y = jersey.userData.baseY + lift;
            // Salendo si riempie d'aria e si inclina, come se volasse
            const fly = THREE.MathUtils.smoothstep(lift, 1.5, SKY_LIFT * 0.45);
            const sway = calm ? 0 : 1;
            jersey.rotation.order = 'YXZ';
            jersey.rotation.z = fly * (0.09 + sway * 0.035 * Math.sin(time * 0.8));
            jersey.rotation.x = fly * (0.10 + sway * 0.03 * Math.sin(time * 0.6 + 1));
            if (jersey.visible && jersey.userData.cloth) {
                updateJerseyCloth(jersey.userData.cloth, delta, time, calm ? 0.1 : windStrengthUniform.value, fly, lift);
            }
        }
    });

    updatePaper(delta, currentSlide === 0 && !isZoomed, isQuizVisible());

    updateViewShift(delta);
    updateCameraRig(delta, currentTime * 0.001);

    // Oltre le nuvole la favela non si vede più: non serve disegnarla
    const altitude = THREE.MathUtils.smoothstep(cameraBase.y, 3, SKY_LIFT * 0.9);
    const favelaVisible = cameraBase.y < SKY_LIFT * 0.85;
    if (favelaModel) favelaModel.visible = favelaVisible;
    if (festa) festa.group.visible = favelaVisible;
    hangingJerseys.forEach(jersey => {
        if (!jersey) return;
        jersey.visible = favelaVisible || jersey === liftedJersey;
        if (jersey.userData.cloth) jersey.userData.cloth.pegs.visible = favelaVisible;
    });
    if (favelaSky) {
        if (liftedJersey) skyClouds.position.set(liftedJersey.userData.center.x, 0, liftedJersey.userData.center.z);
        updateSky(favelaSky, skyClouds, camera, reducedMotionQuery.matches ? 0 : currentTime * 0.001, altitude);
        // In cielo la luce calda segue la camera: la maglia è illuminata da ogni lato
        if (window.rimLight) {
            if (altitude > 0.2) {
                rimLight.position.copy(camera.position);
                rimLight.position.y += 1.2;
                rimLight.intensity = 1.5 * Math.min(1, (altitude - 0.2) / 0.4);
            } else {
                rimLight.position.set(-3, 2, 2);
                rimLight.intensity = 2.2 * (1 - altitude / 0.2);
            }
        }
    }

    // Scenario statico: le ombre si calcolano solo all'avvio
    if (shadowWarmupFrames > 0) {
        renderer.shadowMap.needsUpdate = true;
        shadowWarmupFrames--;
    }

    adaptQuality(currentTime);
    renderer.render(scene, camera);
}

// Jersey details content data for each slide
const JERSEY_DETAILS_DATA = {
    1: { // Pelé
        title: "MAGLIA 1958 - O REI",
        desc: "L'iconica maglia indossata da Edson Arantes do Nascimento nel suo primo trionfo mondiale. Design classico a girocollo in cotone pesante, stemma CBF vintage ricamato sul cuore.",
        plays: [
            "<strong>Mondiale 1958:</strong> Doppietta storica in finale a soli 17 anni contro la Svezia.",
            "<strong>Mondiale 1970:</strong> Colpo di testa imperioso per l'1-0 in finale contro l'Italia.",
            "<strong>Gol Numero 1000:</strong> Calcio di rigore trasformato al Maracanã nel 1969 davanti a 65.000 tifosi."
        ],
        price: "€129,99"
    },
    2: { // Ronaldo
        title: "MAGLIA 2002 - FENÔMENO",
        desc: "La leggendaria maglia della redenzione a Yokohama. Realizzata in tessuto tecnico microforato traspirante, colorazione giallo oro con accenti verdi sfumati sulle spalle.",
        plays: [
            "<strong>Mondiale 2002:</strong> Doppietta in finale contro la Germania per il quinto titolo mondiale.",
            "<strong>Mondiale 1998:</strong> Corsa devastante e gol in semifinale contro l'Olanda.",
            "<strong>Coppa America 1997:</strong> Pallonetto d'autore e dribbling secco contro la Bolivia."
        ],
        price: "€119,99"
    },
    3: { // Neymar JR
        title: "MAGLIA 2016 - RIO GOLD",
        desc: "La maglia che ha regalato al Brasile il primo storico oro olimpico al Maracanã. Fit moderno stretch, stemma ricamato con cinque stelle e filamenti dorati traspiranti.",
        plays: [
            "<strong>Olimpiadi 2016:</strong> Punizione capolavoro e rigore decisivo per l'oro contro la Germania.",
            "<strong>Mondiale 2022:</strong> Gol spettacolare nei supplementari contro la Croazia e aggancio a Pelé.",
            "<strong>Confederations 2013:</strong> Volley sinistro fulmineo contro l'Italia a Salvador."
        ],
        price: "€89,99"
    }
};

function updateJerseyDetailsPanel(index) {
    const data = JERSEY_DETAILS_DATA[index];
    const panelTitle = document.getElementById('panel-jersey-title');
    const panelDesc = document.getElementById('panel-jersey-desc');
    const panelPlays = document.getElementById('panel-best-plays');
    const panelPrice = document.getElementById('panel-price');

    if (!data) return;

    if (panelTitle) panelTitle.innerText = data.title;
    if (panelDesc) panelDesc.innerText = data.desc;
    
    if (panelPrice) {
        if (isDiscountApplied) {
            const discountedPrice = formatEuro(parseFloat(data.price.replace('€', '').replace(',', '.')) * 0.9);
            panelPrice.innerHTML = `<span class="original-price">${data.price}</span> ${discountedPrice} <span class="discount-tag">-10%</span>`;
        } else {
            panelPrice.innerText = data.price;
        }
    }

    if (panelPlays) {
        panelPlays.innerHTML = '';
        data.plays.forEach(play => {
            const li = document.createElement('li');
            li.innerHTML = play;
            panelPlays.appendChild(li);
        });
    }
}

// Porta la maglia in cielo e mostra i pannelli in base allo scroll
function updateParallaxAndBackground() {
    const zoomed = isZoomed && currentSlide !== 0;

    // 1. Orbit Camera (durante un volo la base è guidata solo dal volo)
    if (zoomed && !cameraFlight) applyOrbit();

    // 2. La maglia sale insieme alla camera; se si cambia sezione torna giù
    if (zoomed && !cameraFlight) {
        const jersey = hangingJerseys[SLIDE_TO_TSHIRT[currentSlide]];
        if (liftedJersey && liftedJersey !== jersey) liftedJersey.userData.lift = 0;
        liftedJersey = jersey;
    }
    if (liftedJersey) liftedJersey.userData.lift = getLift(scrollProgress);

    const uiProgress = zoomed ? scrollProgress : 0;

    // 3. Body class (dissolve HTML UI)
    document.body.classList.toggle('rotation-active', uiProgress > 0.01);

    // 4. Zoom Scroll Indicator Overlay visibility
    const zoomIndicator = document.getElementById('zoom-scroll-indicator');
    if (zoomIndicator) {
        zoomIndicator.classList.toggle('visible', zoomed && uiProgress < 0.1);
    }

    // 6. Update the Side Details Panel
    const panel = document.getElementById('jersey-details-panel');
    if (panel) {
        if (uiProgress > 0.05) {
            const shown = Math.min(1, uiProgress / 0.35); // leggibile appena si arriva tra le nuvole
            panel.style.opacity = shown;
            panel.style.transform = `translateX(${(1 - shown) * 50}px)`;
            panel.style.pointerEvents = 'auto';
        } else {
            panel.style.opacity = 0;
            panel.style.transform = 'translateX(50px)';
            panel.style.pointerEvents = 'none';
        }
    }
}

// ==========================================
// JOGA QUIZ GAMEPLAY LOGIC
// ==========================================

const QUIZ_QUESTIONS = [
    {
        q: "Chi è il miglior marcatore all-time nella storia della nazionale brasiliana?",
        o: ["Pelé", "Neymar Jr", "Ronaldo il Fenomeno"],
        a: 1
    },
    {
        q: "In quale anno Pelé ha vinto il suo primo campionato del mondo in Svezia?",
        o: ["1950", "1958", "1962"],
        a: 1
    },
    {
        q: "Contro quale squadra il Brasile ha conquistato il quinto titolo mondiale nel 2002?",
        o: ["Germania", "Italia", "Francia"],
        a: 0
    },
    {
        q: "Quanti campionati del mondo ha vinto la nazionale brasiliana in totale?",
        o: ["Quattro", "Cinque", "Sei"],
        a: 1
    }
];

let activeQuestionIndex = 0;

function showQuizModal() {
    const modal = document.getElementById('quiz-modal');
    if (!modal) return;

    // Pick a random question
    activeQuestionIndex = Math.floor(Math.random() * QUIZ_QUESTIONS.length);
    const questionData = QUIZ_QUESTIONS[activeQuestionIndex];

    const qText = document.getElementById('quiz-question');
    const qOptions = document.getElementById('quiz-options');
    const qResult = document.getElementById('quiz-result');

    if (qText) qText.innerText = questionData.q;
    if (qResult) {
        qResult.innerText = '';
        qResult.className = 'quiz-result';
    }

    if (qOptions) {
        qOptions.innerHTML = '';
        questionData.o.forEach((option, idx) => {
            const btn = document.createElement('button');
            btn.className = 'quiz-option-btn';
            btn.innerText = option;
            btn.addEventListener('click', () => handleQuizAnswer(idx, btn));
            qOptions.appendChild(btn);
        });
    }

    modal.classList.add('visible');
}

function handleQuizAnswer(selectedIndex, clickedBtn) {
    const questionData = QUIZ_QUESTIONS[activeQuestionIndex];
    const optionButtons = document.querySelectorAll('.quiz-option-btn');
    const qResult = document.getElementById('quiz-result');

    // Disable all option buttons
    optionButtons.forEach(btn => btn.disabled = true);

    if (selectedIndex === questionData.a) {
        clickedBtn.classList.add('correct');
        if (qResult) {
            qResult.innerText = "ESATTO! Sconto del 10% applicato sulle maglie!";
            qResult.className = "quiz-result success";
        }
        
        isDiscountApplied = true;
        localStorage.setItem('brazil_discount_10', 'true');

        // Update details panel price
        updateJerseyDetailsPanel(currentSlide);

        hidePaper(20);

        setTimeout(() => {
            closeQuizModal();
        }, 2200);
    } else {
        clickedBtn.classList.add('incorrect');
        if (qResult) {
            qResult.innerText = "Risposta errata! Il biglietto è sfuggito, riprova tra poco.";
            qResult.className = "quiz-result error";
        }

        setTimeout(() => {
            closeQuizModal();
            hidePaper(6); // il prossimo arriva presto
        }, 2000);
    }
}

function closeQuizModal() {
    const modal = document.getElementById('quiz-modal');
    if (modal) {
        modal.classList.remove('visible');
    }
}

// Register DOM close listeners and restore discount states
window.addEventListener('DOMContentLoaded', () => {
    const quizClose = document.getElementById('quiz-close-btn');
    if (quizClose) {
        quizClose.addEventListener('click', closeQuizModal);
    }

    // Check if discount was previously unlocked
    if (localStorage.getItem('brazil_discount_10') === 'true') {
        isDiscountApplied = true;
    }

    // Initialize Cart
    initCart();
});

// ==========================================
// CART & CHECKOUT LOGIC
// ==========================================

let cart = [];
// Quadro della stanza segreta: pochi pezzi e niente sconto del quiz
const PAINTING_PRODUCT = { id: 'quadro', name: 'Quadro Brazil Legends', price: 50000, pieces: 10 };

const formatEuro = value => '€' + value.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: true });

// Subtotale, sconto del quiz (solo sulle maglie) e totale
function cartTotals() {
    const sum = items => items.reduce((total, item) => total + item.price * item.quantity, 0);
    const subtotal = sum(cart);
    const discount = isDiscountApplied ? sum(cart.filter(item => item.id !== PAINTING_PRODUCT.id)) * 0.10 : 0;
    return { subtotal, discount, total: subtotal - discount };
}

function buyPainting() {
    const item = cart.find(i => i.id === PAINTING_PRODUCT.id);
    if (!item) cart.push({ id: PAINTING_PRODUCT.id, name: PAINTING_PRODUCT.name, price: PAINTING_PRODUCT.price, quantity: 1 });
    else if (item.quantity < PAINTING_PRODUCT.pieces) item.quantity += 1;
    else roomElement('.room-buy-note').innerText = `Massimo ${PAINTING_PRODUCT.pieces} pezzi: li hai già tutti nel carrello.`;
    saveCart();
    updateCartBadge();
    toggleCartDrawer(true);
    goToStep(1);
}

let selectedSize = 'M'; // Default selected size
let currentCheckoutStep = 1;

function initCart() {
    const storedCart = localStorage.getItem('brazil_cart');
    if (storedCart) {
        try {
            cart = JSON.parse(storedCart);
        } catch (e) {
            cart = [];
        }
    }
    updateCartBadge();
    setupCartAndCheckoutListeners();
}

function setupSizeSelector() {
    const sizeBtns = document.querySelectorAll('.size-btn');
    sizeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            sizeBtns.forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            selectedSize = e.currentTarget.getAttribute('data-size');
        });
    });
}

// Miniatura della maglia per il carrello, disegnata al volo
function jerseyThumbnail(jerseyId) {
    const number = jerseyId === 2 ? 9 : 10;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M32 14L8 28l8 22 12-5v43h44V45l12 5 8-22-24-14c-5 8-31 8-36 0z' fill='#f7d417' stroke='#0b7a3b' stroke-width='3' stroke-linejoin='round'/><text x='50' y='68' font-family='Arial' font-weight='bold' font-size='32' text-anchor='middle' fill='#0b7a3b'>${number}</text></svg>`;
    return 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27');
}

function handleBuyButtonClick() {
    // Determine which jersey is selected.
    const jerseyId = currentSlide; 
    const jerseyData = JERSEY_DETAILS_DATA[jerseyId];
    if (!jerseyData) return;

    const cartItemId = `${jerseyId}_${selectedSize}`;
    
    const existingItem = cart.find(item => item.id === cartItemId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: cartItemId,
            jerseyId: jerseyId,
            name: jerseyData.title,
            size: selectedSize,
            price: parseFloat(jerseyData.price.replace('€', '').replace(',', '.')),
            quantity: 1
        });
    }
    
    saveCart();
    updateCartBadge();
    renderCart();
    
    const cartBtn = document.getElementById('cart-floating-btn');
    if (cartBtn) {
        gsap.fromTo(cartBtn, { scale: 1 }, { scale: 1.2, duration: 0.15, yoyo: true, repeat: 1 });
    }

    toggleCartDrawer(true);
    goToStep(1);
}

function saveCart() {
    localStorage.setItem('brazil_cart', JSON.stringify(cart));
}

function updateCartBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.innerText = totalItems;
        if (totalItems > 0) {
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    }
}

function toggleCartDrawer(show) {
    const panel = document.getElementById('cart-checkout-panel');
    if (!panel) return;
    
    if (show) {
        panel.classList.add('visible');
        renderCart();
    } else {
        panel.classList.remove('visible');
    }
}

function renderCart() {
    const cartList = document.getElementById('cart-items-list');
    const totalsBox = document.getElementById('cart-totals-box');
    const checkoutNextBtn = document.getElementById('to-shipping-btn');
    
    if (!cartList || !totalsBox || !checkoutNextBtn) return;
    
    if (cart.length === 0) {
        cartList.innerHTML = `
            <div class="empty-cart-message">
                <div class="empty-cart-icon">🛒</div>
                <div class="empty-cart-text">Il tuo carrello è vuoto</div>
            </div>
        `;
        totalsBox.style.display = 'none';
        checkoutNextBtn.style.display = 'none';
        return;
    }
    
    totalsBox.style.display = 'flex';
    checkoutNextBtn.style.display = 'flex';
    
    cartList.innerHTML = '';
    
    cart.forEach(item => {
        const isPainting = item.id === PAINTING_PRODUCT.id;
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <img class="cart-item-img" src="${isPainting ? 'stanze/quadro.webp?v=1' : jerseyThumbnail(item.jerseyId)}" alt="${item.name}">
            <div class="cart-item-details">
                <span class="cart-item-name">${item.name}</span>
                <div class="cart-item-meta">
                    <span>${isPainting ? `Edizione limitata, ${PAINTING_PRODUCT.pieces} pezzi` : `Taglia: ${item.size}`}</span>
                    <span>Prezzo: ${formatEuro(item.price)}</span>
                </div>
                <div class="cart-item-price-qty">
                    <div class="qty-selector">
                        <button class="qty-btn" onclick="adjustItemQty('${item.id}', -1)">-</button>
                        <span class="qty-val">${item.quantity}</span>
                        <button class="qty-btn" onclick="adjustItemQty('${item.id}', 1)" ${isPainting && item.quantity >= PAINTING_PRODUCT.pieces ? 'disabled' : ''}>+</button>
                    </div>
                    <span class="price-value" style="font-size: 14px;">${formatEuro(item.price * item.quantity)}</span>
                </div>
            </div>
            <button type="button" class="cart-item-remove" aria-label="Rimuovi dal carrello" onclick="removeCartItem('${item.id}')">&times;</button>
        `;
        cartList.appendChild(itemEl);
    });
    
    const { subtotal, discount, total } = cartTotals();
    
    totalsBox.innerHTML = `
        <div class="totals-row">
            <span>Subtotale</span>
            <span>${formatEuro(subtotal)}</span>
        </div>
        ${discount > 0 ? `
            <div class="totals-row discounted-row">
                <span>Sconto Quiz (-10%)</span>
                <span>-${formatEuro(discount)}</span>
            </div>
        ` : ''}
        <div class="totals-row final-total">
            <span>Totale</span>
            <span>${formatEuro(total)}</span>
        </div>
    `;
}

window.adjustItemQty = function(itemId, delta) {
    const item = cart.find(i => i.id === itemId);
    if (!item) return;
    
    item.quantity += delta;
    if (itemId === PAINTING_PRODUCT.id) item.quantity = Math.min(item.quantity, PAINTING_PRODUCT.pieces);
    if (item.quantity <= 0) {
        cart = cart.filter(i => i.id !== itemId);
    }
    saveCart();
    updateCartBadge();
    renderCart();
};

window.removeCartItem = function(itemId) {
    cart = cart.filter(i => i.id !== itemId);
    saveCart();
    updateCartBadge();
    renderCart();
};

function goToStep(step) {
    currentCheckoutStep = step;
    
    for (let i = 1; i <= 4; i++) {
        const dot = document.getElementById(`step-dot-${i}`);
        const line = document.getElementById(`step-line-${i - 1}`);
        
        if (dot) {
            dot.className = 'step';
            if (i < step) {
                dot.classList.add('completed');
            } else if (i === step) {
                dot.classList.add('active');
            }
        }
        
        if (line) {
            if (i < step) {
                line.classList.add('active');
            } else {
                line.classList.remove('active');
            }
        }
    }
    
    for (let i = 1; i <= 4; i++) {
        const view = document.getElementById(`checkout-step-${i}`);
        if (view) {
            if (i === step) {
                view.classList.add('active');
            } else {
                view.classList.remove('active');
            }
        }
    }
    
    const scrollContainer = document.getElementById('checkout-content-scroll');
    if (scrollContainer) {
        scrollContainer.scrollTop = 0;
    }
    
    if (step === 3) {
        populatePaymentSummary();
    }
}

function populatePaymentSummary() {
    const summaryBox = document.getElementById('payment-summary-box');
    if (!summaryBox) return;
    
    const { subtotal, discount, total } = cartTotals();
    
    summaryBox.innerHTML = `
        <div class="summary-row">
            <span>Articoli nel Carrello:</span>
            <span>${cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
        </div>
        <div class="summary-row">
            <span>Subtotale:</span>
            <span>${formatEuro(subtotal)}</span>
        </div>
        ${discount > 0 ? `
            <div class="summary-row" style="color: #4fff8b;">
                <span>Sconto Applicato:</span>
                <span>-${formatEuro(discount)}</span>
            </div>
        ` : ''}
        <div class="summary-row summary-total">
            <span>Totale da Addebitare:</span>
            <span>${formatEuro(total)}</span>
        </div>
    `;
}

function validateShippingForm() {
    const name = document.getElementById('shipping-name');
    const email = document.getElementById('shipping-email');
    const phone = document.getElementById('shipping-phone');
    const address = document.getElementById('shipping-address');
    const city = document.getElementById('shipping-city');
    const cap = document.getElementById('shipping-cap');
    const prov = document.getElementById('shipping-prov');
    
    let isValid = true;
    
    function checkField(el, condition) {
        if (!el) return;
        if (condition) {
            el.classList.remove('invalid');
        } else {
            el.classList.add('invalid');
            isValid = false;
        }
    }
    
    checkField(name, name && name.value.trim().length > 2);
    checkField(email, email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()));
    checkField(phone, phone && phone.value.trim().length >= 8);
    checkField(address, address && address.value.trim().length > 4);
    checkField(city, city && city.value.trim().length > 1);
    checkField(cap, cap && /^[0-9]{5}$/.test(cap.value.trim()));
    checkField(prov, prov && /^[a-zA-Z]{2}$/.test(prov.value.trim()));
    
    return isValid;
}

function validatePaymentForm() {
    const holder = document.getElementById('payment-holder');
    const cardNum = document.getElementById('payment-card-num');
    const expiry = document.getElementById('payment-expiry');
    const cvv = document.getElementById('payment-cvv');
    
    let isValid = true;
    
    function checkField(el, condition) {
        if (!el) return;
        if (condition) {
            el.classList.remove('invalid');
        } else {
            el.classList.add('invalid');
            isValid = false;
        }
    }
    
    checkField(holder, holder && holder.value.trim().length > 3);
    const rawCardNum = cardNum ? cardNum.value.replace(/\s/g, '') : '';
    checkField(cardNum, cardNum && /^[0-9]{16}$/.test(rawCardNum));
    checkField(expiry, expiry && /^(0[1-9]|1[0-2])\/[0-9]{2}$/.test(expiry.value.trim()));
    checkField(cvv, cvv && /^[0-9]{3}$/.test(cvv.value.trim()));
    
    return isValid;
}

function setupCreditCardInteractions() {
    const cardVisual = document.getElementById('credit-card-visual');
    
    const cardNumInput = document.getElementById('payment-card-num');
    const cardHolderInput = document.getElementById('payment-holder');
    const cardExpiryInput = document.getElementById('payment-expiry');
    const cardCvvInput = document.getElementById('payment-cvv');
    
    const cardNumDisplay = document.getElementById('card-num-display');
    const cardHolderDisplay = document.getElementById('card-holder-display');
    const cardExpiryDisplay = document.getElementById('card-expiry-display');
    const cardCvvDisplay = document.getElementById('card-cvv-display');
    const cardLogoVisual = document.getElementById('card-logo-visual');
    
    if (!cardVisual) return;
    
    if (cardCvvInput) {
        cardCvvInput.addEventListener('focus', () => {
            cardVisual.classList.add('flipped');
        });
        cardCvvInput.addEventListener('blur', () => {
            cardVisual.classList.remove('flipped');
        });
        
        cardCvvInput.addEventListener('input', (e) => {
            let val = e.target.value.replace(/[^0-9]/g, '');
            e.target.value = val;
            
            let displayVal = val;
            while(displayVal.length < 3) {
                displayVal += '•';
            }
            if (cardCvvDisplay) cardCvvDisplay.innerText = displayVal;
        });
    }
    
    if (cardNumInput) {
        cardNumInput.addEventListener('input', (e) => {
            let val = e.target.value.replace(/[^0-9]/g, '');
            if (val.length > 16) val = val.substring(0, 16);
            
            if (val.startsWith('4')) {
                if (cardLogoVisual) cardLogoVisual.innerText = 'VISA';
            } else if (val.startsWith('5')) {
                if (cardLogoVisual) cardLogoVisual.innerText = 'MASTERCARD';
            } else {
                if (cardLogoVisual) cardLogoVisual.innerText = 'VISA';
            }
            
            let formatted = val.match(/.{1,4}/g);
            e.target.value = formatted ? formatted.join(' ') : '';
            
            let displayVal = e.target.value;
            let dotsCount = 16 - val.length;
            let displayDots = '';
            for (let i = 0; i < dotsCount; i++) {
                if (i > 0 && i % 4 === 0) displayDots += ' ';
                displayDots += '•';
            }
            
            if (val.length > 0 && dotsCount > 0) {
                const spaceOffset = (Math.ceil(val.length / 4) * 4) - val.length;
                if (spaceOffset === 0 && dotsCount > 0) {
                    displayVal += ' ';
                }
            }
            
            if (cardNumDisplay) cardNumDisplay.innerText = displayVal + displayDots;
        });
    }
    
    if (cardHolderInput) {
        cardHolderInput.addEventListener('input', (e) => {
            let val = e.target.value.toUpperCase();
            e.target.value = val;
            if (cardHolderDisplay) {
                cardHolderDisplay.innerText = val.trim() === '' ? 'MARIO ROSSI' : val;
            }
        });
    }
    
    if (cardExpiryInput) {
        cardExpiryInput.addEventListener('input', (e) => {
            let val = e.target.value.replace(/[^0-9]/g, '');
            if (val.length > 4) val = val.substring(0, 4);
            
            if (val.length >= 2) {
                e.target.value = val.substring(0, 2) + '/' + val.substring(2);
            } else {
                e.target.value = val;
            }
            
            let displayVal = e.target.value;
            if (displayVal.length === 0) displayVal = 'MM/AA';
            else if (displayVal.length === 1) displayVal = displayVal + 'M/AA';
            else if (displayVal.length === 2) displayVal = displayVal + '/AA';
            else if (displayVal.length === 3) displayVal = displayVal + 'A';
            
            if (cardExpiryDisplay) cardExpiryDisplay.innerText = displayVal;
        });
    }
}

function submitOrder() {
    const orderId = 'JB-' + (new Date().getFullYear()) + '-' + Math.floor(1000 + Math.random() * 9000);
    
    const orderDetailsBox = document.getElementById('order-details-box');
    // I dati scritti dall'utente vengono mostrati come semplice testo
    const asText = id => document.getElementById(id).value.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
    const shippingName = asText('shipping-name');
    const shippingAddress = asText('shipping-address');
    const shippingCity = asText('shipping-city');
    
    const { subtotal, discount, total } = cartTotals();
    
    if (orderDetailsBox) {
        orderDetailsBox.innerHTML = `
            <div class="order-details-item">
                <span>Codice Ordine:</span>
                <span class="details-val">${orderId}</span>
            </div>
            <div class="order-details-item">
                <span>Destinatario:</span>
                <span class="details-val">${shippingName}</span>
            </div>
            <div class="order-details-item">
                <span>Indirizzo:</span>
                <span class="details-val">${shippingAddress}, ${shippingCity}</span>
            </div>
            <div class="order-details-item" style="border-top: 1px solid rgba(255,255,255,0.06); padding-top: 8px; margin-top: 5px;">
                <span>Totale ordine (demo):</span>
                <span class="details-val" style="color: #4fff8b;">${formatEuro(total)}</span>
            </div>
        `;
    }
    
    triggerConfettiEffect();
    
    cart = [];
    saveCart();
    updateCartBadge();
    
    goToStep(4);
}

function triggerConfettiEffect() {
    const panel = document.getElementById('cart-checkout-panel');
    if (!panel) return;
    
    const colors = ['#009B3A', '#FFDF00', '#00220a', '#ffffff', '#00501d'];
    
    for (let i = 0; i < 40; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.style.left = Math.random() * 90 + 5 + '%';
        piece.style.background = colors[Math.floor(Math.random() * colors.length)];
        piece.style.animationDuration = (Math.random() * 2 + 1.5) + 's';
        piece.style.animationDelay = (Math.random() * 0.5) + 's';
        panel.appendChild(piece);
        
        setTimeout(() => {
            piece.remove();
        }, 3500);
    }
}

function setupCartAndCheckoutListeners() {
    setupSizeSelector();
    
    const floatingCartBtn = document.getElementById('cart-floating-btn');
    if (floatingCartBtn) {
        floatingCartBtn.addEventListener('click', () => {
            const panel = document.getElementById('cart-checkout-panel');
            const isVisible = panel && panel.classList.contains('visible');
            toggleCartDrawer(!isVisible);
        });
    }
    
    const closeBtn = document.getElementById('cart-close-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            toggleCartDrawer(false);
        });
    }
    
    const buyBtn = document.getElementById('buy-button');
    if (buyBtn) {
        buyBtn.addEventListener('click', handleBuyButtonClick);
    }
    
    const toShippingBtn = document.getElementById('to-shipping-btn');
    const toPaymentBtn = document.getElementById('to-payment-btn');
    const placeOrderBtn = document.getElementById('place-order-btn');
    
    const backToCartBtn = document.getElementById('back-to-cart-btn');
    const backToShippingBtn = document.getElementById('back-to-shipping-btn');
    const closeSuccessBtn = document.getElementById('close-success-btn');
    
    if (toShippingBtn) {
        toShippingBtn.addEventListener('click', () => {
            if (cart.length > 0) goToStep(2);
        });
    }
    
    if (toPaymentBtn) {
        toPaymentBtn.addEventListener('click', () => {
            if (validateShippingForm()) {
                goToStep(3);
            }
        });
    }
    
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', () => {
            if (validatePaymentForm()) {
                submitOrder();
            }
        });
    }
    
    if (backToCartBtn) {
        backToCartBtn.addEventListener('click', () => {
            goToStep(1);
        });
    }
    
    if (backToShippingBtn) {
        backToShippingBtn.addEventListener('click', () => {
            goToStep(2);
        });
    }
    
    if (closeSuccessBtn) {
        closeSuccessBtn.addEventListener('click', () => {
            toggleCartDrawer(false);
            goToStep(1);
        });
    }
    
    setupCreditCardInteractions();
}

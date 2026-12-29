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

// Global State
let scene, camera, renderer, controls;
let favelaModel = null;
let tshirtModel = null;
let tshirtJerseyMesh = null;
let hangingJerseys = [];
let particlesSystem;
let currentSlide = 0;
let isWindActive = true;
let jerseySourceImage, jersey3DSourceImage;
let playerTextures = [];
let player3DTextures = [];
let isShowingBack = false;
let tshirtRotationState = { y: 0 };
let windStrengthUniform = { value: 1.0 };
let timeUniform = { value: 0.0 };
let opacityUniform = { value: 1.0 };
let pitchCenter = new THREE.Vector3(0, 0, 0);
let favelaRadius = 15.0;
let cameraTarget = new THREE.Vector3(0, 0.05, 0);
let isZoomed = false;
let mouseX = 0, mouseY = 0;
let scrollProgress = 0;
let targetScrollProgress = 0;
const scrollState = { value: 0 };
let favelaMaterials = [];
let hangingJerseysMaterials = [[], [], []];
let ticketMesh = null;
let ticketState = {
    active: false,
    vx: 0, vy: 0, vz: 0,
    rotSpeedX: 0, rotSpeedY: 0, rotSpeedZ: 0,
    spawnTimer: 8.0 // Initial spawn after 8 seconds
};
let isDiscountApplied = false;

// Color constants
const CBF_GREEN = "#009B3A";

// Mapping from T-Shirt index (0: Tshirt 1, 1: Tshirt 2, 2: Tshirt 3) to Slide index (0: Favelas, 1: Pelé, 2: Ronaldo, 3: Neymar)
// Tshirt 1 (index 0) -> Neymar (Slide 3)
// Tshirt 2 (index 1) -> Pelé (Slide 1)
// Tshirt 3 (index 2) -> Ronaldo (Slide 2)
const TSHIRT_TO_SLIDE = {
    0: 3, // Tshirt 1 is Neymar (Slide 3)
    1: 1, // Tshirt 2 is Pelé (Slide 1)
    2: 2  // Tshirt 3 is Ronaldo (Slide 2)
};

const SLIDE_TO_TSHIRT = {
    3: 0, // Neymar (Slide 3) -> Tshirt 1 (index 0)
    1: 1, // Pelé (Slide 1) -> Tshirt 2 (index 1)
    2: 2  // Ronaldo (Slide 2) -> Tshirt 3 (index 2)
};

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
function init3D() {
    const container = document.getElementById('webgl-container');

    // Scene
    scene = new THREE.Scene();
    // Bright sunny day background color and soft atmospheric haze
    scene.background = new THREE.Color(0xd0e2ff);
    scene.fog = new THREE.Fog(0xd0e2ff, 100, 800);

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

    // Set pixel ratio: 1.3 for mobile (saves huge GPU load, yet looks sharp on high-DPI screens), 1.75 for desktop
    renderer.setPixelRatio(isMobile ? Math.min(window.devicePixelRatio, 1.3) : Math.min(window.devicePixelRatio, 1.75));

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    // Optimize shadow mapping: disabled shadows completely on weak mobile devices, or use cheap shadow mapping
    renderer.shadowMap.enabled = !isMobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap; // PCFSoft shadow map gives beautiful soft shadows
    renderer.setClearColor(0xd0e2ff, 1.0);
    container.appendChild(renderer.domElement);

    // Window Resize
    window.addEventListener('resize', onWindowResize);
}

// Load Images and Textures
function loadAssets() {
    return new Promise((resolve) => {
        let loadedCount = 0;
        const totalToLoad = 5;

        function onAssetLoaded() {
            loadedCount++;
            if (loadedCount === totalToLoad) {
                generatePlayerTextures();
                resolve();
            }
        }

        const manager = new THREE.LoadingManager();
        manager.setURLModifier((url) => {
            if (url.toLowerCase().includes('.exr')) {
                return 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
            }
            return url;
        });
        const gltfLoader = new THREE.GLTFLoader(manager);

        // Configure Draco loader to handle compressed GLB files
        const dracoLoader = new THREE.DRACOLoader();
        dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.3/');
        gltfLoader.setDRACOLoader(dracoLoader);

        // 1. Load the optimized web-ready 3D Favela GLB Model (original fAVELASMOOTH.glb kept intact)
        gltfLoader.load('favela_web.glb', (gltf) => {
            favelaModel = gltf.scene;
            updateLoadingProgress(100);
            onAssetLoaded();
        }, (xhr) => {
            let percent = 0;
            if (xhr.total) {
                percent = Math.round((xhr.loaded / xhr.total) * 100);
            } else {
                // Fallback estimate based on ~8.2MB optimized GLB size
                percent = Math.min(Math.round((xhr.loaded / 8598892) * 100), 99);
            }
            updateLoadingProgress(percent);
        }, (error) => {
            console.error('Error loading favela GLB model:', error);
            onAssetLoaded();
        });

        // 2. Load the cropped jersey source image
        jerseySourceImage = new Image();
        jerseySourceImage.onload = onAssetLoaded;
        jerseySourceImage.onerror = () => {
            console.error('Error loading cropped jersey image');
            onAssetLoaded();
        };
        jerseySourceImage.src = 'Senza titolo-1.png';

        // 3. Load the 3D T-shirt GLB Model (Skipped since it is unused/hidden in the scene)
        onAssetLoaded();

        // 4. Load the 3D Brazil Yellow Jersey Texture Image (pre-generated with logo)
        jersey3DSourceImage = new Image();
        jersey3DSourceImage.src = 'brazil_jersey_yellow_logo.png';
        jersey3DSourceImage.onload = onAssetLoaded;
        jersey3DSourceImage.onerror = () => {
            console.error('Error loading 3D jersey image');
            onAssetLoaded();
        };

        // 5. Load the 3 hanging T-Shirt GLB models
        let jerseysLoaded = 0;
        const loadHangingJersey = (filename, index) => {
            gltfLoader.load(filename, (gltf) => {
                const model = gltf.scene;

                // Calculate bounding box and center of the loaded model safely
                model.updateMatrixWorld(true);
                const box = new THREE.Box3().setFromObject(model);
                const center = new THREE.Vector3();
                box.getCenter(center);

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
                        if (child.material) {
                            child.material.side = THREE.DoubleSide;
                            child.material.shadowSide = THREE.DoubleSide;
                        }
                    }
                });

                // Set scale (adjust to look natural near windows)
                model.scale.set(1.0, 1.0, 1.0);

                hangingJerseys[index] = model;
                jerseysLoaded++;
                if (jerseysLoaded === 3) {
                    onAssetLoaded();
                }
            }, (xhr) => {}, (error) => {
                console.error(`Error loading hanging jersey ${filename}:`, error);
                jerseysLoaded++;
                if (jerseysLoaded === 3) {
                    onAssetLoaded();
                }
            });
        };

        loadHangingJersey('Tshirt1.glb', 0);
        loadHangingJersey('Tshirt2.glb', 1);
        loadHangingJersey('Tshirt3.glb', 2);
    });
}

// Extract Jersey from original image and paint player numbers dynamically
function generatePlayerTextures() {
    // 1. Create a temporary canvas to mask out the white background in Senza titolo-1.png
    if (!jerseySourceImage || !jerseySourceImage.naturalWidth) {
        console.warn('Skipping jersey texture generation: source image not loaded');
        return;
    }
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = jerseySourceImage.width;
    tempCanvas.height = jerseySourceImage.height;
    tempCtx.drawImage(jerseySourceImage, 0, 0);

    const imgData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
    const data = imgData.data;

    let minX = tempCanvas.width, maxX = 0;
    let minY = tempCanvas.height, maxY = 0;

    const minScanX = Math.floor(tempCanvas.width * 0.15);
    const maxScanX = Math.floor(tempCanvas.width * 0.85);
    const minScanY = Math.floor(tempCanvas.height * 0.15);
    const maxScanY = Math.floor(tempCanvas.height * 0.85);

    for (let y = 0; y < tempCanvas.height; y++) {
        for (let x = 0; x < tempCanvas.width; x++) {
            const idx = (y * tempCanvas.width + x) * 4;
            const r = data[idx];
            const g = data[idx+1];
            const b = data[idx+2];

            const saturationDiff = Math.max(r, g, b) - Math.min(r, g, b);

            if (saturationDiff < 75 || (r > 215 && g > 215 && b > 215)) {
                data[idx+3] = 0; // Alpha = 0 (Transparent)
            } else {
                if (x >= minScanX && x <= maxScanX && y >= minScanY && y <= maxScanY) {
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                }
            }
        }
    }
    tempCtx.putImageData(imgData, 0, 0);

    if (minX >= maxX || minY >= maxY || (maxX - minX) > tempCanvas.width * 0.75) {
        minX = 1100;
        maxX = 2400;
        minY = 650;
        maxY = 1950;
    }

    const padding = 20;
    minX = Math.max(0, minX - padding);
    minY = Math.max(0, minY - padding);
    maxX = Math.min(tempCanvas.width, maxX + padding);
    maxY = Math.min(tempCanvas.height, maxY + padding);

    const cropW = maxX - minX;
    const cropH = maxY - minY;

    SLIDES_DATA.forEach((slide, idx) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 1024;
        canvas.height = 1024;

        const size = Math.max(cropW, cropH);
        const scale = 780 / size;

        const destW = cropW * scale;
        const destH = cropH * scale;
        const destX = (1024 - destW) / 2;
        const destY = (1024 - destH) / 2 + 50;

        ctx.drawImage(tempCanvas, minX, minY, cropW, cropH, destX, destY, destW, destH);

        const numCenterX = 512;
        const numCenterY = 574;
        const radius = 62;

        if (slide.number === "9") {
            ctx.save();
            ctx.beginPath();
            ctx.arc(numCenterX, numCenterY, radius + 2, 0, Math.PI * 2);
            ctx.fillStyle = "#FED100";
            ctx.fill();

            ctx.beginPath();
            ctx.arc(numCenterX, numCenterY, radius - 5, 0, Math.PI * 2);
            ctx.strokeStyle = CBF_GREEN;
            ctx.lineWidth = 8;
            ctx.stroke();

            ctx.fillStyle = CBF_GREEN;
            ctx.font = "900 80px 'Outfit', sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("9", numCenterX, numCenterY + 4);
            ctx.restore();
        } else if (idx === 3) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(numCenterX, numCenterY, radius + 15, 0, Math.PI * 2);
            ctx.fillStyle = "#FED100";
            ctx.fill();

            ctx.fillStyle = CBF_GREEN;
            ctx.font = "900 95px 'Outfit', sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("10", numCenterX, numCenterY);

            ctx.beginPath();
            ctx.moveTo(350, 440);
            ctx.lineTo(440, 480);
            ctx.moveTo(674, 440);
            ctx.lineTo(584, 480);
            ctx.strokeStyle = "rgba(0, 155, 58, 0.4)";
            ctx.lineWidth = 5;
            ctx.stroke();

            ctx.restore();
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.anisotropy = 4;
        tex.minFilter = THREE.LinearFilter;
        playerTextures.push(tex);

        const canvas3d = document.createElement('canvas');
        const ctx3d = canvas3d.getContext('2d');
        canvas3d.width = 1024;
        canvas3d.height = 1024;

        if (jersey3DSourceImage) {
            ctx3d.drawImage(jersey3DSourceImage, 0, 0);
        }

        ctx3d.save();
        ctx3d.fillStyle = CBF_GREEN;
        ctx3d.textAlign = 'center';

        ctx3d.font = "900 32px 'Outfit', sans-serif";
        ctx3d.fillText(slide.name, 460, 775);

        ctx3d.font = "900 110px 'Outfit', sans-serif";
        ctx3d.fillText(slide.number, 460, 890);
        ctx3d.restore();

        const tex3d = new THREE.CanvasTexture(canvas3d);
        tex3d.flipY = false;
        tex3d.anisotropy = 4;
        tex3d.minFilter = THREE.LinearFilter;
        player3DTextures.push(tex3d);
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

        pitchCenter.copy(computedCenter);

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

        // Subtract the offset from pitchCenter as well since the children shifted in world space by center
        pitchCenter.sub(center);

        // Compute the bounding sphere to dynamically position the camera to see the whole model
        const scaledBox = new THREE.Box3().setFromObject(favelaModel);
        const sphere = new THREE.Sphere();
        scaledBox.getBoundingSphere(sphere);
        const radius = sphere.radius;
        favelaRadius = radius;

        console.log("Visual centered favela model radius:", radius);

        camera.position.set(-radius * 0.35, 0.1, radius * 0.75);
        camera.lookAt(0, 0.05, 0);
    } else {
        const radius = favelaRadius;
        camera.position.set(-radius * 0.35, 0.1, radius * 0.75);
        camera.lookAt(0, 0.05, 0);
    }

    if (tshirtModel) {
        const texLoader = new THREE.TextureLoader();
        const normalMap = texLoader.load('extracted_Image_1.png');
        normalMap.flipY = false;

        tshirtModel.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;

                if (child.material && child.material.name === "Tshirt_manches_longues") {
                    const premiumMat = new THREE.MeshStandardMaterial({
                        map: player3DTextures[0],
                        normalMap: normalMap,
                        normalScale: new THREE.Vector2(0.9, 0.9),
                        roughness: 0.85,
                        metalness: 0.05,
                        transparent: true,
                        opacity: 1.0,
                        side: THREE.DoubleSide
                    });
                    child.material = premiumMat;
                    tshirtJerseyMesh = child;
                }
            }
        });

        tshirtModel.position.set(0, 0, 0);
        tshirtModel.visible = false;
        scene.add(tshirtModel);
    }

    // 1. Create Flying Wind Ticket
    const ticketCanvas = document.createElement('canvas');
    ticketCanvas.width = 256;
    ticketCanvas.height = 128;
    const ticketCtx = ticketCanvas.getContext('2d');

    ticketCtx.fillStyle = '#009B3A';
    ticketCtx.fillRect(0, 0, 256, 128);
    ticketCtx.strokeStyle = '#FFDF00';
    ticketCtx.lineWidth = 8;
    ticketCtx.strokeRect(4, 4, 248, 120);

    // Notch cutouts
    ticketCtx.globalCompositeOperation = 'destination-out';
    ticketCtx.beginPath();
    ticketCtx.arc(0, 64, 20, 0, Math.PI * 2);
    ticketCtx.arc(256, 64, 20, 0, Math.PI * 2);
    ticketCtx.fill();
    ticketCtx.globalCompositeOperation = 'source-over';

    // Dashed divider
    ticketCtx.strokeStyle = 'rgba(255, 223, 0, 0.4)';
    ticketCtx.lineWidth = 2;
    ticketCtx.setLineDash([5, 5]);
    ticketCtx.beginPath();
    ticketCtx.moveTo(60, 8);
    ticketCtx.lineTo(60, 120);
    ticketCtx.stroke();
    ticketCtx.setLineDash([]);

    // Ticket text details
    ticketCtx.fillStyle = '#FFDF00';
    ticketCtx.font = 'bold 20px "Outfit", sans-serif';
    ticketCtx.fillText('JOGA QUIZ', 75, 45);

    ticketCtx.fillStyle = '#FFFFFF';
    ticketCtx.font = '500 11px "Plus Jakarta Sans", sans-serif';
    ticketCtx.fillText('CLICCA PER -10%', 75, 75);

    ticketCtx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ticketCtx.font = 'bold 12px monospace';
    ticketCtx.fillText('10%', 12, 60);
    ticketCtx.fillText('OFF', 12, 75);

    ticketCtx.fillStyle = 'rgba(255, 223, 0, 0.8)';
    ticketCtx.font = '8px monospace';
    ticketCtx.fillText('CODE: JOGA10', 75, 105);

    const ticketTex = new THREE.CanvasTexture(ticketCanvas);
    const ticketMat = new THREE.MeshBasicMaterial({
        map: ticketTex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95
    });

    ticketMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), ticketMat);
    ticketMesh.position.set(0, -999, 0);
    ticketMesh.visible = false;
    scene.add(ticketMesh);

    positionHangingJerseys();
}

function positionHangingJerseys() {
    // New exact positions requested by the user
    const positions = [
        { x: 5, y: 0.3, z: -2.65, rotY: 0.6 }, // T-Shirt 1
        { x: 0.3, y: -0.9, z: -2.5, rotY: 0.1 },     // T-Shirt 2 
        { x: 6, y: -0.4, z: 1.9, rotY: -0.6 }    // T-Shirt 3
    ];

    positions.forEach((pos, idx) => {
        const model = hangingJerseys[idx];
        if (model) {
            model.position.set(pos.x, pos.y, pos.z);
            model.rotation.y = pos.rotY;
            model.userData = {
                baseY: pos.y,
                baseRotY: pos.rotY,
                phase: Math.random() * Math.PI * 2
            };

            // Dynamically apply the custom player texture mapping
            const targetSlide = TSHIRT_TO_SLIDE[idx];
            model.traverse((child) => {
                if (child.isMesh && child.material) {
                    if (child.material.name === "Tshirt_manches_longues" || child.material.name.includes("Tshirt")) {
                        child.material.map = player3DTextures[targetSlide];
                        child.material.needsUpdate = true;
                    }
                    const mats = Array.isArray(child.material) ? child.material : [child.material];
                    mats.forEach(m => {
                        if (!hangingJerseysMaterials[idx].includes(m)) {
                            hangingJerseysMaterials[idx].push(m);
                        }
                    });
                }
            });

            scene.add(model);
        }
    });
}

// User Interface and Interactions setup
function setupInteractiveUI() {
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

        if (isZoomed || currentSlide !== 0) {
            document.body.style.cursor = 'default';
            return;
        }

        hoverMouse.set(mouseX, mouseY);
        hoverRaycaster.setFromCamera(hoverMouse, camera);

        // Check ticket hover
        if (ticketMesh && ticketState.active) {
            const intersectsTicket = hoverRaycaster.intersectObject(ticketMesh);
            if (intersectsTicket.length > 0) {
                document.body.style.cursor = 'pointer';
                return;
            }
        }

        // Check hanging jerseys hover
        const activeHangingJerseys = hangingJerseys.filter(Boolean);
        const intersectsHanging = hoverRaycaster.intersectObjects(activeHangingJerseys, true);
        if (intersectsHanging.length > 0) {
            document.body.style.cursor = 'pointer';
            return;
        }

        document.body.style.cursor = 'default';
    });

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    window.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON' || e.target.closest('.bottom-menu-container') || e.target.closest('.main-header') || e.target.closest('.story-card')) {
            return;
        }

        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);

        if (ticketMesh && ticketState.active) {
            const intersectsTicket = raycaster.intersectObject(ticketMesh);
            if (intersectsTicket.length > 0) {
                showQuizModal();
                return;
            }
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

        if (isZoomed) {
            triggerMenuClick(0);
        }
    });

    // Close button listener on the details panel
    const closeBtn = document.getElementById('panel-close-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            triggerMenuClick(0);
        });
    }

    // Wheel event listener for rotation when zoomed
    window.addEventListener('wheel', (e) => {
        if (!isZoomed || currentSlide === 0) return;

        e.preventDefault();

        // Kill active camera tweens to prevent fighting
        gsap.killTweensOf(camera.position);

        const delta = e.deltaY * 0.0015;
        targetScrollProgress = Math.max(0, Math.min(1, targetScrollProgress + delta));

        gsap.to(scrollState, {
            value: targetScrollProgress,
            duration: 0.8,
            ease: "power2.out",
            overwrite: "auto",
            onUpdate: () => {
                scrollProgress = scrollState.value;
                updateParallaxAndBackground();
            }
        });
    }, { passive: false });

    // Touch events for mobile swiping support (up/down swiping orbits the camera)
    let touchStartY = 0;
    window.addEventListener('touchstart', (e) => {
        if (!isZoomed || currentSlide === 0) return;
        touchStartY = e.touches[0].clientY;
    });

    window.addEventListener('touchmove', (e) => {
        if (!isZoomed || currentSlide === 0) return;
        e.preventDefault();
        
        gsap.killTweensOf(camera.position);
        
        const touchY = e.touches[0].clientY;
        const deltaY = touchStartY - touchY;
        touchStartY = touchY;

        const delta = deltaY * 0.003;
        targetScrollProgress = Math.max(0, Math.min(1, targetScrollProgress + delta));

        gsap.to(scrollState, {
            value: targetScrollProgress,
            duration: 0.8,
            ease: "power2.out",
            overwrite: "auto",
            onUpdate: () => {
                scrollProgress = scrollState.value;
                updateParallaxAndBackground();
            }
        });
    }, { passive: false });

    let selectedJerseyIndex = -1;
    window.addEventListener('keydown', (e) => {
        if (e.key === '1') {
            selectedJerseyIndex = 0;
            console.log("Selected hanging T-Shirt 1 for tuning");
        } else if (e.key === '2') {
            selectedJerseyIndex = 1;
            console.log("Selected hanging T-Shirt 2 for tuning");
        } else if (e.key === '3') {
            selectedJerseyIndex = 2;
            console.log("Selected hanging T-Shirt 3 for tuning");
        }

        if (selectedJerseyIndex !== -1 && hangingJerseys[selectedJerseyIndex]) {
            const model = hangingJerseys[selectedJerseyIndex];
            const step = 0.05;

            if (e.key === 'ArrowUp' || e.key === 'w') {
                model.position.z -= step;
            } else if (e.key === 'ArrowDown' || e.key === 's') {
                model.position.z += step;
            } else if (e.key === 'ArrowLeft' || e.key === 'a') {
                model.position.x -= step;
            } else if (e.key === 'ArrowRight' || e.key === 'd') {
                model.position.x += step;
            } else if (e.key === 'PageUp' || e.key === 'q') {
                model.position.y += step;
            } else if (e.key === 'PageDown' || e.key === 'e') {
                model.position.y -= step;
            } else if (e.key === 'r') {
                model.rotation.y += 0.05;
            } else if (e.key === 't') {
                model.rotation.y -= 0.05;
            }

            console.log(`Jersey ${selectedJerseyIndex + 1} position: x: ${model.position.x.toFixed(3)}, y: ${model.position.y.toFixed(3)}, z: ${model.position.z.toFixed(3)}, rotY: ${model.rotation.y.toFixed(3)}`);
        }
    });
}

function getOptimalZoomDistance() {
    const aspect = window.innerWidth / window.innerHeight;
    const targetWidth = 0.65;  // Width of the jersey in meters
    const targetHeight = 0.85; // Height of the jersey in meters
    const halfFovRad = (camera.fov * Math.PI) / 360;
    const tanHalfFov = Math.tan(halfFovRad);
    
    const distHeight = (targetHeight / 2) / tanHalfFov;
    const distWidth = (targetWidth / 2) / (aspect * tanHalfFov);
    
    // Add a safety margin factor to prevent being too tight to the edges
    const margin = 1.25;
    const optimalDist = Math.max(distHeight, distWidth) * margin;
    
    // Clamp between 1.1 and 2.4 meters to prevent extreme behavior
    return Math.max(1.1, Math.min(2.4, optimalDist));
}

function toggleZoom(targetPos) {
    const originalPos = new THREE.Vector3(-favelaRadius * 0.35, 0.1, favelaRadius * 0.75);
    const originalTarget = new THREE.Vector3(0, 0.05, 0);

    let targetCameraPos = new THREE.Vector3();
    let targetLookAt = new THREE.Vector3();

    if (targetPos) {
        // Zoom in: place camera in front of the target jersey at optimal distance, accounting for its baseRotY and custom offsets
        const tshirtIdx = SLIDE_TO_TSHIRT[currentSlide];
        const targetJersey = hangingJerseys[tshirtIdx];
        const baseRotY = (targetJersey && targetJersey.userData) ? targetJersey.userData.baseRotY : 0;
        
        // T-Shirt 1 (index 0) has an internal rotation offset of -90 degrees (-Math.PI / 2) relative to others
        const zoomOffsets = [-Math.PI / 2, 0, 0];
        const zoomOffset = zoomOffsets[tshirtIdx] || 0;
        
        const dist = getOptimalZoomDistance();
        
        targetCameraPos.set(
            targetPos.x + Math.sin(baseRotY + zoomOffset) * dist,
            targetPos.y + 0.12, // Slightly elevated camera for a premium angle
            targetPos.z + Math.cos(baseRotY + zoomOffset) * dist
        );
        targetLookAt.set(targetPos.x, targetPos.y - 0.05, targetPos.z); // Focus slightly below the neckline
        isZoomed = true;

        // Show scroll indicator overlay immediately when zooming in
        const zoomIndicator = document.getElementById('zoom-scroll-indicator');
        if (zoomIndicator) zoomIndicator.classList.add('visible');
    } else {
        // Zoom out to default overview
        targetCameraPos.copy(originalPos);
        targetLookAt.copy(originalTarget);
        isZoomed = false;

        // Hide scroll indicator overlay when zooming out
        const zoomIndicator = document.getElementById('zoom-scroll-indicator');
        if (zoomIndicator) zoomIndicator.classList.remove('visible');
    }

    gsap.to(camera.position, {
        x: targetCameraPos.x,
        y: targetCameraPos.y,
        z: targetCameraPos.z,
        duration: 1.5,
        ease: "power2.inOut"
    });

    gsap.to(cameraTarget, {
        x: targetLookAt.x,
        y: targetLookAt.y,
        z: targetLookAt.z,
        duration: 1.5,
        ease: "power2.inOut"
    });
}

function toggleTshirtFlip() {
    isShowingBack = !isShowingBack;
    const targetY = isShowingBack ? Math.PI : 0;

    gsap.to(tshirtRotationState, {
        y: targetY,
        duration: 1.3,
        ease: "power3.inOut"
    });
}

function updateMenuIndicator(activeItem) {
    const indicator = document.getElementById('menu-indicator');
    const rect = activeItem.getBoundingClientRect();
    const parentRect = activeItem.parentNode.getBoundingClientRect();

    indicator.style.left = `${rect.left - parentRect.left}px`;
    indicator.style.width = `${rect.width}px`;
}

function switchSlide(index) {
    currentSlide = index;
    const nextData = SLIDES_DATA[index];

    // Reset scrollProgress and update background/parallax
    targetScrollProgress = 0;
    scrollState.value = 0;
    scrollProgress = 0;
    updateJerseyDetailsPanel(index);
    updateParallaxAndBackground();

    // Trigger zoom automatically based on slide index
    if (index === 0) {
        toggleZoom(null);
    } else {
        const tshirtIdx = SLIDE_TO_TSHIRT[index];
        if (tshirtIdx !== undefined && hangingJerseys[tshirtIdx]) {
            toggleZoom(hangingJerseys[tshirtIdx].position);
        }
    }

    if (isShowingBack) {
        isShowingBack = false;
        gsap.to(tshirtRotationState, {
            y: 0,
            duration: 0.8,
            ease: "power2.out"
        });
    }

    const storyCard = document.getElementById('story-card');
    const storyTitle = document.getElementById('story-title');
    const storySubtitle = document.getElementById('story-subtitle');
    const storyContent = document.getElementById('story-content');

    const tickerPrimary = document.getElementById('ticker-primary');
    const tickerSecondary = document.getElementById('ticker-secondary');
    const yearSlider = document.getElementById('year-slider');

    gsap.timeline()
        .to(storyCard, { opacity: 0, y: 15, duration: 0.4, ease: "power2.in" })
        .to(opacityUniform, { value: 0.0, duration: 0.35, ease: "power2.inOut", onUpdate: () => {
            if (tshirtJerseyMesh && tshirtJerseyMesh.material) {
                tshirtJerseyMesh.material.opacity = opacityUniform.value;
            }
        }, onComplete: () => {
            if (tshirtJerseyMesh && tshirtJerseyMesh.material) {
                tshirtJerseyMesh.material.map = player3DTextures[index];
                tshirtJerseyMesh.material.needsUpdate = true;
            }

            const targetWind = isWindActive ? nextData.windStrength : 0.05;
            gsap.to(windStrengthUniform, { value: targetWind, duration: 0.6 });

            gsap.to(opacityUniform, { value: 1.0, duration: 0.5, ease: "power2.out", onUpdate: () => {
                if (tshirtJerseyMesh && tshirtJerseyMesh.material) {
                    tshirtJerseyMesh.material.opacity = opacityUniform.value;
                }
            } });
        }})
        .call(() => {
            storyTitle.innerText = nextData.title;
            storySubtitle.innerText = nextData.subtitle;
            storyContent.innerText = nextData.content;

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

    if (isZoomed) {
        updateParallaxAndBackground();
    }
}

let lastTime = 0;
function animate(currentTime) {
    requestAnimationFrame(animate);

    const delta = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    timeUniform.value = currentTime * 0.001;

    // Rotate the model slightly following the mouse (lerp for smoothness)
    if (favelaModel) {
        const targetRotY = mouseX * 0.05; // Max 3 degrees Y-sway
        const targetRotX = -mouseY * 0.03; // Max 1.7 degrees X-sway
        favelaModel.rotation.y += (targetRotY - favelaModel.rotation.y) * 0.05;
        favelaModel.rotation.x += (targetRotX - favelaModel.rotation.x) * 0.05;
    }

    if (tshirtModel) {
        const windStrength = isWindActive ? windStrengthUniform.value : 0.05;
        const time = currentTime * 0.001;

        tshirtModel.rotation.z = Math.sin(time * 2.2) * 0.038 * windStrength;
        tshirtModel.rotation.y = (Math.PI / 2) + tshirtRotationState.y + Math.cos(time * 1.5) * 0.042 * windStrength;
        tshirtModel.position.y = (pitchCenter.y + 1.1) + Math.sin(time * 2.8) * 0.012 * windStrength;
    }

    hangingJerseys.forEach((jersey) => {
        if (jersey && jersey.userData) {
            const time = currentTime * 0.001;
            const wind = isWindActive ? windStrengthUniform.value : 0.05;
            const phase = jersey.userData.phase;

            jersey.rotation.z = Math.sin(time * 1.5 + phase) * 0.025 * wind;
            jersey.rotation.y = jersey.userData.baseRotY + Math.cos(time * 1.2 + phase) * 0.035 * wind;
            jersey.position.y = jersey.userData.baseY + Math.sin(time * 2.0 + phase) * 0.01 * wind;
        }
    });

    // 4. Animate Flying Wind Ticket
    if (ticketMesh) {
        const isQuizOpen = document.getElementById('quiz-modal') && document.getElementById('quiz-modal').classList.contains('visible');
        
        if (currentSlide === 0 && !isZoomed) {
            if (ticketState.active) {
                if (!isQuizOpen) {
                    ticketMesh.position.x += ticketState.vx * delta;
                    ticketMesh.position.y += ticketState.vy * delta + Math.sin(currentTime * 0.004) * 0.005;
                    ticketMesh.position.z += ticketState.vz * delta;

                    ticketMesh.rotation.x += ticketState.rotSpeedX * delta;
                    ticketMesh.rotation.y += ticketState.rotSpeedY * delta;
                    ticketMesh.rotation.z += ticketState.rotSpeedZ * delta;

                    // Bounds check
                    if (ticketMesh.position.x > 10.0 || ticketMesh.position.z > 10.0 || ticketMesh.position.y < -4.0 || ticketMesh.position.y > 10.0) {
                        ticketState.active = false;
                        ticketMesh.visible = false;
                        ticketState.spawnTimer = Math.random() * 25.0 + 15.0; // spawn again in 15-40s
                    }
                }
            } else {
                ticketState.spawnTimer -= delta;
                if (ticketState.spawnTimer <= 0) {
                    // Spawn ticket
                    ticketMesh.position.set(-8.0, Math.random() * 3.0 + 1.5, -8.0 - Math.random() * 4.0);
                    ticketState.vx = Math.random() * 2.0 + 1.5;
                    ticketState.vy = (Math.random() * 2.0 - 1.0) * 0.25;
                    ticketState.vz = Math.random() * 2.0 + 1.5;

                    ticketState.rotSpeedX = Math.random() * 1.5 + 0.5;
                    ticketState.rotSpeedY = Math.random() * 1.5 + 0.5;
                    ticketState.rotSpeedZ = (Math.random() * 2.0 - 1.0) * 0.5;

                    ticketState.active = true;
                    ticketMesh.visible = true;
                }
            }
        } else {
            ticketMesh.visible = false;
            ticketState.active = false;
        }
    }

    camera.lookAt(cameraTarget);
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
            const numericPrice = parseFloat(data.price.replace('€', '').replace(',', '.'));
            const discountedPriceVal = (numericPrice * 0.9).toFixed(2).replace('.', ',');
            panelPrice.innerHTML = `<span class="original-price">${data.price}</span> €${discountedPriceVal} <span class="discount-tag">-10%</span>`;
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

function setSceneryOpacity(opacity) {
    const transparent = opacity < 1.0;
    
    // Update favela materials
    favelaMaterials.forEach(m => {
        m.transparent = transparent;
        m.opacity = opacity;
    });

    // Update other jerseys materials
    const activeTshirtIdx = SLIDE_TO_TSHIRT[currentSlide];
    hangingJerseys.forEach((jersey, idx) => {
        if (idx !== activeTshirtIdx) {
            const mats = hangingJerseysMaterials[idx] || [];
            mats.forEach(m => {
                m.transparent = transparent;
                m.opacity = opacity;
            });
            if (jersey) {
                jersey.visible = (opacity > 0);
            }
        } else {
            if (jersey) {
                jersey.visible = true;
                const mats = hangingJerseysMaterials[idx] || [];
                mats.forEach(m => {
                    m.transparent = false;
                    m.opacity = 1.0;
                });
            }
        }
    });
}

// Perform camera orbit rotation, slide favelas down, transition background to dark blue, and fade in details panel
function updateParallaxAndBackground() {
    if (!isZoomed || currentSlide === 0) {
        // If not zoomed, restore normal layout and colors
        if (favelaModel) {
            favelaModel.position.y = 0;
            favelaModel.visible = true;
        }
        setSceneryOpacity(1.0);
        
        // Reset body class
        document.body.classList.remove('rotation-active');
        
        // Hide floating indicator
        const zoomIndicator = document.getElementById('zoom-scroll-indicator');
        if (zoomIndicator) zoomIndicator.classList.remove('visible');

        scene.background.set(0xd0e2ff);
        scene.fog.color.set(0xd0e2ff);
        
        // Hide panel
        const panel = document.getElementById('jersey-details-panel');
        if (panel) {
            panel.style.opacity = 0;
            panel.style.transform = 'translateX(50px)';
            panel.style.pointerEvents = 'none';
        }
        return;
    }

    const tshirtIdx = SLIDE_TO_TSHIRT[currentSlide];
    const targetJersey = hangingJerseys[tshirtIdx];
    if (!targetJersey) return;

    const targetPos = targetJersey.position;
    const baseRotY = (targetJersey && targetJersey.userData) ? targetJersey.userData.baseRotY : 0;
    
    // Tshirt 1 (index 0) has an internal rotation offset of -90 degrees (-Math.PI / 2) relative to others
    const zoomOffsets = [-Math.PI / 2, 0, 0];
    const zoomOffset = zoomOffsets[tshirtIdx] || 0;
    
    const dist = getOptimalZoomDistance();

    // 1. Orbit Camera:
    // angle goes from front view ((Math.PI / 2) - (baseRotY + zoomOffset)) to front view + 360 degrees
    const startAngle = (Math.PI / 2) - (baseRotY + zoomOffset);
    const angle = startAngle + (scrollProgress * Math.PI * 2);
    
    camera.position.x = targetPos.x + Math.cos(angle) * dist;
    camera.position.z = targetPos.z + Math.sin(angle) * dist;
    camera.position.y = targetPos.y + 0.12;

    // 2. Dissolve Scenery and Hide / Slide Favelas:
    const sceneryOpacity = Math.max(0, 1 - (scrollProgress / 0.35));
    setSceneryOpacity(sceneryOpacity);

    if (favelaModel) {
        favelaModel.position.y = -scrollProgress * 25.0; // slide down out of view
        favelaModel.visible = (sceneryOpacity > 0);
    }

    // 3. Body class (dissolve HTML UI)
    if (scrollProgress > 0.01) {
        document.body.classList.add('rotation-active');
    } else {
        document.body.classList.remove('rotation-active');
    }

    // 4. Zoom Scroll Indicator Overlay visibility
    const zoomIndicator = document.getElementById('zoom-scroll-indicator');
    if (zoomIndicator) {
        if (scrollProgress < 0.1) {
            zoomIndicator.classList.add('visible');
        } else {
            zoomIndicator.classList.remove('visible');
        }
    }

    // 5. Interpolate background and fog color to deep dark blue:
    const skyBlue = new THREE.Color(0xd0e2ff);
    const deepBlue = new THREE.Color(0x003bf2); // Vibrant electric blue background requested by the user
    
    scene.background.copy(skyBlue).lerp(deepBlue, scrollProgress);
    scene.fog.color.copy(skyBlue).lerp(deepBlue, scrollProgress);

    // 6. Update the Side Details Panel
    const panel = document.getElementById('jersey-details-panel');
    if (panel) {
        if (scrollProgress > 0.05) {
            panel.style.opacity = scrollProgress;
            panel.style.transform = `translateX(${(1 - scrollProgress) * 50}px)`;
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
            qResult.innerText = "ESATTO! Sconto del 10% applicato sul tuo carrello!";
            qResult.className = "quiz-result success";
        }
        
        isDiscountApplied = true;
        localStorage.setItem('brazil_discount_10', 'true');

        // Update details panel price
        updateJerseyDetailsPanel(currentSlide);

        // Hide ticket from scene immediately
        if (ticketMesh) {
            ticketMesh.visible = false;
            ticketState.active = false;
        }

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
            // Reset spawn timer so another ticket appears quickly
            ticketState.spawnTimer = 6.0;
            ticketState.active = false;
            if (ticketMesh) ticketMesh.visible = false;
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
        let imageUrl = 'Senza titolo-1.png';
        if (jerseyId === 1) imageUrl = 'extracted_Image_2.png';
        else if (jerseyId === 2) imageUrl = 'brazil_jersey_yellow.png';
        else if (jerseyId === 3) imageUrl = 'extracted_Image_0.png';

        cart.push({
            id: cartItemId,
            jerseyId: jerseyId,
            name: jerseyData.title,
            size: selectedSize,
            price: parseFloat(jerseyData.price.replace('€', '').replace(',', '.')),
            quantity: 1,
            image: imageUrl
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
    let subtotal = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <img class="cart-item-img" src="${item.image}" alt="${item.name}">
            <div class="cart-item-details">
                <span class="cart-item-name">${item.name}</span>
                <div class="cart-item-meta">
                    <span>Taglia: ${item.size}</span>
                    <span>Prezzo: €${item.price.toFixed(2).replace('.', ',')}</span>
                </div>
                <div class="cart-item-price-qty">
                    <div class="qty-selector">
                        <button class="qty-btn" onclick="adjustItemQty('${item.id}', -1)">-</button>
                        <span class="qty-val">${item.quantity}</span>
                        <button class="qty-btn" onclick="adjustItemQty('${item.id}', 1)">+</button>
                    </div>
                    <span class="price-value" style="font-size: 14px;">€${itemTotal.toFixed(2).replace('.', ',')}</span>
                </div>
            </div>
            <div class="cart-item-remove" onclick="removeCartItem('${item.id}')">&times;</div>
        `;
        cartList.appendChild(itemEl);
    });
    
    let discountAmount = 0;
    if (isDiscountApplied) {
        discountAmount = subtotal * 0.10;
    }
    const finalTotal = subtotal - discountAmount;
    
    totalsBox.innerHTML = `
        <div class="totals-row">
            <span>Subtotale</span>
            <span>€${subtotal.toFixed(2).replace('.', ',')}</span>
        </div>
        ${isDiscountApplied ? `
            <div class="totals-row discounted-row">
                <span>Sconto Quiz (-10%)</span>
                <span>-€${discountAmount.toFixed(2).replace('.', ',')}</span>
            </div>
        ` : ''}
        <div class="totals-row final-total">
            <span>Totale</span>
            <span>€${finalTotal.toFixed(2).replace('.', ',')}</span>
        </div>
    `;
}

window.adjustItemQty = function(itemId, delta) {
    const item = cart.find(i => i.id === itemId);
    if (!item) return;
    
    item.quantity += delta;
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
    
    let subtotal = 0;
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
    });
    
    let discountAmount = 0;
    if (isDiscountApplied) {
        discountAmount = subtotal * 0.10;
    }
    const finalTotal = subtotal - discountAmount;
    
    summaryBox.innerHTML = `
        <div class="summary-row">
            <span>Articoli nel Carrello:</span>
            <span>${cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
        </div>
        <div class="summary-row">
            <span>Subtotale:</span>
            <span>€${subtotal.toFixed(2).replace('.', ',')}</span>
        </div>
        ${isDiscountApplied ? `
            <div class="summary-row" style="color: #4fff8b;">
                <span>Sconto Applicato:</span>
                <span>-€${discountAmount.toFixed(2).replace('.', ',')}</span>
            </div>
        ` : ''}
        <div class="summary-row summary-total">
            <span>Totale da Addebitare:</span>
            <span>€${finalTotal.toFixed(2).replace('.', ',')}</span>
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
    const shippingName = document.getElementById('shipping-name').value;
    const shippingAddress = document.getElementById('shipping-address').value;
    const shippingCity = document.getElementById('shipping-city').value;
    
    let subtotal = 0;
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
    });
    
    let discountAmount = 0;
    if (isDiscountApplied) {
        discountAmount = subtotal * 0.10;
    }
    const finalTotal = subtotal - discountAmount;
    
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
                <span>Totale Pagato:</span>
                <span class="details-val" style="color: #4fff8b;">€${finalTotal.toFixed(2).replace('.', ',')}</span>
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

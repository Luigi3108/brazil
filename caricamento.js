// Caricamento dei modelli 3D compressi (.glb.gz): pesano circa un terzo dei .glb normali.
// Per usare un modello nuovo basta indicare un .glb qualsiasi: loadModel lo riconosce e lo apre lo stesso.

async function loadModel(url, onProgress) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: errore ${response.status}`);
    const total = Number(response.headers.get('content-length')), reader = response.body.getReader(), parts = [];
    let size = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        size += value.length;
        if (onProgress && total) onProgress(Math.min(1, size / total));
    }
    let blob = new Blob(parts);
    const [a, b] = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
    if (a === 0x1f && b === 0x8b) blob = new Response(blob.stream().pipeThrough(new DecompressionStream('gzip')));
    const buffer = await blob.arrayBuffer();
    restoreNumbers(buffer);
    return new Promise((resolve, reject) => new THREE.GLTFLoader().parse(buffer, '', resolve, reject));
}

// Nei file compressi ogni numero è salvato come differenza dal precedente, un byte per volta: qui torna normale
function restoreNumbers(buffer) {
    const length = new DataView(buffer).getUint32(12, true);
    const { asset } = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, length)));
    ((asset.extras && asset.extras.brazil) || []).forEach(([offset, count, parts, bytes]) => {
        const start = 28 + length + offset, n = count * parts, out = new Uint8Array(buffer, start, n * bytes), packed = out.slice();
        for (let b = 0; b < bytes; b++) for (let i = 0, from = b * n; i < n; i++) out[i * bytes + b] = packed[from + i];
        const values = new ({ 1: Uint8Array, 2: Uint16Array, 4: Uint32Array })[bytes](buffer, start, n);
        for (let i = parts; i < n; i++) values[i] += values[i - parts];
    });
}

// Prepara materiali e geometrie a piccoli gruppi mentre c'è la schermata di caricamento, invece che tutti in un colpo
async function warmUpScene() {
    const pause = () => new Promise(done => { setTimeout(done, 0); });
    const objects = [], hidden = [], seen = new Set();
    // Anche ciò che comparirà dopo (foglietto, nuvole) si prepara adesso
    scene.traverse(o => { if (!o.visible && !o.isLight) hidden.push(o); });
    hidden.forEach(o => { o.visible = true; });
    scene.traverse(o => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) objects.push([o, o.layers.mask, o.frustumCulled]); });
    objects.forEach(([o]) => { o.layers.mask = 0; });
    renderer.shadowMap.needsUpdate = false;
    let began = performance.now();
    for (const [o, , culled] of objects) {
        const isNew = !seen.has(o.material) || !seen.has(o.geometry);
        seen.add(o.material).add(o.geometry);
        if (isNew) {
            o.layers.mask = 1;
            o.frustumCulled = false;
            renderer.render(scene, camera);
            o.frustumCulled = culled;
        }
        o.layers.mask = 0;
        if (performance.now() - began > 30) { await pause(); began = performance.now(); }
    }
    objects.forEach(([o, mask]) => { o.layers.mask = mask; });
    hidden.forEach(o => { o.visible = false; });
}

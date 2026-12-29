# Brazil 3D Experience - Joga Bonito

Vetrina 3D delle maglie storiche della Seleção, ambientata in una favela. Il carrello è una demo: nessun pagamento reale.

## Avvio

```powershell
powershell -ExecutionPolicy Bypass -File server.ps1
```

Poi apri http://localhost:8001/

## File

| File | Contenuto |
| --- | --- |
| `main.js` | scena, camera, menu, quiz, carrello |
| `maglie.js`, `maglie/` | maglie e fisica del tessuto |
| `foglietto.js` | foglietto del quiz portato dal vento |
| `favela-*.js`, `textures/`, `favela_web.glb` | favela, cielo, murales, festoni, interni |
| `favela-stanza.js`, `stanze/` | stanza del quadro e porta |

Il modello originale e le texture ad alta risoluzione sono nella cronologia di Git, commit `743c595`.

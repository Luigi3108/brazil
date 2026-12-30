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
| `maglie.js`, `maglie/` | maglie, fisica del tessuto e miniature per il carrello |
| `foglietto.js` | foglietto del quiz portato dal vento |
| `giocate.js` | migliori giocate: illustrazioni animate a carosello |
| `caricamento.js` | apre i modelli compressi (`.glb.gz`) e prepara la scena a piccoli passi |
| `carta.js` | carta di credito vissuta del modulo di prova |
| `coriandoli.js` | coriandoli nella favela a ordine completato |
| `carrello.js`, `stanze/carrello.*` | carrello della spesa 3D sul tetto |
| `favela-*.js`, `textures/`, `favela_web.glb.gz` | favela, cielo, murales, festoni, interni |
| `favela-stanza.js`, `stanze/` | stanza del tesoro (quadro nascosto nell’armadio) e porta |

Il modello originale e le texture ad alta risoluzione sono nella cronologia di Git, commit `743c595`.

La cartella `originali/` (solo sul computer, non su GitHub) conserva modelli e texture prima della compressione. Un nuovo `.glb` normale funziona subito: basta cambiare il nome del file nel codice.

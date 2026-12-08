# G0736: Granary Stroboscope

A 2D single-screen industrial horror puzzle game built with HTML5, CSS3, Vanilla JavaScript, and HTML5 Canvas.

## Concept

Trapped inside an abandoned industrial grain elevator, you must operate rotatable stroboscope shutter discs to fire synchronized light pulses at fast-spinning industrial gears. Correctly aligned beams temporarily freeze gears at their **Safe Boarding Gaps**, letting you cross lethal machinery while timing your jumps over **Clogged Auger Hoppers** and planning around **EMP switch locks**.

## Playable Sectors

- **Sector 01 - The Silent Granary:** Guided tutorial chamber introducing movement, shutter alignment, stroboscope freezing, safe boarding gaps, and auger hoppers.
- **Sector 02 - The Locked Elevators:** Dual-target split-lane chamber with two independently controlled gears, four shutter switches, faster auger hoppers, and periodic EMP pulses that temporarily lock your most recently used shutter switch.

## Controls

| Key / Action | Effect |
| --- | --- |
| `A` / `Left Arrow` | Move left |
| `D` / `Right Arrow` | Move right |
| `W` / `Up Arrow` / `Space` | Jump |
| `Mouse Click` | Select shutter disc |
| `Mouse Drag` | Rotate and align shutter disc |
| `E` | Fire stroboscope flash at nearby shutter switch |
| `Q` | Toggle shutter aperture mode (`FOCUSED` / `BROAD`) |
| `Tab` | Cycle selected shutter disc |
| `[` / `]` or `J` / `L` | Fine-aim selected shutter disc |
| `R` | Restart current level |
| `ESC` | Pause / Resume |

## Launch Locally

Because the game uses ES Modules (`<script type="module">`), serve the directory over a local HTTP server using the included zero-dependency Node server:

```bash
node server.js
```

Then open `http://127.0.0.1:4173` in a modern browser.

import { InputController } from "./controls.js";
import { AudioEngine } from "./audio.js";
import { GameRenderer } from "./renderer.js";
import { GameUI } from "./ui.js";
import { Game } from "./game.js";

function bootstrap() {
  const canvas = document.getElementById("game-canvas");
  const hudRoot = document.getElementById("hud-root");
  const overlayRoot = document.getElementById("overlay-root");

  if (!canvas || !hudRoot || !overlayRoot) {
    throw new Error("Granary Stroboscope DOM mount points missing.");
  }

  const ctx = canvas.getContext("2d");
  const input = new InputController(canvas);
  const audio = new AudioEngine();
  const renderer = new GameRenderer(ctx);
  const ui = new GameUI(hudRoot, overlayRoot);

  const game = new Game({ canvas, input, renderer, audio, ui });

  ui.bindHandlers({
    onStartLevel: (levelNumber) => game.startLevel(levelNumber),
    onRestart: () => game.restartLevel(),
    onResume: () => game.togglePause(),
    onPause: () => game.togglePause(),
    onReturnToMenu: () => game.returnToMenu(),
    getSettings: () => game.settings,
    onUpdateSetting: (key, val) => game.updateSetting(key, val),
    getRecords: () => game.records
  });

  game.start();
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", bootstrap);
} else {
  bootstrap();
}

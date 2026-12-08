import { LEVEL_DEFINITIONS } from "./levels.js";
import { HOPPER_STATE } from "./hoppers.js";
import { EMP_STATE } from "./emp.js";

export class GameUI {
  constructor(hudRoot, overlayRoot) {
    this.hudRoot = hudRoot;
    this.overlayRoot = overlayRoot;
    this.handlers = {};
    this._hudBuilt = false;
  }

  bindHandlers(handlers) {
    this.handlers = handlers;
  }

  setHudVisible(visible) {
    this.hudRoot.classList.toggle("hidden", !visible);
  }

  hideOverlay() {
    this.overlayRoot.classList.remove("active");
    this.overlayRoot.innerHTML = "";
  }

  _showCard(html) {
    this.overlayRoot.classList.add("active");
    this.overlayRoot.innerHTML = `<div class="menu-card">${html}</div>`;
  }

  showMainMenu() {
    this.setHudVisible(false);
    this._showCard(`
      <div class="menu-kicker">FACILITY LOG G0736 // ABANDONED ELEVATOR</div>
      <h1 class="menu-title">Granary Stroboscope</h1>
      <p class="menu-subtitle">
        Trapped inside a dark, derelict grain elevator, align rotatable stroboscope shutter discs
        to freeze fast-spinning drive gears at their safe boarding gaps while surviving clogged
        auger hoppers and EMP surges.
      </p>
      <div class="menu-section">
        <h3>Operational Briefing</h3>
        <ul class="controls-list">
          <li><span class="keycap">A / D</span>Move Left / Right</li>
          <li><span class="keycap">W / Space</span>Jump</li>
          <li><span class="keycap">Click + Drag</span>Select &amp; Rotate Shutter</li>
          <li><span class="keycap">E</span>Fire Stroboscope Flash</li>
          <li><span class="keycap">Q</span>Toggle Beam Mode</li>
          <li><span class="keycap">R / ESC</span>Restart / Pause</li>
        </ul>
      </div>
      <div class="menu-actions">
        <button class="menu-btn menu-btn-primary" id="btn-play-l1">Start Sector 01</button>
        <button class="menu-btn" id="btn-level-select">Level Select</button>
        <button class="menu-btn" id="btn-how-to-play">How to Play</button>
        <button class="menu-btn" id="btn-settings">Settings</button>
      </div>
    `);

    this.overlayRoot.querySelector("#btn-play-l1")?.addEventListener("click", () => {
      this.handlers.onStartLevel?.(1);
    });
    this.overlayRoot.querySelector("#btn-level-select")?.addEventListener("click", () => {
      this.showLevelSelect();
    });
    this.overlayRoot.querySelector("#btn-how-to-play")?.addEventListener("click", () => {
      this.showHowToPlay();
    });
    this.overlayRoot.querySelector("#btn-settings")?.addEventListener("click", () => {
      this.showSettings();
    });
  }

  showLevelSelect() {
    const records = this.handlers.getRecords?.() || { bestTimes: {} };
    const cards = LEVEL_DEFINITIONS.map((lvl) => {
      const best = records.bestTimes?.[lvl.id];
      const bestText = best !== undefined ? `Best Time: ${best.toFixed(2)}s` : "Not Cleared";
      return `
        <div class="level-card">
          <div>
            <div class="menu-kicker">${lvl.code}</div>
            <div class="level-card-title">${lvl.name}</div>
            <p class="level-card-desc">${lvl.subtitle}</p>
            <p class="level-card-desc" style="margin-top:6px;color:#e2a43b;">${bestText}</p>
          </div>
          <button class="menu-btn menu-btn-primary" data-level="${lvl.id}">Deploy Sector 0${lvl.id}</button>
        </div>
      `;
    }).join("");

    this._showCard(`
      <div class="menu-kicker">SECTOR DIRECTORY</div>
      <h2 class="menu-title">Level Selection</h2>
      <div class="menu-grid">${cards}</div>
      <div class="menu-actions">
        <button class="menu-btn" id="btn-back-menu">Back to Main Menu</button>
      </div>
    `);

    this.overlayRoot.querySelectorAll("[data-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lvl = Number(btn.getAttribute("data-level"));
        this.handlers.onStartLevel?.(lvl);
      });
    });
    this.overlayRoot.querySelector("#btn-back-menu")?.addEventListener("click", () => {
      this.showMainMenu();
    });
  }

  showHowToPlay() {}
  showSettings() {}
  showPauseMenu() {}
  showWinScreen() {}
  showLoseScreen() {}
  updateHud() {}
}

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

  showHowToPlay() {
    this._showCard(`
      <div class="menu-kicker">INSPECTOR MANUAL</div>
      <h2 class="menu-title">How to Play</h2>
      <div class="menu-section">
        <h3>1. Stroboscope Shutter System</h3>
        <p class="menu-subtitle" style="margin-bottom:0;">
          Click any brass Shutter Disc to select it, then drag to rotate its optical beam toward a
          spinning gear. When the sight cone turns green and locks onto the gear, stand next to the
          switch and press <span class="keycap">E</span> to fire the stroboscope flash.
        </p>
      </div>
      <div class="menu-section">
        <h3>2. Safe Boarding Gaps &amp; Modes</h3>
        <p class="menu-subtitle" style="margin-bottom:0;">
          A correctly aligned flash temporarily freezes the gear at its Safe Boarding Gap deck so you
          can jump across. Press <span class="keycap">Q</span> to switch between <strong>FOCUSED</strong>
          (narrow ±11° beam, 6.2s freeze) and <strong>BROAD</strong> (±20° beam, 4.0s freeze).
        </p>
      </div>
      <div class="menu-section">
        <h3>3. Auger Hoppers &amp; EMP Surges</h3>
        <p class="menu-subtitle" style="margin-bottom:0;">
          Clogged Auger Hoppers cycle from <strong>SAFE</strong> to <strong>WARNING</strong> (flashing amber)
          to <strong>DANGEROUS</strong>. In Sector 02, periodic <strong>EMP pulses</strong> lock your most
          recently used switch—watch the EMP countdown and keep an alternate shutter ready.
        </p>
      </div>
      <div class="menu-section">
        <h3>Controls</h3>
        <ul class="controls-list">
          <li><span class="keycap">A / ←</span>Move Left</li>
          <li><span class="keycap">D / →</span>Move Right</li>
          <li><span class="keycap">W / ↑ / Space</span>Jump</li>
          <li><span class="keycap">E</span>Trigger Strobe at Switch</li>
          <li><span class="keycap">Q</span>Toggle Shutter Mode</li>
          <li><span class="keycap">Click / Drag</span>Select &amp; Aim Shutter</li>
          <li><span class="keycap">[ / ]</span>Fine-Aim Selected Disc</li>
          <li><span class="keycap">R / ESC</span>Restart / Pause</li>
        </ul>
      </div>
      <div class="menu-actions">
        <button class="menu-btn menu-btn-primary" id="btn-play-from-help">Start Sector 01</button>
        <button class="menu-btn" id="btn-back-menu">Back</button>
      </div>
    `);

    this.overlayRoot.querySelector("#btn-play-from-help")?.addEventListener("click", () => {
      this.handlers.onStartLevel?.(1);
    });
    this.overlayRoot.querySelector("#btn-back-menu")?.addEventListener("click", () => {
      this.showMainMenu();
    });
  }

  showSettings(fromPause = false) {
    const settings = this.handlers.getSettings?.() || {
      music: true,
      sfx: true,
      reducedFlash: false
    };

    this._showCard(`
      <div class="menu-kicker">SYSTEM CONFIGURATION</div>
      <h2 class="menu-title">Settings</h2>
      <div class="menu-section">
        <div class="setting-row">
          <span>Industrial Ambience Music</span>
          <button class="menu-btn menu-btn-small" id="toggle-music">${settings.music ? "ON" : "OFF"}</button>
        </div>
        <div class="setting-row">
          <span>Mechanical &amp; Strobe SFX</span>
          <button class="menu-btn menu-btn-small" id="toggle-sfx">${settings.sfx ? "ON" : "OFF"}</button>
        </div>
        <div class="setting-row">
          <span>Reduced-Flash Accessibility Mode</span>
          <button class="menu-btn menu-btn-small" id="toggle-flash">${settings.reducedFlash ? "ON" : "OFF"}</button>
        </div>
      </div>
      <div class="menu-actions">
        <button class="menu-btn menu-btn-primary" id="btn-settings-back">${fromPause ? "Back to Pause" : "Back to Menu"}</button>
      </div>
    `);

    this.overlayRoot.querySelector("#toggle-music")?.addEventListener("click", () => {
      const next = !this.handlers.getSettings().music;
      this.handlers.onUpdateSetting?.("music", next);
      this.showSettings(fromPause);
    });
    this.overlayRoot.querySelector("#toggle-sfx")?.addEventListener("click", () => {
      const next = !this.handlers.getSettings().sfx;
      this.handlers.onUpdateSetting?.("sfx", next);
      this.showSettings(fromPause);
    });
    this.overlayRoot.querySelector("#toggle-flash")?.addEventListener("click", () => {
      const next = !this.handlers.getSettings().reducedFlash;
      this.handlers.onUpdateSetting?.("reducedFlash", next);
      this.showSettings(fromPause);
    });
    this.overlayRoot.querySelector("#btn-settings-back")?.addEventListener("click", () => {
      if (fromPause) {
        this.showPauseMenu();
      } else {
        this.showMainMenu();
      }
    });
  }
  showPauseMenu() {
    this._showCard(`
      <div class="menu-kicker">SYSTEM SUSPENDED</div>
      <h2 class="menu-title">Paused</h2>
      <div class="menu-section">
        <h3>Controls Reference</h3>
        <ul class="controls-list">
          <li><span class="keycap">A / D / Arrows</span>Move Left / Right</li>
          <li><span class="keycap">W / Up / Space</span>Jump</li>
          <li><span class="keycap">Click / Drag</span>Select &amp; Aim Shutter</li>
          <li><span class="keycap">E</span>Fire Stroboscope</li>
          <li><span class="keycap">Q</span>Toggle Beam Mode</li>
          <li><span class="keycap">R</span>Restart Sector</li>
        </ul>
      </div>
      <div class="menu-actions">
        <button class="menu-btn menu-btn-primary" id="btn-resume">Resume [ESC]</button>
        <button class="menu-btn" id="btn-restart-pause">Restart [R]</button>
        <button class="menu-btn" id="btn-settings-pause">Settings</button>
        <button class="menu-btn" id="btn-menu-pause">Main Menu</button>
      </div>
    `);

    this.overlayRoot.querySelector("#btn-resume")?.addEventListener("click", () => {
      this.handlers.onResume?.();
    });
    this.overlayRoot.querySelector("#btn-restart-pause")?.addEventListener("click", () => {
      this.handlers.onRestart?.();
    });
    this.overlayRoot.querySelector("#btn-settings-pause")?.addEventListener("click", () => {
      this.showSettings(true);
    });
    this.overlayRoot.querySelector("#btn-menu-pause")?.addEventListener("click", () => {
      this.handlers.onReturnToMenu?.();
    });
  }

  showWinScreen({ level, time, bestTime, hasNextLevel }) {
    const bestLine = bestTime !== undefined ? `${bestTime.toFixed(2)}s` : `${time.toFixed(2)}s`;
    this._showCard(`
      <div class="menu-kicker" style="color:#68b86a;">AIRLOCK SEALED // SECTOR CLEARED</div>
      <h2 class="menu-title">${level.name} Cleared</h2>
      <div class="menu-section">
        <div class="setting-row">
          <span>Clear Time</span>
          <strong>${time.toFixed(2)}s</strong>
        </div>
        <div class="setting-row">
          <span>Best Recorded Time</span>
          <strong style="color:#e2a43b;">${bestLine}</strong>
        </div>
      </div>
      <div class="menu-actions">
        ${hasNextLevel ? `<button class="menu-btn menu-btn-primary" id="btn-next-level">Proceed to Sector 0${level.id + 1}</button>` : ""}
        <button class="menu-btn" id="btn-replay-win">Replay Sector</button>
        <button class="menu-btn" id="btn-menu-win">Main Menu</button>
      </div>
    `);

    this.overlayRoot.querySelector("#btn-next-level")?.addEventListener("click", () => {
      this.handlers.onStartLevel?.(level.id + 1);
    });
    this.overlayRoot.querySelector("#btn-replay-win")?.addEventListener("click", () => {
      this.handlers.onRestart?.();
    });
    this.overlayRoot.querySelector("#btn-menu-win")?.addEventListener("click", () => {
      this.handlers.onReturnToMenu?.();
    });
  }

  showLoseScreen({ level, time, reason }) {
    this._showCard(`
      <div class="menu-kicker" style="color:#d94336;">INCIDENT REPORT // FATAL HAZARD</div>
      <h2 class="menu-title" style="color:#e86f64;">Signal Lost</h2>
      <p class="menu-subtitle" style="color:#e8dcc8;">
        Cause: <strong>${reason}</strong><br>
        Sector: ${level.code} — ${level.name} (${time.toFixed(2)}s)
      </p>
      <div class="menu-actions">
        <button class="menu-btn menu-btn-primary" id="btn-retry-lose">Retry Sector [R]</button>
        <button class="menu-btn" id="btn-menu-lose">Main Menu</button>
      </div>
    `);

    this.overlayRoot.querySelector("#btn-retry-lose")?.addEventListener("click", () => {
      this.handlers.onRestart?.();
    });
    this.overlayRoot.querySelector("#btn-menu-lose")?.addEventListener("click", () => {
      this.handlers.onReturnToMenu?.();
    });
  }
  updateHud() {}
}

import { IndustrialGear } from "./gears.js";
import { ShutterDisc } from "./shutters.js";
import { AugerHopper } from "./hoppers.js";

export const LEVEL_DEFINITIONS = [
  {
    id: 1,
    code: "SECTOR 01",
    name: "The Silent Granary",
    subtitle: "Guided Stroboscope Calibration",
    spawn: { x: 65, y: 534 },
    exitDoor: { x: 1168, y: 374, w: 54, h: 76 },
    emp: { enabled: false },
    platforms: [
      { x: 18, y: 580, w: 295, h: 140 },
      { x: 280, y: 520, w: 230, h: 200 },
      { x: 455, y: 462, w: 120, h: 18, oneWay: true },
      { x: 802, y: 450, w: 460, h: 270 }
    ],
    gears: [
      {
        id: "G1",
        label: "MAIN DRIVE GEAR",
        x: 685,
        y: 495,
        radius: 92,
        teeth: 16,
        angularSpeed: 2.1,
        initialAngle: 0.9,
        deckHalfWidth: 78,
        deckOffsetY: -74
      }
    ],
    shutters: [
      {
        id: "S1",
        label: "SHUTTER A",
        x: 405,
        y: 476,
        radius: 24,
        initialAngle: -1.15
      }
    ],
    hoppers: [
      {
        id: "H1",
        label: "CHUTE AUGER 01",
        x: 935,
        y: 424,
        w: 96,
        h: 26,
        startsIdle: true,
        safeDuration: 3.2,
        warningDuration: 1.5,
        dangerDuration: 1.9
      }
    ],
    chutes: [
      { x: 585, y: 18, width: 64, height: 150, flowRate: 24, fallTime: 2.2 }
    ],
    lights: [
      { x: 210, y: 44, radius: 220, color: "rgba(226, 164, 59, 0.14)", flicker: 0.25 },
      { x: 685, y: 38, radius: 260, color: "rgba(198, 120, 48, 0.12)", flicker: 0.45 },
      { x: 1080, y: 44, radius: 230, color: "rgba(226, 164, 59, 0.13)", flicker: 0.3 }
    ],
    tutorialSteps: [
      "Move with A/D or Arrows, jump with W/Space.",
      "Click & drag Shutter A to aim its yellow beam at the spinning Main Drive Gear.",
      "Stand near Shutter A and press E to fire the stroboscope (Q changes beam width).",
      "Cross the frozen Safe Boarding Gap and jump past the Auger Hopper to the Exit Door!"
    ]
  },
  {
    id: 2,
    code: "SECTOR 02",
    name: "The Locked Elevators",
    subtitle: "Dual-Target Sync & EMP Interference",
    spawn: { x: 48, y: 534 },
    exitDoor: { x: 1178, y: 154, w: 54, h: 76 },
    emp: {
      enabled: true,
      cycleDuration: 13.0,
      warningLead: 3.8,
      lockDuration: 8.5
    },
    platforms: [
      { x: 18, y: 580, w: 280, h: 140 },
      { x: 85, y: 492, w: 135, h: 18, oneWay: true },
      { x: 272, y: 515, w: 112, h: 18, oneWay: true },
      { x: 554, y: 490, w: 279, h: 230 },
      { x: 565, y: 410, w: 105, h: 18, oneWay: true },
      { x: 485, y: 335, w: 135, h: 18, oneWay: true },
      { x: 645, y: 255, w: 112, h: 18, oneWay: true },
      { x: 845, y: 465, w: 145, h: 18, oneWay: true },
      { x: 895, y: 380, w: 105, h: 18, oneWay: true },
      { x: 745, y: 315, w: 100, h: 18, oneWay: true },
      { x: 965, y: 230, w: 297, h: 26 }
    ],
    gears: [
      {
        id: "G1",
        label: "GEAR ALPHA",
        x: 465,
        y: 515,
        radius: 80,
        teeth: 14,
        angularSpeed: 2.65,
        initialAngle: 0.5,
        deckHalfWidth: 72,
        deckOffsetY: -62
      },
      {
        id: "G2",
        label: "GEAR BETA",
        x: 860,
        y: 255,
        radius: 80,
        teeth: 16,
        angularSpeed: -3.05,
        initialAngle: 2.1,
        deckHalfWidth: 72,
        deckOffsetY: -62
      }
    ],
    shutters: [
      { id: "S1", label: "S1", x: 245, y: 536, radius: 22, initialAngle: -1.4 },
      { id: "S2", label: "S2", x: 150, y: 448, radius: 22, initialAngle: -0.9 },
      { id: "S3", label: "S3", x: 550, y: 292, radius: 22, initialAngle: -2.2 },
      { id: "S4", label: "S4", x: 915, y: 420, radius: 22, initialAngle: -0.4 }
    ],
    hoppers: [
      {
        id: "H1",
        label: "LOWER AUGER",
        x: 675,
        y: 464,
        w: 86,
        h: 26,
        startsIdle: false,
        safeDuration: 2.2,
        warningDuration: 1.25,
        dangerDuration: 1.85
      },
      {
        id: "H2",
        label: "UPPER AUGER",
        x: 1035,
        y: 204,
        w: 82,
        h: 26,
        startsIdle: false,
        safeDuration: 2.0,
        warningDuration: 1.2,
        dangerDuration: 1.85,
        initialOffset: 1.5
      }
    ],
    chutes: [
      { x: 375, y: 18, width: 54, height: 140, flowRate: 28, fallTime: 2.3 },
      { x: 950, y: 18, width: 50, height: 120, flowRate: 24, fallTime: 1.9 }
    ],
    lights: [
      { x: 180, y: 42, radius: 205, color: "rgba(198, 108, 42, 0.11)", flicker: 0.55 },
      { x: 540, y: 38, radius: 215, color: "rgba(216, 152, 54, 0.09)", flicker: 0.6 },
      { x: 920, y: 40, radius: 230, color: "rgba(198, 83, 34, 0.11)", flicker: 0.7 }
    ],
    conduits: [
      { from: [245, 536], to: [465, 515], label: "ALPHA" },
      { from: [150, 448], to: [465, 515], label: "ALPHA" },
      { from: [550, 292], to: [860, 255], label: "BETA" },
      { from: [915, 420], to: [860, 255], label: "BETA" }
    ],
    tutorialSteps: [
      "Freeze GEAR ALPHA using S1 or S2, then cross into the central split lanes.",
      "EMP pulses lock your most recently used shutter switch—keep a backup switch ready!",
      "Take either the Upper Catwalk (S3) or Lower Auger Bypass (S4) to freeze GEAR BETA."
    ]
  }
];

export function buildLevelInstance(levelNumber) {
  const def = LEVEL_DEFINITIONS.find((l) => l.id === levelNumber) || LEVEL_DEFINITIONS[0];
  return {
    id: def.id,
    code: def.code,
    name: def.name,
    subtitle: def.subtitle,
    spawn: { ...def.spawn },
    exitDoor: { ...def.exitDoor },
    emp: { ...def.emp },
    platforms: def.platforms.map((p) => ({ ...p })),
    gears: def.gears.map((g) => new IndustrialGear(g)),
    shutters: def.shutters.map((s) => new ShutterDisc(s)),
    hoppers: def.hoppers.map((h) => new AugerHopper(h)),
    chutes: def.chutes.map((c) => ({ ...c })),
    lights: def.lights.map((l) => ({ ...l })),
    conduits: (def.conduits || []).map((c) => ({ ...c })),
    tutorialSteps: [...(def.tutorialSteps || [])]
  };
}

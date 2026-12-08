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

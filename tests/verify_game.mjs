import assert from "node:assert/strict";
import { buildLevelInstance } from "../js/levels.js";
import { Player } from "../js/player.js";
import { StroboscopeSystem } from "../js/stroboscope.js";
import { EmpController, EMP_STATE } from "../js/emp.js";
import { HOPPER_STATE } from "../js/hoppers.js";
import { aabbOverlap } from "../js/collision.js";

function makeInput(overrides = {}) {
  return {
    isLeft: () => Boolean(overrides.left),
    isRight: () => Boolean(overrides.right),
    isJumpHeld: () => Boolean(overrides.jump),
    wasJumpPressed: () => Boolean(overrides.jumpPressed),
    wasPressed: () => false
  };
}

function stepPhysics(player, level, stroboscope, emp, dt, inputOverrides = {}) {
  const input = makeInput(inputOverrides);
  const platforms = [...level.platforms];
  for (const g of level.gears) {
    g.update(dt);
    const deck = g.getBoardingPlatform();
    if (deck) platforms.push(deck);
  }
  for (const s of level.shutters) s.update(dt);
  stroboscope.update(dt);
  for (const h of level.hoppers) h.update(dt);
  emp.update(dt, level.shutters);
  player.update(dt, input, platforms, null);
}

// 1. Test Stroboscope alignment vs misalignment & Gear Freeze
{
  const level = buildLevelInstance(1);
  const strobe = new StroboscopeSystem();
  const s1 = level.shutters[0];
  const g1 = level.gears[0];

  // Initial angle should be misaligned
  const miss = strobe.firePulse(s1, level.gears, level.platforms);
  assert.equal(miss.aligned, false, "Initial shutter angle must not freeze gear");
  assert.equal(g1.frozen, false, "Gear must stay spinning on misaligned flash");

  // Aim directly at G1
  s1.cooldownTimer = 0;
  s1.aimToward(g1.x, g1.y);
  const hit = strobe.firePulse(s1, level.gears, level.platforms);
  assert.equal(hit.aligned, true, "Aligned shutter must hit G1");
  assert.equal(g1.frozen, true, "G1 must freeze when aligned");

  // Step 0.25s so braking completes and Safe Boarding Gap aligns
  for (let i = 0; i < 15; i++) g1.update(1 / 60);
  assert.equal(g1.safeGapAligned, true, "G1 safe boarding gap must align");
  assert.ok(g1.getBoardingPlatform(), "Frozen G1 must expose boarding deck");

  // Step past freeze duration (6.2s) and verify resume
  for (let i = 0; i < 400; i++) g1.update(1 / 60);
  assert.equal(g1.frozen, false, "G1 must resume spinning after freeze expires");
}

// 2. Test Hopper states & collision
{
  const level = buildLevelInstance(1);
  const h1 = level.hoppers[0];
  assert.equal(h1.state, HOPPER_STATE.IDLE, "Level 1 hopper starts IDLE");
  h1.activate();
  assert.equal(h1.state, HOPPER_STATE.SAFE, "Activated hopper enters SAFE");

  let sawWarn = false;
  let sawDanger = false;
  for (let i = 0; i < 600; i++) {
    h1.update(1 / 60);
    if (h1.state === HOPPER_STATE.WARNING) sawWarn = true;
    if (h1.state === HOPPER_STATE.DANGEROUS) sawDanger = true;
  }
  assert.ok(sawWarn && sawDanger, "Hopper must cycle through WARNING and DANGEROUS");
}

// 3. Test EMP pulse locking only most recently used shutter
{
  const level = buildLevelInstance(2);
  const emp = new EmpController(level.emp);
  const [s1, s2] = level.shutters;

  emp.recordSwitchUsage(s1.id);
  let locked = null;
  let sawWarning = false;
  for (let i = 0; i < 900; i++) {
    const res = emp.update(1 / 60, level.shutters);
    if (emp.state === EMP_STATE.WARNING) sawWarning = true;
    if (res) {
      locked = res;
      break;
    }
  }
  assert.ok(sawWarning, "EMP must enter WARNING state before firing");
  assert.equal(locked?.id, "S1", "EMP must lock most recently used shutter S1");
  assert.equal(s1.lockedByEmp, true, "S1 must be lockedByEmp");
  assert.equal(s2.lockedByEmp, false, "Unused S2 must remain unlocked");
}

// 4. Test Level 1 Physical Playthrough Simulation (Spawn -> S1 -> Freeze G1 -> Cross -> Jump H1 -> Exit)
{
  const level = buildLevelInstance(1);
  const player = new Player(level.spawn.x, level.spawn.y);
  const strobe = new StroboscopeSystem();
  const emp = new EmpController(level.emp);
  const dt = 1 / 60;

  // Walk right and jump onto Terrace 2 toward S1
  for (let i = 0; i < 120; i++) {
    const nearEdge = player.x > 240 && player.x < 285;
    stepPhysics(player, level, strobe, emp, dt, { right: true, jumpPressed: nearEdge });
    if (level.shutters[0].isPlayerInRange(player)) break;
  }
  assert.ok(level.shutters[0].isPlayerInRange(player), "Player must reach Shutter A in Level 1");

  // Aim S1 at G1 and fire
  level.shutters[0].aimToward(level.gears[0].x, level.gears[0].y);
  const res = strobe.firePulse(level.shutters[0], level.gears, level.platforms);
  assert.equal(res.aligned, true);
  for (const h of level.hoppers) h.activate();

  // Wait 0.2s for brake alignment then climb step & cross frozen G1
  for (let i = 0; i < 12; i++) stepPhysics(player, level, strobe, emp, dt);

  let reachedExit = false;
  for (let i = 0; i < 420; i++) {
    const onT2NeedStep = player.x > 375 && player.x < 405 && player.y > 450 && player.grounded;
    const onStepNeedGear = player.x > 545 && player.x < 575 && player.y > 400 && player.grounded;
    const nearHopper = player.x > 895 && player.x < 940 && player.grounded && level.hoppers[0].state !== HOPPER_STATE.DANGEROUS;
    const waitHopper = player.x > 885 && player.x < 930 && level.hoppers[0].state === HOPPER_STATE.DANGEROUS;
    const jumpNeed = onT2NeedStep || onStepNeedGear || nearHopper;
    stepPhysics(player, level, strobe, emp, dt, { right: !waitHopper, jumpPressed: jumpNeed });

    for (const g of level.gears) assert.equal(g.collidesWithPlayer(player), false, "Player hit gear during L1 run");
    for (const h of level.hoppers) assert.equal(h.collidesWithPlayer(player), false, "Player hit hopper during L1 run");

    if (aabbOverlap(player, level.exitDoor)) {
      reachedExit = true;
      break;
    }
  }
  assert.ok(reachedExit, `Player must reach Level 1 Exit Door (ended at x=${player.x.toFixed(1)}, y=${player.y.toFixed(1)})`);
}

// 5. Test Level 2 Physical Reachability of Split Lanes, G1, G2, and Exit
{
  const level = buildLevelInstance(2);
  const player = new Player(level.spawn.x, level.spawn.y);
  const strobe = new StroboscopeSystem();
  const emp = new EmpController(level.emp);
  const dt = 1 / 60;

  // Reach S1 and freeze G1
  for (let i = 0; i < 80; i++) {
    stepPhysics(player, level, strobe, emp, dt, { right: true });
    if (level.shutters[0].isPlayerInRange(player)) break;
  }
  assert.ok(level.shutters[0].isPlayerInRange(player), "Player reaches S1 in Level 2");
  level.shutters[0].aimToward(level.gears[0].x, level.gears[0].y);
  assert.equal(strobe.firePulse(level.shutters[0], level.gears, level.platforms).aligned, true);
  for (let i = 0; i < 12; i++) stepPhysics(player, level, strobe, emp, dt);

  // Cross G1 onto Central Hub
  let reachedHub = false;
  for (let i = 0; i < 200; i++) {
    const j1 = player.x > 180 && player.x < 205 && player.y > 520 && player.grounded;
    const j2 = player.x > 345 && player.x < 375 && player.y < 480 && player.grounded;
    stepPhysics(player, level, strobe, emp, dt, { right: true, jumpPressed: j1 || j2 });
    assert.equal(level.gears[0].collidesWithPlayer(player), false, "Player hit G1 during L2 crossing");
    if (player.x > 575 && player.y === 446 && player.grounded) {
      reachedHub = true;
      break;
    }
  }
  assert.ok(reachedHub, `Player must cross Gear Alpha to Central Hub (x=${player.x.toFixed(1)}, y=${player.y.toFixed(1)})`);

  // Verify S3 -> G2 and S4 -> G2 both align cleanly without blockers
  const s3 = level.shutters.find((s) => s.id === "S3");
  const s4 = level.shutters.find((s) => s.id === "S4");
  const g2 = level.gears[1];
  s3.aimToward(g2.x, g2.y);
  assert.equal(strobe.evaluateAim(s3, level.gears, level.platforms).alignedGear?.id, "G2", "S3 must align with Gear Beta");
  s4.aimToward(g2.x, g2.y);
  assert.equal(strobe.evaluateAim(s4, level.gears, level.platforms).alignedGear?.id, "G2", "S4 must align with Gear Beta");

  // Climb Step A1 (x=565..670, y=410) then Upper Platform A2 (x=485..620, y=335) where S3 is mounted
  for (let i = 0; i < 160; i++) {
    const onHub = player.y > 420 && player.grounded;
    const onA1 = player.y < 390 && player.y > 340 && player.grounded;
    const goRight = player.x < 595;
    const goLeft = player.x > 610 || (player.y < 390 && player.x > 540);
    const needJump = (onHub && player.x >= 575 && player.x <= 635) || (onA1 && player.x >= 565 && player.x <= 615);
    stepPhysics(player, level, strobe, emp, dt, { left: goLeft && !goRight, right: goRight, jumpPressed: needJump });
    if (s3.isPlayerInRange(player) && player.y < 310 && player.grounded) break;
  }
  assert.ok(s3.isPlayerInRange(player), `Player must reach S3 on Upper Lane (x=${player.x.toFixed(1)}, y=${player.y.toFixed(1)})`);

  // Fire S3 at Gear Beta
  s3.aimToward(g2.x, g2.y);
  assert.equal(strobe.firePulse(s3, level.gears, level.platforms).aligned, true, "S3 must freeze Gear Beta");
  for (let i = 0; i < 12; i++) stepPhysics(player, level, strobe, emp, dt);

  // Climb A3 (x=645..757, y=255), cross frozen Gear Beta, jump past Hopper H2, reach Exit Door
  let reachedL2Exit = false;
  for (let i = 0; i < 420; i++) {
    const onA2JumpA3 = player.x > 590 && player.x < 618 && player.y > 280 && player.grounded;
    const onA3JumpG2 = player.x > 725 && player.x < 755 && player.y < 230 && player.grounded;
    const nearH2 = player.x > 995 && player.x < 1035 && player.grounded && level.hoppers[1].state !== HOPPER_STATE.DANGEROUS;
    const waitH2 = player.x > 990 && player.x < 1030 && level.hoppers[1].state === HOPPER_STATE.DANGEROUS;
    stepPhysics(player, level, strobe, emp, dt, { right: !waitH2, jumpPressed: onA2JumpA3 || onA3JumpG2 || nearH2 });

    assert.equal(g2.collidesWithPlayer(player), false, "Player hit Gear Beta during L2 run");
    assert.equal(level.hoppers[1].collidesWithPlayer(player), false, "Player hit Hopper H2 during L2 run");
    if (aabbOverlap(player, level.exitDoor)) {
      reachedL2Exit = true;
      break;
    }
  }
  assert.ok(reachedL2Exit, `Player must reach Level 2 Exit Door (x=${player.x.toFixed(1)}, y=${player.y.toFixed(1)})`);
}

// 6. Test lethal collisions (spinning gear and dangerous hopper) and full level reset
{
  const level = buildLevelInstance(1);
  const g1 = level.gears[0];
  const h1 = level.hoppers[0];
  const gearVictim = new Player(g1.x - 10, g1.y - 10);
  assert.equal(g1.collidesWithPlayer(gearVictim), true, "Spinning gear must collide with player");

  g1.triggerStrobeFreeze(5.0);
  for (let i = 0; i < 15; i++) g1.update(1 / 60);
  assert.equal(g1.collidesWithPlayer(gearVictim), false, "Frozen aligned gear must not harm player");

  h1.activate();
  while (h1.state !== HOPPER_STATE.DANGEROUS) h1.update(1 / 60);
  const hopperVictim = new Player(h1.x + 20, h1.y - 20);
  assert.equal(h1.collidesWithPlayer(hopperVictim), true, "Dangerous hopper must collide with player");

  // Reset restores initial states
  g1.reset();
  h1.reset();
  assert.equal(g1.frozen, false);
  assert.equal(h1.state, HOPPER_STATE.IDLE);
}

console.log("ALL VERIFICATION CHECKS PASSED");

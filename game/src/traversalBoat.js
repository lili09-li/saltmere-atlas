// Traversal: walking, sprinting on stamina, and the boat. Speeds are tuned so
// a quest leg is at most ~25s of travel: walk 260u/s, sprint 340u/s, boat 300u/s.
import { WORLD, inRiver, HAZARDS } from './worldMap.js';

export const SPEEDS = { walk: 260, sprint: 340, boat: 300 };
export const STAMINA = { max: 100, drain: 18, regen: 25, regenDelay: 1 };

export function stepMovement(state, input, dt) {
  const ax = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const ay = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const len = Math.hypot(ax, ay) || 1;
  const moving = ax !== 0 || ay !== 0;
  state.moving = moving;
  if (moving) state.facing = ax < 0 ? -1 : ax > 0 ? 1 : state.facing;

  // Hazards telegraph on the ground and only ever slow or push — never kill.
  let slow = 1, pushX = 0, pushY = 0;
  state.hazard = null;
  for (const hz of HAZARDS) {
    const d = Math.hypot(state.px - hz.x, state.py - hz.y);
    if (d < hz.r) {
      state.hazard = hz;
      if (hz.kind === 'bees') slow = Math.min(slow, 0.62);
      if (hz.kind === 'thorns') slow = Math.min(slow, 0.55);
      if (hz.kind === 'rapids' && state.inBoat) { pushX += 130; pushY += 40; }
      if (hz.kind === 'fog') slow = Math.min(slow, 0.85);
    }
  }

  let speed;
  if (state.inBoat) {
    speed = SPEEDS.boat;
    state.stamina = Math.min(STAMINA.max, state.stamina + STAMINA.regen * dt);
  } else if (input.sprint && moving && state.stamina > 0) {
    speed = SPEEDS.sprint;
    state.stamina = Math.max(0, state.stamina - STAMINA.drain * dt);
    state.staminaIdle = 0;
  } else {
    speed = SPEEDS.walk;
    state.staminaIdle += dt;
    if (state.staminaIdle > STAMINA.regenDelay)
      state.stamina = Math.min(STAMINA.max, state.stamina + STAMINA.regen * dt);
  }

  const vx = (ax / len) * speed * slow + pushX;
  const vy = (ay / len) * speed * slow + pushY;
  let nx = state.px + vx * dt, ny = state.py + vy * dt;

  // The river is boat-only; the banks are soft walls on foot, and the boat
  // cannot climb onto land except at the docks (handled by interact).
  if (state.inBoat) {
    if (!inRiver(nx, ny) && Math.abs(ny - state.py) > 0) ny = state.py;
    if (!inRiver(nx, ny)) nx = state.px;
  } else if (inRiver(nx, ny)) {
    if (!inRiver(nx, state.py)) ny = state.py;
    else if (!inRiver(state.px, ny)) nx = state.px;
    else { nx = state.px; ny = state.py; }
  }
  state.px = Math.max(50, Math.min(WORLD.w - 50, nx));
  state.py = Math.max(60, Math.min(WORLD.h - 40, ny));
  state.walkPhase += moving ? dt * (input.sprint ? 11 : 8) : 0;
  return state;
}

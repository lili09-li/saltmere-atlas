// The five-step main quest: talk -> collect three tide bells -> deliver ->
// boat across the river -> open the Wind Gate. Each step is <=75s of travel
// at walk speed, so the whole loop finishes in 4-6 minutes.
import { BELLS, DOCKS, LANDMARKS, NPCS } from './worldMap.js';

export const QUEST_STEPS = [
  { title: 'Talk to Mara the Mapmaker', hint: 'She waits by the village well, south-west.' },
  { title: 'Collect the 3 tide bells', hint: 'Reed shrine, scarecrow rows, bell tower steps.' },
  { title: 'Deliver the bells to Old Fen', hint: 'The ferryman keeps the south dock.' },
  { title: 'Cross the river by boat', hint: 'Steer with WASD. Mind the rapids to the east.' },
  { title: 'Open the Wind Gate', hint: 'North, past the crown fog. Ring all three bells.' },
];

export function questTarget(state) {
  switch (state.step) {
    case 0: { const n = NPCS[0]; return { x: n.x, y: n.y, label: 'Mara' }; }
    case 1: {
      const left = BELLS.filter((b) => !state.bells.has(b.id));
      if (!left.length) return questTarget({ ...state, step: 2 });
      let best = left[0], bd = 1e18;
      for (const b of left) { const d = (b.x - state.px) ** 2 + (b.y - state.py) ** 2; if (d < bd) { bd = d; best = b; } }
      return { x: best.x, y: best.y, label: best.name };
    }
    case 2: { const n = NPCS[1]; return { x: n.x, y: n.y, label: 'Old Fen' }; }
    case 3: return state.inBoat ? { x: DOCKS.north.x, y: DOCKS.north.y, label: 'North dock' }
                                : { x: DOCKS.south.x, y: DOCKS.south.y, label: 'Boat' };
    case 4: { const g = LANDMARKS[2]; return { x: g.x, y: g.y + 120, label: 'Wind Gate' }; }
    default: return null;
  }
}

export function distanceLabel(state, target) {
  if (!target) return '';
  const d = Math.hypot(target.x - state.px, target.y - state.py);
  return `${target.label} · ${Math.round(d / 10)}m`;
}

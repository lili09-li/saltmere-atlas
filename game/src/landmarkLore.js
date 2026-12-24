// Dialogue and lore: three functional NPCs carry the quest, three more give
// hints that double as a tour of the biomes. Lines change with quest step so
// the world answers back instead of repeating itself.

export function dialogueFor(npc, state) {
  const s = state.step, bells = state.bells.size;
  switch (npc.id) {
    case 'mara':
      if (s === 0) return ['Mara: The Wind Gate has slept all winter, and the north fields are choking on still air.',
        'Mara: Three tide bells wake it — reed shrine west, scarecrow rows east, and my brother\'s bell tower.',
        'Mara: Follow the ribbon road. The minimap always shows your route. Go on, atlas-bearer.'];
      if (s === 1) return [`Mara: ${bells} of 3 bells. The ribbon road knows the way even when you don't.`];
      return ['Mara: Fen will row you north once the bells are his. Mind the rapids east of the crossing.'];
    case 'ferryman':
      if (s < 2) return ['Old Fen: No bells, no boat. That river eats the unprepared, and I am too old to fish you out.'];
      if (s === 2) return bells >= 3
        ? ['Old Fen: Three bells, still warm from the sun. Aye, that pays the crossing.',
           'Old Fen: Step aboard when ready — press E at the boat. Steer clear of the white water.']
        : ['Old Fen: Come back with all three bells, atlas-bearer.'];
      return ['Old Fen: North dock is yours. The gate is past the fog — follow the ribbon.'];
    case 'warden':
      if (s < 4) return ['Warden Sella: The gate opens for bells, not for knocking. Bring Fen\'s three.'];
      return ['Warden Sella: You carried them across a whole country. Ring them at the gate stones — press E.'];
    case 'pip':
      return ['Pip: Bees by the marsh path! They sting, but only slow you. Sprint with SHIFT — watch your breath.'];
    case 'bram':
      return ['Bram: Thorn brake on the field road, mind. And shells — twelve hid across Saltmere, if you like treasure.'];
    case 'noor':
      return ['Noor: Rapids run east of the crossing. In the boat, hold west and let the current argue with itself.'];
    default:
      return [`${npc.name}: Fair roads, atlas-bearer.`];
  }
}

export const TITLE_LINES = [
  'One country, four seasons, three bells.',
  'Walk the ribbon road. Row the river. Wake the wind.',
];

export function createControls() {
  const pointers = new Map();
  const pressed = { jump: new Set(), fire: new Set(), phase: new Set(), dash: new Set() };
  let x = 0;
  let y = 0;
  let facing = 1;

  const held = (type) => Array.from(pointers.values()).includes(type);
  function release(id) {
    if (pointers.get(id) === 'stick') x = y = 0;
    pointers.delete(id);
  }

  return {
    press(id, type) {
      if (pointers.has(id) || (type === 'stick' && held(type))) return false;
      pointers.set(id, type);
      if (type !== 'stick') pressed[type].add(id);
      return true;
    },
    steer(id, horizontal, vertical) {
      if (pointers.get(id) !== 'stick') return;
      x = Math.abs(horizontal) >= 0.32 ? Math.sign(horizontal) : 0;
      y = Math.abs(vertical) >= 0.42 ? Math.sign(vertical) : 0;
      if (x && y !== 1) facing = x;
    },
    slideToFire(id) {
      if (pointers.get(id) !== 'jump') return;
      pointers.set(id, 'fire');
      pressed.fire.add(id);
    },
    release,
    cancel(id) {
      if (!pointers.has(id)) return;
      release(id);
      for (const action of Object.values(pressed)) action.delete(id);
    },
    take(type) {
      const active = pressed[type].size > 0;
      pressed[type].clear();
      return active;
    },
    read() {
      return {
        move: y === 1 ? 0 : x,
        crouch: y === 1,
        facing,
        high: y === -1,
        jump: held('jump'),
        fire: held('fire'),
      };
    },
    clear() {
      pointers.clear();
      for (const action of Object.values(pressed)) action.clear();
      x = y = 0;
    },
  };
}

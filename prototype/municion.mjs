export const ammoCapacity = 24;
const bagStars = 2;
const emergencyStars = 4;
const emergencyDelay = 1800;

export function createAmmo() {
  return { stars: 14 };
}

export function spendStar(ammo) {
  if (ammo.stars === 0) return false;
  ammo.stars -= 1;
  return true;
}

export function isAmmoAvailable(ammo, pack, time) {
  return ammo.stars < ammoCapacity && time >= pack.readyAt && (!pack.emergency || ammo.stars === 0);
}

export function collectAmmo(ammo, pack, time) {
  if (!isAmmoAvailable(ammo, pack, time)) return false;
  const stars = pack.emergency ? emergencyStars : bagStars;
  ammo.stars = Math.min(ammoCapacity, ammo.stars + stars);
  pack.readyAt = pack.emergency ? time + emergencyDelay : Infinity;
  return true;
}

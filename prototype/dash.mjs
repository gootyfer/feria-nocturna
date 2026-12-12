export const dashDuration = 192;
export const dashRecharge = 380;
export const dashSpeed = 335;
const jumpLead = 95;

export function createDash(unlocked) {
  return {
    unlocked, endsAt: 0, readyAt: 0, spent: false, direction: 1,
    airAt: -Infinity, jumpAt: -Infinity, queuedAt: null,
  };
}

export function stepDash(dash, time, grounded, requested, facing, blocked = false, jumping = false) {
  if (!dash.unlocked) return 'locked';
  if (jumping) {
    dash.jumpAt = time;
    dash.airAt = -Infinity;
  }
  if (requested && time < dash.jumpAt + jumpLead) dash.queuedAt = dash.jumpAt + jumpLead;
  if (dash.queuedAt !== null) {
    requested = time >= dash.queuedAt;
    if (requested) dash.queuedAt = null;
  }
  if (time < dash.endsAt) {
    if (!blocked) return 'active';
    dash.endsAt = time;
  }
  if (grounded) dash.spent = false;
  if (dash.spent || time < dash.readyAt) return 'spent';
  if (!requested) return 'ready';

  dash.endsAt = time + dashDuration;
  dash.readyAt = time + dashRecharge;
  dash.direction = facing;
  dash.spent = true;
  if (!grounded) dash.airAt = time;
  return 'active';
}

export const defeatDuration = 1800;

const defeatTextureKey = 'fantasma-derrota';
const faceColor = [225, 248, 228];
const expressionColors = { '#': [10, 12, 43], '+': [78, 164, 152] };
const sadExpression = [
  '     ##   ##',
  '   ##       ##',
  ' ##           #',
  '  ##      ##',
  ' ####    ####',
  '  ##      ##',
  '  +',
  ' ++',
  '       ###',
  '      #   #',
  '     #     #',
];

export function redrawDefeatFace({ data, width }) {
  const fill = (left, top, right, bottom, color) => {
    for (let y = top; y < bottom; y++) {
      for (let x = left; x < right; x++) data.set(color, (y * width + x) * 4);
    }
  };

  // These four patches cover the original eyes and smile inside the idle frame.
  fill(177, 226, 249, 304, faceColor);
  fill(282, 230, 325, 250, faceColor);
  fill(282, 250, 333, 303, faceColor);
  fill(234, 305, 305, 340, faceColor);

  for (const [row, line] of sadExpression.entries()) {
    for (const [column, mark] of Array.from(line).entries()) {
      if (mark === ' ') continue;
      const x = 180 + column * 10;
      const y = 222 + row * 10;
      fill(x, y, x + 10, y + 10, expressionColors[mark]);
    }
  }
}

export function defeatTexture(textures) {
  if (textures.exists(defeatTextureKey)) return defeatTextureKey;

  const sprite = textures.get('fantasma');
  const { cutX, cutY, cutWidth, cutHeight } = sprite.get('idle');
  const texture = textures.createCanvas(defeatTextureKey, cutWidth, cutHeight);
  const context = texture.getContext();
  context.drawImage(sprite.getSourceImage('idle'), cutX, cutY, cutWidth, cutHeight, 0, 0, cutWidth, cutHeight);
  const frame = context.getImageData(0, 0, cutWidth, cutHeight);
  redrawDefeatFace(frame);
  context.putImageData(frame, 0, 0);
  texture.refresh();
  return defeatTextureKey;
}

const fraction = (time, start, end) => Math.max(0, Math.min(1, (time - start) / (end - start)));

export function defeatFrame(time) {
  const impact = Math.sin(Math.PI * fraction(time, 0, 230));
  const lift = fraction(time, 230, 1410);
  const fade = fraction(time, 750, 1360);
  return {
    rise: 35 * (1 - (1 - lift) ** 2),
    scaleX: 1 + impact * 0.26 - fade * 0.22,
    scaleY: 1 - impact * 0.30 - fade * 0.22,
    rotation: -0.21 * lift + 0.10 * impact,
    alpha: 1 - fade,
    embers: fraction(time, 790, 1580),
  };
}

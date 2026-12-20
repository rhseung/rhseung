export interface Box {
  height: number;
  width: number;
  x: number;
  y: number;
}

const cornerSteps = 14;

export function squircle({ height, width, x, y }: Box, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  const points: string[] = [];
  const corner = (cx: number, cy: number, sx: number, sy: number, reverse: boolean) => {
    for (let step = 0; step <= cornerSteps; step += 1) {
      const angle = ((reverse ? cornerSteps - step : step) / cornerSteps) * (Math.PI / 2);
      const px = cx + sx * r * Math.cos(angle) ** 0.5;
      const py = cy + sy * r * Math.sin(angle) ** 0.5;
      points.push(`${px.toFixed(2)},${py.toFixed(2)}`);
    }
  };
  corner(x + width - r, y + r, 1, -1, true);
  corner(x + width - r, y + height - r, 1, 1, false);
  corner(x + r, y + height - r, -1, 1, true);
  corner(x + r, y + r, -1, -1, false);
  return `M${points.join('L')}Z`;
}

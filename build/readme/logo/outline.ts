export interface Box {
  bottom: number;
  left: number;
  right: number;
  top: number;
}

export function flipAndShift(path: string, dx: number) {
  return path.replaceAll(/([A-Za-z])([^A-Za-z]*)/g, (_, command: string, args: string) => {
    const numbers = args.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [];
    const placed = numbers.map((value, index) =>
      index % 2 === 0 ? round(Number(value) + dx) : round(-Number(value)),
    );
    return command + placed.join(',');
  });
}

export function union(boxes: Box[]): Box {
  return {
    bottom: Math.max(...boxes.map((box) => box.bottom)),
    left: Math.min(...boxes.map((box) => box.left)),
    right: Math.max(...boxes.map((box) => box.right)),
    top: Math.min(...boxes.map((box) => box.top)),
  };
}

function round(value: number) {
  return Math.round(value * 10) / 10;
}

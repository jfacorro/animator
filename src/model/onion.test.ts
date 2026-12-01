import { describe, expect, it } from 'vitest';
import { createProject, onionCels, type Layer, type Project, type Stroke } from './project';

const stroke: Stroke = { points: [[0, 0, 0.5], [10, 10, 0.5]], color: '#000', size: 6, erase: false, smoothing: 0.5, simulatePressure: true, thinning: 0.6 };
const drawn = (ids: string[]): Project => {
  const p = createProject();
  return { ...p, drawings: Object.fromEntries(ids.map((id) => [id, { id, strokes: [stroke] }])) } as Project;
};
const layer = (cels: (string | null)[], extra: Partial<Layer> = {}): Layer => ({
  id: 'l', name: 'L', visible: true, locked: false, opacity: 1,
  cels: cels.map((drawingId) => ({ drawingId, hold: 1 })), ...extra,
});

describe('onionCels', () => {
  const p = drawn(['a', 'b', 'c']);

  it('lists the drawings either side, nearest first', () => {
    const l = layer(['a', 'b', 'c']);
    expect(onionCels(p, l, 1, -1, 2)).toEqual([{ index: 0, step: 1 }]);
    expect(onionCels(p, l, 0, 1, 2)).toEqual([{ index: 1, step: 1 }, { index: 2, step: 2 }]);
  });

  it('skips blank cels without showing them', () => {
    const l = layer(['a', null, 'c']);
    expect(onionCels(p, l, 2, -1, 1)).toEqual([]);
    expect(onionCels(p, l, 2, -1, 2)).toEqual([{ index: 0, step: 2 }]);
  });

  it('past the end shows the last drawings before and nothing after', () => {
    const l = layer(['a', 'b']);
    expect(onionCels(p, l, 5, -1, 1)).toEqual([{ index: 1, step: 1 }]);
    expect(onionCels(p, l, 5, 1, 1)).toEqual([]);
  });

  it('never shows reference or every-frame layers', () => {
    expect(onionCels(p, layer(['a', 'b'], { everyFrame: true }), 1, -1, 1)).toEqual([]);
  });
});

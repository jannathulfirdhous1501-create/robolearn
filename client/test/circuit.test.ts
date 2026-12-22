
import { describe, it, expect } from 'vitest';
import {
  suggestInstanceKey,
  autoLayout,
  toPracticalComponents,
  toConfig,
} from '../src/lib/circuit';
import type { ProjectComponent, AdminProject } from '../src/lib/types';

const makeComponent = (
  instanceKey: string,
  width = 100,
  height = 80,
): ProjectComponent => ({
  instanceKey,
  component: {
    imageWidth: width,
    imageHeight: height,
  } as ProjectComponent['component'],
});

describe('suggestInstanceKey', () => {
  it('converts name to lowercase', () => {
    expect(suggestInstanceKey('LED', [])).toBe('led');
  });

  it('replaces spaces with underscores', () => {
    expect(suggestInstanceKey('Arduino Uno', [])).toBe('arduino_uno');
  });

  it('avoids duplicate keys', () => {
    expect(suggestInstanceKey('LED', ['led'])).toBe('led2');
  });

  it('adds prefix for names starting with numbers', () => {
    expect(suggestInstanceKey('123sensor', [])).toBe('c_123sensor');
  });
});

describe('autoLayout', () => {
  it('places first component at 40,40', () => {
    const result = autoLayout([makeComponent('led')]);
    expect(result.led).toEqual({ x: 40, y: 40 });
  });

  it('places next component in the same row', () => {
    const result = autoLayout([
      makeComponent('led'),
      makeComponent('button'),
    ]);

    expect(result.button).toEqual({ x: 200, y: 40 });
  });

  it('moves component to next row when width is exceeded', () => {
    const result = autoLayout([
      makeComponent('led', 500, 80),
      makeComponent('button', 100, 60),
    ], 600);

    expect(result.button).toEqual({ x: 40, y: 170 });
  });
});

describe('component conversion', () => {
  it('converts project components', () => {
    const components = [makeComponent('led')];

    const result = toPracticalComponents(components);

    expect(result).toHaveLength(1);
    expect(result[0].instanceKey).toBe('led');
    expect(result[0].component).toBe(components[0].component);
  });

  it('converts admin project to circuit config', () => {
    const project = {
      components: [makeComponent('led')],
      expectedConnections: [],
      rules: { allowBranching: false },
} as unknown as AdminProject;

    const result = toConfig(project);

    expect(result.components).toHaveLength(1);
    expect(result.connections).toEqual([]);
    expect(result.rules).toEqual({ allowBranching: false });
  });
});

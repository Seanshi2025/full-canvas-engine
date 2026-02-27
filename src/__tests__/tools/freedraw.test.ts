import { describe, it, expect } from 'vitest';
import { freedrawTool } from '../../tools/freedraw.meta';
import type { FreeDrawElementData } from '../../tools/freedraw.meta';

describe('FreeDraw Tool', () => {
  it('should have correct identity', () => {
    expect(freedrawTool.id).toBe('freedraw');
    expect(freedrawTool.label).toBe('画笔');
  });

  it('should be a drawing tool with crosshair cursor', () => {
    expect(freedrawTool.isDrawingTool).toBe(true);
    expect(freedrawTool.cursor).toBe('crosshair');
  });

  describe('createElement', () => {
    it('should create a freedraw element with initial points', () => {
      const el = freedrawTool.createElement!('fd1', 100, 200) as any as FreeDrawElementData;
      expect(el.type).toBe('freedraw');
      expect(el.flatPoints).toEqual([100, 200, 100, 200]);
    });
  });

  describe('onDrawMove', () => {
    it('should append new points to flatPoints array', () => {
      const el = freedrawTool.createElement!('fd1', 100, 200) as any as FreeDrawElementData;
      const patch = freedrawTool.onDrawMove!(el as any, 100, 200, 150, 220) as any;
      expect(patch.flatPoints).toEqual([100, 200, 100, 200, 150, 220]);
    });

    it('should accumulate multiple moves', () => {
      const el = freedrawTool.createElement!('fd1', 10, 20) as any as FreeDrawElementData;
      const patch1 = freedrawTool.onDrawMove!(el as any, 10, 20, 30, 40) as any;
      // Simulate next move with patched element
      const el2 = { ...el, flatPoints: patch1.flatPoints } as FreeDrawElementData;
      const patch2 = freedrawTool.onDrawMove!(el2 as any, 10, 20, 50, 60) as any;
      expect(patch2.flatPoints).toEqual([10, 20, 10, 20, 30, 40, 50, 60]);
    });
  });

  describe('adapters', () => {
    it('should have createKonvaNode and updateKonvaNode', () => {
      expect(freedrawTool.createKonvaNode).toBeDefined();
      expect(freedrawTool.updateKonvaNode).toBeDefined();
    });
  });
});

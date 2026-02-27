import { describe, it, expect } from 'vitest';
import { diamondTool } from '../../tools/diamond.meta';

describe('Diamond Tool', () => {
  it('should have correct identity', () => {
    expect(diamondTool.id).toBe('diamond');
    expect(diamondTool.label).toBe('菱形');
  });

  it('should be a drawing tool with crosshair cursor', () => {
    expect(diamondTool.isDrawingTool).toBe(true);
    expect(diamondTool.cursor).toBe('crosshair');
  });

  describe('createElement', () => {
    it('should create a diamond element', () => {
      const el = diamondTool.createElement!('d1', 50, 60);
      expect(el.id).toBe('d1');
      expect(el.type).toBe('diamond');
      expect(el.x).toBe(50);
      expect(el.y).toBe(60);
    });
  });

  describe('onDrawMove', () => {
    it('should compute correct bounding box from drag', () => {
      const el = diamondTool.createElement!('d1', 100, 100);
      const patch = diamondTool.onDrawMove!(el, 100, 100, 300, 200);
      expect(patch.width).toBe(200);
      expect(patch.height).toBe(100);
      expect(patch.x).toBe(100);
      expect(patch.y).toBe(100);
    });
  });

  describe('createKonvaNode & updateKonvaNode', () => {
    it('should be defined', () => {
      expect(diamondTool.createKonvaNode).toBeDefined();
      expect(diamondTool.updateKonvaNode).toBeDefined();
    });
  });
});

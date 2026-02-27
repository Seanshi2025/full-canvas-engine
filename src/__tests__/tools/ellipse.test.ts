import { describe, it, expect } from 'vitest';
import { ellipseTool } from '../../tools/ellipse.meta';

describe('Ellipse Tool', () => {
  it('should have correct identity', () => {
    expect(ellipseTool.id).toBe('ellipse');
    expect(ellipseTool.label).toBe('椭圆');
  });

  it('should be a drawing tool with crosshair cursor', () => {
    expect(ellipseTool.isDrawingTool).toBe(true);
    expect(ellipseTool.cursor).toBe('crosshair');
  });

  describe('createElement', () => {
    it('should create an ellipse element', () => {
      const el = ellipseTool.createElement!('e1', 100, 200);
      expect(el.id).toBe('e1');
      expect(el.type).toBe('ellipse');
      expect(el.x).toBe(100);
      expect(el.y).toBe(200);
    });
  });

  describe('onDrawMove', () => {
    it('should compute bounding box for ellipse', () => {
      const el = ellipseTool.createElement!('e1', 100, 100);
      const patch = ellipseTool.onDrawMove!(el, 100, 100, 400, 300);
      expect(patch.width).toBe(300);
      expect(patch.height).toBe(200);
    });
  });

  describe('createKonvaNode & updateKonvaNode', () => {
    it('should be defined', () => {
      expect(ellipseTool.createKonvaNode).toBeDefined();
      expect(ellipseTool.updateKonvaNode).toBeDefined();
    });
  });
});

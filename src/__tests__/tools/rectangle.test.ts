import { describe, it, expect } from 'vitest';
import { rectangleTool } from '../../tools/rectangle.meta';

describe('Rectangle Tool', () => {
  it('should have correct identity', () => {
    expect(rectangleTool.id).toBe('rectangle');
    expect(rectangleTool.label).toBe('矩形');
  });

  it('should be a drawing tool', () => {
    expect(rectangleTool.isDrawingTool).toBe(true);
  });

  it('should use crosshair cursor', () => {
    expect(rectangleTool.cursor).toBe('crosshair');
  });

  describe('createElement', () => {
    it('should create a rectangle element with correct type', () => {
      const el = rectangleTool.createElement!('test-id', 100, 200);
      expect(el.id).toBe('test-id');
      expect(el.type).toBe('rectangle');
      expect(el.x).toBe(100);
      expect(el.y).toBe(200);
      expect(el.width).toBe(0);
      expect(el.height).toBe(0);
    });

    it('should generate unique hitColor', () => {
      const el1 = rectangleTool.createElement!('a', 0, 0);
      const el2 = rectangleTool.createElement!('b', 0, 0);
      expect(el1.hitColor).toBeTruthy();
      expect(el2.hitColor).toBeTruthy();
      expect(el1.hitColor).not.toBe(el2.hitColor);
    });
  });

  describe('onDrawMove', () => {
    it('should compute width/height from drag delta', () => {
      const el = rectangleTool.createElement!('test', 100, 100);
      const patch = rectangleTool.onDrawMove!(el, 100, 100, 300, 250);
      expect(patch.width).toBe(200);
      expect(patch.height).toBe(150);
      expect(patch.x).toBe(100);
      expect(patch.y).toBe(100);
    });

    it('should handle reverse drag (bottom-right to top-left)', () => {
      const el = rectangleTool.createElement!('test', 300, 300);
      const patch = rectangleTool.onDrawMove!(el, 300, 300, 100, 150);
      expect(patch.width).toBe(200);
      expect(patch.height).toBe(150);
      expect(patch.x).toBe(100);
      expect(patch.y).toBe(150);
    });
  });

  describe('createKonvaNode', () => {
    it('should be defined', () => {
      expect(rectangleTool.createKonvaNode).toBeDefined();
    });
  });

  describe('updateKonvaNode', () => {
    it('should be defined', () => {
      expect(rectangleTool.updateKonvaNode).toBeDefined();
    });
  });
});

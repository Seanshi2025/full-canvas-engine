import { describe, it, expect } from 'vitest';
import { arrowTool } from '../../tools/arrow.meta';
import type { LinearElementData } from '../../schema/types';

describe('Arrow Tool', () => {
  it('should have correct identity', () => {
    expect(arrowTool.id).toBe('arrow');
    expect(arrowTool.label).toBe('箭头');
  });

  it('should be a drawing tool with crosshair cursor', () => {
    expect(arrowTool.isDrawingTool).toBe(true);
    expect(arrowTool.cursor).toBe('crosshair');
  });

  describe('createElement', () => {
    it('should create an arrow element with default end arrowhead', () => {
      const el = arrowTool.createElement!('a1', 100, 100) as LinearElementData;
      expect(el.id).toBe('a1');
      expect(el.type).toBe('arrow');
      expect(el.endArrowhead).toBe('arrow');
      expect(el.startArrowhead).toBe('none');
      expect(el.startBindingId).toBeNull();
      expect(el.endBindingId).toBeNull();
    });
  });

  describe('onDrawMove', () => {
    it('should update points based on drag delta', () => {
      const el = arrowTool.createElement!('a1', 100, 100) as LinearElementData;
      const patch = arrowTool.onDrawMove!(el, 100, 100, 400, 300) as any;
      expect(patch.points).toEqual([[0, 0], [300, 200]]);
      expect(patch.width).toBe(300);
      expect(patch.height).toBe(200);
    });
  });

  describe('onDrawEnd', () => {
    it('should detect binding when endpoint is inside another element', () => {
      const el = arrowTool.createElement!('a1', 150, 150) as LinearElementData;
      el.points = [[0, 0], [200, 0]];

      const allElements = {
        'a1': el,
        'rect1': {
          id: 'rect1', type: 'rectangle' as const, hitColor: '#000',
          x: 100, y: 100, width: 100, height: 100, angle: 0,
          strokeColor: '#000', backgroundColor: 'transparent', fillStyle: 'solid' as const,
          strokeWidth: 2, strokeStyle: 'solid' as const, roundness: 'sharp' as const,
          roughness: 0, opacity: 100, groupIds: [], isLocked: false, zIndex: 1,
        },
        'rect2': {
          id: 'rect2', type: 'rectangle' as const, hitColor: '#001',
          x: 300, y: 100, width: 100, height: 100, angle: 0,
          strokeColor: '#000', backgroundColor: 'transparent', fillStyle: 'solid' as const,
          strokeWidth: 2, strokeStyle: 'solid' as const, roundness: 'sharp' as const,
          roughness: 0, opacity: 100, groupIds: [], isLocked: false, zIndex: 2,
        },
      } as any;

      const patch = arrowTool.onDrawEnd!(el, allElements) as any;
      expect(patch.startBindingId).toBe('rect1');
      expect(patch.endBindingId).toBe('rect2');
    });

    it('should return null bindings when endpoints are not inside any element', () => {
      const el = arrowTool.createElement!('a2', 500, 500) as LinearElementData;
      el.points = [[0, 0], [100, 100]];
      const patch = arrowTool.onDrawEnd!(el, { 'a2': el } as any) as any;
      expect(patch.startBindingId).toBeNull();
      expect(patch.endBindingId).toBeNull();
    });
  });

  describe('createKonvaNode & updateKonvaNode', () => {
    it('should be defined', () => {
      expect(arrowTool.createKonvaNode).toBeDefined();
      expect(arrowTool.updateKonvaNode).toBeDefined();
    });
  });
});

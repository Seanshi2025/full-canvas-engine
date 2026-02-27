import { describe, it, expect } from 'vitest';
import { lineTool } from '../../tools/line.meta';
import type { LinearElementData } from '../../schema/types';

describe('Line Tool', () => {
  it('should have correct identity', () => {
    expect(lineTool.id).toBe('line');
    expect(lineTool.label).toBe('直线');
  });

  it('should be a drawing tool', () => {
    expect(lineTool.isDrawingTool).toBe(true);
  });

  describe('createElement', () => {
    it('should create a line with no arrowheads', () => {
      const el = lineTool.createElement!('l1', 50, 50) as LinearElementData;
      expect(el.type).toBe('line');
      expect(el.startArrowhead).toBe('none');
      expect(el.endArrowhead).toBe('none');
    });
  });

  describe('onDrawMove', () => {
    it('should update points based on drag', () => {
      const el = lineTool.createElement!('l1', 0, 0) as LinearElementData;
      const patch = lineTool.onDrawMove!(el, 0, 0, 150, 75) as any;
      expect(patch.points).toEqual([[0, 0], [150, 75]]);
    });
  });

  describe('adapters', () => {
    it('should have createKonvaNode and updateKonvaNode', () => {
      expect(lineTool.createKonvaNode).toBeDefined();
      expect(lineTool.updateKonvaNode).toBeDefined();
    });
  });
});

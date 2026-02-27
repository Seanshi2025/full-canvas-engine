import { describe, it, expect } from 'vitest';
import { selectTool } from '../../tools/select.meta';

describe('Select Tool', () => {
  it('should have correct identity', () => {
    expect(selectTool.id).toBe('select');
    expect(selectTool.label).toBe('选择');
  });

  it('should not be a drawing tool', () => {
    expect(selectTool.isDrawingTool).toBe(false);
  });

  it('should use default cursor', () => {
    expect(selectTool.cursor).toBe('default');
  });

  it('should not have createElement (selection does not create shapes)', () => {
    expect(selectTool.createElement).toBeUndefined();
  });

  it('should not have createKonvaNode', () => {
    expect(selectTool.createKonvaNode).toBeUndefined();
  });

  it('should not have onDrawMove', () => {
    expect(selectTool.onDrawMove).toBeUndefined();
  });
});

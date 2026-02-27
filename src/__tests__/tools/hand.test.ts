import { describe, it, expect } from 'vitest';
import { handTool } from '../../tools/hand.meta';

describe('Hand Tool', () => {
  it('should have correct identity', () => {
    expect(handTool.id).toBe('hand');
    expect(handTool.label).toBe('抓手');
  });

  it('should not be a drawing tool', () => {
    expect(handTool.isDrawingTool).toBe(false);
  });

  it('should use grab cursor', () => {
    expect(handTool.cursor).toBe('grab');
  });

  it('should not have createElement', () => {
    expect(handTool.createElement).toBeUndefined();
  });

  it('should not have createKonvaNode', () => {
    expect(handTool.createKonvaNode).toBeUndefined();
  });
});

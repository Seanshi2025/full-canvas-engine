import { describe, it, expect } from 'vitest';
import { textTool } from '../../tools/text.meta';
import type { TextElementData } from '../../schema/types';

describe('Text Tool', () => {
  it('should have correct identity', () => {
    expect(textTool.id).toBe('text');
    expect(textTool.label).toBe('文本');
  });

  it('should be a drawing tool with text cursor', () => {
    expect(textTool.isDrawingTool).toBe(true);
    expect(textTool.cursor).toBe('text');
  });

  describe('createElement', () => {
    it('should create a text element with default content', () => {
      const el = textTool.createElement!('t1', 100, 200) as TextElementData;
      expect(el.type).toBe('text');
      expect(el.text).toBe('Text');
      expect(el.fontSize).toBe(20);
      expect(el.fontFamily).toBe('Helvetica');
      expect(el.textAlign).toBe('left');
      expect(el.width).toBe(200);
      expect(el.height).toBe(40);
    });
  });

  describe('adapters', () => {
    it('should have createKonvaNode and updateKonvaNode', () => {
      expect(textTool.createKonvaNode).toBeDefined();
      expect(textTool.updateKonvaNode).toBeDefined();
    });
  });
});

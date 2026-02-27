import Konva from 'konva';
import type { ToolMeta } from './types';
import type { CanvasElementData, TextElementData } from '../schema/types';
import { generateHitColor } from '../schema/defaultValues';

/**
 * Text Tool — Konva.Text 适配器
 * 点击创建文本框，双击进入 DOM overlay 编辑态（未来扩展）
 */
export const textTool: ToolMeta = {
  id: 'text',
  label: '文本',
  cursor: 'text',
  isDrawingTool: true,

  createElement(id, x, y): CanvasElementData {
    return {
      id, type: 'text', hitColor: generateHitColor(),
      x, y, width: 200, height: 40, angle: 0,
      strokeColor: '#000000', backgroundColor: 'transparent', fillStyle: 'solid',
      strokeWidth: 1, strokeStyle: 'solid', roundness: 'sharp', roughness: 0, opacity: 100,
      groupIds: [], isLocked: false, zIndex: Date.now(),
      text: 'Text', fontSize: 20, fontFamily: 'Helvetica',
      textAlign: 'left', verticalAlign: 'top',
    } as TextElementData;
  },

  createKonvaNode(data) {
    const td = data as TextElementData;
    return new Konva.Text({
      id: data.id,
      x: data.x, y: data.y,
      width: data.width, height: data.height,
      text: td.text,
      fontSize: td.fontSize,
      fontFamily: td.fontFamily,
      fill: data.strokeColor,
      align: td.textAlign,
      // draggable 由 SelectionManager 控制
    });
  },

  updateKonvaNode(node, data) {
    const text = node as Konva.Text;
    const td = data as TextElementData;
    text.x(data.x);
    text.y(data.y);
    text.width(data.width);
    text.height(data.height);
    text.text(td.text);
    text.fontSize(td.fontSize);
    text.fontFamily(td.fontFamily);
    text.fill(data.strokeColor);
    text.align(td.textAlign);
  },
};

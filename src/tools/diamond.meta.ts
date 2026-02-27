import Konva from 'konva';
import type { ToolMeta } from './types';
import type { CanvasElementData, ShapeElementData } from '../schema/types';
import { generateHitColor } from '../schema/defaultValues';

/**
 * Diamond Tool — 用 Konva.Line(closed) 绘制菱形
 * 4 个顶点：上中/右中/下中/左中
 */
export const diamondTool: ToolMeta = {
  id: 'diamond',
  label: '菱形',
  cursor: 'crosshair',
  isDrawingTool: true,

  createElement(id, x, y): CanvasElementData {
    return {
      id, type: 'diamond', hitColor: generateHitColor(),
      x, y, width: 0, height: 0, angle: 0,
      strokeColor: '#000000', backgroundColor: 'transparent', fillStyle: 'solid',
      strokeWidth: 2, strokeStyle: 'solid', roundness: 'sharp', roughness: 0, opacity: 100,
      groupIds: [], isLocked: false, zIndex: Date.now(),
    } as ShapeElementData;
  },

  onDrawMove(_el, startX, startY, curX, curY) {
    return {
      x: Math.min(startX, curX),
      y: Math.min(startY, curY),
      width: Math.abs(curX - startX),
      height: Math.abs(curY - startY),
    };
  },

  createKonvaNode(data) {
    const { width: w, height: h } = data;
    return new Konva.Line({
      id: data.id,
      x: data.x, y: data.y,
      points: [w / 2, 0, w, h / 2, w / 2, h, 0, h / 2],
      closed: true,
      // draggable 由 SelectionManager 控制
    });
  },

  updateKonvaNode(node, data) {
    const line = node as Konva.Line;
    const { width: w, height: h } = data;
    line.x(data.x);
    line.y(data.y);
    line.points([w / 2, 0, w, h / 2, w / 2, h, 0, h / 2]);
  },
};

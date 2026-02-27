import Konva from 'konva';
import type { ToolMeta } from './types';
import type { CanvasElementData, ShapeElementData } from '../schema/types';
import { generateHitColor } from '../schema/defaultValues';

/**
 * Rectangle Tool — Konva.Rect 适配器
 */
export const rectangleTool: ToolMeta = {
  id: 'rectangle',
  label: '矩形',
  cursor: 'crosshair',
  isDrawingTool: true,

  createElement(id, x, y): CanvasElementData {
    return {
      id, type: 'rectangle', hitColor: generateHitColor(),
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
    return new Konva.Rect({
      id: data.id,
      x: data.x, y: data.y,
      width: data.width, height: data.height,
      cornerRadius: (data as ShapeElementData).roundness === 'round' ? 10 : 0,
      // draggable 由 SelectionManager 控制
    });
  },

  updateKonvaNode(node, data) {
    const rect = node as Konva.Rect;
    rect.x(data.x);
    rect.y(data.y);
    rect.width(data.width);
    rect.height(data.height);
    rect.cornerRadius((data as ShapeElementData).roundness === 'round' ? 10 : 0);
  },
};

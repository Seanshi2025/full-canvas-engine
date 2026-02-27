import Konva from 'konva';
import type { ToolMeta } from './types';
import type { CanvasElementData, ShapeElementData } from '../schema/types';
import { generateHitColor } from '../schema/defaultValues';

/**
 * Ellipse Tool — Konva.Ellipse 适配器
 */
export const ellipseTool: ToolMeta = {
  id: 'ellipse',
  label: '椭圆',
  cursor: 'crosshair',
  isDrawingTool: true,

  createElement(id, x, y): CanvasElementData {
    return {
      id, type: 'ellipse', hitColor: generateHitColor(),
      x, y, width: 0, height: 0, angle: 0,
      strokeColor: '#000000', backgroundColor: 'transparent', fillStyle: 'solid',
      strokeWidth: 2, strokeStyle: 'solid', roundness: 'round', roughness: 0, opacity: 100,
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
    const rX = data.width / 2;
    const rY = data.height / 2;
    return new Konva.Ellipse({
      id: data.id,
      // 用 offset 将原点从中心平移到左上角，使 x/y 与 Rect 语义一致
      x: data.x,
      y: data.y,
      radiusX: rX,
      radiusY: rY,
      offsetX: -rX,
      offsetY: -rY,
    });
  },

  updateKonvaNode(node, data) {
    const ellipse = node as Konva.Ellipse;
    const rX = data.width / 2;
    const rY = data.height / 2;
    ellipse.x(data.x);
    ellipse.y(data.y);
    ellipse.radiusX(rX);
    ellipse.radiusY(rY);
    ellipse.offsetX(-rX);
    ellipse.offsetY(-rY);
  },
};

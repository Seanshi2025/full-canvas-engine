import Konva from 'konva';
import type { ToolMeta } from './types';
import type { CanvasElementData, LinearElementData } from '../schema/types';
import { generateHitColor } from '../schema/defaultValues';

/**
 * Line Tool — 复用 Konva.Arrow 但关闭两端箭头
 */
export const lineTool: ToolMeta = {
  id: 'line',
  label: '直线',
  cursor: 'crosshair',
  isDrawingTool: true,

  createElement(id, x, y): CanvasElementData {
    return {
      id, type: 'line', hitColor: generateHitColor(),
      x, y, width: 0, height: 0, angle: 0,
      strokeColor: '#000000', backgroundColor: 'transparent', fillStyle: 'solid',
      strokeWidth: 2, strokeStyle: 'solid', roundness: 'sharp', roughness: 0, opacity: 100,
      groupIds: [], isLocked: false, zIndex: Date.now(),
      points: [[0, 0], [0, 0]],
      startArrowhead: 'none', endArrowhead: 'none',
      startBindingId: null, endBindingId: null,
    } as LinearElementData;
  },

  onDrawMove(_el, startX, startY, curX, curY) {
    const dx = curX - startX;
    const dy = curY - startY;
    return {
      points: [[0, 0], [dx, dy]],
      width: Math.abs(dx),
      height: Math.abs(dy),
    } as any;
  },

  createKonvaNode(data) {
    const ld = data as LinearElementData;
    return new Konva.Arrow({
      id: data.id,
      x: data.x, y: data.y,
      points: ld.points.flat(),
      pointerLength: 15, pointerWidth: 15,
      pointerAtBeginning: false,
      pointerAtEnding: false,
      // draggable 由 SelectionManager 控制
    });
  },

  updateKonvaNode(node, data) {
    const arrow = node as Konva.Arrow;
    const ld = data as LinearElementData;
    arrow.x(data.x);
    arrow.y(data.y);
    arrow.points(ld.points.flat());
    arrow.pointerAtBeginning(ld.startArrowhead !== 'none');
    arrow.pointerAtEnding(ld.endArrowhead !== 'none');
  },
};

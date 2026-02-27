import Konva from 'konva';
import type { ToolMeta } from './types';
import type { CanvasElementData, LinearElementData } from '../schema/types';
import { generateHitColor } from '../schema/defaultValues';

/**
 * Arrow Tool — Konva.Arrow 适配器
 * points 数组表示相对于 (x,y) 的折点列表
 */
export const arrowTool: ToolMeta = {
  id: 'arrow',
  label: '箭头',
  cursor: 'crosshair',
  isDrawingTool: true,

  createElement(id, x, y): CanvasElementData {
    return {
      id, type: 'arrow', hitColor: generateHitColor(),
      x, y, width: 0, height: 0, angle: 0,
      strokeColor: '#000000', backgroundColor: 'transparent', fillStyle: 'solid',
      strokeWidth: 2, strokeStyle: 'solid', roundness: 'sharp', roughness: 0, opacity: 100,
      groupIds: [], isLocked: false, zIndex: Date.now(),
      points: [[0, 0], [0, 0]],
      startArrowhead: 'none', endArrowhead: 'arrow',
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

  onDrawEnd(element, allElements) {
    const el = element as LinearElementData;
    const endX = el.x + el.points[1][0];
    const endY = el.y + el.points[1][1];

    let startBindingId: string | null = null;
    let endBindingId: string | null = null;

    Object.values(allElements).forEach(target => {
      if (target.id === el.id) return;
      if (el.x >= target.x && el.x <= target.x + target.width &&
          el.y >= target.y && el.y <= target.y + target.height) {
        startBindingId = target.id;
      }
      if (endX >= target.x && endX <= target.x + target.width &&
          endY >= target.y && endY <= target.y + target.height) {
        endBindingId = target.id;
      }
    });

    return { startBindingId, endBindingId } as any;
  },

  createKonvaNode(data) {
    const ld = data as LinearElementData;
    return new Konva.Arrow({
      id: data.id,
      x: data.x, y: data.y,
      points: ld.points.flat(),
      pointerLength: 15, pointerWidth: 15,
      pointerAtBeginning: ld.startArrowhead !== 'none',
      pointerAtEnding: ld.endArrowhead !== 'none',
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

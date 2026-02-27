import Konva from 'konva';
import type { ToolMeta } from './types';
import type { CanvasElementData } from '../schema/types';
import type { BaseElementData } from '../schema/types';
import { generateHitColor } from '../schema/defaultValues';

/**
 * FreeDraw Tool — 自由绘制
 * 利用 Konva.Line 逐点追加实现画笔效果
 * 使用 freedraw 这个 ElementType 来标记
 */

/** FreeDraw 元素的扩展数据（存入 CanvasElementData） */
export interface FreeDrawElementData extends BaseElementData {
  type: 'freedraw';
  /** 扁平化点数组 [x1,y1,x2,y2,...] */
  flatPoints: number[];
}

export const freedrawTool: ToolMeta = {
  id: 'freedraw',
  label: '画笔',
  cursor: 'crosshair',
  isDrawingTool: true,

  createElement(id, x, y): CanvasElementData {
    return {
      id, type: 'freedraw' as any, hitColor: generateHitColor(),
      x: 0, y: 0, width: 0, height: 0, angle: 0,
      strokeColor: '#000000', backgroundColor: 'transparent', fillStyle: 'solid',
      strokeWidth: 3, strokeStyle: 'solid', roundness: 'sharp', roughness: 0, opacity: 100,
      groupIds: [], isLocked: false, zIndex: Date.now(),
      flatPoints: [x, y, x, y],
    } as any;
  },

  onDrawMove(element, _startX, _startY, curX, curY) {
    const fd = element as any as FreeDrawElementData;
    return {
      flatPoints: [...fd.flatPoints, curX, curY],
    } as any;
  },

  createKonvaNode(data) {
    const fd = data as any as FreeDrawElementData;
    return new Konva.Line({
      id: data.id,
      points: fd.flatPoints,
      stroke: data.strokeColor,
      strokeWidth: data.strokeWidth,
      lineCap: 'round',
      lineJoin: 'round',
      tension: 0.5,
      globalCompositeOperation: 'source-over',
      // draggable 由 SelectionManager 控制
    });
  },

  updateKonvaNode(node, data) {
    const line = node as Konva.Line;
    const fd = data as any as FreeDrawElementData;
    line.points(fd.flatPoints);
    line.stroke(data.strokeColor);
    line.strokeWidth(data.strokeWidth);
  },
};

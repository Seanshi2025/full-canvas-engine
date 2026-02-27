import type { CanvasElementData, ShapeElementData, LinearElementData } from './types';

// 生成防撞随机色的工具方法
export const generateHitColor = () => {
  return '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
};

export const createDefaultRect = (id: string, x: number, y: number): ShapeElementData => ({
  id, type: 'rectangle', hitColor: generateHitColor(),
  x, y, width: 100, height: 100, angle: 0,
  strokeColor: '#000000', backgroundColor: 'transparent', fillStyle: 'solid',
  strokeWidth: 2, strokeStyle: 'solid', roundness: 'sharp', roughness: 0, opacity: 100,
  groupIds: [], isLocked: false, zIndex: Date.now()
});

export const createDefaultLinear = (id: string, x: number, y: number, type: 'arrow' | 'line'): LinearElementData => ({
  id, type, hitColor: generateHitColor(),
  x, y, width: 0, height: 0, angle: 0,
  strokeColor: '#000000', backgroundColor: 'transparent', fillStyle: 'solid',
  strokeWidth: 2, strokeStyle: 'solid', roundness: 'sharp', roughness: 0, opacity: 100,
  groupIds: [], isLocked: false, zIndex: Date.now(),
  points: [[0, 0], [0, 0]],
  startArrowhead: 'none', endArrowhead: type === 'arrow' ? 'arrow' : 'none',
  startBindingId: null, endBindingId: null
});

export const initialElements: Record<string, CanvasElementData> = {};

import type { ToolMeta } from './types';

/**
 * Select Tool — 选择 + Transformer
 * 非绘制型工具，用于点选/框选/拖拽/缩放/旋转图元
 */
export const selectTool: ToolMeta = {
  id: 'select',
  label: '选择',
  cursor: 'default',
  isDrawingTool: false,
};

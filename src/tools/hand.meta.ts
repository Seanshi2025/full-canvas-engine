import type { ToolMeta } from './types';

/**
 * Hand Tool — 平移画布
 * 非绘制型工具，仅控制 viewport 的 scrollX/scrollY
 */
export const handTool: ToolMeta = {
  id: 'hand',
  label: '抓手',
  cursor: 'grab',
  isDrawingTool: false,
};

/**
 * 工具注册表 — 所有工具元数据的统一导出入口
 * 引擎层在运行时通过 toolId 查找对应的 ToolMeta 实例，
 * 委托其工厂函数和交互钩子来完成图元创建与更新。
 */
import type { ToolMeta } from './types';
import { handTool } from './hand.meta';
import { selectTool } from './select.meta';
import { rectangleTool } from './rectangle.meta';
import { diamondTool } from './diamond.meta';
import { ellipseTool } from './ellipse.meta';
import { arrowTool } from './arrow.meta';
import { lineTool } from './line.meta';
import { freedrawTool } from './freedraw.meta';
import { textTool } from './text.meta';

/** 全量工具列表（工具栏渲染顺序） */
export const allTools: ToolMeta[] = [
  handTool,
  selectTool,
  rectangleTool,
  diamondTool,
  ellipseTool,
  arrowTool,
  lineTool,
  freedrawTool,
  textTool,
];

/** ID → ToolMeta 查找表 */
export const toolRegistry = new Map<string, ToolMeta>(
  allTools.map(t => [t.id, t])
);

/** 按 ID 获取工具元数据 */
export function getToolMeta(id: string): ToolMeta | undefined {
  return toolRegistry.get(id);
}

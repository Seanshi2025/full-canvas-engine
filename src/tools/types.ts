import type Konva from 'konva';
import type { CanvasElementData } from '../schema/types';

/**
 * ToolMeta — 单工具元数据接口
 * 每个工具栏按钮对应一个 ToolMeta 实例，定义了该工具的
 * 身份信息、工厂函数、和交互生命周期钩子。
 */
export interface ToolMeta {
  /** 工具唯一标识，对应 ActiveTool 类型 */
  id: string;

  /** 工具栏显示标签 */
  label: string;

  /** 光标样式 (CSS cursor) */
  cursor: string;

  /** 是否为绘制型工具（false = hand/select 这类非绘制工具） */
  isDrawingTool: boolean;

  /**
   * 创建图元的工厂函数
   * @param id  自动生成的唯一 ID
   * @param x   画布坐标 X
   * @param y   画布坐标 Y
   * @returns 要插入 store 的元素数据，如果该工具不创建图元则返回 null
   */
  createElement?: (id: string, x: number, y: number) => CanvasElementData;

  /**
   * 绘制过程中更新逻辑
   * @param element 当前绘制中的元素
   * @param startX/startY 起始点
   * @param currentX/currentY 当前鼠标位置 (画布坐标)
   * @returns 需要 patch 回 store 的属性
   */
  onDrawMove?: (
    element: CanvasElementData,
    startX: number, startY: number,
    currentX: number, currentY: number
  ) => Partial<CanvasElementData>;

  /**
   * 绘制结束回调 (可选)
   * @param element 最终元素
   * @param allElements 当前全量元素（用于 binding 检测等）
   */
  onDrawEnd?: (
    element: CanvasElementData,
    allElements: Record<string, CanvasElementData>
  ) => Partial<CanvasElementData> | null;

  /**
   * 为 Konva 创建对应的 Shape 节点
   * @param data 元素数据
   * @returns Konva 节点
   */
  createKonvaNode?: (data: CanvasElementData) => Konva.Shape | Konva.Group;

  /**
   * 热更新已有的 Konva 节点属性
   * @param node 已存在的节点
   * @param data 最新的元素数据
   */
  updateKonvaNode?: (node: Konva.Shape | Konva.Group, data: CanvasElementData) => void;
}

import Konva from 'konva';
import type { CanvasElementData } from '../schema/types';
import { getToolMeta } from '../tools';

/**
 * ShapeRenderer — 数据驱动的 Konva 节点渲染器
 * 通过 ToolMeta 的 createKonvaNode / updateKonvaNode 适配器，
 * 将 store 中的 JSON Schema 映射到 Konva 节点。
 */
export class ShapeRenderer {
  private layer: Konva.Layer;
  private nodeMap = new Map<string, Konva.Shape | Konva.Group>();

  constructor(layer: Konva.Layer) {
    this.layer = layer;
  }

  public render(elements: Record<string, CanvasElementData>) {
    // 处理删除的元素
    const currentIds = new Set(Object.keys(elements));
    for (const [id, node] of this.nodeMap) {
      if (!currentIds.has(id)) {
        node.destroy();
        this.nodeMap.delete(id);
      }
    }

    // 创建或更新
    Object.values(elements).forEach((data) => {
      let node = this.nodeMap.get(data.id);
      const toolMeta = getToolMeta(data.type);

      if (!node) {
        // 创建新节点 — 委托给 ToolMeta
        if (toolMeta?.createKonvaNode) {
          node = toolMeta.createKonvaNode(data);
        } else {
          // 兜底：未知类型用红色方块标记
          node = new Konva.Rect({
            id: data.id, x: data.x, y: data.y,
            width: 50, height: 50, fill: 'red',
          });
        }
        this.applyBaseStyle(node as Konva.Shape, data);
        this.nodeMap.set(data.id, node);
        this.layer.add(node);
      } else {
        // 热更新 — 委托给 ToolMeta
        if (toolMeta?.updateKonvaNode) {
          toolMeta.updateKonvaNode(node, data);
        }
        this.applyBaseStyle(node as Konva.Shape, data);
      }
    });
  }

  public getNodeById(id: string) {
    return this.nodeMap.get(id);
  }

  private applyBaseStyle(node: Konva.Shape, data: CanvasElementData) {
    node.fill(data.backgroundColor !== 'transparent' ? data.backgroundColor : undefined);
    node.stroke(data.strokeColor);
    node.strokeWidth(data.strokeWidth);
    node.opacity(data.opacity / 100);
    node.rotation(data.angle * (180 / Math.PI));

    // 虚线/点线转化
    if (data.strokeStyle === 'dashed') node.dash([data.strokeWidth * 3, data.strokeWidth * 3]);
    else if (data.strokeStyle === 'dotted') node.dash([data.strokeWidth, data.strokeWidth * 2]);
    else node.dash([]);

    node.draggable(false);
  }
}

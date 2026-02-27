import Konva from 'konva';
import { canvasStore } from '../store';
import type { ShapeRenderer } from './ShapeRenderer';
import type { LinearElementData } from '../schema/types';

/**
 * SelectionManager — 处理命中测试、高亮反馈、Transformer
 * 使用 Konva 原生 Transformer + 拖拽事件
 */
export class SelectionManager {
  private stage: Konva.Stage;
  private transformer: Konva.Transformer;
  private shapeRenderer: ShapeRenderer;

  constructor(stage: Konva.Stage, layer: Konva.Layer, shapeRenderer: ShapeRenderer) {
    this.stage = stage;
    this.shapeRenderer = shapeRenderer;

    this.transformer = new Konva.Transformer({
      nodes: [],
      padding: 5,
      borderDash: [5, 5],
      borderStroke: '#1c7ed6',
      anchorStroke: '#1c7ed6',
      anchorFill: '#fff',
      anchorSize: 10,
      rotationSnaps: [0, 90, 180, 270],
    });

    layer.add(this.transformer);
    this.setupListeners();
  }

  public syncSelection(selectedIds: string[]) {
    const selectedSet = new Set(selectedIds);

    // 先把所有节点设为不可拖拽
    // 再把选中的设为可拖拽
    const nodes = selectedIds
      .map(id => this.shapeRenderer.getNodeById(id))
      .filter(Boolean) as Konva.Node[];

    // 取消之前选中节点的 draggable
    this.transformer.nodes().forEach(node => {
      if (!selectedSet.has(node.id())) {
        node.draggable(false);
      }
    });

    // 新选中的节点启用 draggable（不改变 z 层级）
    nodes.forEach(node => {
      node.draggable(true);
    });

    this.transformer.nodes(nodes);
    this.transformer.moveToTop(); // Transformer 始终最顶层
    this.transformer.getLayer()?.batchDraw();
  }

  private setupListeners() {
    // 点击选择
    this.stage.on('click tap', (e) => {
      const activeTool = canvasStore.getState().appState.activeTool;
      if (activeTool !== 'select') return;

      if (e.target === this.stage) {
        canvasStore.getState().selectElement(null);
        return;
      }

      const id = e.target.id();
      if (id) {
        canvasStore.getState().selectElement(id, e.evt.shiftKey);
      }
    });

    // 拖拽实时 → 更新绑定箭头
    this.stage.on('dragmove', (e) => {
      if (e.target === this.stage) return;
      if (e.target.name() === '_anchor' || e.target.parent?.className === 'Transformer') return;
      this.updateBoundArrows(e.target);
    });

    // 拖拽结束 → 同步位置回 store
    this.stage.on('dragend', (e) => {
      const activeTool = canvasStore.getState().appState.activeTool;
      if (activeTool !== 'select') return;
      if (e.target.name() === '_anchor' || e.target.parent?.className === 'Transformer') return;

      const id = e.target.id();
      if (id && e.target !== this.stage) {
        canvasStore.getState().updateElementProps(id, {
          x: e.target.x(),
          y: e.target.y(),
          angle: e.target.rotation() * (Math.PI / 180),
        });
      }
      this.updateBoundArrows(e.target);
    });

    // Transformer 变形结束
    this.transformer.on('transformend', () => {
      this.transformer.nodes().forEach(node => {
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();
        const id = node.id();

        node.scaleX(1);
        node.scaleY(1);

        const element = canvasStore.getState().elements[id];
        if (!element) return;

        // 箭头/线条：将 scale 转化为 points 坐标变换
        if (element.type === 'arrow' || element.type === 'line') {
          const ld = element as any;
          const scaledPoints = ld.points.map((pt: number[]) => [pt[0] * scaleX, pt[1] * scaleY]);
          canvasStore.getState().updateElementProps(id, {
            x: node.x(),
            y: node.y(),
            points: scaledPoints,
            width: Math.abs(scaledPoints[1]?.[0] || 0),
            height: Math.abs(scaledPoints[1]?.[1] || 0),
            angle: node.rotation() * (Math.PI / 180),
          } as any);
        } else {
          canvasStore.getState().updateElementProps(id, {
            x: node.x(),
            y: node.y(),
            width: Math.max(5, node.width() * scaleX),
            height: Math.max(5, node.height() * scaleY),
            angle: node.rotation() * (Math.PI / 180),
          });
        }

        this.updateBoundArrows(node);
      });
    });
  }

  /** 更新绑定到目标节点的箭头/线条 */
  private updateBoundArrows(targetNode: Konva.Node) {
    const id = targetNode.id();
    if (!id) return;

    const elements = canvasStore.getState().elements;
    const width = targetNode.width() * targetNode.scaleX();
    const height = targetNode.height() * targetNode.scaleY();
    const centerX = targetNode.x() + width / 2;
    const centerY = targetNode.y() + height / 2;

    Object.values(elements).forEach(el => {
      if (el.type !== 'arrow' && el.type !== 'line') return;
      const linearEl = el as LinearElementData;
      let changed = false;
      let newX = linearEl.x;
      let newY = linearEl.y;
      let endPtX = linearEl.x + linearEl.points[1][0];
      let endPtY = linearEl.y + linearEl.points[1][1];

      if (linearEl.startBindingId === id) {
        newX = centerX;
        newY = centerY;
        changed = true;
      }
      if (linearEl.endBindingId === id) {
        endPtX = centerX;
        endPtY = centerY;
        changed = true;
      }
      if (changed) {
        canvasStore.getState().updateElementProps(linearEl.id, {
          x: newX,
          y: newY,
          points: [[0, 0], [endPtX - newX, endPtY - newY]],
          width: Math.abs(endPtX - newX),
          height: Math.abs(endPtY - newY),
        } as any);
      }
    });
  }
}

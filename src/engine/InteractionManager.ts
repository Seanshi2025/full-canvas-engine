import Konva from 'konva';
import { canvasStore } from '../store';
import { getToolMeta } from '../tools';

/**
 * InteractionManager — 统一交互中枢
 * 读取当前 activeTool，委托对应 ToolMeta 的钩子来处理绘制交互。
 * 同时处理 Hand Tool 的鼠标拖拽平移。
 */
export class InteractionManager {
  private stage: Konva.Stage;
  private isDrawing = false;
  private drawStartX = 0;
  private drawStartY = 0;
  private currentDrawId: string | null = null;

  // Hand/pan 状态
  private isPanning = false;
  private lastPanPos = { x: 0, y: 0 };

  constructor(stage: Konva.Stage) {
    this.stage = stage;
    this.setupInteraction();
  }

  /** 获取相对于画布的鼠标坐标（考虑缩放和偏移） */
  private getRelativePointerPosition(): { x: number; y: number } {
    const transform = this.stage.getAbsoluteTransform().copy().invert();
    const pos = this.stage.getPointerPosition()!;
    return transform.point(pos);
  }

  private setupInteraction() {
    this.stage.on('mousedown', (e) => {
      const activeTool = canvasStore.getState().appState.activeTool;
      const toolMeta = getToolMeta(activeTool);

      // Hand tool 或中键 → 平移
      if (activeTool === 'hand' || e.evt.button === 1) {
        this.isPanning = true;
        this.lastPanPos = { x: e.evt.clientX, y: e.evt.clientY };
        this.stage.container().style.cursor = 'grabbing';
        return;
      }

      // 非绘制型工具 (select) 不处理
      if (!toolMeta?.isDrawingTool) return;

      // 开始绘制
      this.isDrawing = true;
      const pos = this.getRelativePointerPosition();
      this.drawStartX = pos.x;
      this.drawStartY = pos.y;
      this.currentDrawId = 'el_' + Date.now();

      // 委托 ToolMeta 创建元素
      if (toolMeta.createElement) {
        const newElement = toolMeta.createElement(this.currentDrawId, pos.x, pos.y);
        canvasStore.getState().addElement(newElement);
        canvasStore.getState().selectElement(newElement.id);
      }
    });

    this.stage.on('mousemove', (e) => {
      // 平移处理
      if (this.isPanning) {
        const dx = e.evt.clientX - this.lastPanPos.x;
        const dy = e.evt.clientY - this.lastPanPos.y;
        this.lastPanPos = { x: e.evt.clientX, y: e.evt.clientY };
        const state = canvasStore.getState();
        state.setScroll(state.appState.scrollX + dx, state.appState.scrollY + dy);
        return;
      }

      // 绘制更新
      if (!this.isDrawing || !this.currentDrawId) return;

      const pos = this.getRelativePointerPosition();
      const state = canvasStore.getState();
      const element = state.elements[this.currentDrawId];
      if (!element) return;

      const toolMeta = getToolMeta(element.type);
      if (toolMeta?.onDrawMove) {
        const patch = toolMeta.onDrawMove(
          element,
          this.drawStartX, this.drawStartY,
          pos.x, pos.y
        );
        state.updateElementProps(this.currentDrawId, patch);
      }
    });

    this.stage.on('mouseup', () => {
      // 结束平移
      if (this.isPanning) {
        this.isPanning = false;
        const activeTool = canvasStore.getState().appState.activeTool;
        this.stage.container().style.cursor = activeTool === 'hand' ? 'grab' : 'default';
        return;
      }

      // 结束绘制
      if (this.isDrawing && this.currentDrawId) {
        const state = canvasStore.getState();
        const element = state.elements[this.currentDrawId];

        if (element) {
          const toolMeta = getToolMeta(element.type);
          if (toolMeta?.onDrawEnd) {
            const patch = toolMeta.onDrawEnd(element, state.elements);
            if (patch) {
              state.updateElementProps(this.currentDrawId, patch);
            }
          }
        }

        this.isDrawing = false;
        this.currentDrawId = null;
        state.setActiveTool('select');
      }
    });
  }
}

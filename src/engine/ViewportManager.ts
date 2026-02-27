import Konva from 'konva';
import { canvasStore } from '../store';

/**
 * ViewportManager — 无限画布的缩放与平移
 * 处理滚轮缩放(Ctrl+wheel)、触控板平移(wheel)
 * 以及 Hand Tool 的鼠标拖拽平移
 */
export class ViewportManager {
  private stage: Konva.Stage;

  constructor(stage: Konva.Stage) {
    this.stage = stage;
    this.setupWheelEvents();
  }

  private setupWheelEvents() {
    this.stage.on('wheel', (e) => {
      e.evt.preventDefault();

      const isZooming = e.evt.ctrlKey || e.evt.metaKey;

      if (isZooming) {
        // 以鼠标为中心缩放
        const oldScale = canvasStore.getState().appState.zoom;
        const pointer = this.stage.getPointerPosition()!;
        const direction = e.evt.deltaY > 0 ? -1 : 1;
        const factor = 1.05;
        const newScale = direction > 0 ? oldScale * factor : oldScale / factor;
        const boundedScale = Math.max(0.1, Math.min(10, newScale));

        const mousePointTo = {
          x: (pointer.x - this.stage.x()) / oldScale,
          y: (pointer.y - this.stage.y()) / oldScale,
        };
        const newPos = {
          x: pointer.x - mousePointTo.x * boundedScale,
          y: pointer.y - mousePointTo.y * boundedScale,
        };

        canvasStore.getState().setZoom(boundedScale);
        canvasStore.getState().setScroll(newPos.x, newPos.y);
      } else {
        // 触控板平移
        const scrollX = canvasStore.getState().appState.scrollX - e.evt.deltaX;
        const scrollY = canvasStore.getState().appState.scrollY - e.evt.deltaY;
        canvasStore.getState().setScroll(scrollX, scrollY);
      }
    });
  }

  /** 同步 store 中的视口状态到 Konva Stage */
  public syncViewport(zoom: number, scrollX: number, scrollY: number) {
    this.stage.scale({ x: zoom, y: zoom });
    this.stage.position({ x: scrollX, y: scrollY });
    this.stage.batchDraw();
  }
}

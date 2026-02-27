import Konva from 'konva';
import { canvasStore } from '../store';
import { ShapeRenderer } from './ShapeRenderer';
import { SelectionManager } from './SelectionManager';
import { InteractionManager } from './InteractionManager';
import { ViewportManager } from './ViewportManager';

/**
 * EngineFacade — 引擎总控
 * 初始化 Konva Stage/Layer，装配子模块，订阅 Zustand 状态变更。
 */
export class EngineFacade {
  private stage: Konva.Stage;
  private layer: Konva.Layer;
  private shapeRenderer: ShapeRenderer;
  private selectionManager: SelectionManager;
  private viewportManager: ViewportManager;
  private unsubscribe: () => void;

  constructor(container: HTMLDivElement) {
    this.stage = new Konva.Stage({
      container,
      width: container.offsetWidth,
      height: container.offsetHeight,
    });
    this.layer = new Konva.Layer();
    this.stage.add(this.layer);

    // 装配子模块
    this.shapeRenderer = new ShapeRenderer(this.layer);
    this.selectionManager = new SelectionManager(this.stage, this.layer, this.shapeRenderer);
    this.viewportManager = new ViewportManager(this.stage);
    new InteractionManager(this.stage);

    // 订阅 Zustand 状态变更
    let prevState = canvasStore.getState();
    this.unsubscribe = canvasStore.subscribe((state) => {
      // 图元变更 → 重新渲染
      if (state.elements !== prevState.elements) {
        this.shapeRenderer.render(state.elements);
      }

      // 选中态变更 → 同步 Transformer
      if (state.appState.selectedElementIds !== prevState.appState.selectedElementIds) {
        this.selectionManager.syncSelection(state.appState.selectedElementIds);
      }

      // 视口变更 → 同步 Stage
      if (state.appState.zoom !== prevState.appState.zoom ||
          state.appState.scrollX !== prevState.appState.scrollX ||
          state.appState.scrollY !== prevState.appState.scrollY) {
        this.viewportManager.syncViewport(
          state.appState.zoom, state.appState.scrollX, state.appState.scrollY
        );
      }

      // 光标变更
      if (state.appState.activeTool !== prevState.appState.activeTool) {
        const cursor = state.appState.activeTool === 'hand' ? 'grab' : 
                       state.appState.activeTool === 'select' ? 'default' : 
                       state.appState.activeTool === 'text' ? 'text' : 'crosshair';
        this.stage.container().style.cursor = cursor;
      }

      prevState = state;
    });

    // 首屏渲染
    this.shapeRenderer.render(canvasStore.getState().elements);
  }

  public destroy() {
    this.unsubscribe();
    this.stage.destroy();
  }
}

import Konva from 'konva';
import { canvasStore } from '../store';
import { createDefaultRect, createDefaultLinear } from '../schema/defaultValues';

/**
 * EventManager 交互集线器
 * 处理底层原生事件：例如触摸板缩放、拖拽平移、以及截获画笔绘制模式。
 */
export class EventManager {
  private stage: Konva.Stage;
  // 临时存储绘制状态
  private isDrawing = false;
  private currentDrawId: string | null = null;
  private drawStartX = 0;
  private drawStartY = 0;

  constructor(stage: Konva.Stage) {
    this.stage = stage;
    this.setupInfiniteCanvas();
    this.setupDrawHooks();
  }

  private setupInfiniteCanvas() {
    this.stage.on('wheel', (e) => {
      e.evt.preventDefault();
      
      const oldScale = this.stage.scaleX();
      const pointer = this.stage.getPointerPosition();
      if (!pointer) return;

      const mousePointTo = {
        x: (pointer.x - this.stage.x()) / oldScale,
        y: (pointer.y - this.stage.y()) / oldScale,
      };

      let direction = e.evt.deltaY > 0 ? -1 : 1;
      
      // 按住 Ctrl 则缩放，否则平移
      if (e.evt.ctrlKey || e.evt.metaKey) {
        const scaleBy = 1.05;
        const newScale = direction > 0 ? oldScale * scaleBy : oldScale / scaleBy;
        const boundedScale = Math.max(0.1, Math.min(newScale, 10)); 
        
        this.stage.scale({ x: boundedScale, y: boundedScale });

        const newPos = {
          x: pointer.x - mousePointTo.x * boundedScale,
          y: pointer.y - mousePointTo.y * boundedScale,
        };
        this.stage.position(newPos);
        
        // 分发到 Store 供 Background 和 ZoomController 使用
        canvasStore.getState().setZoom(boundedScale);
        canvasStore.getState().setScroll(newPos.x, newPos.y);
      } else {
        const newPos = {
          x: this.stage.x() - e.evt.deltaX,
          y: this.stage.y() - e.evt.deltaY,
        };
        this.stage.position(newPos);
        canvasStore.getState().setScroll(newPos.x, newPos.y);
      }
    });

    // 支持按住空格拖动画布 (平移游标状态机由外层 React 或 CSS 注入 cursor)
  }

  private setupDrawHooks() {
    let isPanning = false;
    let lastPanPos = { x: 0, y: 0 };

    this.stage.on('mousedown', (e) => {
       const activeTool = canvasStore.getState().appState.activeTool;
       // 盘移画布逻辑 (Hand Tool 或 空格键，由于没有监听键盘事件，这里处理 hand tool 以及鼠标中键)
       if (activeTool === 'hand' || e.evt.button === 1) {
         isPanning = true;
         lastPanPos = { x: e.evt.clientX, y: e.evt.clientY };
         return;
       }

       if (activeTool === 'select') return;

       // 开启绘制模式
       this.isDrawing = true;
       const pos = this.getRelativePointerPosition();
       this.drawStartX = pos.x;
       this.drawStartY = pos.y;
       this.currentDrawId = 'auto_' + Date.now();

       // 根据类型生成占位符
       if (activeTool === 'arrow' || activeTool === 'line') {
         const newLinear = createDefaultLinear(this.currentDrawId, this.drawStartX, this.drawStartY, activeTool);
         canvasStore.getState().addElement(newLinear);
         canvasStore.getState().selectElement(newLinear.id);
       } else {
         const newRect = createDefaultRect(this.currentDrawId, this.drawStartX, this.drawStartY);
         if (activeTool === 'diamond' || activeTool === 'ellipse') {
             newRect.type = activeTool as any;
         }
         canvasStore.getState().addElement(newRect);
         canvasStore.getState().selectElement(newRect.id);
       }
    });

    this.stage.on('mousemove', (e) => {
       if (isPanning) {
         const dx = e.evt.clientX - lastPanPos.x;
         const dy = e.evt.clientY - lastPanPos.y;
         lastPanPos = { x: e.evt.clientX, y: e.evt.clientY };
         
         const newScrollX = canvasStore.getState().appState.scrollX + dx;
         const newScrollY = canvasStore.getState().appState.scrollY + dy;
         canvasStore.getState().setScroll(newScrollX, newScrollY);
         return;
       }

       if (!this.isDrawing || !this.currentDrawId) return;

       const pos = this.getRelativePointerPosition();
       const element = canvasStore.getState().elements[this.currentDrawId];
       
       if (element && (element.type === 'arrow' || element.type === 'line')) {
           // 对于线条，起点固定为 (0,0)，终点为当前鼠标减去起点
           const dx = pos.x - this.drawStartX;
           const dy = pos.y - this.drawStartY;
           canvasStore.getState().updateElementProps(this.currentDrawId, {
               points: [[0, 0], [dx, dy]],
               width: Math.abs(dx),
               height: Math.abs(dy)
           } as any);
       } else {
           // 原有矩形类逻辑
           const w = pos.x - this.drawStartX;
           const h = pos.y - this.drawStartY;
           canvasStore.getState().updateElementProps(this.currentDrawId, {
               width: Math.abs(w),
               height: Math.abs(h),
               x: Math.min(pos.x, this.drawStartX),
               y: Math.min(pos.y, this.drawStartY)
           });
       }
    });

    this.stage.on('mouseup', () => {
       isPanning = false;

       if (this.isDrawing) {
         this.isDrawing = false;
         
         // 连线吸附逻辑
         if (this.currentDrawId) {
             const state = canvasStore.getState();
             const el = state.elements[this.currentDrawId];
             if (el && (el.type === 'arrow' || el.type === 'line')) {
                 const linearEl = el as any;
                 const startX = linearEl.x;
                 const startY = linearEl.y;
                 const points = linearEl.points;
                 const endX = startX + points[1][0];
                 const endY = startY + points[1][1];

                 // 查看是否可以绑定到某个图形
                 let startBindingId = null;
                 let endBindingId = null;

                 Object.values(state.elements).forEach(target => {
                     if (target.id === this.currentDrawId) return;
                     // 简单矩形包围盒判定
                     if (startX >= target.x && startX <= target.x + target.width &&
                         startY >= target.y && startY <= target.y + target.height) {
                         startBindingId = target.id;
                     }
                     if (endX >= target.x && endX <= target.x + target.width &&
                         endY >= target.y && endY <= target.y + target.height) {
                         endBindingId = target.id;
                     }
                 });

                 canvasStore.getState().updateElementProps(this.currentDrawId, {
                     startBindingId,
                     endBindingId
                 } as any);
             }
         }
         
         this.currentDrawId = null;
         // 创造完毕，强制切回 select 模式
         canvasStore.getState().setActiveTool('select');
       }
    });
  }

  // 计算应用了画布 Zoom 后的绝对内部世界坐标
  private getRelativePointerPosition() {
    const pointerPosition = this.stage.getPointerPosition();
    const stageAttrs = this.stage.attrs;
    const x = pointerPosition!.x - (stageAttrs.x || 0);
    const y = pointerPosition!.y - (stageAttrs.y || 0);
    const scale = stageAttrs.scaleX || 1;
    
    return {
      x: x / scale,
      y: y / scale
    };
  }
}

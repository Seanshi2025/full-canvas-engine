import { useEffect, useRef } from 'react';
import { MousePointer2, Square, Circle, Type, Pointer, Minus, Pen, Hand, Trash2 } from 'lucide-react';
import { useCanvasStore } from './store';
import { EngineFacade } from './engine';

// ==========================================
// 子组件：顶侧工具栏
// ==========================================
const TopToolbar = () => {
  const activeTool = useCanvasStore(state => state.appState.activeTool);
  const setActiveTool = useCanvasStore(state => state.setActiveTool);
  const clearAll = useCanvasStore(state => state.clearAll);

  const tools = [
    { id: 'hand', icon: <Hand size={18} /> },
    { id: 'select', icon: <Pointer size={18} /> },
    { id: 'rectangle', icon: <Square size={18} /> },
    { id: 'diamond', icon: <Square size={18} style={{transform: "rotate(45deg)"}} /> }, // 用旋转方块假装菱形图标
    { id: 'ellipse', icon: <Circle size={18} /> },
    { id: 'arrow', icon: <MousePointer2 size={18} /> },
    { id: 'line', icon: <Minus size={18} /> },
    { id: 'freedraw', icon: <Pen size={18} /> },
    { id: 'text', icon: <Type size={18} /> },
  ] as const;

  return (
    <div className="top-toolbar">
      {tools.map(t => (
        <button 
          key={t.id}
          className={`tool-btn ${activeTool === t.id ? 'active' : ''}`}
          onClick={() => setActiveTool(t.id as any)}
          title={t.id}
        >
          {t.icon}
        </button>
      ))}
      <div className="toolbar-divider" />
      <button className="tool-btn clear-btn" onClick={clearAll} title="清空画布">
        <Trash2 size={18} />
      </button>
    </div>
  );
};

// ==========================================
// 子组件：左下角缩放与视口控制
// ==========================================
const ZoomController = () => {
  const zoom = useCanvasStore(state => state.appState.zoom);
  const setZoom = useCanvasStore(state => state.setZoom);

  return (
    <div className="zoom-controller">
      <button onClick={() => setZoom(Math.max(0.1, zoom - 0.1))}>-</button>
      <span>{Math.round(zoom * 100)}%</span>
      <button onClick={() => setZoom(Math.min(10, zoom + 0.1))}>+</button>
    </div>
  );
};

// ==========================================
// 子组件：右侧精细属性编辑面板 (Property Panel)
// ==========================================
const PropertiesPanel = () => {
  const selectedIds = useCanvasStore(state => state.appState.selectedElementIds);
  const elements = useCanvasStore(state => state.elements);
  const updateElementProp = useCanvasStore(state => state.updateElementProp);
  const updateElementProps = useCanvasStore(state => state.updateElementProps);

  if (selectedIds.length !== 1) return null; // 只演示单选编辑
  
  const el = elements[selectedIds[0]];
  if (!el) return null;

  const colors = ['transparent', '#fa5252', '#40c057', '#228be6', '#f59f00', '#1e1e1e', '#e9ecef', '#ffc9c9'];

  return (
    <div className="properties-panel">
      <h3>编辑属性 (Zustand 驱动)</h3>
      
      <div className="prop-group">
        <label>描边</label>
        <div className="color-picker-row">
          {colors.filter(c => c !== 'transparent').map(c => (
            <div key={c} className={`color-box ${el.strokeColor === c ? 'active' : ''}`} style={{backgroundColor: c}} onClick={() => updateElementProp(el.id, 'strokeColor', c)} />
          ))}
        </div>
      </div>

      <div className="prop-group">
        <label>背景</label>
        <div className="color-picker-row">
          {colors.map(c => (
            <div key={c} className={`color-box ${el.backgroundColor === c ? 'active' : ''}`} style={{backgroundColor: c !== 'transparent' ? c : '#fff', backgroundImage: c === 'transparent' ? 'repeating-linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 75%, #ccc 75%, #ccc), repeating-linear-gradient(45deg, #ccc 25%, #fff 25%, #fff 75%, #ccc 75%, #ccc)' : '', backgroundSize: '10px 10px'}} onClick={() => updateElementProp(el.id, 'backgroundColor', c)} />
          ))}
        </div>
      </div>

      <div className="prop-group">
        <label>描边样式</label>
        <div className="btn-row">
          <button className={el.strokeStyle === 'solid' ? 'active' : ''} onClick={() => updateElementProp(el.id, 'strokeStyle', 'solid')}>实线</button>
          <button className={el.strokeStyle === 'dashed' ? 'active' : ''} onClick={() => updateElementProp(el.id, 'strokeStyle', 'dashed')}>虚线</button>
          <button className={el.strokeStyle === 'dotted' ? 'active' : ''} onClick={() => updateElementProp(el.id, 'strokeStyle', 'dotted')}>点线</button>
        </div>
      </div>

      {(el.type === 'rectangle' || el.type === 'diamond' || el.type === 'ellipse') && (
      <div className="prop-group">
        <label>圆角</label>
        <div className="btn-row">
          <button className={el.roundness === 'sharp' ? 'active' : ''} onClick={() => updateElementProp(el.id, 'roundness', 'sharp')}>直角</button>
          <button className={el.roundness === 'round' ? 'active' : ''} onClick={() => updateElementProp(el.id, 'roundness', 'round')}>圆角</button>
        </div>
      </div>
      )}

      <div className="prop-group">
        <label>透明度</label>
        <input type="range" min="0" max="100" value={el.opacity} onChange={(e) => updateElementProp(el.id, 'opacity', parseInt(e.target.value))} />
      </div>

      {(el.type === 'arrow' || el.type === 'line') && (
        <div className="prop-group">
          <label>端点配置</label>
          <div className="btn-row">
            <button className={(el as any).startArrowhead === 'arrow' ? 'active' : ''} onClick={() => updateElementProps(el.id, { startArrowhead: (el as any).startArrowhead === 'arrow' ? 'none' : 'arrow' } as any)}>起点箭头</button>
            <button className={(el as any).endArrowhead === 'arrow' ? 'active' : ''} onClick={() => updateElementProps(el.id, { endArrowhead: (el as any).endArrowhead === 'arrow' ? 'none' : 'arrow' } as any)}>终点箭头</button>
          </div>
        </div>
      )}

      <hr />
      <div className="prop-group">
        <label>底层防撞色值验证 (Hit Color)</label>
        <div style={{display:'flex', alignItems:'center', gap: '8px', marginTop: '4px'}}>
            <div style={{width: 24, height: 24, borderRadius: 4, backgroundColor: el.hitColor}}></div>
            <code style={{background:'#f1f3f5', padding: '4px 8px', borderRadius: 4}}>{el.hitColor}</code>
        </div>
      </div>
    </div>
  );
};

const DotGridBackground = () => {
  const zoom = useCanvasStore(state => state.appState.zoom);
  const scrollX = useCanvasStore(state => state.appState.scrollX);
  const scrollY = useCanvasStore(state => state.appState.scrollY);

  // Excalidraw 经典的无限点阵背景算法映射
  const gap = 20 * zoom;
  const offsetX = scrollX % gap;
  const offsetY = scrollY % gap;

  // 使用 SVG/CSS radial-gradient 绘制点阵，这是最省性能的无限画板做法
  return (
    <div 
      className="dot-grid"
      style={{
        backgroundPosition: `${offsetX}px ${offsetY}px`,
        backgroundSize: `${gap}px ${gap}px`
      }}
    />
  );
}

// ==========================================
// 主应用挂载
// ==========================================
export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<EngineFacade | null>(null);

  useEffect(() => {
    if (containerRef.current && !engineRef.current) {
      // 实例化底层渲染黑盒，完全脱离 React 的 VDOM 更新链路
      engineRef.current = new EngineFacade(containerRef.current);
    }
    return () => {
      if (engineRef.current) {
        engineRef.current.destroy();
        engineRef.current = null;
      }
    };
  }, []);

  return (
    <div className="app-container">
      {/* 沉浸式背景底层 */}
      <DotGridBackground />

      {/* 纯透明的挂载点，Konva 会在这里生成 <canvas> */}
      <div id="canvas-workspace" ref={containerRef} />

      {/* 悬浮的应用 UI 工具层 (React 接管区) */}
      <TopToolbar />
      <ZoomController />
      <PropertiesPanel />
    </div>
  );
}

import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import type { CanvasElementData, AppStateData, ActiveTool } from './schema/types';
import { initialElements } from './schema/defaultValues';

// ==========================================
// Zustand Store 构建 (纯状态管理层)
// ==========================================

export interface CanvasState {
  elements: Record<string, CanvasElementData>;
  appState: AppStateData;

  // Actions - Elements
  updateElementProp: <K extends keyof CanvasElementData>(
    id: string, prop: K, value: CanvasElementData[K]
  ) => void;
  updateElementProps: (id: string, props: Partial<CanvasElementData>) => void;
  addElement: (el: CanvasElementData) => void;
  clearAll: () => void;
  
  // Actions - AppState
  setActiveTool: (tool: ActiveTool) => void;
  setZoom: (zoom: number) => void;
  setScroll: (x: number, y: number) => void;
  selectElement: (id: string | null, multi?: boolean) => void;
  setHoverElement: (id: string | null) => void;
}

const defaultAppState: AppStateData = {
  activeTool: 'select',
  zoom: 1,
  scrollX: 0,
  scrollY: 0,
  selectedElementIds: [],
  hoveredElementId: null,
};

// 【极度核心】Store 实例
export const canvasStore = createStore<CanvasState>((set) => ({
  elements: initialElements,
  appState: defaultAppState,
  
  updateElementProp: (id, prop, value) => set((state) => {
    const el = state.elements[id];
    if (!el) return state;
    return { elements: { ...state.elements, [id]: { ...el, [prop]: value } as any } };
  }),

  updateElementProps: (id, props) => set((state) => {
    const el = state.elements[id];
    if (!el) return state;
    return { elements: { ...state.elements, [id]: { ...el, ...props } as any } };
  }),

  addElement: (el) => set((state) => ({
    elements: { ...state.elements, [el.id]: el }
  })),

  clearAll: () => set((state) => ({
    elements: {},
    appState: { ...state.appState, selectedElementIds: [], hoveredElementId: null }
  })),

  setActiveTool: (tool) => set((state) => ({ 
    appState: { ...state.appState, activeTool: tool } 
  })),

  setZoom: (zoom) => set((state) => ({ 
    appState: { ...state.appState, zoom } 
  })),

  setScroll: (x, y) => set((state) => ({ 
    appState: { ...state.appState, scrollX: x, scrollY: y } 
  })),

  selectElement: (id, multi) => set((state) => {
    if (!id) return { appState: { ...state.appState, selectedElementIds: [] } };
    const current = state.appState.selectedElementIds;
    return { 
      appState: { 
        ...state.appState, 
        selectedElementIds: multi ? [...current, id] : [id] 
      } 
    };
  }),

  setHoverElement: (id) => set((state) => ({
    appState: { ...state.appState, hoveredElementId: id }
  }))
}));

// react hooks
export function useCanvasStore<T>(selector: (state: CanvasState) => T): T {
  return useStore(canvasStore, selector);
}

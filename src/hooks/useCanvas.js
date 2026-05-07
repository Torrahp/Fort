import { useState, useRef, useCallback } from "react";

export function useCanvas() {
  const [elements, setElements] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [activeTool, setActiveTool] = useState("select");
  const dragState = useRef(null); // { id, startX, startY, origX, origY }

  const selectedElement = elements.find((el) => el.id === selectedId) ?? null;

  // ── Add element at position ───────────────────────────────────────────────
  const addElement = useCallback((type, x, y) => {
    const id = `${type}-${Date.now()}`;
    const defaults = {
      textbox: { width: 200, height: 60, content: "Text", style: { fontSize: 14, color: "#1a1a1a", fontFamily: "Inter", fontWeight: "400", bgColor: "#ffffff", borderColor: "#d1d5db", borderWidth: 1, borderRadius: 4 } },
      arrow:   { width: 120, height: 2,  content: "",     style: { color: "#1a1a1a", strokeWidth: 2 } },
      image:   { width: 160, height: 120, content: "",    style: {} },
      shape:   { width: 100, height: 100, content: "",    style: { bgColor: "#e0f2fe", borderColor: "#3b82f6", borderWidth: 1, borderRadius: 0 } },
    };
    const el = { id, type, x, y, ...defaults[type] };
    setElements((prev) => [...prev, el]);
    setSelectedId(id);
    setActiveTool("select");
    return id;
  }, []);

  // ── Update one element ────────────────────────────────────────────────────
  const updateElement = useCallback((id, patch) => {
    setElements((prev) =>
      prev.map((el) => (el.id === id ? { ...el, ...patch } : el))
    );
  }, []);

  const updateStyle = useCallback((id, stylePatch) => {
    setElements((prev) =>
      prev.map((el) =>
        el.id === id ? { ...el, style: { ...el.style, ...stylePatch } } : el
      )
    );
  }, []);

  // ── Delete selected element ───────────────────────────────────────────────
  const deleteSelected = useCallback(() => {
    if (!selectedId) return;
    setElements((prev) => prev.filter((el) => el.id !== selectedId));
    setSelectedId(null);
  }, [selectedId]);

  // ── Drag handlers (called from Canvas) ───────────────────────────────────
  const onElementMouseDown = useCallback((e, id) => {
    e.stopPropagation();
    setSelectedId(id);
    const el = elements.find((el) => el.id === id);
    if (!el) return;
    dragState.current = { id, startX: e.clientX, startY: e.clientY, origX: el.x, origY: el.y };

    const onMove = (me) => {
      const dx = me.clientX - dragState.current.startX;
      const dy = me.clientY - dragState.current.startY;
      setElements((prev) =>
        prev.map((el) =>
          el.id === dragState.current.id
            ? { ...el, x: dragState.current.origX + dx, y: dragState.current.origY + dy }
            : el
        )
      );
    };
    const onUp = () => {
      dragState.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }, [elements]);

  // ── Canvas click → place element or deselect ─────────────────────────────
  const onCanvasClick = useCallback((e, canvasRef) => {
    if (activeTool === "select") {
      setSelectedId(null);
      return;
    }
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    addElement(activeTool, x, y);
  }, [activeTool, addElement]);

  // ── Resize handler (drag a resize handle) ────────────────────────────────
  const onResizeMouseDown = useCallback((e, id, handle) => {
    e.stopPropagation();
    const el = elements.find((el) => el.id === id);
    if (!el) return;
    const start = { x: e.clientX, y: e.clientY, w: el.width, h: el.height, elX: el.x, elY: el.y };

    const onMove = (me) => {
      const dx = me.clientX - start.x;
      const dy = me.clientY - start.y;
      let patch = {};
      if (handle === "se") patch = { width: Math.max(40, start.w + dx), height: Math.max(20, start.h + dy) };
      if (handle === "e")  patch = { width: Math.max(40, start.w + dx) };
      if (handle === "s")  patch = { height: Math.max(20, start.h + dy) };
      if (handle === "nw") patch = { x: start.elX + dx, y: start.elY + dy, width: Math.max(40, start.w - dx), height: Math.max(20, start.h - dy) };
      setElements((prev) => prev.map((el) => el.id === id ? { ...el, ...patch } : el));
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }, [elements]);

  return {
    elements, selectedId, selectedElement, activeTool,
    setActiveTool, setSelectedId,
    addElement, updateElement, updateStyle, deleteSelected,
    onElementMouseDown, onCanvasClick, onResizeMouseDown,
  };
}

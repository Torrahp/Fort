import { useRef, useEffect, useState, useCallback } from "react";
import Page, { DocumentHeader } from "./Page.jsx";
import OperationBlock from "./OperationBlock.jsx";
import styles from "./Canvas.module.css";

/* ── Pagination constants (px) ─────────────────────────────────────────────── */
const PAGE_H          = 1123;
const PAD_TOP         = 32;
const PAD_BOTTOM      = 40;
const TABLE_HEADER_H  = 32;  // <thead> row height
const PAGE_FOOTER_H   = 32;  // bottom PageFooter strip
const HEADER_H_EST    = 240; // fallback when refs aren't ready
const OP_H_EST        = 120; // fallback per operation row

/* ─────────────────────────────────────────────────────────────────────────────
   Canvas — Manager component.
   Renders all operations in a hidden off-screen probe to measure heights,
   then distributes them across one or more A4 <Page> components.
───────────────────────────────────────────────────────────────────────────── */
export default function Canvas({
  document,
  models,
  modelCustomers,
  tools,
  selectedStation,
  operations,
  subsByOperation,
  selectedOperationId,
  onSelectOperation,
  onUpdateDocument,
  onUpdateStation,
  onAddModel,           onRemoveModel,
  onAddModelCustomer,   onRemoveModelCustomer,
  onAddTool,            onRemoveTool,
  onUpdateOperation,    onDeleteOperation,
  onAddSubOperation,    onUpdateSubOperation, onDeleteSubOperation,
}) {
  const headerRef = useRef(null);
  const opRefs    = useRef({});        // { [Id_WI_Operation]: <tr> element }
  const [pages, setPages] = useState([[]]);

  /* ── Pagination algorithm ── */
  const recompute = useCallback(() => {
    const headerH = headerRef.current?.offsetHeight ?? HEADER_H_EST;
    const availH  = PAGE_H - PAD_TOP - PAD_BOTTOM - headerH - TABLE_HEADER_H - PAGE_FOOTER_H;

    const newPages = [];
    let current    = [];
    let usedH      = 0;

    for (const op of operations) {
      const el  = opRefs.current[op.Id_WI_Operation];
      const opH = el?.offsetHeight ?? OP_H_EST;

      if (usedH + opH > availH && current.length > 0) {
        newPages.push(current);
        current = [op];
        usedH   = opH;
      } else {
        current.push(op);
        usedH += opH;
      }
    }

    // Always keep at least one page (even if empty)
    if (current.length > 0 || newPages.length === 0) newPages.push(current);

    setPages(newPages);
  }, [operations]);

  /* Debounce re-pagination by 50ms so rapid typing doesn't thrash layout */
  useEffect(() => {
    const id = setTimeout(recompute, 50);
    return () => clearTimeout(id);
  }, [recompute]);

  /* Build global sequence map once: opId → 1-based display number */
  const seqMap = {};
  operations.forEach((op, i) => { seqMap[op.Id_WI_Operation] = i + 1; });

  const total = pages.length;

  /* Props shared by probe and all Page instances */
  const shared = {
    document, models, modelCustomers, tools, selectedStation,
    subsByOperation, selectedOperationId, onSelectOperation,
    onUpdateDocument, onUpdateStation,
    onAddModel,           onRemoveModel,
    onAddModelCustomer,   onRemoveModelCustomer,
    onAddTool,            onRemoveTool,
    onUpdateOperation,    onDeleteOperation,
    onAddSubOperation,    onUpdateSubOperation, onDeleteSubOperation,
  };

  return (
    <div className={styles.wrapper}>

      {/* ── Hidden measurement probe ───────────────────────────────────────── */}
      {/*
        Renders the full header + every operation row off-screen so we can
        read their offsetHeight before deciding the page layout.
        pointer-events: none prevents any accidental interactions.
      */}
      <div style={{
        position: "fixed",
        top: 0,
        left: "-9999px",
        width: "714px",   /* 794px page − 40px left − 40px right padding */
        visibility: "hidden",
        pointerEvents: "none",
        zIndex: -1,
      }}>
        {/* Header probe — measures DocumentHeader height */}
        <div ref={headerRef}>
          <DocumentHeader {...shared} pageNumber={1} totalPages={1} />
        </div>

        {/* Operation row probes — measures each <tr> height */}
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <tbody>
            {operations.map((op, i) => (
              <OperationBlock
                key={op.Id_WI_Operation}
                ref={(el) => { if (el) opRefs.current[op.Id_WI_Operation] = el; }}
                operation={op}
                subOperations={subsByOperation(op.Id_WI_Operation)}
                sequenceNo={seqMap[op.Id_WI_Operation]}
                isSelected={false}
                onSelect={null}
                onUpdateOperation={onUpdateOperation}
                onDeleteOperation={onDeleteOperation}
                onAddSubOperation={onAddSubOperation}
                onUpdateSubOperation={onUpdateSubOperation}
                onDeleteSubOperation={onDeleteSubOperation}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Visible A4 pages ───────────────────────────────────────────────── */}
      {pages.map((pageOps, i) => (
        <Page
          key={i}
          {...shared}
          pageOps={pageOps}
          seqMap={seqMap}
          pageNumber={i + 1}
          totalPages={total}
        />
      ))}

    </div>
  );
}

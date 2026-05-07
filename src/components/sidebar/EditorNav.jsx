import { useState } from "react";
import styles from "./EditorNav.module.css";

const STEPS = [
  { num: 1, label: "เอกสาร" },
  { num: 2, label: "Station" },
  { num: 3, label: "Operation" },
];

/* ─────────────────────────────────────────────────────────────────────────────
   Step 1 — Document overview (read-only; all editing happens on the canvas)
───────────────────────────────────────────────────────────────────────────── */
function StepDocument({ document, models, modelCustomers, tools, onOpenDocInfo }) {
  return (
    <>
      <div className={styles.panelHeader}>
        <p className={styles.panelTitle}>ข้อมูลเอกสาร</p>
        <button className={styles.btnAdd} onClick={onOpenDocInfo}>แก้ไข</button>
      </div>

      <div className={styles.field}>
        <span className={styles.label}>เลขที่เอกสาร</span>
        <span className={styles.input} style={{ background: "#f9fafb", cursor: "default" }}>
          {document.Document || "—"}
        </span>
      </div>

      <div className={styles.field}>
        <span className={styles.label}>ลูกค้า</span>
        <span className={styles.input} style={{ background: "#f9fafb", cursor: "default" }}>
          {document.Customer_Name || "—"}
        </span>
      </div>

      <div className={styles.field}>
        <span className={styles.label}>FPN ODC</span>
        <span className={styles.input} style={{ background: "#f9fafb", cursor: "default" }}>
          {document.FPN_ODC || "—"}
        </span>
      </div>

      <div className={styles.field}>
        <span className={styles.label}>Model SAP</span>
        <div className={styles.tagRow}>
          {models.length === 0
            ? <span style={{ color: "#9ca3af", fontSize: "10pt" }}>ไม่มี</span>
            : models.map((m) => (
                <span key={m.Model_SAP} className={styles.tag}>{m.Model_SAP}</span>
              ))}
        </div>
      </div>

      <div className={styles.field}>
        <span className={styles.label}>Model Customer</span>
        <div className={styles.tagRow}>
          {modelCustomers.length === 0
            ? <span style={{ color: "#9ca3af", fontSize: "10pt" }}>ไม่มี</span>
            : modelCustomers.map((c) => (
                <span key={c.Model_Customer_Name} className={styles.tag}
                  style={{ background: "#fef3c7", color: "#92400e" }}>
                  {c.Model_Customer_Name}
                </span>
              ))}
        </div>
      </div>

      <div className={styles.field}>
        <span className={styles.label}>เครื่องมือ</span>
        <div className={styles.tagRow}>
          {tools.length === 0
            ? <span style={{ color: "#9ca3af", fontSize: "10pt" }}>ไม่มี</span>
            : tools.map((t) => (
                <span key={t.tool_Name} className={styles.tag}>{t.tool_Name}</span>
              ))}
        </div>
      </div>

      <p style={{ fontSize: "9pt", color: "#9ca3af", textAlign: "center", marginTop: 8 }}>
        แก้ไขข้อมูลได้โดยตรงบน Canvas
      </p>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   Step 2 — Station list: select + add + delete only
   (Station renaming is done by clicking the name on the canvas)
───────────────────────────────────────────────────────────────────────────── */
function StepStations({ linkedStations, selectedStation, onSelectStation, onAddStation, onDeleteStation }) {
  return (
    <>
      <div className={styles.panelHeader}>
        <p className={styles.panelTitle}>Stations</p>
        <button className={styles.btnAdd} onClick={() => onAddStation("Station ใหม่")}>
          + เพิ่ม
        </button>
      </div>

      {linkedStations.length === 0 && (
        <p className={styles.empty}>ยังไม่มี Station</p>
      )}

      {linkedStations.map((s) => {
        const isActive = selectedStation?.Id_WI_Station === s.Id_WI_Station;
        return (
          <div key={s.Id_WI_Station} className={styles.stationCard}>
            <div
              className={`${styles.stationRow} ${isActive ? styles.stationRowActive : ""}`}
              onClick={() => onSelectStation(s)}
            >
              <span className={styles.stationName}>{s.Station_Name}</span>
              <button
                className={styles.iconBtn}
                title="ลบ Station"
                onClick={(e) => { e.stopPropagation(); onDeleteStation(s.Id_WI_Station); }}
              >🗑️</button>
            </div>
          </div>
        );
      })}

      {linkedStations.length > 0 && (
        <p style={{ fontSize: "9pt", color: "#9ca3af", textAlign: "center", marginTop: 8 }}>
          คลิกเพื่อเลือก · แก้ไขชื่อได้บน Canvas
        </p>
      )}
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   Step 3 — Operations: add + delete only
   (Name/description editing is done directly on the canvas)
───────────────────────────────────────────────────────────────────────────── */
function StepOperations({
  selectedStation,
  operationsByStation,
  subsByOperation,
  selectedOperationId,
  onSelectOperation,
  onAddOperation,
  onDeleteOperation,
  onAddSubOperation,
  onDeleteSubOperation,
}) {
  const [expandedOp, setExpandedOp] = useState(null);

  if (!selectedStation) {
    return <p className={styles.empty}>เลือก Station ก่อน (ขั้นตอนที่ 2)</p>;
  }

  const ops = operationsByStation(selectedStation.Id_WI_Station);

  const toggle = (id) => {
    onSelectOperation(id);
    setExpandedOp((prev) => (prev === id ? null : id));
  };

  return (
    <>
      <div className={styles.panelHeader}>
        <p className={styles.panelTitle} style={{ fontSize: "11pt" }}>
          {selectedStation.Station_Name}
        </p>
        <button className={styles.btnAdd} onClick={() => onAddOperation(selectedStation.Id_WI_Station)}>
          + Op
        </button>
      </div>

      {ops.length === 0 && <p className={styles.empty}>ยังไม่มี Operation</p>}

      {ops.map((op) => {
        const isOpen = expandedOp === op.Id_WI_Operation;
        const subs   = subsByOperation(op.Id_WI_Operation);

        return (
          <div key={op.Id_WI_Operation} className={styles.opCard}>
            {/* Op header row */}
            <div
              className={`${styles.opHeader} ${isOpen ? styles.opHeaderActive : ""}`}
              onClick={() => toggle(op.Id_WI_Operation)}
            >
              <span className={styles.opName} style={{ fontSize: "10.5pt" }}>
                {op.Operation_Name || "—"}
              </span>
              <button
                className={styles.iconBtn}
                title="ลบ Operation"
                onClick={(e) => { e.stopPropagation(); onDeleteOperation(op.Id_WI_Operation); }}
              >🗑️</button>
              <span style={{ fontSize: "9pt", color: "#9ca3af" }}>{isOpen ? "▲" : "▼"}</span>
            </div>

            {/* Expanded: sub-op list + add button */}
            {isOpen && (
              <div className={styles.opBody}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={{ fontSize: "9pt", color: "#6b7280" }}>
                    {subs.length} Sub-op{subs.length !== 1 ? "s" : ""}
                  </span>
                  <button
                    className={styles.btnAdd}
                    style={{ fontSize: "8.5pt", padding: "2px 8px" }}
                    onClick={() => onAddSubOperation(op.Id_WI_Operation)}
                  >+ Sub</button>
                </div>

                {subs.map((sub) => (
                  <div key={sub.Id_Sub_WI_Operation} className={styles.subItem}>
                    <span className={styles.subName} style={{ color: "#6b7280", fontSize: "9.5pt", flex: 1 }}>
                      {sub.Operation_Name || "—"}
                    </span>
                    <button
                      className={styles.iconBtn}
                      onClick={() => onDeleteSubOperation(sub.Id_Sub_WI_Operation)}
                    >✕</button>
                  </div>
                ))}

                {subs.length === 0 && (
                  <span style={{ fontSize: "9pt", color: "#9ca3af" }}>ไม่มี Sub-operation</span>
                )}

                <p style={{ fontSize: "8.5pt", color: "#9ca3af", margin: "6px 0 0", textAlign: "center" }}>
                  แก้ไขชื่อ/รายละเอียดได้บน Canvas
                </p>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   EditorNav — main export
   Sidebar now acts as a structure manager (add/delete/select).
   All text editing happens directly on the Canvas.
───────────────────────────────────────────────────────────────────────────── */
export default function EditorNav({
  document,
  models,
  modelCustomers,
  tools,
  linkedStations,
  selectedStation,
  onSelectStation,
  operationsByStation,
  subsByOperation,
  selectedOperationId,
  onSelectOperation,
  onAddStation,
  onDeleteStation,
  onAddOperation,
  onDeleteOperation,
  onAddSubOperation,
  onDeleteSubOperation,
  onOpenDocInfo,
}) {
  const [step, setStep] = useState(1);

  return (
    <aside className={styles.sidebar}>
      {/* ── Step tabs ── */}
      <div className={styles.steps}>
        {STEPS.map((s) => (
          <button
            key={s.num}
            className={`${styles.stepBtn} ${step === s.num ? styles.stepActive : ""}`}
            onClick={() => setStep(s.num)}
          >
            <span className={styles.stepNum}>{s.num}</span>
            {s.label}
          </button>
        ))}
      </div>

      {/* ── Panel body ── */}
      <div className={styles.body}>
        {step === 1 && (
          <StepDocument
            document={document}
            models={models}
            modelCustomers={modelCustomers}
            tools={tools}
            onOpenDocInfo={onOpenDocInfo}
          />
        )}
        {step === 2 && (
          <StepStations
            linkedStations={linkedStations}
            selectedStation={selectedStation}
            onSelectStation={onSelectStation}
            onAddStation={onAddStation}
            onDeleteStation={onDeleteStation}
          />
        )}
        {step === 3 && (
          <StepOperations
            selectedStation={selectedStation}
            operationsByStation={operationsByStation}
            subsByOperation={subsByOperation}
            selectedOperationId={selectedOperationId}
            onSelectOperation={onSelectOperation}
            onAddOperation={onAddOperation}
            onDeleteOperation={onDeleteOperation}
            onAddSubOperation={onAddSubOperation}
            onDeleteSubOperation={onDeleteSubOperation}
          />
        )}
      </div>
    </aside>
  );
}

import styles from "./Page.module.css";
import { TagAddInput } from "./helpers.jsx";
import OperationBlock from "./OperationBlock.jsx";

/* ─────────────────────────────────────────────────────────────────────────────
   DocumentHeader — same on every page, all fields inline-editable.
   Exported so Canvas.jsx can render it in the hidden measurement probe.
───────────────────────────────────────────────────────────────────────────── */
export function DocumentHeader({
  document,
  models,
  modelCustomers,
  tools,
  selectedStation,
  onUpdateDocument,
  onUpdateStation,
  onAddModel,         onRemoveModel,
  onAddModelCustomer, onRemoveModelCustomer,
  onAddTool,          onRemoveTool,
  pageNumber = 1,
  totalPages = 1,
}) {
  const stationName = selectedStation?.Station_Name ?? "";

  return (
    <div>
      {/* Company name + doc no */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 2 }}>
        <p className={styles.companyName}>LALALAND Public Company Limited</p>
        <p style={{ fontSize: "9pt", color: "#6b7280", margin: 0 }}>{document.Document || "—"}</p>
      </div>

      <p className={styles.pageTitle}>คู่มือการใช้งาน</p>

      {/* Station title — editable */}
      {selectedStation ? (
        <input
          value={stationName}
          onChange={(e) => onUpdateStation(selectedStation.Id_WI_Station, { Station_Name: e.target.value })}
          onClick={(e) => e.stopPropagation()}
          className={styles.inlineInput}
          style={{ fontSize: "15pt", fontWeight: "bold", color: "#c0392b", textAlign: "center", display: "block", margin: "0 auto 2px" }}
          placeholder="ชื่อ Station"
        />
      ) : (
        <p className={styles.stationTitle} style={{ color: "#9ca3af" }}>เลือก Station จาก Sidebar</p>
      )}

      <hr className={styles.dividerBlue} />

      {/* Info grid — outer border + borderTop-only on interior rows */}
      <div style={{ border: "1px solid #d1d5db", marginBottom: 6, fontFamily: '"Angsana New", serif' }}>

        {/* Row 1-2: 3-column grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr" }}>

          {/* MODEL SAP */}
          <div style={{ padding: "4px 8px", borderRight: "1px solid #d1d5db" }}>
            <div style={{ fontSize: "10pt", color: "#6b7280" }}>MODEL SAP :</div>
            <div className={styles.inlineTagWrap}>
              {models.map((m) => (
                <span key={m.Model_SAP} className={styles.inlineTag}>
                  {m.Model_SAP}
                  <button
                    className={styles.inlineTagRemove}
                    onClick={(e) => { e.stopPropagation(); onRemoveModel(m.Model_SAP); }}
                  >×</button>
                </span>
              ))}
              <TagAddInput onAdd={onAddModel} placeholder="+ SAP" className={styles.inlineTagAddInput} />
            </div>
          </div>

          {/* MODEL CUSTOMER */}
          <div style={{ padding: "4px 8px", borderRight: "1px solid #d1d5db" }}>
            <div style={{ fontSize: "10pt", color: "#6b7280" }}>MODEL CUSTOMER :</div>
            <div className={styles.inlineTagWrap}>
              {modelCustomers.map((c) => (
                <span key={c.Model_Customer_Name} className={`${styles.inlineTag} ${styles.inlineTagCustomer}`}>
                  {c.Model_Customer_Name}
                  <button
                    className={styles.inlineTagRemove}
                    onClick={(e) => { e.stopPropagation(); onRemoveModelCustomer(c.Model_Customer_Name); }}
                  >×</button>
                </span>
              ))}
              <TagAddInput onAdd={onAddModelCustomer} placeholder="+ Customer" className={styles.inlineTagAddInput} />
            </div>
          </div>

          {/* ชื่องาน — mirrors station title */}
          <div style={{ padding: "4px 8px" }}>
            <div style={{ fontSize: "10pt", color: "#6b7280" }}>ชื่องาน (Process Name) :</div>
            {selectedStation ? (
              <input
                value={stationName}
                onChange={(e) => onUpdateStation(selectedStation.Id_WI_Station, { Station_Name: e.target.value })}
                onClick={(e) => e.stopPropagation()}
                className={styles.inlineInput}
                style={{ fontSize: "12pt", fontWeight: "bold", color: "#1f2937" }}
                placeholder="—"
              />
            ) : (
              <div style={{ fontSize: "12pt", fontWeight: "bold", color: "#9ca3af" }}>—</div>
            )}
          </div>
        </div>

        {/* FPN ODC */}
        <div style={{ borderTop: "1px solid #d1d5db", padding: "4px 8px", display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: "10pt", color: "#6b7280", whiteSpace: "nowrap" }}>FPN ODC :</span>
          <input
            value={document.FPN_ODC || ""}
            onChange={(e) => onUpdateDocument({ FPN_ODC: e.target.value })}
            onClick={(e) => e.stopPropagation()}
            className={styles.inlineInput}
            style={{ fontSize: "12pt", fontWeight: "bold", color: "#1f2937", flex: 1 }}
            placeholder="—"
          />
        </div>

        {/* Tools & Equipments */}
        <div style={{ borderTop: "1px solid #d1d5db", padding: "4px 8px" }}>
          <div style={{ fontSize: "10pt", color: "#6b7280", marginBottom: 3 }}>
            เครื่องมือและอุปกรณ์ (Tools &amp; Equipments) :
          </div>
          <div className={styles.inlineTagWrap}>
            {tools.map((t) => (
              <span key={t.tool_Name} className={`${styles.inlineTag} ${styles.inlineTagTool}`}>
                {t.tool_Name}
                <button
                  className={styles.inlineTagRemove}
                  onClick={(e) => { e.stopPropagation(); onRemoveTool(t.tool_Name); }}
                >×</button>
              </span>
            ))}
            <TagAddInput onAdd={onAddTool} placeholder="+ Tool" className={styles.inlineTagAddInput} />
          </div>
        </div>

        {/* Footer strip — Page X of Y lives here */}
        <div style={{
          borderTop: "1px solid #d1d5db",
          padding: "3px 8px",
          display: "flex",
          justifyContent: "space-between",
          fontSize: "8.5pt",
          color: "#9ca3af",
        }}>
          <span>Document No. : {document.Document || "—"}</span>
          <span>Issued Date : {document.Issued_Date || "—"}</span>
          <span>Effective Date : {document.Effective_Date || "—"}</span>
          <span>Page : {pageNumber} of {totalPages}</span>
        </div>
      </div>

      <hr className={styles.dividerRed} />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   PageFooter — bottom strip of each A4 sheet
───────────────────────────────────────────────────────────────────────────── */
function PageFooter({ document, station, pageNumber, totalPages }) {
  return (
    <div className={styles.pageFooter}>
      <span>{document.Document || "—"}</span>
      <span>{station?.Station_Name || "—"}</span>
      <span>หน้า {pageNumber} / {totalPages}</span>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   Page — one A4 sheet: DocumentHeader + operation rows slice + PageFooter
───────────────────────────────────────────────────────────────────────────── */
export default function Page({
  document,
  models,
  modelCustomers,
  tools,
  selectedStation,
  pageOps,
  seqMap,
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
  pageNumber,
  totalPages,
}) {
  const headerProps = {
    document, models, modelCustomers, tools, selectedStation,
    onUpdateDocument, onUpdateStation,
    onAddModel, onRemoveModel,
    onAddModelCustomer, onRemoveModelCustomer,
    onAddTool, onRemoveTool,
    pageNumber, totalPages,
  };

  return (
    <div className={styles.page}>
      <DocumentHeader {...headerProps} />

      {pageOps.length === 0 ? (
        <p className={styles.empty}>
          {selectedStation
            ? "ยังไม่มี Operation — กด '+ Op' ใน Sidebar"
            : "เลือก Station จาก Sidebar เพื่อแสดงข้อมูล"}
        </p>
      ) : (
        <table className={styles.table}>
          <thead className={styles.tableHead}>
            <tr>
              <th className={styles.thSeq}>ลำดับ</th>
              <th className={styles.thDetail}>รายละเอียดการปฎิบัติงาน</th>
              <th className={styles.thName}>ชื่อ Operation</th>
            </tr>
          </thead>
          <tbody>
            {pageOps.map((op) => (
              <OperationBlock
                key={op.Id_WI_Operation}
                operation={op}
                subOperations={subsByOperation(op.Id_WI_Operation)}
                sequenceNo={seqMap[op.Id_WI_Operation]}
                isSelected={op.Id_WI_Operation === selectedOperationId}
                onSelect={onSelectOperation}
                onUpdateOperation={onUpdateOperation}
                onDeleteOperation={onDeleteOperation}
                onAddSubOperation={onAddSubOperation}
                onUpdateSubOperation={onUpdateSubOperation}
                onDeleteSubOperation={onDeleteSubOperation}
              />
            ))}
          </tbody>
        </table>
      )}

      <PageFooter
        document={document}
        station={selectedStation}
        pageNumber={pageNumber}
        totalPages={totalPages}
      />
    </div>
  );
}

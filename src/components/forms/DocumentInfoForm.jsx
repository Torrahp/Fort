import { useState } from "react";
import styles from "./DocumentInfoForm.module.css";

const SIG_FIELDS = [
  { field: "Img_Prepared",   label: "Prepared By" },
  { field: "Img_Review",     label: "Review By" },
  { field: "Img_Approved",   label: "Approved By" },
  { field: "Img_Controlled", label: "Controlled By" },
];

export default function DocumentInfoForm({
  document, models, modelCustomers, tools,
  onUpdateDocument,
  onAddModel, onRemoveModel,
  onAddModelCustomer, onRemoveModelCustomer,
  onAddTool, onUpdateTool, onRemoveTool,
  onClose,
}) {
  const [local, setLocal]               = useState({ ...document });
  const [modelInput,    setModelInput]    = useState("");
  const [customerInput, setCustomerInput] = useState("");
  const [toolInput,     setToolInput]     = useState("");

  const set = (field, value) => setLocal((prev) => ({ ...prev, [field]: value }));

  const handleSave = () => { onUpdateDocument(local); onClose(); };

  const handleAddModel = () => {
    const val = modelInput.trim();
    if (!val) return;
    onAddModel(val);
    setModelInput("");
  };

  const handleAddCustomer = () => {
    const val = customerInput.trim();
    if (!val) return;
    onAddModelCustomer(val);
    setCustomerInput("");
  };

  const handleAddTool = () => {
    const val = toolInput.trim();
    if (!val) return;
    onAddTool(val);
    setToolInput("");
  };

  const handleSigUpload = (field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    set(field, URL.createObjectURL(file));
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className={styles.modalHeader}>
          <p className={styles.modalTitle}>ข้อมูลเอกสาร</p>
          <button className={styles.btnClose} onClick={onClose}>×</button>
        </div>

        <div className={styles.form}>

          {/* ── About_Document fields ── */}
          <div className={styles.sectionLabel}>About_Document</div>

          {/* Document PK */}
          <div className={styles.field}>
            <label className={styles.label}>Document <span className={styles.pk}>(Primary Key)</span></label>
            <input className={styles.input} value={local.Document}
              onChange={(e) => set("Document", e.target.value)} placeholder="W-PD1-3290 R.01" />
          </div>

          {/* Customer + FPN_ODC */}
          <div className={styles.grid2}>
            <div className={styles.field}>
              <label className={styles.label}>Customer Name</label>
              <input className={styles.input} value={local.Customer_Name ?? ""}
                onChange={(e) => set("Customer_Name", e.target.value)} placeholder="ชื่อลูกค้า" />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>FPN / ODC</label>
              <input className={styles.input} value={local.FPN_ODC ?? ""}
                onChange={(e) => set("FPN_ODC", e.target.value)} placeholder="FPN-XXXX / ODC-XXXX" />
            </div>
          </div>

          {/* Dates */}
          <div className={styles.grid2}>
            <div className={styles.field}>
              <label className={styles.label}>Issued Date</label>
              <input type="date" className={styles.input} value={local.Issued_Date ?? ""}
                onChange={(e) => set("Issued_Date", e.target.value)} />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Effective Date</label>
              <input type="date" className={styles.input} value={local.Effective_Date ?? ""}
                onChange={(e) => set("Effective_Date", e.target.value)} />
            </div>
          </div>

          {/* ── Model_SAP ── */}
          <div className={styles.sectionLabel}>Model_SAP <span className={styles.fk}>(1 Document → หลาย Model)</span></div>
          <div className={styles.field}>
            <div className={styles.tagRow}>
              {models.map((m) => (
                <span key={m.Model_SAP} className={styles.tag}>
                  {m.Model_SAP}
                  <button className={styles.tagRemove} onClick={() => onRemoveModel(m.Model_SAP)}>×</button>
                </span>
              ))}
              <input className={styles.tagInput} placeholder="พิมพ์แล้วกด Enter"
                value={modelInput} onChange={(e) => setModelInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleAddModel(); }} />
            </div>
          </div>

          {/* ── Model_Customer ── */}
          <div className={styles.sectionLabel}>Model_Customer <span className={styles.fk}>(1 Document → หลาย Customer)</span></div>
          <div className={styles.field}>
            <div className={styles.tagRow}>
              {modelCustomers.map((c) => (
                <span key={c.Model_Customer_Name} className={styles.tag} style={{ background: "#fef3c7", color: "#92400e" }}>
                  {c.Model_Customer_Name}
                  <button className={styles.tagRemove} onClick={() => onRemoveModelCustomer(c.Model_Customer_Name)}>×</button>
                </span>
              ))}
              <input
                className={styles.tagInput}
                placeholder="พิมพ์แล้วกด Enter"
                value={customerInput}
                onChange={(e) => setCustomerInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleAddCustomer(); }}
              />
            </div>
          </div>

          {/* ── tools ── */}
          <div className={styles.sectionLabel}>tools <span className={styles.fk}>(1 Document → หลาย Tool)</span></div>
          <div className={styles.field}>
            <div className={styles.toolList}>
              {tools.map((t) => (
                <div key={t.tool_Name} className={styles.toolRow}>
                  <input
                    className={styles.toolInput}
                    defaultValue={t.tool_Name}
                    onBlur={(e) => onUpdateTool(t.tool_Name, e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); }}
                  />
                  <button className={styles.tagRemove} onClick={() => onRemoveTool(t.tool_Name)}>🗑️</button>
                </div>
              ))}
              <div className={styles.tagRow} style={{ marginTop: 6 }}>
                <input className={styles.tagInput} placeholder="ชื่อ Tool แล้วกด Enter"
                  value={toolInput} onChange={(e) => setToolInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleAddTool(); }}
                  style={{ width: 200 }} />
              </div>
            </div>
          </div>

          {/* ── Signature images ── */}
          <div className={styles.sectionLabel}>Signature Images</div>
          <div className={styles.sigGrid}>
            {SIG_FIELDS.map(({ field, label }) => (
              <div key={field} className={styles.sigBox}>
                <span className={styles.sigLabel}>{label}</span>
                {local[field] ? (
                  <div style={{ position: "relative" }}>
                    <img src={local[field]} alt={label} className={styles.sigPreview} />
                    <button className={styles.sigClear} onClick={() => set(field, null)}>×</button>
                  </div>
                ) : (
                  <label className={styles.sigUpload}>
                    📁 อัปโหลด
                    <input type="file" accept="image/*" hidden onChange={(e) => handleSigUpload(field, e)} />
                  </label>
                )}
              </div>
            ))}
          </div>

        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <button className={styles.btnCancel} onClick={onClose}>ยกเลิก</button>
          <button className={styles.btnSave} onClick={handleSave}>บันทึก</button>
        </div>

      </div>
    </div>
  );
}

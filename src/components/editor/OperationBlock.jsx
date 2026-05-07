import { forwardRef } from "react";
import { AutoTextarea } from "./helpers.jsx";
import styles from "./OperationBlock.module.css";

/*
 * OperationBlock — one <tr> in the WI table.
 * 3 columns: ลำดับ | (image placeholder + description + sub-ops) | Operation Name
 * forwardRef so Canvas can measure the <tr> height for pagination.
 */
const OperationBlock = forwardRef(function OperationBlock({
  operation,
  subOperations,
  sequenceNo,
  isSelected,
  onSelect,
  onUpdateOperation,
  onDeleteOperation,
  onAddSubOperation,
  onUpdateSubOperation,
  onDeleteSubOperation,
}, ref) {
  return (
    <tr
      ref={ref}
      style={isSelected
        ? { outline: "2px solid #c0392b", outlineOffset: "-2px", background: "#fef9ec", cursor: "pointer" }
        : { cursor: "pointer" }}
      onClick={() => onSelect?.(operation.Id_WI_Operation)}
    >
      {/* ── Col 1: ลำดับ ── */}
      <td className={styles.seqCell}>{sequenceNo}</td>

      {/* ── Col 2: image placeholder + description + sub-ops ── */}
      <td className={styles.centerCell} onClick={(e) => e.stopPropagation()}>
        <div className={styles.imgPlaceholder}>
          <span style={{ fontSize: "20pt", lineHeight: 1 }}>🖼</span>
          <span style={{ fontSize: "8.5pt", fontFamily: '"Angsana New", serif' }}>รูปภาพ</span>
        </div>

        <div className={styles.contentArea}>
          <AutoTextarea
            value={operation.Description || ""}
            onChange={(val) => onUpdateOperation?.(operation.Id_WI_Operation, { Description: val })}
            placeholder="รายละเอียด..."
            className={styles.descTextarea}
          />

          {subOperations.map((sub, idx) => (
            <div key={sub.Id_Sub_WI_Operation} className={styles.subRow}>
              <span className={styles.subBullet}>{sequenceNo}.{idx + 1}</span>
              <input
                value={sub.Operation_Name || ""}
                onChange={(e) => onUpdateSubOperation?.(sub.Id_Sub_WI_Operation, { Operation_Name: e.target.value })}
                onClick={(e) => e.stopPropagation()}
                className={styles.subInput}
                placeholder="Sub-operation..."
              />
              <button
                className={styles.deleteSubBtn}
                onClick={(e) => { e.stopPropagation(); onDeleteSubOperation?.(sub.Id_Sub_WI_Operation); }}
              >✕</button>
            </div>
          ))}

          <button
            className={styles.addSubBtn}
            onClick={(e) => { e.stopPropagation(); onAddSubOperation?.(operation.Id_WI_Operation); }}
          >+ Sub-operation</button>
        </div>
      </td>

      {/* ── Col 3: Operation name ── */}
      <td className={styles.nameCell} onClick={(e) => e.stopPropagation()}>
        <div className={styles.nameHeader}>
          <input
            value={operation.Operation_Name || ""}
            onChange={(e) => onUpdateOperation?.(operation.Id_WI_Operation, { Operation_Name: e.target.value })}
            onClick={(e) => e.stopPropagation()}
            className={styles.nameInput}
            placeholder="ชื่อ Operation"
          />
          <button
            className={styles.deleteOpBtn}
            title="ลบ Operation"
            onClick={(e) => { e.stopPropagation(); onDeleteOperation?.(operation.Id_WI_Operation); }}
          >🗑</button>
        </div>
      </td>
    </tr>
  );
});

export default OperationBlock;

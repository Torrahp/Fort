import styles from "./MenuBar.module.css";

const MENUS = ["File", "Edit", "View", "Insert", "Format", "Tools", "Help"];

export default function MenuBar({ documentTitle, onSave, isSaving, onOpenDocInfo }) {
  return (
    <div className={styles.bar}>
      <div className={styles.left}>
        <span className={styles.brand}>WI Editor</span>
        {MENUS.map((m) => (
          <button key={m} className={styles.menuBtn}>{m}</button>
        ))}
      </div>

      <span className={styles.docTitle}>{documentTitle}</span>

      <div className={styles.right}>
        <button onClick={onOpenDocInfo} className={styles.btnShare}>ข้อมูลเอกสาร</button>
        <button onClick={onSave} disabled={isSaving} className={styles.btnSave}>
          {isSaving ? "Saving…" : "💾 Save JSON"}
        </button>
      </div>
    </div>
  );
}

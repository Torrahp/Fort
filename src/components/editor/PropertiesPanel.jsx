import styles from "./PropertiesPanel.module.css";

const FONTS = ["Inter", "Arial", "Times New Roman", "Courier New", "Georgia"];

export default function PropertiesPanel({ element, onStyleChange, onUpdate, onDelete }) {
  if (!element) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyText}>Select an element<br />to edit properties</p>
      </div>
    );
  }

  const s = element.style ?? {};

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <span className={styles.elementType}>{element.type}</span>
        <button className={styles.btnDelete} onClick={onDelete}>Delete</button>
      </div>

      <div className={styles.body}>
        <Section label="Position & Size">
          <Row label="X"><NumInput value={Math.round(element.x)}      onChange={(v) => onUpdate({ x: v })} /></Row>
          <Row label="Y"><NumInput value={Math.round(element.y)}      onChange={(v) => onUpdate({ y: v })} /></Row>
          <Row label="W"><NumInput value={Math.round(element.width)}  onChange={(v) => onUpdate({ width: v })} /></Row>
          {element.type !== "arrow" && (
            <Row label="H"><NumInput value={Math.round(element.height)} onChange={(v) => onUpdate({ height: v })} /></Row>
          )}
        </Section>

        {element.type === "textbox" && (
          <Section label="Text">
            <Row label="Font">
              <select
                className={styles.selectInput}
                value={s.fontFamily ?? "Inter"}
                onChange={(e) => onStyleChange({ fontFamily: e.target.value })}
              >
                {FONTS.map((f) => <option key={f}>{f}</option>)}
              </select>
            </Row>
            <Row label="Size">
              <NumInput value={s.fontSize ?? 14} onChange={(v) => onStyleChange({ fontSize: v })} />
            </Row>
            <Row label="Color">
              <ColorInput value={s.color ?? "#1a1a1a"} onChange={(v) => onStyleChange({ color: v })} />
            </Row>
            <Row label="Radius">
              <NumInput value={s.borderRadius ?? 4} onChange={(v) => onStyleChange({ borderRadius: v })} />
            </Row>
          </Section>
        )}

        <Section label="Style">
          {element.type !== "arrow" && (
            <Row label="Fill">
              <ColorInput value={s.bgColor ?? "#ffffff"} onChange={(v) => onStyleChange({ bgColor: v })} />
            </Row>
          )}
          <Row label="Border">
            <ColorInput value={s.borderColor ?? "#d1d5db"} onChange={(v) => onStyleChange({ borderColor: v })} />
          </Row>
          {element.type === "arrow" && (
            <Row label="Width">
              <NumInput value={s.strokeWidth ?? 2} onChange={(v) => onStyleChange({ strokeWidth: v })} />
            </Row>
          )}
        </Section>

        <Section label="Layers">
          <p className={styles.layerId}>ID: {element.id}</p>
        </Section>
      </div>
    </div>
  );
}

function Section({ label, children }) {
  return (
    <div>
      <p className={styles.sectionLabel}>{label}</p>
      <div className={styles.sectionRows}>{children}</div>
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div className={styles.row}>
      <span className={styles.rowLabel}>{label}</span>
      {children}
    </div>
  );
}

function NumInput({ value, onChange }) {
  return (
    <input
      type="number"
      className={styles.numInput}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
    />
  );
}

function ColorInput({ value, onChange }) {
  return (
    <div className={styles.colorRow}>
      <input
        type="color"
        className={styles.colorSwatch}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <span className={styles.colorHex}>{value}</span>
    </div>
  );
}

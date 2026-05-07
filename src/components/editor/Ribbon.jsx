import { useState } from "react";
import styles from "./Ribbon.module.css";

const TABS = ["Home", "Layout", "Annotate", "Export"];
const FONT_SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36];
const FONTS = ["Inter", "Arial", "Times New Roman", "Courier New", "Georgia"];

export default function Ribbon({ selectedElement, onStyleChange }) {
  const [activeTab, setActiveTab] = useState("Home");

  return (
    <div className={styles.ribbon}>
      {/* Tab row */}
      <div className={styles.tabRow}>
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ""}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tool groups row */}
      <div className={styles.toolRow}>
        {activeTab === "Home" && (
          <>
            <RibbonGroup label="Font">
              <select
                className={`${styles.select} ${styles.selectFont}`}
                value={selectedElement?.style?.fontFamily ?? "Inter"}
                onChange={(e) => onStyleChange({ fontFamily: e.target.value })}
              >
                {FONTS.map((f) => <option key={f}>{f}</option>)}
              </select>
              <select
                className={`${styles.select} ${styles.selectSize}`}
                value={selectedElement?.style?.fontSize ?? 14}
                onChange={(e) => onStyleChange({ fontSize: parseInt(e.target.value) })}
              >
                {FONT_SIZES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </RibbonGroup>

            <div className={styles.divider} />

            <RibbonGroup label="Format">
              {[
                { label: "B", patch: { fontWeight: "bold" },              title: "Bold" },
                { label: "I", patch: { fontStyle: "italic" },             title: "Italic" },
                { label: "U", patch: { textDecoration: "underline" },     title: "Underline" },
              ].map(({ label, patch, title }) => (
                <button
                  key={label}
                  title={title}
                  onClick={() => onStyleChange(patch)}
                  className={styles.formatBtn}
                >
                  {label}
                </button>
              ))}
            </RibbonGroup>

            <div className={styles.divider} />

            <RibbonGroup label="Color">
              <label className={styles.colorLabel}>
                <span>A</span>
                <input
                  type="color"
                  className={styles.colorInput}
                  value={selectedElement?.style?.color ?? "#1a1a1a"}
                  onChange={(e) => onStyleChange({ color: e.target.value })}
                />
              </label>
              <label className={styles.colorLabel}>
                <span>Fill</span>
                <input
                  type="color"
                  className={styles.colorInput}
                  value={selectedElement?.style?.bgColor ?? "#ffffff"}
                  onChange={(e) => onStyleChange({ bgColor: e.target.value })}
                />
              </label>
            </RibbonGroup>
          </>
        )}

        {activeTab === "Annotate" && (
          <span className={styles.hintText}>Use the left tool rail to insert elements onto the canvas.</span>
        )}

        {activeTab === "Export" && (
          <button className={styles.btnExport}>Export PDF</button>
        )}
      </div>
    </div>
  );
}

function RibbonGroup({ label, children }) {
  return (
    <div className={styles.group}>
      <div className={styles.groupItems}>{children}</div>
      <span className={styles.groupLabel}>{label}</span>
    </div>
  );
}

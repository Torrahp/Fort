import styles from "./ToolRail.module.css";

const TOOLS = [
  { id: "select",  icon: "↖", label: "Select" },
  { id: "textbox", icon: "T", label: "Textbox" },
  { id: "arrow",   icon: "→", label: "Arrow" },
  { id: "image",   icon: "🖼", label: "Image" },
  { id: "shape",   icon: "■", label: "Shape" },
];

export default function ToolRail({ activeTool, onToolChange }) {
  return (
    <div className={styles.rail}>
      {TOOLS.map((tool) => (
        <button
          key={tool.id}
          title={tool.label}
          onClick={() => onToolChange(tool.id)}
          className={`${styles.tool} ${activeTool === tool.id ? styles.toolActive : ""}`}
        >
          <span className={styles.toolIcon}>{tool.icon}</span>
          <span className={styles.toolLabel}>{tool.label}</span>
        </button>
      ))}
    </div>
  );
}

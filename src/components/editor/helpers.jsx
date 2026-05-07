import { useState, useRef, useEffect } from "react";

export function AutoTextarea({ value, onChange, placeholder, style, className }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.style.height = "auto";
    ref.current.style.height = ref.current.scrollHeight + "px";
  }, [value]);

  return (
    <textarea
      ref={ref}
      value={value}
      rows={1}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      onClick={(e) => e.stopPropagation()}
      className={className}
      style={style}
    />
  );
}

export function TagAddInput({ onAdd, placeholder, className }) {
  const [val, setVal] = useState("");

  const commit = () => {
    const t = val.trim();
    if (t) onAdd(t);
    setVal("");
  };

  return (
    <input
      value={val}
      placeholder={placeholder}
      className={className}
      onChange={(e) => setVal(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") { e.preventDefault(); commit(); }
        if (e.key === "Escape") setVal("");
      }}
      onBlur={commit}
      onClick={(e) => e.stopPropagation()}
    />
  );
}

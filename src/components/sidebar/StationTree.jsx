import { useState } from "react";
import styles from "./StationTree.module.css";

export default function StationTree({
  linkedStations,
  operationsByStation,
  subsByOperation,
  onAddStation,
  onUpdateStation,
  onDeleteStation,
  onAddOperation,
  onUpdateOperation,
  onDeleteOperation,
  onAddSubOperation,
  onUpdateSubOperation,
  onDeleteSubOperation,
}) {
  const [openStations, setOpenStations] = useState(new Set(linkedStations.map((s) => s.Id_WI_Station)));
  const [openOps,      setOpenOps]      = useState(new Set());
  const [editingStation, setEditingStation] = useState(null); // Id_WI_Station
  const [editingOp,      setEditingOp]      = useState(null); // Id_WI_Operation
  const [editingSub,     setEditingSub]     = useState(null); // Id_Sub_WI_Operation

  const toggleStation = (id) => setOpenStations((prev) => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  const toggleOp = (id) => setOpenOps((prev) => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  const handleAddStation = () => {
    const id = onAddStation("Station ใหม่");
    setOpenStations((prev) => new Set([...prev, id]));
    setEditingStation(id);
  };

  return (
    <div className={styles.sidebar}>
      {/* Header */}
      <div className={styles.header}>
        <p className={styles.headerTitle}>โครงสร้าง WI</p>
        <button className={styles.btnAddStation} onClick={handleAddStation}>
          + Station
        </button>
      </div>

      {/* Body */}
      <div className={styles.body}>
        {linkedStations.length === 0 && (
          <p className={styles.empty}>ยังไม่มี Station<br />กด "+ Station" เพื่อเริ่มต้น</p>
        )}

        {linkedStations.map((station) => {
          const ops      = operationsByStation(station.Id_WI_Station);
          const isOpen   = openStations.has(station.Id_WI_Station);
          const isEditing = editingStation === station.Id_WI_Station;

          return (
            <div key={station.Id_WI_Station} className={styles.stationBlock}>
              {/* Station row */}
              <div className={styles.stationRow} onClick={() => toggleStation(station.Id_WI_Station)}>
                <span className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ""}`}>▶</span>

                {isEditing ? (
                  <input
                    autoFocus
                    className={styles.stationInput}
                    defaultValue={station.Station_Name}
                    onClick={(e) => e.stopPropagation()}
                    onBlur={(e) => { onUpdateStation(station.Id_WI_Station, { Station_Name: e.target.value }); setEditingStation(null); }}
                    onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); }}
                  />
                ) : (
                  <span className={styles.stationName}>{station.Station_Name}</span>
                )}

                <button className={styles.iconBtn} title="แก้ไข"
                  onClick={(e) => { e.stopPropagation(); setEditingStation(station.Id_WI_Station); }}>✏️</button>
                <button className={styles.iconBtn} title="ลบ"
                  onClick={(e) => { e.stopPropagation(); if (confirm("ลบ Station นี้?")) onDeleteStation(station.Id_WI_Station); }}>🗑️</button>
              </div>

              {/* Operations */}
              {isOpen && (
                <div className={styles.opList}>
                  {ops.map((op) => {
                    const subs      = subsByOperation(op.Id_WI_Operation);
                    const opOpen    = openOps.has(op.Id_WI_Operation);
                    const opEditing = editingOp === op.Id_WI_Operation;

                    return (
                      <div key={op.Id_WI_Operation}>
                        <div className={styles.opRow} onClick={() => toggleOp(op.Id_WI_Operation)}>
                          <span className={`${styles.chevron} ${opOpen ? styles.chevronOpen : ""}`} style={{ fontSize: "8pt" }}>▶</span>

                          {opEditing ? (
                            <input
                              autoFocus
                              className={styles.opInput}
                              defaultValue={op.Operation_Name}
                              onClick={(e) => e.stopPropagation()}
                              onBlur={(e) => { onUpdateOperation(op.Id_WI_Operation, { Operation_Name: e.target.value }); setEditingOp(null); }}
                              onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); }}
                            />
                          ) : (
                            <span className={styles.opName}>{op.Operation_Name}</span>
                          )}

                          <button className={styles.iconBtn} title="แก้ไข"
                            onClick={(e) => { e.stopPropagation(); setEditingOp(op.Id_WI_Operation); }}>✏️</button>
                          <button className={styles.iconBtn} title="ลบ"
                            onClick={(e) => { e.stopPropagation(); if (confirm("ลบ Operation นี้?")) onDeleteOperation(op.Id_WI_Operation); }}>🗑️</button>
                        </div>

                        {/* Sub-operations */}
                        {opOpen && (
                          <div className={styles.subList}>
                            {subs.map((sub) => {
                              const subEditing = editingSub === sub.Id_Sub_WI_Operation;
                              return (
                                <div key={sub.Id_Sub_WI_Operation} className={styles.subRow}>
                                  <span className={styles.subBullet}>◦</span>
                                  {subEditing ? (
                                    <input
                                      autoFocus
                                      className={styles.subInput}
                                      defaultValue={sub.Operation_Name}
                                      onBlur={(e) => { onUpdateSubOperation(sub.Id_Sub_WI_Operation, { Operation_Name: e.target.value }); setEditingSub(null); }}
                                      onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); }}
                                    />
                                  ) : (
                                    <span className={styles.subName}>{sub.Operation_Name}</span>
                                  )}
                                  <button className={styles.iconBtn} title="แก้ไข"
                                    onClick={() => setEditingSub(sub.Id_Sub_WI_Operation)}>✏️</button>
                                  <button className={styles.iconBtn} title="ลบ"
                                    onClick={() => { if (confirm("ลบ Sub-Operation นี้?")) onDeleteSubOperation(sub.Id_Sub_WI_Operation); }}>🗑️</button>
                                </div>
                              );
                            })}

                            <button className={styles.addSubBtn}
                              onClick={() => { const id = onAddSubOperation(op.Id_WI_Operation); setEditingSub(id); }}>
                              + Sub-Operation
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <button className={styles.addOpBtn}
                    onClick={() => { const id = onAddOperation(station.Id_WI_Station); setEditingOp(id); setOpenStations((p) => new Set([...p, station.Id_WI_Station])); }}>
                    + Operation
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

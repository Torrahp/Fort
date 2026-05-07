/**
 * useDocumentStore
 * Local state mirroring the SQL schema exactly. No API calls.
 *
 * Tables:
 *   About_Document, Model_SAP, Model_Customer, tools,
 *   WI_station, Document_Station_Mapping,
 *   operation, sub_operation
 */
import { useState, useCallback } from "react";

const INITIAL_STATE = {
  // ── About_Document ────────────────────────────────────────────────────────
  document: {
    Document:       "W-PD1-3290 R.01",
    Issued_Date:    "",
    Effective_Date: "",
    Customer_Name:  "LALALAND Public Company Limited",
    FPN_ODC:        "",               // ← added
    Img_Prepared:   null,
    Img_Review:     null,
    Img_Approved:   null,
    Img_Controlled: null,
  },

  // ── Model_SAP (1 Document → many) ────────────────────────────────────────
  models: [
    { Model_SAP: "WP-500", Document: "W-PD1-3290 R.01" },
  ],

  // ── Model_Customer (1 Document → many) ───────────────────────────────────
  modelCustomers: [
    { Model_Customer_Name: "Toyota", Document: "W-PD1-3290 R.01" },
  ],

  // ── tools (1 Document → many) — tool_Name คือ PK ────────────────────────
  tools: [
    { tool_Name: "ไขควงปากแฉก", Document: "W-PD1-3290 R.01" },
  ],

  // ── WI_station (standalone) ───────────────────────────────────────────────
  stations: [
    { Id_WI_Station: 1, Station_Name: "ประกอบชิ้นส่วน" },
    { Id_WI_Station: 2, Station_Name: "ตรวจสอบคุณภาพ" },
  ],

  // ── Document_Station_Mapping (many-to-many junction) ─────────────────────
  mappings: [
    { Id: 1, Document: "W-PD1-3290 R.01", Id_WI_Station: 1 },
    { Id: 2, Document: "W-PD1-3290 R.01", Id_WI_Station: 2 },
  ],

  // ── operation (1 station → many) ─────────────────────────────────────────
  operations: [
    { Id_WI_Operation: 1, Id_WI_Station: 1, Operation_Name: "ติดตั้งบอร์ด PCB", images: null, Description: "" },
    { Id_WI_Operation: 2, Id_WI_Station: 1, Operation_Name: "ขันสกรูยึด",       images: null, Description: "" },
    { Id_WI_Operation: 3, Id_WI_Station: 2, Operation_Name: "วัดแรงดันไฟฟ้า",   images: null, Description: "" },
  ],

  // ── sub_operation (1 operation → many) ───────────────────────────────────
  subOperations: [
    { Id_Sub_WI_Operation: 1, Id_WI_Operation: 1, Operation_Name: "ตรวจสอบทิศทาง", images: null, Description: "" },
    { Id_Sub_WI_Operation: 2, Id_WI_Operation: 1, Operation_Name: "กดให้แน่น",     images: null, Description: "" },
  ],
};

let _id = 100;
const nextId = () => ++_id;

export function useDocumentStore() {
  const [document,        setDocument]        = useState(INITIAL_STATE.document);
  const [models,          setModels]          = useState(INITIAL_STATE.models);
  const [modelCustomers,  setModelCustomers]  = useState(INITIAL_STATE.modelCustomers);
  const [tools,           setTools]           = useState(INITIAL_STATE.tools);
  const [stations,      setStations]      = useState(INITIAL_STATE.stations);
  const [mappings,      setMappings]      = useState(INITIAL_STATE.mappings);
  const [operations,    setOperations]    = useState(INITIAL_STATE.operations);
  const [subOperations, setSubOperations] = useState(INITIAL_STATE.subOperations);

  // ── About_Document ────────────────────────────────────────────────────────
  const updateDocument = useCallback((patch) =>
    setDocument((prev) => ({ ...prev, ...patch })), []);

  // ── Model_SAP ─────────────────────────────────────────────────────────────
  const addModel = useCallback((modelSap) =>
    setModels((prev) => [...prev, { Model_SAP: modelSap, Document: document.Document }]),
  [document.Document]);

  const removeModel = useCallback((modelSap) =>
    setModels((prev) => prev.filter((m) => m.Model_SAP !== modelSap)), []);

  // ── Model_Customer — Model_Customer_Name เป็น PK ─────────────────────────
  const addModelCustomer = useCallback((name) => {
    const n = name.trim();
    if (!n) return;
    setModelCustomers((prev) =>
      prev.some((c) => c.Model_Customer_Name === n)
        ? prev
        : [...prev, { Model_Customer_Name: n, Document: document.Document }]
    );
  }, [document.Document]);

  const removeModelCustomer = useCallback((name) =>
    setModelCustomers((prev) => prev.filter((c) => c.Model_Customer_Name !== name)), []);

  // ── tools — tool_Name เป็น PK ────────────────────────────────────────────
  const addTool = useCallback((toolName) => {
    const name = toolName.trim();
    if (!name) return;
    // ป้องกัน duplicate PK
    setTools((prev) =>
      prev.some((t) => t.tool_Name === name)
        ? prev
        : [...prev, { tool_Name: name, Document: document.Document }]
    );
  }, [document.Document]);

  const updateTool = useCallback((oldName, newName) => {
    const name = newName.trim();
    if (!name || oldName === name) return;
    setTools((prev) =>
      prev.some((t) => t.tool_Name === name)
        ? prev   // ชื่อซ้ำ — ไม่อัปเดต
        : prev.map((t) => t.tool_Name === oldName ? { ...t, tool_Name: name } : t)
    );
  }, []);

  const removeTool = useCallback((toolName) =>
    setTools((prev) => prev.filter((t) => t.tool_Name !== toolName)), []);

  // ── WI_station ────────────────────────────────────────────────────────────
  const addStation = useCallback((stationName) => {
    const id = nextId();
    const newStation = { Id_WI_Station: id, Station_Name: stationName };
    setStations((prev) => [...prev, newStation]);
    setMappings((prev) => [...prev, { Id: nextId(), Document: document.Document, Id_WI_Station: id }]);
    return id;
  }, [document.Document]);

  const updateStation = useCallback((id, patch) =>
    setStations((prev) => prev.map((s) => s.Id_WI_Station === id ? { ...s, ...patch } : s)), []);

  const deleteStation = useCallback((id) => {
    setStations((prev) => prev.filter((s) => s.Id_WI_Station !== id));
    setMappings((prev) => prev.filter((m) => m.Id_WI_Station !== id));
    setOperations((prev) => {
      const removedIds = prev.filter((o) => o.Id_WI_Station === id).map((o) => o.Id_WI_Operation);
      setSubOperations((subs) => subs.filter((s) => !removedIds.includes(s.Id_WI_Operation)));
      return prev.filter((o) => o.Id_WI_Station !== id);
    });
  }, []);

  // ── operation ─────────────────────────────────────────────────────────────
  const addOperation = useCallback((stationId, name = "Operation ใหม่") => {
    const id = nextId();
    setOperations((prev) => [...prev, { Id_WI_Operation: id, Id_WI_Station: stationId, Operation_Name: name, images: null, Description: "" }]);
    return id;
  }, []);

  const updateOperation = useCallback((id, patch) =>
    setOperations((prev) => prev.map((o) => o.Id_WI_Operation === id ? { ...o, ...patch } : o)), []);

  const deleteOperation = useCallback((id) => {
    setOperations((prev) => prev.filter((o) => o.Id_WI_Operation !== id));
    setSubOperations((prev) => prev.filter((s) => s.Id_WI_Operation !== id));
  }, []);

  // ── sub_operation ─────────────────────────────────────────────────────────
  const addSubOperation = useCallback((operationId, name = "Sub-Operation ใหม่") => {
    const id = nextId();
    setSubOperations((prev) => [...prev, { Id_Sub_WI_Operation: id, Id_WI_Operation: operationId, Operation_Name: name, images: null, Description: "" }]);
    return id;
  }, []);

  const updateSubOperation = useCallback((id, patch) =>
    setSubOperations((prev) => prev.map((s) => s.Id_Sub_WI_Operation === id ? { ...s, ...patch } : s)), []);

  const deleteSubOperation = useCallback((id) =>
    setSubOperations((prev) => prev.filter((s) => s.Id_Sub_WI_Operation !== id)), []);

  // ── Derived ───────────────────────────────────────────────────────────────
  const modelCustomersByDocument = modelCustomers.filter((c) => c.Document === document.Document);

  const linkedStationIds = new Set(
    mappings.filter((m) => m.Document === document.Document).map((m) => m.Id_WI_Station)
  );
  const linkedStations       = stations.filter((s) => linkedStationIds.has(s.Id_WI_Station));
  const operationsByStation  = (stationId) => operations.filter((o) => o.Id_WI_Station === stationId);
  const subsByOperation      = (opId) => subOperations.filter((s) => s.Id_WI_Operation === opId);
  const toolsByDocument = tools.filter((t) => t.Document === document.Document);

  return {
    document, models, modelCustomers: modelCustomersByDocument,
    tools: toolsByDocument, stations, mappings, operations, subOperations,
    linkedStations, operationsByStation, subsByOperation,
    updateDocument,
    addModel, removeModel,
    addModelCustomer, removeModelCustomer,
    addTool, updateTool, removeTool,
    addStation, updateStation, deleteStation,
    addOperation, updateOperation, deleteOperation,
    addSubOperation, updateSubOperation, deleteSubOperation,
  };
}

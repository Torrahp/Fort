import { useState, useCallback } from "react";
import { useDocumentStore } from "../store/useDocumentStore.js";
import MenuBar             from "../components/editor/MenuBar.jsx";
import Canvas              from "../components/editor/Canvas.jsx";
import EditorNav           from "../components/sidebar/EditorNav.jsx";
import DocumentInfoForm    from "../components/forms/DocumentInfoForm.jsx";

export default function Editor() {
  const [showDocForm,         setShowDocForm]         = useState(false);
  const [selectedStationId,   setSelectedStationId]   = useState(null);
  const [selectedOperationId, setSelectedOperationId] = useState(null);

  const store = useDocumentStore();

  const selectedStation = store.linkedStations.find(
    (s) => s.Id_WI_Station === selectedStationId
  ) ?? null;

  const operations = selectedStation
    ? store.operationsByStation(selectedStation.Id_WI_Station)
    : [];

  // Save locally as JSON download
  const handleSave = useCallback(() => {
    const snapshot = {
      document:       store.document,
      models:         store.models,
      modelCustomers: store.modelCustomers,
      tools:          store.tools,
      stations:       store.stations,
      mappings:       store.mappings,
      operations:     store.operations,
      subOperations:  store.subOperations,
    };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
    const url  = URL.createObjectURL(blob);
    const a    = Object.assign(document.createElement("a"), {
      href: url, download: `${store.document.Document}.json`,
    });
    a.click();
    URL.revokeObjectURL(url);
  }, [store]);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" }}>

      <MenuBar
        documentTitle={store.document.Document}
        onSave={handleSave}
        isSaving={false}
        onOpenDocInfo={() => setShowDocForm(true)}
      />

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

        {/* ── Sidebar: structure management (add/delete/select) ── */}
        <EditorNav
          document={store.document}
          models={store.models}
          modelCustomers={store.modelCustomers}
          tools={store.tools}
          linkedStations={store.linkedStations}
          selectedStation={selectedStation}
          onSelectStation={(s) => {
            setSelectedStationId(s.Id_WI_Station);
            setSelectedOperationId(null);
          }}
          operationsByStation={store.operationsByStation}
          subsByOperation={store.subsByOperation}
          selectedOperationId={selectedOperationId}
          onSelectOperation={setSelectedOperationId}
          onAddStation={store.addStation}
          onDeleteStation={(id) => {
            store.deleteStation(id);
            if (selectedStationId === id) {
              setSelectedStationId(null);
              setSelectedOperationId(null);
            }
          }}
          onAddOperation={store.addOperation}
          onDeleteOperation={(id) => {
            store.deleteOperation(id);
            if (selectedOperationId === id) setSelectedOperationId(null);
          }}
          onAddSubOperation={store.addSubOperation}
          onDeleteSubOperation={store.deleteSubOperation}
          onOpenDocInfo={() => setShowDocForm(true)}
        />

        {/* ── Canvas: inline editing of all content ── */}
        <Canvas
          document={store.document}
          models={store.models}
          modelCustomers={store.modelCustomers}
          tools={store.tools}
          selectedStation={selectedStation}
          operations={operations}
          subsByOperation={store.subsByOperation}
          selectedOperationId={selectedOperationId}
          onSelectOperation={setSelectedOperationId}
          // Document fields
          onUpdateDocument={store.updateDocument}
          // Station name
          onUpdateStation={store.updateStation}
          // MODEL SAP tags
          onAddModel={store.addModel}
          onRemoveModel={store.removeModel}
          // MODEL CUSTOMER tags
          onAddModelCustomer={store.addModelCustomer}
          onRemoveModelCustomer={store.removeModelCustomer}
          // Tool tags
          onAddTool={store.addTool}
          onRemoveTool={store.removeTool}
          // Operations
          onUpdateOperation={store.updateOperation}
          onDeleteOperation={(id) => {
            store.deleteOperation(id);
            if (selectedOperationId === id) setSelectedOperationId(null);
          }}
          // Sub-operations
          onAddSubOperation={store.addSubOperation}
          onUpdateSubOperation={store.updateSubOperation}
          onDeleteSubOperation={store.deleteSubOperation}
        />

      </div>

      {showDocForm && (
        <DocumentInfoForm
          document={store.document}
          models={store.models}
          modelCustomers={store.modelCustomers}
          tools={store.tools}
          onUpdateDocument={store.updateDocument}
          onAddModel={store.addModel}
          onRemoveModel={store.removeModel}
          onAddModelCustomer={store.addModelCustomer}
          onRemoveModelCustomer={store.removeModelCustomer}
          onAddTool={store.addTool}
          onUpdateTool={store.updateTool}
          onRemoveTool={store.removeTool}
          onClose={() => setShowDocForm(false)}
        />
      )}

    </div>
  );
}

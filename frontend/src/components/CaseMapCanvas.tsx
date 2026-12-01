"use client";

import { useCallback } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  addEdge,
  Handle,
  Position,
  useReactFlow,
  type NodeProps,
  type Node,
  type Edge,
  type Connection,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const IRAC_NODE = "irac";

function IRACNode({ id, data }: NodeProps) {
  const { updateNodeData } = useReactFlow();
  return (
    <div
      style={{
        background: "var(--white)",
        border: "1px solid var(--silver)",
        borderTop: "3px solid var(--accent)",
        borderRadius: "10px",
        padding: "8px 10px",
        minWidth: "170px",
        boxShadow: "var(--shadow)",
        color: "var(--ink)",
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: "var(--slate)", width: 8, height: 8 }} />
      <textarea
        className="nodrag"
        value={data.label as string}
        onChange={(e) => updateNodeData(id, { label: e.target.value })}
        rows={2}
        style={{
          width: "100%",
          border: "none",
          background: "transparent",
          resize: "none",
          font: "inherit",
          fontSize: "12px",
          fontWeight: 600,
          color: "inherit",
          outline: "none",
          textAlign: "center",
          lineHeight: 1.4,
        }}
      />
      <Handle type="source" position={Position.Bottom} style={{ background: "var(--slate)", width: 8, height: 8 }} />
    </div>
  );
}

const nodeTypes = { [IRAC_NODE]: IRACNode };

const initialNodes: Node[] = [
  { id: "issues", type: IRAC_NODE, position: { x: 80, y: 20 }, data: { label: "Issues\nWhat is the legal question?" } },
  { id: "rules", type: IRAC_NODE, position: { x: 80, y: 180 }, data: { label: "Rules\nStatutes & precedents" } },
  { id: "application", type: IRAC_NODE, position: { x: 80, y: 340 }, data: { label: "Application\nApply law to facts" } },
  { id: "conclusion", type: IRAC_NODE, position: { x: 80, y: 500 }, data: { label: "Conclusion\nDisposition / ratio" } },
];

const initialEdges: Edge[] = [
  { id: "e-issues-rules", source: "issues", target: "rules", animated: true },
  { id: "e-rules-app", source: "rules", target: "application", animated: true },
  { id: "e-app-conc", source: "application", target: "conclusion", animated: true },
];

export default function CaseMapCanvas() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (connection: Connection) => setEdges((eds) => addEdge(connection, eds)),
    [setEdges]
  );

  const addNode = () => {
    const id = `node-${Date.now()}`;
    const newNode: Node = {
      id,
      type: IRAC_NODE,
      position: { x: 80 + ((nodes.length + 1) % 4) * 40, y: 20 + ((nodes.length + 1) % 5) * 100 },
      data: { label: "New step\nDouble-check the ratio" },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const resetMap = () => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  };

  return (
    <div>
      <div style={{ display: "flex", gap: "8px", marginBottom: "10px", flexWrap: "wrap" }}>
        <button className="primary" onClick={addNode}>＋ Add node</button>
        <button className="pill-btn" onClick={resetMap}>Reset map</button>
      </div>
      <div
        style={{
          height: "520px",
          width: "100%",
          border: "1px solid var(--silver)",
          borderRadius: "12px",
          background: "linear-gradient(135deg,#fafbfc,#eef0f2)",
          overflow: "hidden",
        }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
        >
          <Background color="#cbd1d7" gap={18} />
          <Controls />
        </ReactFlow>
      </div>
      <p className="notice">Drag nodes to rearrange · click a node label to edit it · drag from a node's bottom handle to connect.</p>
    </div>
  );
}

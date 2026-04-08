import { useState } from "react";

const API_URL = "http://localhost:3001/api/allocate";

const ALGO_COLORS = {
  firstFit: { accent: "#00e5ff", label: "First Fit", desc: "Allocates to first block that fits" },
  bestFit: { accent: "#69ff47", label: "Best Fit", desc: "Allocates to smallest sufficient block" },
  worstFit: { accent: "#ff6d00", label: "Worst Fit", desc: "Allocates to largest available block" },
};

function BlockBar({ original, remaining, size, label, processColor }) {
  const usedPct = ((original - remaining) / original) * 100;
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#888", marginBottom: 3 }}>
        <span>{label}</span>
        <span>{remaining} / {original} free</span>
      </div>
      <div style={{ height: 20, background: "#1a1a2e", borderRadius: 4, overflow: "hidden", position: "relative" }}>
        <div style={{
          position: "absolute", left: 0, top: 0, height: "100%",
          width: `${usedPct}%`,
          background: processColor || "#444",
          transition: "width 0.6s cubic-bezier(0.4,0,0.2,1)",
          borderRadius: "4px 0 0 4px"
        }} />
      </div>
    </div>
  );
}

function AlgoCard({ algoKey, data, blocks }) {
  const { accent, label, desc } = ALGO_COLORS[algoKey];
  const processColors = ["#c471ed", "#12c2e9", "#f64f59", "#f7971e", "#7bed9f", "#eccc68"];

  return (
    <div style={{
      background: "#0d0d1a",
      border: `1px solid ${accent}33`,
      borderRadius: 16,
      padding: 24,
      flex: "1 1 280px",
      minWidth: 280,
      boxShadow: `0 0 30px ${accent}11`
    }}>
      <div style={{ borderBottom: `1px solid ${accent}33`, paddingBottom: 14, marginBottom: 18 }}>
        <div style={{ fontSize: 11, letterSpacing: 3, color: accent, textTransform: "uppercase", marginBottom: 4 }}>{label}</div>
        <div style={{ fontSize: 12, color: "#666" }}>{desc}</div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, color: "#555", marginBottom: 10, letterSpacing: 2, textTransform: "uppercase" }}>Allocations</div>
        {data.allocations.map((a, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "8px 10px", borderRadius: 8, marginBottom: 6,
            background: a.allocated ? `${processColors[i % processColors.length]}11` : "#1a0a0a",
            border: `1px solid ${a.allocated ? processColors[i % processColors.length] + "44" : "#ff000022"}`
          }}>
            <div style={{
              width: 8, height: 8, borderRadius: "50%",
              background: a.allocated ? processColors[i % processColors.length] : "#ff4444",
              flexShrink: 0
            }} />
            <div style={{ flex: 1 }}>
              <span style={{ color: "#ccc", fontSize: 13 }}>P{a.process}</span>
              <span style={{ color: "#555", fontSize: 12 }}> ({a.size} KB)</span>
            </div>
            {a.allocated
              ? <span style={{ fontSize: 12, color: processColors[i % processColors.length] }}>→ Block {a.block}</span>
              : <span style={{ fontSize: 12, color: "#ff4444" }}>✗ No fit</span>}
          </div>
        ))}
      </div>

      <div>
        <div style={{ fontSize: 11, color: "#555", marginBottom: 10, letterSpacing: 2, textTransform: "uppercase" }}>Block Utilization</div>
        {data.finalBlocks.map((rem, i) => {
          const proc = data.allocations.find(a => a.block === i + 1);
          return (
            <BlockBar
              key={i}
              original={blocks[i]}
              remaining={rem}
              label={`Block ${i + 1} (${blocks[i]} KB)`}
              processColor={proc ? processColors[data.allocations.indexOf(proc) % processColors.length] : undefined}
            />
          );
        })}
      </div>

      <div style={{ marginTop: 16, paddingTop: 14, borderTop: `1px solid ${accent}22`, display: "flex", justifyContent: "space-between", fontSize: 12 }}>
        <span style={{ color: "#555" }}>Allocated</span>
        <span style={{ color: accent }}>{data.allocations.filter(a => a.allocated).length} / {data.allocations.length} processes</span>
      </div>
    </div>
  );
}

function TagInput({ label, values, onChange }) {
  const [input, setInput] = useState("");
  const add = () => {
    const v = parseInt(input.trim());
    if (!isNaN(v) && v > 0) { onChange([...values, v]); setInput(""); }
  };
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: 11, color: "#888", letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>{label}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
        {values.map((v, i) => (
          <span key={i} style={{
            background: "#1a1a2e", border: "1px solid #333", borderRadius: 6,
            padding: "4px 10px", fontSize: 13, color: "#ccc", cursor: "pointer", display: "flex", alignItems: "center", gap: 6
          }}>
            {v} KB
            <span onClick={() => onChange(values.filter((_, j) => j !== i))} style={{ color: "#666", fontSize: 16, lineHeight: 1 }}>×</span>
          </span>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && add()}
          placeholder="Size in KB..."
          style={{
            background: "#0d0d1a", border: "1px solid #333", borderRadius: 8,
            color: "#eee", padding: "8px 14px", fontSize: 13, outline: "none", flex: 1
          }}
        />
        <button onClick={add} style={{
          background: "#1a1a2e", border: "1px solid #333", borderRadius: 8,
          color: "#aaa", padding: "8px 16px", cursor: "pointer", fontSize: 13
        }}>Add</button>
      </div>
    </div>
  );
}

export default function App() {
  const [blocks, setBlocks] = useState([120, 300, 250, 600, 350]);
  const [processes, setProcesses] = useState([210, 180, 500, 260]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const run = async () => {
    if (!blocks.length || !processes.length) return;
    setLoading(true); setError(null);
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blocks, processes })
      });
      if (!res.ok) throw new Error("Server error");
      setResults(await res.json());
    } catch (e) {
      setError("Could not connect to backend. Make sure the server is running on port 3001.");
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#07071a",
      color: "#eee",
      fontFamily: "'Courier New', monospace",
      padding: "40px 24px"
    }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 40, textAlign: "center" }}>
          <div style={{ fontSize: 11, letterSpacing: 6, color: "#555", textTransform: "uppercase", marginBottom: 12 }}>
            Memory Management
          </div>
          <h1 style={{
            fontSize: "clamp(28px, 5vw, 52px)", fontWeight: 300, letterSpacing: -1,
            margin: 0, color: "#fff",
            textShadow: "0 0 40px #00e5ff44"
          }}>
            Dynamic Storage Allocation
          </h1>
          <p style={{ color: "#555", marginTop: 10, fontSize: 13 }}>
            First Fit &nbsp;·&nbsp; Best Fit &nbsp;·&nbsp; Worst Fit
          </p>
        </div>

        {/* Input Panel */}
        <div style={{
          background: "#0d0d1a", border: "1px solid #1f1f3a", borderRadius: 16,
          padding: 28, marginBottom: 32
        }}>
          <TagInput label={`Memory Blocks (${blocks.length})`} values={blocks} onChange={setBlocks} />
          <TagInput label={`Processes (${processes.length})`} values={processes} onChange={setProcesses} />

          {error && (
            <div style={{ color: "#ff6b6b", fontSize: 13, marginBottom: 16, padding: "10px 14px", background: "#ff000011", borderRadius: 8, border: "1px solid #ff000033" }}>
              {error}
            </div>
          )}

          <button
            onClick={run}
            disabled={loading || !blocks.length || !processes.length}
            style={{
              background: loading ? "#111" : "linear-gradient(135deg, #00e5ff22, #00b4d822)",
              border: "1px solid #00e5ff44",
              borderRadius: 10, color: loading ? "#555" : "#00e5ff",
              padding: "12px 32px", fontSize: 13, letterSpacing: 2,
              textTransform: "uppercase", cursor: loading ? "not-allowed" : "pointer",
              transition: "all 0.2s"
            }}
          >
            {loading ? "Running..." : "Run Simulation →"}
          </button>
        </div>

        {/* Results */}
        {results && (
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            {Object.keys(ALGO_COLORS).map(key => (
              <AlgoCard key={key} algoKey={key} data={results[key]} blocks={blocks} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

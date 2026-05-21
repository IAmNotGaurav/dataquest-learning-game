import { useState } from "react";

export default function App() {
  const correctSolution = [
    "Load Dataset",
    "Filter Completed Orders",
    "Calculate Revenue",
    "Show KPI",
  ];

  const [workflow, setWorkflow] = useState([]);
  const [message, setMessage] = useState("");

  const blocks = [
    "Load Dataset",
    "Filter Completed Orders",
    "Calculate Revenue",
    "Show KPI",
    "Create Dashboard",
    "Remove Duplicates",
  ];

  const addBlock = (block) => {
    setWorkflow([...workflow, block]);
  };

  const resetWorkflow = () => {
    setWorkflow([]);
    setMessage("");
  };

  const runMission = () => {
    if (
      JSON.stringify(workflow) ===
      JSON.stringify(correctSolution)
    ) {
      setMessage("✅ Mission Complete! +100 XP");
    } else {
      setMessage("❌ Incorrect workflow. Try again.");
    }
  };

  return (
    <div style={{ maxWidth: "900px", margin: "40px auto", padding: "20px" }}>
      <h1>🚀 DataQuest</h1>

      <h2>Mission 1: Calculate Sales Revenue</h2>

      <p>
        Arrange the blocks in the correct order to prepare sales
        data and calculate revenue.
      </p>

      <hr />

      <h3>Available Blocks</h3>

      {blocks.map((block) => (
        <button
          key={block}
          onClick={() => addBlock(block)}
          style={{
            margin: "5px",
            padding: "10px",
            cursor: "pointer",
          }}
        >
          {block}
        </button>
      ))}

      <hr />

      <h3>Your Workflow</h3>

      <ol>
        {workflow.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ol>

      <button onClick={runMission}>▶ Run Mission</button>

      <button
        onClick={resetWorkflow}
        style={{ marginLeft: "10px" }}
      >
        Reset
      </button>

      <h2>{message}</h2>
    </div>
  );
}
import { useMemo, useState } from "react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import "./App.css";

const missions = [
  {
    id: 1,
    title: "Sales Revenue",
    skill: "Python + SQL Basics",
    scenario:
      "You are working as a junior data analyst for an online retail company. The Sales Director has noticed that the monthly sales report includes cancelled and incomplete orders. Before the leadership meeting, you must calculate the true revenue generated only from completed orders.",
    correct: ["Load Dataset", "Filter Completed Orders", "Calculate Revenue", "Show KPI"],
    blocks: ["Load Dataset", "Filter Completed Orders", "Calculate Revenue", "Show KPI", "Remove Duplicates", "Create Dashboard"],
    hints: ["Start by loading the sales data.", "Cancelled and incomplete orders should not count.", "The KPI should be shown only after revenue is calculated."],
    explanation: [
      ["Load Dataset", "The sales records must be imported before analysis can begin."],
      ["Filter Completed Orders", "Only completed orders represent real revenue."],
      ["Calculate Revenue", "Revenue is calculated using quantity × price."],
      ["Show KPI", "The final revenue figure is presented as a business metric."],
    ],
    python: `sales = pd.read_csv("sales.csv")
sales = sales[sales["status"] == "Completed"]
sales["revenue"] = sales["quantity"] * sales["price"]
total_revenue = sales["revenue"].sum()`,
    sql: `SELECT SUM(quantity * price) AS total_revenue
FROM sales
WHERE status = 'Completed';`,
  },
  {
    id: 2,
    title: "Best Region",
    skill: "GROUP BY + Sorting",
    scenario:
      "The regional sales manager wants to know which region performed best this quarter. Your job is to group sales by region, calculate revenue for each region, and identify the top-performing region for the management report.",
    correct: ["Select Region", "Calculate Revenue", "Group By Region", "Sort Highest First", "Show Top Result"],
    blocks: ["Select Region", "Calculate Revenue", "Group By Region", "Sort Highest First", "Show Top Result", "Remove Missing Values"],
    hints: ["You need region information first.", "Revenue must be calculated before comparing regions.", "Sort descending to find the highest region."],
    explanation: [
      ["Select Region", "The analysis compares performance across regions."],
      ["Calculate Revenue", "Each sale needs a revenue value before totals can be created."],
      ["Group By Region", "Grouping combines all sales within each region."],
      ["Sort Highest First", "Sorting reveals the strongest region."],
      ["Show Top Result", "Management only needs the best-performing region."],
    ],
    python: `regional = sales.groupby("region")["revenue"].sum()
regional.sort_values(ascending=False).head(1)`,
    sql: `SELECT region, SUM(quantity * price) AS revenue
FROM sales
GROUP BY region
ORDER BY revenue DESC
LIMIT 1;`,
  },
  {
    id: 3,
    title: "Customer Retention",
    skill: "KPI Logic",
    scenario:
      "The marketing team is worried that customers are buying once and not returning. They ask you to calculate customer retention by identifying customers with more than one purchase and turning that into a retention KPI.",
    correct: ["Load Customer Data", "Find Repeat Customers", "Count Customers", "Calculate Retention Rate"],
    blocks: ["Load Customer Data", "Find Repeat Customers", "Count Customers", "Calculate Retention Rate", "Create Chart", "Sort Names"],
    hints: ["Start with customer records.", "Repeat customers are customers with more than one order.", "Retention should be shown as a percentage."],
    explanation: [
      ["Load Customer Data", "Retention analysis starts with customer-level records."],
      ["Find Repeat Customers", "Customers with more than one order show repeat behaviour."],
      ["Count Customers", "You need counts before calculating a rate."],
      ["Calculate Retention Rate", "The final KPI helps the business understand loyalty."],
    ],
    python: `repeat = customers[customers["orders"] > 1]
retention = len(repeat) / len(customers) * 100`,
    sql: `SELECT COUNT(CASE WHEN orders > 1 THEN customer_id END) * 100.0 / COUNT(*) AS retention_rate
FROM customers;`,
  },
  {
    id: 4,
    title: "Monthly Trend",
    skill: "Time Series",
    scenario:
      "The finance team wants to understand whether revenue is growing, declining, or staying flat across the year. You need to prepare a month-by-month revenue trend so the team can spot seasonal patterns.",
    correct: ["Load Sales Data", "Extract Month", "Group By Month", "Calculate Monthly Revenue", "Plot Trend"],
    blocks: ["Load Sales Data", "Extract Month", "Group By Month", "Calculate Monthly Revenue", "Plot Trend", "Filter Age"],
    hints: ["A trend needs a time field.", "Extract the month before grouping.", "A chart helps people understand movement over time."],
    explanation: [
      ["Load Sales Data", "The sales records provide the base for the trend."],
      ["Extract Month", "Monthly analysis requires a month value from the date."],
      ["Group By Month", "Grouping combines all sales within each month."],
      ["Calculate Monthly Revenue", "This creates the revenue value for each month."],
      ["Plot Trend", "A visual trend makes performance changes easier to understand."],
    ],
    python: `sales["month"] = pd.to_datetime(sales["date"]).dt.month
monthly = sales.groupby("month")["revenue"].sum()
monthly.plot()`,
    sql: `SELECT MONTH(order_date) AS month,
SUM(quantity * price) AS revenue
FROM sales
GROUP BY MONTH(order_date)
ORDER BY month;`,
  },
  {
    id: 5,
    title: "Executive Dashboard",
    skill: "Business Reporting",
    scenario:
      "The CEO does not want a spreadsheet full of raw data. They want a clear dashboard showing total revenue, the best-performing region, and customer retention. Your task is to prepare the key metrics and present them as business insights.",
    correct: ["Calculate Revenue KPI", "Find Best Region", "Calculate Retention", "Create Dashboard", "Present Insights"],
    blocks: ["Calculate Revenue KPI", "Find Best Region", "Calculate Retention", "Create Dashboard", "Present Insights", "Delete Data"],
    hints: ["Dashboards need useful KPIs first.", "Insights should come after calculations.", "Never delete useful business data."],
    explanation: [
      ["Calculate Revenue KPI", "Revenue gives the CEO a view of business performance."],
      ["Find Best Region", "Regional performance helps identify where the business is strongest."],
      ["Calculate Retention", "Retention shows whether customers are returning."],
      ["Create Dashboard", "A dashboard brings key metrics into one view."],
      ["Present Insights", "The final step explains what the numbers mean for decisions."],
    ],
    python: `dashboard = {
  "revenue": total_revenue,
  "best_region": best_region,
  "retention": retention_rate
}`,
    sql: `-- Dashboard metrics are usually created
-- using multiple SQL queries and visualised
-- inside a BI/reporting tool.`,
  },
];

export default function App() {
  const [page, setPage] = useState("home");
  const [missionId, setMissionId] = useState(1);
  const [completed, setCompleted] = useState([]);
  const [workflow, setWorkflow] = useState([]);
  const [attempts, setAttempts] = useState(3);
  const [hint, setHint] = useState(0);
  const [result, setResult] = useState(null);
  const [warning, setWarning] = useState(false);
  const [mode, setMode] = useState("builder");

  const mission = missions.find((m) => m.id === missionId);
  const xp = completed.length * 100;

  const available = useMemo(() => {
    return mission.blocks.filter((b) => !workflow.includes(b));
  }, [mission, workflow]);

  const unlocked = (id) => id === 1 || completed.includes(id - 1);

  function startMission(id) {
    if (!unlocked(id)) return;
    setMissionId(id);
    setWorkflow([]);
    setAttempts(3);
    setHint(0);
    setResult(null);
    setWarning(false);
    setMode("builder");
    setPage("game");
  }

  function isCorrect(answer) {
    return JSON.stringify(answer) === JSON.stringify(mission.correct);
  }

  function completeMission() {
    if (!completed.includes(mission.id)) {
      setCompleted([...completed, mission.id]);
    }
    setResult("success");
  }

  function wrongAnswer() {
    const left = attempts - 1;
    setAttempts(left);

    if (left <= 0) {
      setResult("failed");
    } else {
      setWarning(true);
    }
  }

  function runWorkflow() {
    isCorrect(workflow) ? completeMission() : wrongAnswer();
  }

  function chooseOption(option) {
    isCorrect(option) ? completeMission() : wrongAnswer();
  }

  function resetMission() {
    setWorkflow([]);
    setAttempts(3);
    setHint(0);
    setResult(null);
    setWarning(false);
  }

  function goNextMission() {
    const nextId = mission.id + 1;

    if (nextId <= missions.length) {
      startMission(nextId);
    } else {
      setPage("home");
      setResult(null);
    }
  }

  const mcqOptions = [
    mission.correct,
    [...mission.correct].reverse(),
    mission.blocks.slice(0, mission.correct.length),
  ];

  return (
    <div className="app">
      <div className="bg-grid"></div>
      <div className="orb orb-one"></div>
      <div className="orb orb-two"></div>

      <nav className="topbar">
        <button className="brand" onClick={() => setPage("home")}>
          <span className="brand-icon">DQ</span>
          <span>DataQuest</span>
        </button>

        <div className="top-stats">
          <span>{xp} XP</span>
          <span>{completed.length}/5 Complete</span>
        </div>
      </nav>

      {page === "home" ? (
        <>
          <section className="home-hero">
            <div className="hero-copy">
              <span className="eyebrow">Interactive Analytics Game</span>
              <h1>Learn analytics by solving business missions.</h1>
              <p>
                Build workflows, test your thinking, and see how Python and SQL turn
                business questions into useful insight.
              </p>
              <button className="primary-btn" onClick={() => startMission(1)}>
                Start Mission 1
              </button>
            </div>

            <div className="hero-visual">
              <div className="chart-card">
                <span></span><span></span><span></span><span></span>
              </div>
              <div className="floating-card">SQL</div>
              <div className="floating-card python">PY</div>
            </div>
          </section>

          <section className="info-row">
            <div className="info-card">
              <h2>What is Data Analytics?</h2>
              <p>
                Data analytics means collecting, cleaning, exploring, and interpreting
                data to support better decisions.
              </p>
            </div>
            <div className="info-card">
              <h2>How to Play</h2>
              <p>
                Select a mission, arrange the steps in the right order, use hints, and
                unlock the next level.
              </p>
            </div>
            <div className="info-card">
              <h2>Python & SQL</h2>
              <p>
                Python helps with analysis and automation. SQL helps query business
                data from databases.
              </p>
            </div>
          </section>

          <section className="missions">
            <h2>Select Your Mission</h2>
            <div className="mission-grid">
              {missions.map((m) => (
                <button
                  key={m.id}
                  className={`mission-card ${!unlocked(m.id) ? "locked" : ""}`}
                  onClick={() => startMission(m.id)}
                >
                  <span className="mission-number">Mission {m.id}</span>
                  <h3>{m.title}</h3>
                  <p>{m.skill}</p>
                  <strong>
                    {completed.includes(m.id)
                      ? "Completed"
                      : unlocked(m.id)
                      ? "Play"
                      : "Locked"}
                  </strong>
                </button>
              ))}
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="mission-header">
            <button className="back-link" onClick={() => setPage("home")}>
              Back to missions
            </button>
            <span className="eyebrow">Mission {mission.id}</span>
            <h1>{mission.title}</h1>
            <p>{mission.scenario}</p>
          </section>

          <main className="game-layout">
            <aside className="side-panel">
              <h2>Mission Rules</h2>
              <p>Build the workflow in the correct order.</p>
              <p>You have {attempts} attempt(s) left.</p>

              <div className="mode-switch">
                <button className={mode === "builder" ? "active" : ""} onClick={() => setMode("builder")}>
                  Build Workflow
                </button>
                <button className={mode === "mcq" ? "active" : ""} onClick={() => setMode("mcq")}>
                  MCQ
                </button>
              </div>

              <div className="hint-card">
                <h3>Hint</h3>
                <p>{mission.hints[hint]}</p>
                <button onClick={() => setHint(Math.min(hint + 1, mission.hints.length - 1))}>
                  Next Hint
                </button>
              </div>
            </aside>

            <section className="game-panel">
              {mode === "builder" ? (
                <>
                  <h2>Build Your Workflow</h2>
                  <div className="blocks">
                    {available.map((block) => (
                      <button key={block} onClick={() => setWorkflow([...workflow, block])}>
                        {block}
                      </button>
                    ))}
                  </div>

                  <div className="workflow">
                    {workflow.length === 0 ? (
                      <p>Click the blocks above in the correct order.</p>
                    ) : (
                      workflow.map((step, index) => (
                        <button
                          key={`${step}-${index}`}
                          onClick={() => setWorkflow(workflow.filter((_, i) => i !== index))}
                        >
                          <span>{index + 1}</span>{step}
                        </button>
                      ))
                    )}
                  </div>

                  <div className="action-row">
                    <button className="primary-btn" onClick={runWorkflow}>Run Workflow</button>
                    <button className="secondary-btn" onClick={resetMission}>Reset</button>
                  </div>
                </>
              ) : (
                <>
                  <h2>Choose the Correct Workflow</h2>
                  {mcqOptions.map((option, index) => (
                    <button className="mcq-card" key={index} onClick={() => chooseOption(option)}>
                      <strong>Option {String.fromCharCode(65 + index)}</strong>
                      <ol>{option.map((s) => <li key={s}>{s}</li>)}</ol>
                    </button>
                  ))}
                </>
              )}
            </section>
          </main>

          <section className="code-section">
            <div className="code-card">
              <h3>Python Equivalent</h3>
              <pre>{mission.python}</pre>
            </div>
            <div className="code-card">
              <h3>SQL Equivalent</h3>
              <pre>{mission.sql}</pre>
            </div>
          </section>
        </>
      )}

      {warning && (
        <div className="modal-overlay">
          <div className="result-modal warning">
            <button className="close-btn" onClick={() => setWarning(false)}>×</button>
            <div className="result-badge">!</div>
            <h2>Wrong Workflow</h2>
            <p>This workflow is not correct yet.</p>
            <p>You have <strong>{attempts}</strong> attempt(s) left.</p>
            <button className="primary-btn" onClick={() => setWarning(false)}>
              Try Again
            </button>
          </div>
        </div>
      )}

      {result && (
        <div className="modal-overlay">
          <div className={`result-modal ${result}`}>
            <button className="close-btn" onClick={() => setResult(null)}>×</button>
            <div className="result-badge">{result === "success" ? "✓" : "!"}</div>
            <h2>{result === "success" ? "Mission Complete" : "Mission Failed"}</h2>
            <p>
              {result === "success"
                ? "Great work. You solved the business workflow."
                : "No worries. Review the correct workflow and explanation below."}
            </p>

            <div className="answer-box">
              <h3>Correct Workflow</h3>
              {mission.correct.map((step, i) => (
                <p key={step}><span>{i + 1}</span>{step}</p>
              ))}
            </div>

            <div className="answer-box">
              <h3>Why this answer is right</h3>
              {mission.explanation.map(([title, text]) => (
                <p key={title}>
                  <strong>{title}:</strong> {text}
                </p>
              ))}
            </div>

            <div className="modal-actions">
              <button className="secondary-btn" onClick={() => setPage("home")}>
                Back to Missions
              </button>

              <button
                className="primary-btn"
                onClick={result === "success" ? goNextMission : resetMission}
              >
                {result === "success"
                  ? mission.id < missions.length
                    ? "Next Mission"
                    : "Finish Game"
                  : "Try Again"}
              </button>
            </div>
          </div>
        </div>
      )}
      <SpeedInsights />
    </div>
  );
}
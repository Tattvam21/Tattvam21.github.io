import { Bullets, Chips, Parts } from "../components.jsx";
import Journey from "../Journey.jsx";
import ProjectPage, { Closing, Section } from "../ProjectPage.jsx";

const BACK = "/#retail";
const wires = {
  a: "M150 40V68",
  b: "M100 112V129H75V146",
  c: "M144 168H156",
  d: "M225 190V207H170V224",
  n: "M75 190V207H130V224",
  e: "M150 268V302",
  r: "M220 324H284V246H220",
  f: "M150 346V368",
};
const nodes = [
  { id: "ask", x: 80, y: 6, w: 140, h: 34, name: "Your question" },
  { id: "planner", x: 60, y: 68, w: 180, h: 44, name: "Planner", sub: "Decides what is needed" },
  { id: "librarian", x: 6, y: 146, w: 138, h: 44, name: "Librarian", sub: "Finds the rules" },
  { id: "analyst", x: 156, y: 146, w: 138, h: 44, name: "Analyst", sub: "Writes safe SQL" },
  { id: "writer", x: 80, y: 224, w: 140, h: 44, name: "Writer", sub: "Explains the result" },
  { id: "reviewer", x: 80, y: 302, w: 140, h: 44, name: "Reviewer", sub: "AI and a code check" },
  { id: "answer", x: 80, y: 368, w: 140, h: 30, name: "Your answer" },
];
const steps = [
  { lit: ["ask", "planner"], go: ["a"], text: "A manager asks, “What were net sales in Q1 of FY26, by region?” The Planner decides what is needed, and turns away off-topic or private requests." },
  { lit: ["planner", "librarian"], go: ["b"], text: "The Librarian finds the company’s rules. Here, Q1 means October to December, and net sales leave out returned orders." },
  { lit: ["librarian", "analyst"], go: ["c"], text: "The Analyst writes one SQL query. Code checks it before it runs, and a query that fails can be fixed up to three times in total." },
  { lit: ["analyst", "writer"], go: ["d"], text: "The Writer explains the result in plain words. Questions about rules alone skip the SQL and come straight here." },
  { lit: ["reviewer", "writer"], go: ["e", "r"], text: "Code checks that every number comes from the facts, then an AI Reviewer reads the answer. A failed answer goes back once." },
  { lit: ["reviewer", "answer"], go: ["f"], text: "The manager sees the answer, the table, the SQL and the rules used. “And in Q2?” works as the next question." },
];
// What was tested, a note, the share that passed, and the score.
const results = [
  ["Full agent team", "30 questions with known answers", 96.7, "29/30"],
  ["The same AI model on its own", "It had the table list, but no company rules", 33.3, "10/30"],
  ["Reviewer, wrong answers", "Both misses had counted returned orders", 75, "6/8"],
  ["Reviewer, right answers", "All passed", 100, "5/5"],
];

export default function Retail() {
  return (
    <ProjectPage title="Retail Data Analyst Agent" back={BACK} backdrop="shop" links={[["journey", "How it works"], ["results", "Results"]]}>
      <Section id="intro" title="Retail Data Analyst Agent" opening>
        <p className="project-lead">Managers ask about sales in plain English. A team of AI agents finds the company’s rules, writes safe SQL, checks the answer and shows its work.</p>
        <h2 className="mid">The problem</h2>
        <p>Managers often wait for an analyst to answer simple questions. A chatbot can’t fill in, because it doesn’t know what the company means by “Q1”, it may run an unsafe query, and it sounds sure when it’s wrong.</p>
        <p><a href="https://youtu.be/lJU5t8VmdpE">Watch the 2-minute demo</a></p>
        <Chips items={["Python", "LangGraph", "LangChain", "Gemini Flash", "RAG", "Chroma", "DuckDB", "sqlglot", "FastAPI", "Streamlit", "PyTorch", "scikit-learn", "Docker", "GitHub Actions", "AWS"]} label="Built with" />
        <p className="note">The shop, its customers and the sales the agents answer from are all invented.</p>
      </Section>

      <Journey
        title="One question, start to finish"
        lead="Scroll to follow a question through the team."
        label="Diagram. Your question goes to the Planner, then the Librarian, which finds company rules. If numbers are needed, the Analyst writes SQL. The Writer explains the result, and the Reviewer passes it or sends it back once. Then you see the answer."
        nodes={nodes} wires={wires} notes={[]} steps={steps}
      />

      <Section id="safety" title="Safe by code">
        <p className="project-lead">These limits are in the code, so they don’t depend on the AI following its instructions.</p>
        <Parts items={[
          ["Read only", "The database opens as read-only, and only one SELECT query may run at a time."],
          ["Private details stay private", "The agents can reach four approved tables. Customer names and emails aren’t in them."],
          ["Limits on every query", "It returns at most 50 rows and stops after 10 seconds."],
          ["No invented numbers", "If an answer still has a number that isn’t in the facts after a second try, its text is removed."],
        ]} />
      </Section>

      <Section id="results" title="Results">
        <p className="project-lead">The same model went from 10 to 29 correct answers once it had the rules, the other agents and the checks.</p>
        <table>
          <thead><tr><th scope="col">Test</th><td /><th scope="col">Score</th></tr></thead>
          <tbody>
            {results.map(([test, note, share, score]) => (
              <tr key={test}>
                <th scope="row">{test}<span>{note}</span></th>
                <td><i className="bar" style={{ "--v": `${share}%` }} aria-hidden="true" /></td>
                <td className="score">{score}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>The team costs more to run: about 18 times the tokens, and 4.5 seconds for each question instead of 2.6.</p>
      </Section>

      <Section id="more" title="Beyond the chat">
        <Parts items={[
          ["Data pipeline", "New order files are checked before loading, and bad rows are set aside with a reason. It also loaded 1,027,001 rows of real UK shop data into a separate database."],
          ["Return-risk model", "A small PyTorch network was tested against logistic regression on newer orders. It wasn’t clearly better, so the app uses the simpler model."],
          ["Online on AWS", "The app runs in containers, with its keys in Secrets Manager and an email alarm for errors. It goes online only for demos, to save money."],
          ["Automatic deploys", "GitHub runs all the tests first, and a failing test stops the release. In a live test, the app answered all 414 checks during an update."],
        ]} />
        <p><a href="https://github.com/Tattvam21/retail-data-analyst-agent">View the retail-data-analyst-agent code</a></p>
      </Section>

      <Section id="limits" title="Known limits">
        <Bullets items={[
          "Thirty questions is a small exam, and the score moves a little between runs.",
          "Recording the demo exposed a wrong number that the exam had missed. It’s fixed, but the 30 questions haven’t been run again since.",
          "The AI Reviewer can miss an answer that forgot to leave out returned orders.",
          "It was built for about 12,000 orders, so it doesn’t show how the design works with very large data.",
          "Questions and results go to Google’s Gemini, so it should only be used with invented data.",
        ]} />
        <Closing back={BACK} />
      </Section>
    </ProjectPage>
  );
}

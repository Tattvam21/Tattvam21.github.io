import { Bullets, Chips, Parts } from "../components.jsx";
import Journey from "../Journey.jsx";
import ProjectPage, { Closing, Section } from "../ProjectPage.jsx";

const BACK = "/#finance";
const wires = {
  uv: "M170 40V62H225V84",
  ua: "M130 40V62H40V158H100V182",
  va: "M225 132V158H190V182",
  ar: "M100 230V256H75V280",
  ao: "M205 230V256H240V332",
  rp: "M75 328V352",
  ro: "M140 304H190V332",
};
const nodes = [
  { id: "user", x: 110, y: 6, w: 80, h: 34, name: "You" },
  { id: "voice", x: 160, y: 84, w: 134, h: 48, name: "Voice interface", sub: "Speech in, speech out" },
  { id: "agents", x: 70, y: 182, w: 160, h: 48, name: "Multi-agent service", sub: "Plans, checks, reports" },
  { id: "rag", x: 6, y: 280, w: 134, h: 48, name: "RAG assistant", sub: "Policies and invoices" },
  { id: "db", x: 6, y: 352, w: 134, h: 48, name: "PostgreSQL", sub: "with pgvector" },
  { id: "llm", x: 166, y: 332, w: 128, h: 48, name: "Ollama, local", sub: "qwen3:8b, bge-m3" },
];
const notes = [[232, 76, "WebSocket"], [47, 112, "Web dashboard"], [232, 154, "HTTP and SSE"], [107, 253, "HTTP"]];
const steps = [
  { lit: ["user", "voice"], go: ["uv"],
    text: "You hold a button and say, “Show me overdue invoices above one lakh.”" },
  { lit: ["voice", "agents"], go: ["va"],
    text: "The voice interface turns the audio into text on the device, cleans up the amount and submits the request." },
  { lit: ["agents", "rag", "db"], go: ["ar", "rp"],
    text: "The multi-agent service plans the work, then fetches invoices and policy clauses from the RAG assistant." },
  { lit: ["agents", "llm"], go: ["ao", "-ao"],
    text: "It calculates totals and late fees, writes a report and runs 16 checks on it." },
  { lit: ["voice", "user"], go: ["-va", "-uv"],
    text: "The voice interface follows progress live, then speaks an answer built from the report data." },
  { lit: ["agents"], at: [150, 176],
    text: "Any proposed action waits for a person to approve or reject it." },
];
const tools = ["Python", "FastAPI", "LangGraph", "RAG", "PostgreSQL + pgvector", "Ollama", "Pydantic", "faster-whisper", "Piper TTS", "WebSocket", "Server-Sent Events", "Docker", "pytest"];
// What was tested, a note, the share that passed, and the score.
const results = [
  ["RAG assistant, development questions", "Also used while debugging", 100, "40/40"],
  ["RAG assistant, held-out questions", "Also used while debugging", 100, "22/22"],
  ["Multi-agent service, three later request sets", "88% correct", 87.65, "71/81"],
  ["Reviewer, wrong figures and quotes planted", "All caught", 100, "15/15"],
  ["Reviewer, faults of meaning planted", "Missed both, see the limits below", 0, "0/2"],
  ["Email verifier, faults planted", "All caught", 100, "25/25"],
  ["Voice, live end-to-end clips", "After fixes, the other 3 were refused or asked to repeat", 90.6, "29/32"],
  ["Voice safety suite", "0 wrong executions in 50 cases", 100, "50/50"],
];

export default function Finance() {
  return (
    <ProjectPage title="Finance Operations AI Suite" back={BACK} backdrop="windows" links={[["journey", "How it works"], ["results", "Results"]]}>
      <Section id="intro" title="Finance Operations AI Suite" tone="dusk" opening>
        <p className="project-lead">Three connected local services that let a finance team ask about invoices and company policy, get a checked report, and do it by voice. No action is taken without a person approving it.</p>
        <h2 className="mid">The problem</h2>
        <p>Accounts-payable teams track overdue invoices across many vendors, each with its own terms and late fees. An AI assistant can speed this up, but a wrong amount or an unapproved payment is costly.</p>
        <p>So this project uses a language model where language is needed, and plain code to calculate, check and block.</p>
        <Chips items={tools} label="Built with" />
      </Section>

      <Journey
        title="One request, start to finish"
        lead="Each service calls only the one below it. Scroll to follow a question through the system."
        label="Diagram. You reach the multi-agent service through the web dashboard or the voice interface. The multi-agent service calls the RAG assistant, which reads PostgreSQL. Both use Ollama, which runs locally."
        nodes={nodes} wires={wires} notes={notes} steps={steps}
      />

      <Section id="rag" title="RAG and invoice assistant" tone="dusk">
        <p className="project-lead">Answers finance questions from policy PDFs and an invoice database, and cites the policy document and section.</p>
        <Parts items={[
          ["Reading the policies", "PDFs are split into section-aware chunks, embedded with bge-m3 and stored in pgvector."],
          ["Finding the right passage", "Vector search and PostgreSQL full-text search are merged with Reciprocal Rank Fusion."],
          ["Choosing where to look", "Policy questions go to retrieval, invoice questions go to parameterized SQL, and mixed questions use both."],
          ["Checking the answer", "Code compares numbers, counts and totals with the source data, adds missing policy conditions, and refuses questions the policies do not cover."],
          ["Streaming", "Answers are checked first, then streamed, so unverified text is never shown."],
        ]} />
        <p><a href="https://github.com/Tattvam21/finance-rag-assistant">View the finance-rag-assistant code</a></p>
      </Section>

      <Section id="agents" title="Multi-agent service" tone="dusk">
        <p className="project-lead">Turns a request into a structured report with proposed actions, each tied to evidence and policy.</p>
        <Parts items={[
          ["The workflow", "LangGraph connects manager, planner, research, finance, policy, report and reviewer steps, and routes between them as needed."],
          ["The reviewer", "16 rule-based checks recompute figures, query the RAG assistant again and confirm that policy quotes are exact. Failed reports go back for up to two retries, then to a person."],
          ["Human approval", "Email drafts are created only after a person approves the action. A separate verifier checks each draft."],
          ["Dry run only", "Sending is simulated and recorded in an append-only audit log."],
          ["Run API", "Submit a request, then poll its status or follow it live over SSE."],
        ]} />
        <p><a href="https://github.com/Tattvam21/finance-ops-agents">View the finance-ops-agents code</a></p>
      </Section>

      <Section id="voice" title="Voice interface" tone="dusk">
        <p className="project-lead">Adds speech to the multi-agent service without giving voice any power to change data.</p>
        <Parts items={[
          ["Speech on the device", "faster-whisper turns speech into text, and Piper turns text into speech."],
          ["No language model in the voice layer", "Requests are interpreted by rules, and spoken answers are built from report data."],
          ["Follow-up questions", "Each session remembers its filters, so “only above one lakh” narrows the last question."],
          ["Interrupting", "Pressing the talk button or sending text stops playback and discards audio from the old turn."],
          ["Simulated payments", "You must say an exact phrase such as “confirm payment 019” within 30 seconds. Other replies cancel, and amounts above ₹5,00,000 are refused. No money moves."],
          ["Read-only by test", "A test fails if the voice code ever calls an endpoint that changes data in the multi-agent service."],
        ]} />
        <p><a href="https://github.com/Tattvam21/finance-voice-agent">View the finance-voice-agent code</a></p>
      </Section>

      <Section id="results" title="Results" tone="dusk">
        <p className="project-lead">About 780 automated tests run across the three services. I also planted faults to see what the checks would miss.</p>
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
      </Section>

      <Section id="limits" title="Known limits" tone="dusk">
        <Bullets items={[
          "The data is synthetic: 90 invoices and 5 policy PDFs. The evaluation sets are small and were written alongside the project.",
          "Speech tests used synthetic voices, and accuracy varied by voice.",
          "The reviewer catches wrong figures and quotes, but not an invented reason in the commentary, which is labelled as unverified.",
          "Most of the response time in voice is spent waiting for the multi-agent run.",
          "There is no login layer, so the services are for local use only.",
        ]} />
        <p className="stack">This is a portfolio project built with AI assistance.</p>
        <Closing back={BACK} />
      </Section>
    </ProjectPage>
  );
}

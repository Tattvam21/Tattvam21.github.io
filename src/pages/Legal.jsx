import { Bullets, Chips, Parts } from "../components.jsx";
import Journey from "../Journey.jsx";
import ProjectPage, { Closing, Section } from "../ProjectPage.jsx";

const BACK = "/#legal";
const wires = {
  a: "M150 46V72",
  b: "M100 120V146H75V170",
  c: "M200 120V146H225V170",
  d: "M75 218V244H130V268",
  e: "M225 218V244H170V268",
  f: "M150 316V344",
  r: "M220 368H284V292H230",
};
const nodes = [
  { id: "ask", x: 80, y: 6, w: 140, h: 40, name: "Your question" },
  { id: "search", x: 60, y: 72, w: 180, h: 48, name: "Two searches", sub: "Ten pieces of law" },
  { id: "words", x: 6, y: 170, w: 138, h: 48, name: "By words", sub: "SQLite full-text" },
  { id: "meaning", x: 156, y: 170, w: 138, h: 48, name: "By meaning", sub: "bge-m3" },
  { id: "llm", x: 70, y: 268, w: 160, h: 48, name: "Qwen3, local", sub: "Writes and cites" },
  { id: "check", x: 80, y: 344, w: 140, h: 48, name: "Citation check", sub: "Plain Python" },
];
const steps = [
  { lit: ["ask", "search"], go: ["a"], text: "You ask, for example, “What is the punishment for identity theft?”" },
  { lit: ["search", "words", "meaning"], go: ["b"], text: "One search looks for your words. Another looks for text with a similar meaning, because people rarely use the wording of the law." },
  { lit: ["words", "meaning", "llm"], go: ["d"], text: "Results are taken from each search in turn. The best ten pieces go to a language model on your own computer, each with its exact place in the law." },
  { lit: ["llm", "check"], go: ["f"], text: "The model must name a place for every sentence, such as IT Act, Section 66C. Code then checks that each cited place is in the text the search found." },
  { lit: ["check", "llm"], go: ["r"], text: "If a citation is wrong or missing, the model gets one more try." },
  { lit: ["check"], at: [150, 338], text: "If it fails again, or the laws don’t cover the question, the app refuses and lists the closest sections instead." },
];
// What was tested, a note, the share that passed, and the score.
const results = [
  ["Questions these laws answer", "The answer cited an expected section", 92.5, "37/40"],
  ["Questions these laws don’t cover", "All refused", 100, "10/10"],
  ["The same 40 answers, read against the law", "Fully correct. 8 more were incomplete and 4 were wrong", 70, "28/40"],
  ["Automatic tests", "Parser, citation check, refusals and login", 100, "26/26"],
];

export default function Legal() {
  return (
    <ProjectPage title="Legal Research Assistant" back={BACK} backdrop="shelves" links={[["journey", "How it works"], ["results", "Results"]]}>
      <Section id="intro" title="Legal Research Assistant" tone="cave" opening>
        <p className="project-lead">Ask about Indian IT or data protection law and get an answer that names the section it came from. If the law doesn’t say, neither does the app.</p>
        <h2 className="mid">The problem</h2>
        <p>A language model can invent a section number that looks real. In legal research, that is worse than no answer.</p>
        <p>So the model only writes. Plain code decides whether its citations are allowed through.</p>
        <Chips items={["Python", "FastAPI", "RAG", "Ollama", "Qwen3 4B", "bge-m3", "SQLite", "pypdf", "Jinja2", "Docker"]} label="Built with" />
      </Section>

      <Journey
        title="One question, start to finish"
        lead="Scroll to follow a question from the search to the citation check."
        label="Diagram. Your question goes to two searches, one by words and one by meaning. The ten best pieces of law go to a local Qwen3 model. A citation check passes the answer, sends it back once, or refuses."
        nodes={nodes} wires={wires} notes={[]} steps={steps}
      />

      <Section id="laws" title="The laws inside" tone="cave">
        <p>Four official PDFs, split into 224 sections, rules and schedules. Each one is marked as in force, not yet in force or omitted.</p>
        <Parts items={[
          ["Information Technology Act, 2000", "125 sections and 1 schedule."],
          ["Digital Personal Data Protection Act, 2023", "44 sections and 1 schedule."],
          ["Digital Personal Data Protection Rules, 2025", "23 rules and 7 schedules."],
          ["IT Intermediary Guidelines Rules, 2021", "23 rules."],
        ]} />
      </Section>

      <Section id="parts" title="What was hard" tone="cave">
        <Parts items={[
          ["Reading the PDFs", "Headings came in several styles, so the first parser found 87 of the IT Act’s 125 sections. The final one finds all 125."],
          ["Old law in the footnotes", "Footnotes quote rules that have been replaced. They had to be left out without losing the real rules beside them."],
          ["Warnings you can rely on", "The model sometimes forgot to say that a law isn’t in force yet. Code now adds that warning."],
          ["Picking the model", "On the same 50 questions, the 4B model cited better than the 8B one, 37 to 35, and took about half the time."],
          ["Research threads", "Save the questions for each matter, pin sections and print a research note."],
          ["Private by design", "The model runs on your computer. The usage log leaves out the questions, because they could name a client."],
        ]} />
        <p><a href="https://github.com/Tattvam21/legal-research-assistant">View the legal-research-assistant code</a></p>
      </Section>

      <Section id="results" title="Results" tone="cave">
        <p className="project-lead">A good citation score hid incomplete answers, so the answers were also read against the law, with AI help.</p>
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

      <Section id="limits" title="Known limits" tone="cave">
        <Bullets items={[
          "The check proves that a cited place exists, not that the model understood it. Always open the linked section.",
          "Answers can leave out a condition or an exception.",
          "The IT Act’s Second Schedule and the Intermediary Rules’ appendix are not loaded yet.",
          "The in-force labels are entered by hand and will need updating as more of the data protection law starts.",
          "It is a research aid and does not give legal advice.",
        ]} />
        <Closing back={BACK} />
      </Section>
    </ProjectPage>
  );
}

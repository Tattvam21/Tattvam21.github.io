import { Bullets, Chips, Parts } from "../components.jsx";
import Journey from "../Journey.jsx";
import ProjectPage, { Closing, Section } from "../ProjectPage.jsx";

const BACK = "/#forestallers";
const wires = {
  a: "M125 54V88",
  b: "M125 134V168",
  c: "M125 214V248",
  r: "M215 271H265V191H215",
  d: "M125 294V340",
};
const nodes = [
  { id: "ask", x: 35, y: 8, w: 180, h: 46, name: "The question", sub: "What does wrong look like?" },
  { id: "rules", x: 35, y: 88, w: 180, h: 46, name: "Simple rules", sub: "For known mistakes" },
  { id: "model", x: 35, y: 168, w: 180, h: 46, name: "A model", sub: "For the unexpected" },
  { id: "test", x: 35, y: 248, w: 180, h: 46, name: "Planted errors", sub: "Does it really work?" },
  { id: "people", x: 35, y: 340, w: 180, h: 46, name: "Human review", sub: "A person decides" },
];
const notes = [[222, 236, "Missed"], [133, 322, "Caught"]];
const steps = [
  { lit: ["ask", "rules"], go: ["a"],
    text: "I started with what a reviewer needs to know: which records to open, and why." },
  { lit: ["rules", "model"], go: ["b"],
    text: "Known mistakes got plain rules first. A rule is quick to check and easy to explain." },
  { lit: ["model", "test"], go: ["c"],
    text: "Statistics and machine learning came next, for problems nobody had thought to write a rule for." },
  { lit: ["test", "model"], go: ["r"],
    text: "Then I planted errors I had made myself. The model ran without a single crash and missed every one, so I went back to find out why." },
  { lit: ["model", "test"], go: ["c"],
    text: "A simpler check fixed it. I ran the same test again, and this time the planted errors were caught." },
  { lit: ["test", "people"], go: ["d"],
    text: "The final decision stays with a person, so every result has to come with a reason they can read." },
];
const tools = ["Python", "pandas", "scikit-learn", "SHAP", "SQL", "SAP HANA", "ABAP", "Node.js", "React"];

export default function Internship() {
  return (
    <ProjectPage title="Finding errors in business data" back={BACK} backdrop="servers" links={[["journey", "How I worked"], ["learned", "Lessons"]]}>
      <Section id="intro" title="Finding errors in business data" opening>
        <p className="project-lead">How I approached anomaly detection during my AI/ML internship at Forestallers.</p>
        <h2 className="mid">The problem</h2>
        <p>Business records collect mistakes over the years. Nobody can check them all by hand, and fixed rules only catch problems someone has already thought of.</p>
        <p>I worked in a team on software that points people to the records worth checking.</p>
        <Chips items={tools} label="Tools I used" />
        <p className="note">This page is about my way of working. Company data, systems and internal details are left out on purpose.</p>
      </Section>

      <Journey
        title="How I worked"
        lead="Scroll to follow the steps, including the one that went wrong."
        label="Diagram of how I worked. Start with the question, write simple rules, add a model, then test with planted errors. If the test fails, go back and improve the model. When it passes, a person reviews the results."
        nodes={nodes} wires={wires} notes={notes} steps={steps}
      />

      <Section id="habits" title="What guided my decisions">
        <Parts items={[
          ["Use the right tool for each problem", "Rules, statistics and machine learning each find different mistakes, so I combined them instead of picking one."],
          ["Same data, same answer", "Early on, we had a language model suggest rules. We moved to fixed logic and explainable models, so results could be repeated."],
          ["Rare does not mean wrong", "When valid records were being flagged, I looked at why and removed the cause instead of hiding the results."],
          ["Keep private data where it is", "Where possible, the analysis went to the data, so the records did not have to be copied elsewhere."],
        ]} />
      </Section>

      <Section id="role" title="My part in the team">
        <Parts items={[
          ["What I built", "Most of the Python analysis and the server behind it, plus the tests that showed whether the detection worked."],
          ["What we shared", "Colleagues led other parts, including the later frontend rewrite. I built on their work and contributed features and fixes."],
        ]} />
      </Section>

      <Section id="learned" title="What I learned">
        <Bullets items={[
          "Code that runs without errors can still be wrong. I now test a model with cases where I already know the answer.",
          "Next time I would write that test before building the model.",
          "I would also collect feedback from reviewers from the first day, because it is the best measure of real accuracy.",
        ]} />
        <Closing back={BACK} />
      </Section>
    </ProjectPage>
  );
}

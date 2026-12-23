import { Bullets, Chips, Parts } from "../components.jsx";
import Journey from "../Journey.jsx";
import ProjectPage, { Closing, Section } from "../ProjectPage.jsx";

const BACK = "/#persona";
const wires = { a: "M150 46V72", b: "M110 120V146H75V170", c: "M75 218V246H120V270", d: "M190 120V146H225V270H200", e: "M150 318V346" };
const nodes = [
  { id: "msg", x: 80, y: 6, w: 140, h: 40, name: "Your message" },
  { id: "engine", x: 60, y: 72, w: 180, h: 48, name: "Persona engine", sub: "FastAPI" },
  { id: "mem", x: 6, y: 170, w: 138, h: 48, name: "Memory", sub: "ChromaDB and SQLite" },
  { id: "llm", x: 60, y: 270, w: 140, h: 48, name: "Phi-3, local", sub: "Writes the reply" },
  { id: "safe", x: 80, y: 346, w: 140, h: 48, name: "Safety filter", sub: "Checks the intent" },
];
const steps = [
  { lit: ["msg", "engine"], go: ["a"], text: "You pick a character and write, for example, “I want to become an AI engineer.”" },
  { lit: ["engine", "mem"], go: ["b"], text: "A trained classifier decides whether the message is worth remembering, and how important it is. Small talk is not stored." },
  { lit: ["mem", "llm"], go: ["c"], text: "The three most relevant memories and the last five messages are collected, only from this character’s own history." },
  { lit: ["engine", "llm"], go: ["d"], text: "The character’s role, traits, style and goals are added. A language model running on the same machine writes the reply." },
  { lit: ["llm", "safe"], go: ["e"], text: "A second classifier looks at what you were asking for. If it was unsafe, the reply is replaced with a polite refusal." },
];

export default function Persona() {
  return (
    <ProjectPage title="AI Persona Engine" back={BACK} backdrop="shelves" links={[["journey", "How it works"], ["cast", "Characters"]]}>
      <Section id="intro" title="AI Persona Engine" tone="cave" opening>
        <p className="project-lead">Chat with three AI characters that each keep their own memory of you.</p>
        <h2 className="mid">The problem</h2>
        <p>Most chatbots sound the same and forget what you told them. Giving one a personality in the prompt helps with the tone, but not with memory or safety.</p>
        <p>I built those parts as separate pieces around the language model, so each one can be tested and replaced.</p>
        <Chips items={["Python", "FastAPI", "Ollama", "Phi-3", "ChromaDB", "Sentence Transformers", "scikit-learn", "SQLite", "SQLModel", "Next.js", "TypeScript"]} label="Built with" />
      </Section>

      <Journey
        title="One message, start to finish"
        lead="Scroll to follow a message through the engine."
        label="Diagram. Your message enters the persona engine, which uses memory and a local Phi-3 model to write a reply. A safety filter checks the intent before you see it."
        nodes={nodes} wires={wires} notes={[]} steps={steps}
      />

      <Section id="cast" title="The characters" tone="cave">
        <p>Each character is one settings file with a role, traits, style rules and goals. Adding another means writing another file.</p>
        <Parts items={[
          ["Aria, coding mentor", "Very patient and friendly. Explains step by step and avoids jargon."],
          ["Vikram, technical interviewer", "Formal and direct. Asks short, hard questions and points out mistakes."],
          ["Neha, career coach", "Warm and calm. Asks questions that help you think about the long term."],
          ["Staying in role", "Ask about something outside a character’s field and they steer the chat back instead of guessing."],
        ]} />
      </Section>

      <Section id="parts" title="The parts I built" tone="cave">
        <Parts items={[
          ["Memory classifier", "Sorts messages into four levels, from small talk to important facts. I trained it on 600 examples with TF-IDF and logistic regression."],
          ["Safety classifier", "Trained on 720 examples. It separates harmful requests from questions about staying safe, which a simple word list would block too."],
          ["Finding memories", "Messages are compared by meaning, so “my job” can bring back something you said about work."],
          ["Mood tracking", "Each chat updates a running mood score, and small steps in friendliness, humour and formality."],
        ]} />
      </Section>

      <Section id="limits" title="Known limits" tone="cave">
        <Bullets items={[
          "Long-term memories are kept while the server runs. Saving them to disk is the next step.",
          "Mood and trait scores are tracked, but they do not change the replies yet.",
          "The training sets are small, so unusual wording can be sorted wrongly.",
        ]} />
        <p><a href="https://github.com/Tattvam21/AI-perosna-engine">View the persona code</a></p>
        <Closing back={BACK} />
      </Section>
    </ProjectPage>
  );
}

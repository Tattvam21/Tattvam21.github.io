import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Bullets, Chips, EMAIL, EmailLink, PageLink, Panel, RESUME, SectionLink, useTitle } from "../components.jsx";
import { reduce, setMotionPaused } from "../motion.js";
import Scene from "../Scene.jsx";
import Search from "../Search.jsx";
import { startWorld } from "../world.js";

// The pixel world behind the page, its altitude readout and the pause button.
function World() {
  const canvas = useRef(null);
  const altitude = useRef(null);
  const world = useRef(null);
  const [paused, setPaused] = useState(reduce.matches);

  useLayoutEffect(() => {
    world.current = startWorld(canvas.current, (text) => { altitude.current.textContent = text; });
    return () => world.current.stop();
  }, []);
  useEffect(() => { world.current.pause(paused); setMotionPaused(paused); }, [paused]);
  useEffect(() => {
    const follow = () => setPaused(reduce.matches);
    reduce.addEventListener("change", follow);
    return () => reduce.removeEventListener("change", follow);
  }, []);

  return (
    <>
      <canvas ref={canvas} id="world" aria-hidden="true" />
      <div className="hud">
        <span id="altitude" ref={altitude} aria-hidden="true" />
        <button type="button" onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"} motion</button>
      </div>
    </>
  );
}

const GITHUB = "https://github.com/Tattvam21";
const LINKEDIN = "https://www.linkedin.com/in/tattvam-kajavadara";

const highlights = [
  ["experience", "AI/ML intern", "At Forestallers, April to November 2026"],
  ["education", "9.47 CGPA", "Computer Engineering, graduating May 2027"],
  ["finance", "780 tests", "About 780 automated tests cover my finance AI suite"],
  ["rain", "0.84 F1", "Predicting heavy rain from satellite images"],
];
const ticker = ["Python", "PyTorch", "Computer vision", "LangGraph agents", "RAG with sources", "Anomaly detection", "FastAPI", "Grad-CAM", "Local LLMs with Ollama", "pgvector", "Docker", "AWS", "React"];

const kinds = ["All", "LLM apps", "Computer vision", "Text classification", "Algorithms"];
const projects = [
  {
    id: "finance", size: "wide", tone: "dusk", kind: "LLM apps", year: "2026", name: "Finance Operations AI Suite",
    lead: "Three connected services that let a finance team ask about invoices and company policy, get a checked report, and do it by voice.",
    text: "Agents write each report, then 16 rule-based checks look for mistakes. No action is taken without a person approving it, and the language and speech models run locally.",
    stats: [["About 780", "automated tests"], ["15 of 15", "planted wrong figures and quotes caught"], ["0", "wrong executions in 50 voice cases"]],
    stack: ["Python", "FastAPI", "LangGraph", "RAG", "pgvector", "Ollama", "WebSocket", "SSE", "Docker"],
    page: "/finance/", code: [["Assistant code", "finance-rag-assistant"], ["Agents code", "finance-ops-agents"], ["Voice code", "finance-voice-agent"]],
    label: "Animation: a spoken question goes to three AI agents, a report is written and checked, and a person stamps it.",
  },
  {
    id: "retail", size: "wide", tone: "storm", kind: "LLM apps", year: "2027", name: "Retail Data Analyst Agent",
    lead: "Managers ask about sales in plain English, and a team of AI agents answers with the table, the SQL and the company rules behind it.",
    text: "Code blocks unsafe queries and checks every number before it’s shown. The app has run on AWS, and a failing test stops a release. The agents answer from invented sales data.",
    stats: [["29 of 30", "test questions right, against 10 for the AI model alone"], ["223", "automated tests, run on every upload"], ["1 million", "rows of real UK sales loaded by its data pipeline"]],
    stack: ["Python", "LangGraph", "Gemini", "RAG", "DuckDB", "FastAPI", "PyTorch", "Docker", "AWS"],
    page: "/retail/", code: [["Watch the demo", "https://youtu.be/lJU5t8VmdpE"], ["View code", "retail-data-analyst-agent"]],
    label: "Animation: a shop manager’s question becomes a query, the database answers with a bar chart, and a check approves it. Every other time, an unsafe query is stopped before it reaches the database.",
  },
  {
    id: "legal", size: "wide", kind: "LLM apps", year: "2026", name: "Legal Research Assistant",
    lead: "Ask about Indian IT or data protection law and get an answer that names the exact section, or a clear refusal when the law doesn’t say.",
    text: "Code checks every citation before an answer is shown, and warns when a section is omitted or not yet in force. The model runs on your own computer, so questions stay private.",
    stats: [["37 of 40", "answers cited an expected section"], ["10 of 10", "questions outside these laws refused"], ["224", "sections, rules and schedules"]],
    stack: ["Python", "FastAPI", "RAG", "Ollama", "Qwen3", "bge-m3", "SQLite", "Docker"],
    page: "/legal/", code: [["View code", "legal-research-assistant"]],
    label: "Animation: a light searches four law books, an answer is written with its section marked, and a check either approves it or refuses it.",
  },
  {
    id: "rain", size: "half", tone: "storm", kind: "Computer vision", year: "2026", name: "Heavy rainfall nowcasting",
    lead: "A neural network that predicts heavy rain from INSAT-3D satellite images and shows what it was looking at.",
    text: "It learned from about 49,000 image patches, split in time order. A heatmap shows which part of the cloud led to each prediction.",
    stats: [["0.84", "F1-score"], ["92%", "accuracy"], ["3,069", "image sequences in the data"]],
    stack: ["PyTorch", "TensorFlow", "CNN", "Grad-CAM", "FastAPI", "Next.js"],
    page: "/rainfall/", code: [["View code", "insat-heavy-rain-nowcasting"]],
    label: "Animation: three satellite pictures pass through a neural network and become a heatmap and a chance of rain. The values are only an illustration.",
  },
  {
    id: "persona", size: "half", tone: "cave", kind: "LLM apps", year: "2026", name: "AI Persona Engine",
    lead: "Chat with a coding mentor, a technical interviewer and a career coach, who each keep their own memory of you.",
    text: "One trained classifier sorts what is worth remembering, and another checks each message for safety. The language model runs on your own machine.",
    stats: [["3", "characters with their own memory"], ["2", "trained classifiers"], ["1,320", "labelled examples to learn from"]],
    stack: ["FastAPI", "Ollama", "ChromaDB", "scikit-learn", "SQLite", "Next.js"],
    page: "/persona/", code: [["View code", "AI-perosna-engine"]],
    label: "Animation: three characters take turns speaking, and useful facts are filed on each one's own shelf.",
  },
  {
    id: "consultation", size: "third", kind: "Text classification", name: "Consultation comment analysis",
    text: "Sorts public comments on government consultations into negative, neutral, positive or suggestion, and shows the results on a dashboard.",
    stats: [["4", "kinds of comment"]],
    stack: ["DistilBERT", "PyTorch", "Streamlit", "Plotly"],
    code: [["View code", "Sentiment-analysis-of-comments-received-through-E-consultation-module"]],
  },
  {
    id: "toxic", size: "third", kind: "Text classification", name: "Toxic comment detection",
    text: "A text CNN that checks a comment for six kinds of abuse, such as threats and insults. How strict it is can be adjusted for each kind.",
    stats: [["6", "kinds of abuse"]],
    stack: ["TensorFlow", "Keras", "Streamlit"],
    code: [["View code", "Toxic-Comment-Detection-CNN"]],
  },
  {
    id: "grid", size: "third", kind: "Algorithms", name: "Smart grid load balancing",
    text: "Compares two ways to share power demand. On generated data, the quick method overloaded transformers. The exact one never did, but left some demand unserved.",
    stats: [["2", "methods compared"]],
    stack: ["Python", "Dynamic programming", "Greedy"],
    code: [["View code", "Load-Balancing-in-Smart-Grids-Divide-Conquer-Dynamic-Programming"]],
  },
];

const habits = [
  ["Ask first", "Which records does a reviewer need to open, and why?"],
  ["Start simple", "Known mistakes get plain rules that are easy to explain."],
  ["Add a model", "Statistics and machine learning look for what nobody wrote a rule for."],
  ["Try to break it", "I planted errors, saw the model miss them, and fixed it."],
];
const path = [
  ["2023", "Started B.E. Computer Engineering in Surat"],
  ["2024-25", "Web Development Tech Head, Google Developer Group"],
  ["2025-26", "AIML Tech Head, Google Developer Group"],
  ["Apr to Nov 2026", "AI/ML Intern at Forestallers"],
  ["Jan 2027", "Available for an internship"],
  ["May 2027", "Graduating"],
];
const awards = [
  ["SAP Code Unnati", "Finalist", "Innovation Hackathon", "Reached the final of the SAP Code Unnati Innovation Hackathon."],
  ["Google Developer Group", "Highest tier", "Generative AI Study Jam", "Finished at the highest tier of the study jam."],
  ["IBM, on Coursera", "9 courses", "Data Science Professional Certificate", "A nine-course professional certificate."],
  ["SAP Code Unnati", "2024-25", "Foundation Program", "Completed the foundation program."],
];
// Each row: skill, what it covers, where it was used
const skills = [
  ["Machine learning", [
    ["PyTorch", "A 9-channel CNN on satellite images, and a DistilBERT text classifier", "Projects"],
    ["TensorFlow and Keras", "A text CNN for six kinds of abuse", "Projects"],
    ["scikit-learn", "Trained classifiers that sort chat memories and check safety", "Projects"],
    ["Anomaly detection and SHAP", "Finding unusual records and explaining why they stand out", "Internship"],
    ["Computer vision", "CNNs, OpenCV and Grad-CAM heatmaps", "Projects"],
  ]],
  ["LLM applications", [
    ["RAG", "Answers from documents that name the source they used", "Projects"],
    ["LangGraph", "Agents that write reports, get checked and try again", "Projects"],
    ["Ollama", "Language models that run on the user's own machine", "Projects"],
    ["ChromaDB and pgvector", "Search by meaning, and long-term memory", "Projects"],
    ["NLP", "Sentiment, intent and safety classification", "Projects"],
  ]],
  ["Backend and data", [
    ["Python", "My main language, with NumPy and pandas for shaping data", "Internship"],
    ["FastAPI", "REST APIs, live progress over SSE, and WebSocket", "Projects"],
    ["PostgreSQL and SQL", "Storing, joining and querying data", "Projects"],
    ["pytest and Docker", "About 780 tests, and services that start together", "Projects"],
    ["AWS and GitHub Actions", "Containers that are tested, then released automatically", "Projects"],
  ]],
  ["Web, SAP and tools", [
    ["React and Next.js", "Dashboards, and this website", "Projects"],
    ["JavaScript, HTML and CSS", "I also mentored students in these", "Leadership"],
    ["SAP", "S/4HANA, HANA PAL, SQLScript, CDS, OData V4 and BTP", "Internship"],
    ["C++, C and Java", "Programming languages I also know", "Languages"],
    ["Git, GitHub and Jupyter", "Daily tools", "Tools"],
  ]],
];

const Bar = ({ left, right }) => <p className="bar-title"><span>{left}</span>{right && <span>{right}</span>}</p>;

function Project({ id, size, tone = "", kind, year, name, lead, text, stats, stack, page, code, label }) {
  return (
    <Panel as="article" id={id} className={`card ${size} ${tone}`}>
      <Bar left={kind} right={year} />
      <div className="card-body">
        {label && <Scene kind={id} label={label} />}
        <div>
          <h3>{name}</h3>
          {lead && <p className="project-lead">{lead}</p>}
          <p>{text}</p>
        </div>
        {stats && <dl className="stats">{stats.map(([n, what]) => <div key={what}><dt>{n}</dt><dd>{what}</dd></div>)}</dl>}
        <Chips items={stack} label="Built with" />
      </div>
      <p className="card-foot">
        {page && <PageLink to={page}>See how it works</PageLink>}
        {code.map(([what, repo]) => <a key={repo} href={repo.startsWith("https:") ? repo : `${GITHUB}/${repo}`}>{what}<span className="sr"> for {name}</span></a>)}
      </p>
    </Panel>
  );
}

function Projects() {
  const [kind, setKind] = useState("All");
  // A filtered list is short, so its cards grow to fill the row
  const found = projects.filter((p) => p.kind === kind);
  const shown = kind === "All" ? projects : found.map((p) => ({ ...p, size: p.page || found.length === 1 ? "wide" : "half" }));
  return (
    <section id="projects" className="wrap" aria-labelledby="proj-title">
      <div className="section-head">
        <h2 id="proj-title">Projects</h2>
        <div className="filters" role="group" aria-label="Filter projects">
          {kinds.map((k) => <button type="button" key={k} aria-pressed={k === kind} onClick={() => setKind(k)}>{k}</button>)}
        </div>
      </div>
      <div className="grid">{shown.map((p) => <Project key={p.id} {...p} />)}</div>
    </section>
  );
}

// There is no server, so the message opens in the visitor's own mailbox.
function MessageForm() {
  const send = (e) => {
    e.preventDefault();
    const { name, message } = Object.fromEntries(new FormData(e.currentTarget));
    const subject = encodeURIComponent(`Portfolio message from ${name}`), body = encodeURIComponent(message);
    if (e.nativeEvent.submitter?.value === "app") location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    else open(`https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${subject}&body=${body}`, "_blank", "noopener");
  };
  return (
    <form className="message" onSubmit={send}>
      <h3>Write a message</h3>
      <label>Your name<input name="name" autoComplete="name" required /></label>
      <label>Message<textarea name="message" rows="4" required /></label>
      <div className="actions">
        <button className="button" value="gmail">Open in Gmail</button>
        <button className="button quiet" value="app">Open in mail app</button>
      </div>
      <p className="note">Your message opens as a draft, so you can check it before sending.</p>
    </form>
  );
}

export default function Home() {
  useTitle("Tattvam Kajavadara, AI/ML engineer in Surat");
  return (
    <div className="home">
      <header className="top">
        <div className="top-row">
          <SectionLink to="top" className="logo" aria-label="Tattvam Kajavadara, back to top"><b aria-hidden="true">TK</b><span>Tattvam Kajavadara</span></SectionLink>
          <nav aria-label="Main">
            <SectionLink to="projects">Projects</SectionLink>
            <SectionLink to="experience">Experience</SectionLink>
            <SectionLink to="education">Education</SectionLink>
            <SectionLink to="skills">Skills</SectionLink>
            <SectionLink to="contact">Contact</SectionLink>
          </nav>
          <Search />
          <a className="tool gold" href={GITHUB}>GitHub</a>
        </div>
      </header>

      <main id="main">
        <section id="top" className="wrap hero" aria-labelledby="name">
          <p className="status">Open to AI/ML and software internships from January 2027</p>
          <div className="frame">
            <p className="frame-top"><span>Surat, India</span><span>B.E. Computer Engineering</span></p>
            <h1 id="name"><span>Tattvam</span> <span>Kajavadara</span></h1>
            <div className="intro">
              <p className="lead">I build machine learning and LLM applications in Python, and I test them until I find where they fail.</p>
              <p>Final-year student and former AI/ML intern at Forestallers. Remote or in-office in India.</p>
            </div>
            <p className="actions">
              <SectionLink to="projects" className="button">See my projects</SectionLink>
              <a className="button quiet" href={RESUME} target="_blank" rel="noopener">Resume</a>
              <a className="button quiet" href={LINKEDIN}>LinkedIn</a>
              <EmailLink className="button quiet">Email me</EmailLink>
            </p>
          </div>
          <ul className="highlights" aria-label="Highlights">
            {highlights.map(([to, big, text]) => <li key={to}><SectionLink to={to}><strong>{big}</strong><span>{text}</span></SectionLink></li>)}
          </ul>
        </section>

        <div className="ticker" aria-hidden="true"><div>{[...ticker, ...ticker].map((word, i) => <span key={i}>{word}</span>)}</div></div>

        <Projects />

        <section id="experience" className="wrap" aria-labelledby="work-title">
          <div className="section-head"><h2 id="work-title">Experience</h2></div>
          <div className="grid">
            <Panel as="article" id="forestallers" className="card wide">
              <Bar left="Forestallers" right="April to November 2026" />
              <div className="card-body">
                <Scene kind="records" label="Animation: records pass a scanner on a conveyor belt, and the unusual ones are lifted out for a person to check." />
                <div>
                  <h3>AI/ML Intern</h3>
                  <p className="project-lead">Nobody can check every business record by hand. A reviewer needs to know which ones to open, and why.</p>
                  <Bullets items={[
                    "In a team, I built most of a Python pipeline that combines rules, statistics and machine learning.",
                    "I started with simple checks, then tested the model with errors I had planted.",
                    "Every result comes with a reason, and a person makes the final decision.",
                  ]} />
                </div>
                <ol className="steps">{habits.map(([name, text]) => <li key={name}><strong>{name}</strong>{text}</li>)}</ol>
              </div>
              <p className="card-foot"><PageLink to="/internship/">See how I worked</PageLink></p>
            </Panel>
            <Panel as="article" className="card half dusk">
              <Bar left="Google Developer Group" right="2025-26" />
              <div className="card-body">
                <h3>AIML Tech Head</h3>
                <p>Led AI/ML sessions and workshops for students at my college.</p>
                <Chips items={["AI/ML", "Workshops", "Leadership"]} />
              </div>
            </Panel>
            <Panel as="article" className="card half dusk">
              <Bar left="Google Developer Group" right="2024-25" />
              <div className="card-body">
                <h3>Web Development Tech Head</h3>
                <p>Mentored students in HTML, CSS and JavaScript.</p>
                <Chips items={["HTML", "CSS", "JavaScript", "Mentoring"]} />
              </div>
            </Panel>
          </div>
        </section>

        <div id="city" className="city" aria-hidden="true"></div>

        <section id="education" className="wrap" aria-labelledby="edu-title">
          <div className="section-head"><h2 id="edu-title">Education and awards</h2></div>
          <div className="grid">
            <Panel className="card degree">
              <p>B.E. Computer Engineering</p>
              <p className="huge">9.47</p>
              <p><strong>CGPA out of 10</strong></p>
              <p>C. K. Pithawala College of Engineering and Technology, Surat. 2023 to May 2027.</p>
              <p>I speak English, Hindi and Gujarati.</p>
            </Panel>
            <ul className="awards">
              {awards.map(([from, tag, name, text]) => (
                <Panel as="li" className="cave" key={name}><p className="award-top"><span>{from}</span><b>{tag}</b></p><h3>{name}</h3><p>{text}</p></Panel>
              ))}
            </ul>
            <Panel className="card wide cave">
              <Bar left="My path so far" />
              <div className="card-body"><ol className="path">{path.map(([when, what]) => <li key={when}><strong>{when}</strong>{what}</li>)}</ol></div>
            </Panel>
          </div>
        </section>

        <section id="skills" className="wrap" aria-labelledby="skills-title">
          <div className="section-head"><h2 id="skills-title">Skills</h2></div>
          <div className="grid">
            {skills.map(([group, rows]) => (
              <Panel className="card half cave" key={group}>
                <Bar left={group} right="Where I used it" />
                <ul className="skill-rows">{rows.map(([name, text, where]) => <li key={name}><strong>{name}</strong><b>{where}</b><span>{text}</span></li>)}</ul>
              </Panel>
            ))}
          </div>
        </section>
      </main>

      <footer id="contact" className="wrap contact">
        <Panel className="card">
          <div className="contact-side">
            <h2>Have an internship in mind?</h2>
            <p>I’m available from January 2027.</p>
            <p className="email"><EmailLink>{EMAIL}</EmailLink></p>
            <p className="links">
              <a href={LINKEDIN}>LinkedIn</a>
              <a href={GITHUB}>GitHub</a>
              <a href={RESUME} target="_blank" rel="noopener">Resume (PDF)</a>
              <SectionLink to="top">Back to orbit</SectionLink>
            </p>
          </div>
          <MessageForm />
        </Panel>
      </footer>
      <World />
    </div>
  );
}

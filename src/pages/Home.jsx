import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Chips, EMAIL, PageLink, Panel, Parts, RESUME, SectionLink, useTitle } from "../components.jsx";
import { reduce, setMotionPaused } from "../motion.js";
import Scene from "../Scene.jsx";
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

const highlights = [
  ["finance", "780 tests", "About 780 automated tests cover my finance AI suite"],
  ["rain", "0.84 F1", "Predicting heavy rain from satellite images"],
  ["experience", "AI/ML intern", "At Forestallers, April to November 2026"],
  ["background", "9.47 CGPA", "Computer Engineering, graduating May 2027"],
];
const habits = [
  ["Ask first", "Which records does a reviewer need to open, and why?"],
  ["Start simple", "Known mistakes get plain rules that are easy to explain."],
  ["Add a model", "Statistics and machine learning look for what nobody wrote a rule for."],
  ["Try to break it", "I planted errors, saw the model miss them, and fixed it."],
];
const more = [
  ["Consultation comment analysis", "Sorts public comments on government consultations into negative, neutral, positive or suggestion, and shows the results on a dashboard.", "DistilBERT, PyTorch, Streamlit, Plotly", "Sentiment-analysis-of-comments-received-through-E-consultation-module"],
  ["Toxic comment detection", "A text CNN that checks a comment for six kinds of abuse, such as threats and insults. The threshold can be adjusted for each kind.", "TensorFlow, Keras, Streamlit", "Toxic-Comment-Detection-CNN"],
  ["Smart grid load balancing", "Compares two ways to share power demand between transformers. On generated data, the quick greedy method overloaded them. The exact method never did, but had to leave some demand unserved.", "Python, dynamic programming, greedy algorithms", "Load-Balancing-in-Smart-Grids-Divide-Conquer-Dynamic-Programming"],
];
const path = [
  ["2023", "Started B.E. Computer Engineering in Surat"],
  ["2024-25", "Web Development Tech Head, Google Developer Group"],
  ["2025-26", "AIML Tech Head, Google Developer Group"],
  ["Apr to Nov 2026", "AI/ML Intern at Forestallers"],
  ["Jan 2027", "Available for an internship"],
  ["May 2027", "Graduating"],
];

export default function Home() {
  useTitle("Tattvam Kajavadara, AI/ML engineer in Surat");
  return (
    <div className="home">
      <header className="top">
        <nav aria-label="Main">
          <SectionLink to="experience">Experience</SectionLink>
          <SectionLink to="projects">Projects</SectionLink>
          <SectionLink to="background">Background</SectionLink>
          <SectionLink to="contact">Contact</SectionLink>
        </nav>
      </header>

      <main id="main">
        <section className="wrap hero" aria-labelledby="name">
          <h1 id="name"><span>Tattvam</span> <span>Kajavadara</span></h1>
          <div className="intro">
            <p className="lead">I build machine learning and LLM applications in Python, and I test them until I find where they fail.</p>
            <p>Final-year Computer Engineering student in Surat, India. Looking for an AI/ML or software internship from January 2027, remote or in-office in India.</p>
            <p className="actions">
              <a className="button" href={`mailto:${EMAIL}`}>Email me</a>
              <a className="button quiet" href={RESUME} download>Download resume</a>
            </p>
          </div>
          <ul className="highlights" aria-label="Highlights">
            {highlights.map(([to, big, text]) => <li key={to}><SectionLink to={to}><strong>{big}</strong><span>{text}</span></SectionLink></li>)}
          </ul>
        </section>

        <section id="experience" aria-labelledby="work-title">
          <div className="wrap">
            <Panel id="forestallers">
              <h2 id="work-title">Finding errors in business data</h2>
              <p className="meta">AI/ML Intern at Forestallers, April to November 2026</p>
              <div className="split">
              <div>
              <h3>The problem</h3>
              <p>Nobody can check every business record by hand. A reviewer needs to know which ones to open, and why.</p>
              <h3>How I worked</h3>
              <p>In a team, I built most of a Python pipeline that combines rules, statistics and machine learning. I started with simple checks, then tested the model with errors I had planted.</p>
              <p>Every result comes with a reason, and a person makes the final decision.</p>
              </div>
              <Scene kind="records" label="Animation: records pass a scanner on a conveyor belt, and the unusual ones are lifted out for a person to check." />
              </div>
              <ol className="steps">{habits.map(([name, text]) => <li key={name}><strong>{name}</strong>{text}</li>)}</ol>
              <p className="actions"><PageLink to="/internship/">See how I worked</PageLink></p>
            </Panel>
          </div>
        </section>

        <section id="projects" className="wrap" aria-labelledby="proj-title">
          <h2 id="proj-title" className="big">Projects</h2>
          <Panel as="article" id="rain" className="storm">
            <h3>Heavy rainfall nowcasting</h3>
            <div className="split">
              <div>
                <p className="project-lead">A neural network that predicts heavy rain from INSAT-3D satellite images and shows what it was looking at.</p>
                <ul>
                  <li>It reached a 0.84 F1-score and 92% accuracy.</li>
                  <li>A Grad-CAM heatmap shows which part of the cloud led to each prediction.</li>
                  <li>Results appear on a web dashboard and can be saved as a PDF report.</li>
                </ul>
              </div>
              <Scene kind="rain" label="Animation: three satellite pictures pass through a neural network and become a heatmap and a chance of rain. The values are only an illustration." />
            </div>
            <Parts items={[
              ["What it sees", "Three moments in time. Each has two heat images and one water vapour image, so 9 channels in total."],
              ["What it learned from", "About 49,000 image patches, split in time order so the test data came after the training data."],
              ["What it answers", "The chance of heavy rain in each patch, three frames ahead."],
              ["What a person gets", "A low, medium or high risk level with the heatmap beside it."],
            ]} />
            <p className="stack">PyTorch, TensorFlow, CNN, Grad-CAM, FastAPI, Next.js</p>
            <p className="actions"><PageLink to="/rainfall/">See how it works</PageLink> <a className="button quiet" href="https://github.com/Tattvam21/insat-heavy-rain-nowcasting">View code</a></p>
          </Panel>
          <Panel as="article" id="finance" className="dusk">
            <h3>Finance Operations AI Suite</h3>
            <div className="split">
              <div>
                <p className="project-lead">Three connected services that let a finance team ask about invoices and company policy, get a checked report, and do it by voice.</p>
                <p>No action is taken without a person approving it. The language and speech models run locally.</p>
                <ul>
                  <li>About 780 automated tests cover the three services.</li>
                  <li>A 50-case voice safety suite ended with 0 wrong executions.</li>
                </ul>
              </div>
              <Scene kind="finance" label="Animation: a spoken question goes to three AI agents, a report is written and checked, and a person stamps it." />
            </div>
            <Parts items={[
              ["RAG assistant", "Answers from policy documents and invoice data, and names the document and section it used."],
              ["Multi-agent service", "Agents write each report, then 16 rule-based checks look for mistakes. Failed reports go back for another try, then to a person."],
              ["Voice interface", "You can ask questions by voice, but voice can never change data."],
              ["Tested with planted faults", "I put wrong figures and quotes into reports on purpose. The reviewer caught all 15."],
            ]} />
            <p className="stack">Python, FastAPI, LangGraph, RAG, pgvector, Ollama, WebSocket, SSE, Docker</p>
            <p className="actions"><PageLink to="/finance/">See how it works</PageLink></p>
          </Panel>
          <div id="city" className="city" aria-hidden="true"></div>
          <Panel as="article" id="persona" className="cave">
            <h3>AI Persona Engine</h3>
            <div className="split">
              <div>
                <p className="project-lead">Chat with three AI characters that each keep their own memory of you.</p>
                <p>A machine learning model sorts what is worth remembering, and replies pass through a safety filter based on the user’s intent.</p>
                <ul>
                  <li>Aria is a coding mentor, Vikram a technical interviewer and Neha a career coach.</li>
                  <li>The language model runs locally, so chats stay on the machine.</li>
                </ul>
              </div>
              <Scene kind="persona" label="Animation: three characters take turns speaking, and useful facts are filed on each one’s own shelf." />
            </div>
            <p className="stack">FastAPI, Ollama, ChromaDB, scikit-learn, SQLite, Next.js</p>
            <p className="actions"><PageLink to="/persona/">See how it works</PageLink> <a className="button quiet" href="https://github.com/Tattvam21/AI-perosna-engine">View code</a></p>
          </Panel>
          <div id="more" className="more">
            <h2>More things I built</h2>
            <div className="cards">
              {more.map(([name, text, stack, repo]) => (
                <Panel as="article" className="cave" key={repo}>
                  <h3>{name}</h3>
                  <p>{text}</p>
                  <p className="stack">{stack}</p>
                  <p><a href={`https://github.com/Tattvam21/${repo}`}>View the code<span className="sr"> for {name}</span></a></p>
                </Panel>
              ))}
            </div>
          </div>
        </section>

        <section id="background" className="wrap" aria-labelledby="bg-title">
          <h2 id="bg-title" className="big">Background</h2>
          <Panel className="cave">
            <h3>My path so far</h3>
            <ol className="path">{path.map(([when, what]) => <li key={when}><strong>{when}</strong>{what}</li>)}</ol>
          </Panel>
          <Panel className="cave"><dl className="two">
            <div><dt>Education</dt><dd><strong>B.E. Computer Engineering, CGPA 9.47/10</strong><br />C. K. Pithawala College of Engineering and Technology, Surat. Graduating May 2027.</dd></div>
                <div><dt>Leadership</dt><dd><strong>Google Developer Group</strong><br />AIML Tech Head, 2025-26: led AI/ML sessions and workshops.<br />Web Development Tech Head, 2024-25: mentored students in HTML, CSS and JavaScript.</dd></div>
                <div><dt>Awards and certificates</dt><dd>Finalist, SAP Code Unnati Innovation Hackathon<br />Highest tier, GDG Generative AI Study Jam<br />IBM Data Science Professional Certificate (Coursera, 9 courses)<br />SAP Code Unnati Foundation Program, 2024-25</dd></div>
            <div><dt>Spoken languages</dt><dd>English, Hindi and Gujarati</dd></div>
          </dl></Panel>
          <Panel className="cave" id="skills">
            <h3>Skills</h3>
            <dl className="two"><div><dt>Programming languages</dt><dd><Chips items={["Python", "SQL", "JavaScript", "C++", "C", "Java"]} /></dd></div>
                <div><dt>Machine learning and AI</dt><dd><Chips items={["PyTorch", "TensorFlow", "scikit-learn", "CNNs", "computer vision", "anomaly detection", "SHAP", "RAG", "LangGraph", "Ollama", "NLP"]} /></dd></div>
                <div><dt>Backend and data</dt><dd><Chips items={["FastAPI", "REST APIs", "SSE", "Docker", "pytest", "PostgreSQL", "pgvector", "ChromaDB", "NumPy", "pandas"]} /></dd></div>
                <div><dt>Web, SAP and tools</dt><dd><Chips items={["React", "Node.js", "Next.js", "HTML", "CSS", "SAP S/4HANA", "HANA PAL", "SQLScript", "CDS", "OData V4", "BTP", "Git", "GitHub", "Jupyter"]} /></dd></div></dl>
          </Panel>
        </section>
      </main>

      <footer id="contact" className="wrap contact">
        <Panel className="cave">
          <h2>Have an internship in mind?</h2>
          <p>I’m available from January 2027.</p>
          <p className="email"><a href={`mailto:${EMAIL}`}>tattvam74@gmail.com</a></p>
          <p className="links">
            <a href="https://www.linkedin.com/in/tattvam-kajavadara">LinkedIn</a>
            <a href="https://github.com/Tattvam21">GitHub</a>
            <a href={RESUME} download>Resume (PDF)</a>
          </p>
        </Panel>
      </footer>
      <World />
    </div>
  );
}

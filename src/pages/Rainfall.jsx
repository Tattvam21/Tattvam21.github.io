import { Bullets, Chips, Parts } from "../components.jsx";
import Journey from "../Journey.jsx";
import ProjectPage, { Closing, Section } from "../ProjectPage.jsx";

const BACK = "/#rain";
const wires = { a: "M150 52V80", b: "M150 128V156", c: "M150 204V232", d: "M110 280V306H75V330", e: "M190 280V306H225V330" };
const nodes = [
  { id: "sat", x: 60, y: 6, w: 180, h: 46, name: "INSAT-3D images", sub: "Heat and water vapour" },
  { id: "patch", x: 60, y: 80, w: 180, h: 48, name: "Patches over time", sub: "9 channels, 64 by 64" },
  { id: "cnn", x: 60, y: 156, w: 180, h: 48, name: "CNN", sub: "Three layers" },
  { id: "prob", x: 60, y: 232, w: 180, h: 48, name: "Chance of heavy rain", sub: "Three frames ahead" },
  { id: "cam", x: 10, y: 330, w: 130, h: 48, name: "Grad-CAM", sub: "Where it looked" },
  { id: "ui", x: 160, y: 330, w: 130, h: 48, name: "Dashboard", sub: "Risk level and PDF" },
];
const steps = [
  { lit: ["sat"], at: [150, 58], text: "The satellite sends three kinds of image: two show heat, which reveals how cold and tall the clouds are, and one shows water vapour." },
  { lit: ["sat", "patch"], go: ["a"], text: "Each frame is cut into 16 patches. The same patch from three moments is stacked together, so the model can see how a cloud is changing." },
  { lit: ["patch", "cnn"], go: ["b"], text: "Three convolution layers look for patterns, from simple edges to whole cloud shapes." },
  { lit: ["cnn", "prob"], go: ["c"], text: "The model gives one number for each patch: the chance of heavy rain three frames later." },
  { lit: ["prob", "cam"], go: ["d"], text: "Grad-CAM traces that number back to the picture and colours the areas that mattered most." },
  { lit: ["prob", "ui"], go: ["e"], text: "The dashboard shows the risk as low, medium or high, with the pictures beside it. The result can be saved as a PDF report." },
];

export default function Rainfall() {
  return (
    <ProjectPage title="Heavy rainfall nowcasting" back={BACK} backdrop="storm" links={[["journey", "How it works"], ["results", "Results"]]}>
      <Section id="intro" title="Heavy rainfall nowcasting" tone="storm" opening>
        <p className="project-lead">A neural network that predicts heavy rain from INSAT-3D satellite images and shows what it was looking at.</p>
        <h2 className="mid">The problem</h2>
        <p>Heavy rain can build up quickly. A short-range forecast, called a nowcast, is only useful if people can see why it was made and decide whether to trust it.</p>
        <p>So this project gives two things together: a prediction, and a heatmap of the clouds behind it.</p>
        <Chips items={["Python", "PyTorch", "TensorFlow", "NumPy", "OpenCV", "scikit-learn", "Grad-CAM", "FastAPI", "Next.js", "TypeScript", "Tailwind CSS"]} label="Built with" />
      </Section>

      <Journey
        title="From satellite to answer"
        lead="Scroll to follow one patch of sky through the system."
        label="Diagram. INSAT-3D images are cut into patches over time, which go into a CNN. It gives a chance of heavy rain, which leads to a Grad-CAM heatmap and to the dashboard."
        nodes={nodes} wires={wires} notes={[]} steps={steps}
      />

      <Section id="training" title="How I trained it" tone="storm">
        <Parts items={[
          ["The data", "3,069 image sequences with 16 patches each, which makes about 49,000 examples."],
          ["Split by time", "The first 70% was for training, the next 15% for tuning and the last 15% for testing. A random mix would let the model peek at nearly identical frames."],
          ["Heavy rain is rare", "A lazy model could score well by always saying “no rain”. I gave rainy examples more weight during training."],
          ["A small network", "Three convolution layers with 32, 64 and 128 filters, trained for 12 rounds."],
        ]} />
      </Section>

      <Section id="results" title="Results" tone="storm">
        <table>
          <thead><tr><th scope="col">Measure</th><td /><th scope="col">Score</th></tr></thead>
          <tbody>
            {[["F1-score", "Balances missed rain against false alarms", 84, "0.84"], ["Accuracy", "Share of all patches answered correctly", 92, "92%"]].map(([name, note, share, score]) => (
              <tr key={name}>
                <th scope="row">{name}<span>{note}</span></th>
                <td><i className="bar" style={{ "--v": `${share}%` }} aria-hidden="true" /></td>
                <td className="score">{score}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>F1 is the more honest number here. Because most patches have no heavy rain, accuracy alone looks better than the model really is.</p>
      </Section>

      <Section id="limits" title="Known limits" tone="storm">
        <Bullets items={[
          "It answers whether heavy rain is likely, not how much will fall.",
          "The percentage has not been calibrated, so 70% should not be read as exactly 7 times out of 10. That is the next thing I would add.",
          "The dashboard works with prepared image files, not a direct feed from the satellite.",
        ]} />
        <p><a href="https://github.com/Tattvam21/insat-heavy-rain-nowcasting">View the rainfall code</a></p>
        <Closing back={BACK} />
      </Section>
    </ProjectPage>
  );
}

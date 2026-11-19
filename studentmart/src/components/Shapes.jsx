import Cube from "./Cube";

// Floating 3D cubes behind the login / register cards
const SHAPES = [
  { size: 70, top: "10%", left: "9%", dur: "20s", delay: "0s" },
  { size: 44, top: "68%", left: "14%", dur: "16s", delay: "-4s" },
  { size: 92, top: "16%", left: "80%", dur: "24s", delay: "-8s" },
  { size: 52, top: "74%", left: "84%", dur: "18s", delay: "-2s" },
  { size: 30, top: "44%", left: "92%", dur: "14s", delay: "-6s" },
  { size: 36, top: "40%", left: "4%", dur: "15s", delay: "-10s" },
];

export default function Shapes() {
  return (
    <div className="shapes" aria-hidden="true">
      {SHAPES.map((s, i) => (
        <div className="shape" key={i} style={{ top: s.top, left: s.left, animationDelay: s.delay }}>
          <Cube size={s.size} className="spin" style={{ animationDuration: s.dur }} />
        </div>
      ))}
    </div>
  );
}
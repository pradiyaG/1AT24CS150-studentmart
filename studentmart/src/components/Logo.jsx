import Cube from "./Cube";

export default function Logo({ size = 40 }) {
  return (
    <div className="logo3d" style={{ "--s": `${size}px` }}>
      <Cube size={size * 0.72} label="S" className="sway" />
    </div>
  );
}
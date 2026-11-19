// A real 3D cube built from six CSS faces.
export default function Cube({ size = 40, label = "", className = "", style = {} }) {
  return (
    <div className={`cube ${className}`} style={{ "--s": `${size}px`, ...style }} aria-hidden="true">
      <span className="f front">{label}</span>
      <span className="f back" />
      <span className="f right" />
      <span className="f left" />
      <span className="f top" />
      <span className="f bottom" />
    </div>
  );
}
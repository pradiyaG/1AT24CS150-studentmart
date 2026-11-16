import { useState } from "react";

export default function ProductImage({ src, alt }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <span className="ph">🛍️</span>;
  return <img src={src} alt={alt} onError={() => setFailed(true)} />;
}

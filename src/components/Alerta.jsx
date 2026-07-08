export default function Alerta({ tipo = "error", children }) {
  if (!children) return null;
  return <div className={`alert alert-${tipo}`}>{children}</div>;
}

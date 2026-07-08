import { ESTADOS_CITA } from "../lib/estados";

export default function EstadoBadge({ estado }) {
  const cfg = ESTADOS_CITA[estado] ?? { etiqueta: estado, color: "#8A7B6C" };
  return (
    <span className="badge" style={{ background: `${cfg.color}1a`, color: cfg.color }}>
      <span className="badge__dot" />
      {cfg.etiqueta}
    </span>
  );
}

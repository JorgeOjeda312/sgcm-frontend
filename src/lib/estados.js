export const ESTADOS_CITA = {
  PENDIENTE: { etiqueta: "Pendiente", color: "#C98A2C", siguiente: ["CONFIRMADA", "CANCELADA"] },
  CONFIRMADA: {
    etiqueta: "Confirmada",
    color: "#1F5C56",
    siguiente: ["EN_ATENCION", "CANCELADA", "NO_PRESENTADA"],
  },
  EN_ATENCION: { etiqueta: "En atención", color: "#2E6F9E", siguiente: ["ATENDIDA"] },
  ATENDIDA: { etiqueta: "Atendida", color: "#3E7A57", siguiente: [] },
  CANCELADA: { etiqueta: "Cancelada", color: "#B3413B", siguiente: [] },
  NO_PRESENTADA: { etiqueta: "No presentada", color: "#8A7B6C", siguiente: [] },
};

export function formatearFechaHora(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString("es-EC", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatearFecha(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("es-EC", { day: "2-digit", month: "short", year: "numeric" });
}

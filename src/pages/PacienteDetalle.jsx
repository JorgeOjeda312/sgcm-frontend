import { Link, useParams } from "react-router-dom";
import { useApi } from "../lib/useApi";
import { PacientesApi } from "../lib/api";
import Cargando from "../components/Cargando";
import Alerta from "../components/Alerta";
import EstadoVacio from "../components/EstadoVacio";
import { formatearFechaHora } from "../lib/estados";

export default function PacienteDetalle() {
  const { id } = useParams();
  const paciente = useApi(() => PacientesApi.obtener(id), [id]);
  const historial = useApi(() => PacientesApi.historial(id), [id]);

  return (
    <>
      <Link to="/pacientes" className="btn btn-ghost" style={{ marginBottom: 18 }}>
        ← Volver a pacientes
      </Link>

      <Alerta>{paciente.error}</Alerta>

      {paciente.cargando ? (
        <Cargando />
      ) : paciente.data ? (
        <>
          <div className="page-header">
            <div>
              <h1>{paciente.data.nombre_completo}</h1>
              <p>
                <span className="tag">{paciente.data.cedula_pasaporte}</span>{" "}
                {paciente.data.grupo_sanguineo && `· Grupo ${paciente.data.grupo_sanguineo}`}
                {paciente.data.telefono && ` · ${paciente.data.telefono}`}
              </p>
            </div>
          </div>

          {paciente.data.alergias && (
            <Alerta tipo="error">Alergias registradas: {paciente.data.alergias}</Alerta>
          )}

          <h2 style={{ margin: "22px 0 12px" }}>Historial clínico</h2>
          <p style={{ color: "var(--ink-soft)", marginTop: -6, marginBottom: 16 }}>
            Consultas registradas en orden cronológico (RF-P04 / RF-R02).
          </p>

          {historial.cargando ? (
            <Cargando texto="Cargando historial…" />
          ) : (historial.data ?? []).length === 0 ? (
            <EstadoVacio>Este paciente todavía no tiene consultas registradas.</EstadoVacio>
          ) : (
            (historial.data ?? []).map((c) => (
              <div className="ficha" key={c.id_consulta} style={{ "--tab-color": "var(--blue-600)" }}>
                <div className="ficha__top">
                  <div>
                    <div className="ficha__title">{c.diagnostico_cie10 || "Sin diagnóstico registrado"}</div>
                    <div className="ficha__meta">{formatearFechaHora(c.fecha_registro)}</div>
                  </div>
                </div>
                {c.anamnesis && <p style={{ margin: "6px 0" }}><strong>Anamnesis:</strong> {c.anamnesis}</p>}
                {c.examen_fisico && <p style={{ margin: "6px 0" }}><strong>Examen físico:</strong> {c.examen_fisico}</p>}
                {c.plan_tratamiento && <p style={{ margin: "6px 0" }}><strong>Plan de tratamiento:</strong> {c.plan_tratamiento}</p>}
              </div>
            ))
          )}
        </>
      ) : null}
    </>
  );
}

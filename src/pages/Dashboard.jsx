import { useApi } from "../lib/useApi";
import { PacientesApi, MedicosApi, CitasApi } from "../lib/api";
import Cargando from "../components/Cargando";
import Alerta from "../components/Alerta";
import EstadoBadge from "../components/EstadoBadge";
import { formatearFechaHora } from "../lib/estados";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const pacientes = useApi(() => PacientesApi.listar(), []);
  const medicos = useApi(() => MedicosApi.listar(), []);
  const citas = useApi(() => CitasApi.listar(), []);

  const cargando = pacientes.cargando || medicos.cargando || citas.cargando;
  const error = pacientes.error || medicos.error || citas.error;

  const proximas = (citas.data ?? [])
    .filter((c) => ["PENDIENTE", "CONFIRMADA"].includes(c.estado))
    .sort((a, b) => new Date(a.fecha_hora) - new Date(b.fecha_hora))
    .slice(0, 6);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Panel general</h1>
          <p>
            Vista rápida del consultorio: pacientes registrados, médicos disponibles y las
            próximas citas pendientes de atención.
          </p>
        </div>
      </div>

      <Alerta>{error}</Alerta>

      {cargando ? (
        <Cargando texto="Cargando panel…" />
      ) : (
        <>
          <div className="stat-row">
            <div className="stat">
              <div className="stat__value">{pacientes.data?.length ?? 0}</div>
              <div className="stat__label">Pacientes registrados</div>
            </div>
            <div className="stat">
              <div className="stat__value">{medicos.data?.length ?? 0}</div>
              <div className="stat__label">Médicos activos</div>
            </div>
            <div className="stat">
              <div className="stat__value">{citas.data?.length ?? 0}</div>
              <div className="stat__label">Citas registradas</div>
            </div>
            <div className="stat">
              <div className="stat__value">{proximas.length}</div>
              <div className="stat__label">Próximas por atender</div>
            </div>
          </div>

          <h2 style={{ marginBottom: 12 }}>Próximas citas</h2>
          {proximas.length === 0 ? (
            <div className="empty-state">
              No hay citas pendientes o confirmadas todavía.{" "}
              <Link to="/citas">Agendar una cita</Link>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Fecha y hora</th>
                  <th>Paciente</th>
                  <th>Médico</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {proximas.map((c) => (
                  <tr key={c.id_cita}>
                    <td>{formatearFechaHora(c.fecha_hora)}</td>
                    <td>#{c.id_paciente}</td>
                    <td>#{c.id_medico}</td>
                    <td>
                      <EstadoBadge estado={c.estado} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </>
  );
}

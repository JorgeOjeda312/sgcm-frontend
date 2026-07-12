import { useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../lib/useApi";
import { CitasApi, PacientesApi, MedicosApi } from "../lib/api";
import Cargando from "../components/Cargando";
import Alerta from "../components/Alerta";
import EstadoVacio from "../components/EstadoVacio";
import EstadoBadge from "../components/EstadoBadge";
import { formatearFechaHora } from "../lib/estados";

const VACIO = { id_paciente: "", id_medico: "", fecha: "", hora: "", motivo_consulta: "" };

export default function Citas() {
  const citas = useApi(() => CitasApi.listar(), []);
  const pacientes = useApi(() => PacientesApi.listar(), []);
  const medicos = useApi(() => MedicosApi.listar(), []);

  const [form, setForm] = useState(VACIO);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorForm, setErrorForm] = useState(null);
  const [ocupados, setOcupados] = useState([]);
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  function actualizarCampo(campo, valor) {
    const nuevo = { ...form, [campo]: valor };
    setForm(nuevo);
    if ((campo === "id_medico" || campo === "fecha") && nuevo.id_medico && nuevo.fecha) {
      CitasApi.disponibilidad(nuevo.id_medico, nuevo.fecha)
        .then((res) => setOcupados(res.map((f) => f.slice(11, 16))))
        .catch(() => setOcupados([]));
    }
  }

  async function agendar(e) {
    e.preventDefault();
    setEnviando(true);
    setErrorForm(null);
    try {
      await CitasApi.agendar({
        id_paciente: Number(form.id_paciente),
        id_medico: Number(form.id_medico),
        fecha_hora: `${form.fecha}T${form.hora}:00`,
        motivo_consulta: form.motivo_consulta || undefined,
      });
      setForm(VACIO);
      setOcupados([]);
      setMostrarForm(false);
      citas.recargar();
    } catch (err) {
      setErrorForm(err.detail ?? "No se pudo agendar la cita");
    } finally {
      setEnviando(false);
    }
  }

  const nombrePaciente = (id) =>
    pacientes.data?.find((p) => p.id_paciente === id)?.nombre_completo ?? `Paciente #${id}`;
  const nombreMedico = (id) =>
    medicos.data?.find((m) => m.id_medico === id)?.nombre_completo ?? `Médico #${id}`;

  const lista = (citas.data ?? [])
    .filter((c) => filtroEstado === "TODOS" || c.estado === filtroEstado)
    .sort((a, b) => new Date(b.fecha_hora) - new Date(a.fecha_hora));

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Agenda de citas</h1>
          <p>Calendario de atención, reserva y seguimiento del ciclo de vida de cada cita.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setMostrarForm((v) => !v)}>
          {mostrarForm ? "Cerrar formulario" : "+ Agendar cita"}
        </button>
      </div>

      {mostrarForm && (
        <form className="form-panel" onSubmit={agendar}>
          <h3 style={{ marginBottom: 14 }}>Nueva cita</h3>
          <Alerta>{errorForm}</Alerta>
          <div className="field-row">
            <div className="field">
              <label>Paciente</label>
              <select
                required
                value={form.id_paciente}
                onChange={(e) => actualizarCampo("id_paciente", e.target.value)}
              >
                <option value="">Seleccionar…</option>
                {(pacientes.data ?? []).map((p) => (
                  <option key={p.id_paciente} value={p.id_paciente}>
                    {p.nombre_completo} — {p.cedula_pasaporte}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Médico</label>
              <select
                required
                value={form.id_medico}
                onChange={(e) => actualizarCampo("id_medico", e.target.value)}
              >
                <option value="">Seleccionar…</option>
                {(medicos.data ?? []).map((m) => (
                  <option key={m.id_medico} value={m.id_medico}>
                    {m.nombre_completo} — {m.especialidad}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label>Fecha</label>
              <input
                type="date"
                required
                value={form.fecha}
                onChange={(e) => actualizarCampo("fecha", e.target.value)}
              />
            </div>
            <div className="field">
              <label>Hora</label>
              <input
                type="time"
                required
                value={form.hora}
                onChange={(e) => actualizarCampo("hora", e.target.value)}
              />
            </div>
          </div>
          {ocupados.length > 0 && (
            <p style={{ fontSize: "0.82rem", color: "var(--red-600)", marginTop: -6 }}>
              Horarios ya ocupados ese día para este médico: {ocupados.join(", ")}
            </p>
          )}
          <div className="field">
            <label>Motivo de consulta</label>
            <input
              value={form.motivo_consulta}
              onChange={(e) => actualizarCampo("motivo_consulta", e.target.value)}
            />
          </div>
          <div className="btn-row">
            <button className="btn btn-primary" type="submit" disabled={enviando}>
              {enviando ? "Agendando…" : "Confirmar reserva"}
            </button>
          </div>
        </form>
      )}

      <div className="searchbar">
        <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
          <option value="TODOS">Todos los estados</option>
          <option value="PENDIENTE">Pendiente</option>
          <option value="CONFIRMADA">Confirmada</option>
          <option value="EN_ATENCION">En atención</option>
          <option value="ATENDIDA">Atendida</option>
          <option value="CANCELADA">Cancelada</option>
          <option value="NO_PRESENTADA">No presentada</option>
        </select>
      </div>

      <Alerta>{citas.error}</Alerta>

      {citas.cargando ? (
        <Cargando texto="Cargando citas…" />
      ) : lista.length === 0 ? (
        <EstadoVacio>No hay citas con ese filtro todavía.</EstadoVacio>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Fecha y hora</th>
              <th>Paciente</th>
              <th>Médico</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {lista.map((c) => (
              <tr key={c.id_cita}>
                <td>{formatearFechaHora(c.fecha_hora)}</td>
                <td>{nombrePaciente(c.id_paciente)}</td>
                <td>{nombreMedico(c.id_medico)}</td>
                <td>
                  <EstadoBadge estado={c.estado} />
                </td>
                <td>
                  <Link className="btn btn-ghost" to={`/citas/${c.id_cita}`}>
                    Gestionar
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

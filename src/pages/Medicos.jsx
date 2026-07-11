import { useState } from "react";
import { useApi } from "../lib/useApi";
import { MedicosApi } from "../lib/api";
import Cargando from "../components/Cargando";
import Alerta from "../components/Alerta";
import EstadoVacio from "../components/EstadoVacio";

const VACIO = {
  nombre_completo: "",
  especialidad: "",
  registro_senescyt: "",
  horario_atencion: "",
  consultorio_asignado: "",
};

export default function Medicos() {
  const { data: medicos, cargando, error, recargar } = useApi(() => MedicosApi.listar(), []);
  const [form, setForm] = useState(VACIO);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorForm, setErrorForm] = useState(null);

  function actualizarCampo(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function registrarMedico(e) {
    e.preventDefault();
    setEnviando(true);
    setErrorForm(null);
    try {
      await MedicosApi.crear(form);
      setForm(VACIO);
      setMostrarForm(false);
      recargar();
    } catch (err) {
      setErrorForm(err.detail ?? "No se pudo registrar el médico");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Médicos</h1>
          <p>Registro de médicos y personal de apoyo del consultorio (RF-CO01 a RF-CO03).</p>
        </div>
        <button className="btn btn-primary" onClick={() => setMostrarForm((v) => !v)}>
          {mostrarForm ? "Cerrar formulario" : "+ Nuevo médico"}
        </button>
      </div>

      {mostrarForm && (
        <form className="form-panel" onSubmit={registrarMedico}>
          <h3 style={{ marginBottom: 14 }}>Registrar médico</h3>
          <Alerta>{errorForm}</Alerta>
          <div className="field-row">
            <div className="field">
              <label>Nombre completo</label>
              <input
                required
                value={form.nombre_completo}
                onChange={(e) => actualizarCampo("nombre_completo", e.target.value)}
              />
            </div>
            <div className="field">
              <label>Especialidad</label>
              <input
                required
                value={form.especialidad}
                onChange={(e) => actualizarCampo("especialidad", e.target.value)}
              />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label>Registro SENESCYT</label>
              <input
                required
                value={form.registro_senescyt}
                onChange={(e) => actualizarCampo("registro_senescyt", e.target.value)}
              />
            </div>
            <div className="field">
              <label>Consultorio asignado</label>
              <input
                value={form.consultorio_asignado}
                onChange={(e) => actualizarCampo("consultorio_asignado", e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label>Horario de atención</label>
            <input
              placeholder="Lunes a viernes 08:00–13:00"
              value={form.horario_atencion}
              onChange={(e) => actualizarCampo("horario_atencion", e.target.value)}
            />
          </div>
          <div className="btn-row">
            <button className="btn btn-primary" type="submit" disabled={enviando}>
              {enviando ? "Guardando…" : "Guardar médico"}
            </button>
          </div>
        </form>
      )}

      <Alerta>{error}</Alerta>

      {cargando ? (
        <Cargando texto="Cargando médicos…" />
      ) : (medicos ?? []).length === 0 ? (
        <EstadoVacio>Todavía no hay médicos registrados.</EstadoVacio>
      ) : (
        <div className="grid grid-2">
          {medicos.map((m) => (
            <div className="ficha" key={m.id_medico} style={{ "--tab-color": "var(--teal-500)" }}>
              <div className="ficha__top">
                <div>
                  <div className="ficha__title">{m.nombre_completo}</div>
                  <div className="ficha__meta">{m.especialidad}</div>
                </div>
                <span className="tag">{m.registro_senescyt}</span>
              </div>
              <p style={{ margin: "6px 0", fontSize: "0.88rem", color: "var(--ink-soft)" }}>
                {m.horario_atencion || "Horario no especificado"}
                {m.consultorio_asignado && ` · ${m.consultorio_asignado}`}
              </p>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

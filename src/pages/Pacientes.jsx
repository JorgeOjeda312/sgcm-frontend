import { useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../lib/useApi";
import { PacientesApi } from "../lib/api";
import Cargando from "../components/Cargando";
import Alerta from "../components/Alerta";
import EstadoVacio from "../components/EstadoVacio";

const VACIO = {
  cedula_pasaporte: "",
  nombre_completo: "",
  fecha_nacimiento: "",
  sexo: "",
  grupo_sanguineo: "",
  alergias: "",
  telefono: "",
  direccion: "",
};

export default function Pacientes() {
  const { data: pacientes, cargando, error, recargar } = useApi(() => PacientesApi.listar(), []);
  const [form, setForm] = useState(VACIO);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorForm, setErrorForm] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [resultadoBusqueda, setResultadoBusqueda] = useState(null);

  function actualizarCampo(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function registrarPaciente(e) {
    e.preventDefault();
    setEnviando(true);
    setErrorForm(null);
    try {
      const payload = { ...form };
      if (!payload.fecha_nacimiento) delete payload.fecha_nacimiento;
      await PacientesApi.crear(payload);
      setForm(VACIO);
      setMostrarForm(false);
      recargar();
    } catch (err) {
      setErrorForm(err.detail ?? "No se pudo registrar el paciente");
    } finally {
      setEnviando(false);
    }
  }

  async function buscar(e) {
    e.preventDefault();
    if (!busqueda.trim()) {
      setResultadoBusqueda(null);
      return;
    }
    try {
      const res = await PacientesApi.buscar(busqueda.trim());
      setResultadoBusqueda(res);
    } catch {
      setResultadoBusqueda([]);
    }
  }

  const lista = resultadoBusqueda ?? pacientes ?? [];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Pacientes</h1>
          <p>Registro de información personal, clínica y de facturación (RF-P01 a RF-P04).</p>
        </div>
        <button className="btn btn-primary" onClick={() => setMostrarForm((v) => !v)}>
          {mostrarForm ? "Cerrar formulario" : "+ Nuevo paciente"}
        </button>
      </div>

      {mostrarForm && (
        <form className="form-panel" onSubmit={registrarPaciente}>
          <h3 style={{ marginBottom: 14 }}>Registrar paciente</h3>
          <Alerta>{errorForm}</Alerta>
          <div className="field-row">
            <div className="field">
              <label>Cédula o pasaporte</label>
              <input
                required
                value={form.cedula_pasaporte}
                onChange={(e) => actualizarCampo("cedula_pasaporte", e.target.value)}
              />
            </div>
            <div className="field">
              <label>Nombre completo</label>
              <input
                required
                value={form.nombre_completo}
                onChange={(e) => actualizarCampo("nombre_completo", e.target.value)}
              />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label>Fecha de nacimiento</label>
              <input
                type="date"
                value={form.fecha_nacimiento}
                onChange={(e) => actualizarCampo("fecha_nacimiento", e.target.value)}
              />
            </div>
            <div className="field">
              <label>Sexo</label>
              <select value={form.sexo} onChange={(e) => actualizarCampo("sexo", e.target.value)}>
                <option value="">—</option>
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
              </select>
            </div>
            <div className="field">
              <label>Grupo sanguíneo</label>
              <input
                placeholder="O+"
                value={form.grupo_sanguineo}
                onChange={(e) => actualizarCampo("grupo_sanguineo", e.target.value)}
              />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label>Teléfono</label>
              <input
                value={form.telefono}
                onChange={(e) => actualizarCampo("telefono", e.target.value)}
              />
            </div>
            <div className="field">
              <label>Alergias conocidas</label>
              <input
                value={form.alergias}
                onChange={(e) => actualizarCampo("alergias", e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label>Dirección</label>
            <input
              value={form.direccion}
              onChange={(e) => actualizarCampo("direccion", e.target.value)}
            />
          </div>
          <div className="btn-row">
            <button className="btn btn-primary" type="submit" disabled={enviando}>
              {enviando ? "Guardando…" : "Guardar paciente"}
            </button>
          </div>
        </form>
      )}

      <form className="searchbar" onSubmit={buscar}>
        <input
          placeholder="Buscar por cédula, nombre o apellido…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <button className="btn btn-ghost" type="submit">
          Buscar
        </button>
        {resultadoBusqueda && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setBusqueda("");
              setResultadoBusqueda(null);
            }}
          >
            Limpiar
          </button>
        )}
      </form>

      <Alerta>{error}</Alerta>

      {cargando ? (
        <Cargando texto="Cargando pacientes…" />
      ) : lista.length === 0 ? (
        <EstadoVacio>Todavía no hay pacientes que coincidan con la búsqueda.</EstadoVacio>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Cédula</th>
              <th>Nombre</th>
              <th>Teléfono</th>
              <th>Grupo sanguíneo</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {lista.map((p) => (
              <tr key={p.id_paciente}>
                <td className="mono">{p.cedula_pasaporte}</td>
                <td>{p.nombre_completo}</td>
                <td>{p.telefono || "—"}</td>
                <td>{p.grupo_sanguineo || "—"}</td>
                <td>
                  <Link className="btn btn-ghost" to={`/pacientes/${p.id_paciente}`}>
                    Ver historial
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

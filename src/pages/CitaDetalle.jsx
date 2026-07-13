import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApi } from "../lib/useApi";
import {
  CitasApi,
  ConsultasApi,
  PrescripcionesApi,
  OrdenesApi,
  CertificadosApi,
  ComprobantesApi,
  CuentasApi,
} from "../lib/api";
import Cargando from "../components/Cargando";
import Alerta from "../components/Alerta";
import EstadoBadge from "../components/EstadoBadge";
import { ESTADOS_CITA, formatearFechaHora } from "../lib/estados";

export default function CitaDetalle() {
  const { id } = useParams();
  const cita = useApi(() => CitasApi.obtener(id), [id]);
  const [accionando, setAccionando] = useState(false);
  const [errorAccion, setErrorAccion] = useState(null);
  const [motivoCancelacion, setMotivoCancelacion] = useState("");
  const [mostrarCancelar, setMostrarCancelar] = useState(false);

  async function transicionar(fn) {
    setAccionando(true);
    setErrorAccion(null);
    try {
      await fn();
      cita.recargar();
    } catch (err) {
      setErrorAccion(err.detail ?? "No se pudo actualizar la cita");
    } finally {
      setAccionando(false);
    }
  }

  if (cita.cargando) return <Cargando />;
  if (cita.error) return <Alerta>{cita.error}</Alerta>;
  if (!cita.data) return null;

  const estado = cita.data.estado;
  const siguientes = ESTADOS_CITA[estado]?.siguiente ?? [];

  return (
    <>
      <Link to="/citas" className="btn btn-ghost" style={{ marginBottom: 18 }}>
        ← Volver a la agenda
      </Link>

      <div className="page-header">
        <div>
          <h1>Cita #{cita.data.id_cita}</h1>
          <p>
            {formatearFechaHora(cita.data.fecha_hora)} · Paciente #{cita.data.id_paciente} · Médico
            #{cita.data.id_medico}
          </p>
        </div>
        <EstadoBadge estado={estado} />
      </div>

      {cita.data.motivo_consulta && (
        <p style={{ color: "var(--ink-soft)" }}>Motivo: {cita.data.motivo_consulta}</p>
      )}
      {cita.data.motivo_cancelacion && (
        <Alerta tipo="error">Cancelada: {cita.data.motivo_cancelacion}</Alerta>
      )}

      <Alerta>{errorAccion}</Alerta>

      <div className="btn-row" style={{ marginBottom: 24 }}>
        {siguientes.includes("CONFIRMADA") && (
          <button
            className="btn btn-primary"
            disabled={accionando}
            onClick={() => transicionar(() => CitasApi.confirmar(id))}
          >
            Confirmar cita
          </button>
        )}
        {siguientes.includes("EN_ATENCION") && (
          <button
            className="btn btn-primary"
            disabled={accionando}
            onClick={() => transicionar(() => CitasApi.iniciarAtencion(id))}
          >
            Iniciar atención
          </button>
        )}
        {siguientes.includes("CANCELADA") && !mostrarCancelar && (
          <button className="btn btn-danger" onClick={() => setMostrarCancelar(true)}>
            Cancelar cita
          </button>
        )}
      </div>

      {mostrarCancelar && (
        <div className="form-panel">
          <div className="field">
            <label>Motivo de cancelación</label>
            <input
              value={motivoCancelacion}
              onChange={(e) => setMotivoCancelacion(e.target.value)}
              placeholder="Ej. el paciente reagendó por otro medio"
            />
          </div>
          <div className="btn-row">
            <button
              className="btn btn-danger"
              disabled={accionando || !motivoCancelacion.trim()}
              onClick={() =>
                transicionar(() => CitasApi.cancelar(id, motivoCancelacion.trim())).then(() =>
                  setMostrarCancelar(false)
                )
              }
            >
              Confirmar cancelación
            </button>
            <button className="btn btn-ghost" onClick={() => setMostrarCancelar(false)}>
              Volver
            </button>
          </div>
        </div>
      )}

      {estado === "EN_ATENCION" && (
        <RegistroConsulta idCita={cita.data.id_cita} onAtendida={cita.recargar} />
      )}
      {estado === "ATENDIDA" && <ConsultaExistente idCita={cita.data.id_cita} />}
    </>
  );
}

/* ---------- Registro de consulta (RF-M01) mientras la cita está EN_ATENCION ---------- */

function RegistroConsulta({ idCita, onAtendida }) {
  const [form, setForm] = useState({
    anamnesis: "",
    examen_fisico: "",
    diagnostico_cie10: "",
    plan_tratamiento: "",
  });
  const [consulta, setConsulta] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  async function registrar(e) {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      const nueva = await ConsultasApi.crear({ id_cita: Number(idCita), ...form });
      setConsulta(nueva);
    } catch (err) {
      setError(err.detail ?? "No se pudo registrar la consulta");
    } finally {
      setEnviando(false);
    }
  }

  if (consulta) {
    return <PanelClinico consulta={consulta} onFinalizar={onAtendida} idCita={idCita} />;
  }

  return (
    <form className="form-panel" onSubmit={registrar}>
      <h3 style={{ marginBottom: 14 }}>Registrar consulta médica</h3>
      <Alerta>{error}</Alerta>
      <div className="field">
        <label>Anamnesis</label>
        <textarea
          rows={2}
          value={form.anamnesis}
          onChange={(e) => setForm({ ...form, anamnesis: e.target.value })}
        />
      </div>
      <div className="field">
        <label>Examen físico</label>
        <textarea
          rows={2}
          value={form.examen_fisico}
          onChange={(e) => setForm({ ...form, examen_fisico: e.target.value })}
        />
      </div>
      <div className="field-row">
        <div className="field">
          <label>Diagnóstico (CIE-10)</label>
          <input
            value={form.diagnostico_cie10}
            onChange={(e) => setForm({ ...form, diagnostico_cie10: e.target.value })}
          />
        </div>
      </div>
      <div className="field">
        <label>Plan de tratamiento</label>
        <textarea
          rows={2}
          value={form.plan_tratamiento}
          onChange={(e) => setForm({ ...form, plan_tratamiento: e.target.value })}
        />
      </div>
      <div className="btn-row">
        <button className="btn btn-primary" type="submit" disabled={enviando}>
          {enviando ? "Guardando…" : "Guardar consulta"}
        </button>
      </div>
    </form>
  );
}

function ConsultaExistente({ idCita }) {
  const consultas = useApi(() => ConsultasApi.listar(), [idCita]);
  const consulta = (consultas.data ?? []).find((c) => c.id_cita === Number(idCita));

  if (consultas.cargando) return <Cargando texto="Cargando consulta…" />;
  if (!consulta) return null;
  return <PanelClinico consulta={consulta} idCita={idCita} finalizada />;
}

/* ---------- Prescripciones, órdenes, certificado y comprobante ---------- */

function PanelClinico({ consulta, onFinalizar, idCita, finalizada = false }) {
  const [accionando, setAccionando] = useState(false);

  async function finalizarAtencion() {
    setAccionando(true);
    try {
      await CitasApi.finalizarAtencion(idCita);
      onFinalizar?.();
    } finally {
      setAccionando(false);
    }
  }

  return (
    <div className="ficha" style={{ "--tab-color": "var(--green-600)" }}>
      <div className="ficha__top">
        <div className="ficha__title">Consulta #{consulta.id_consulta}</div>
        {!finalizada && (
          <button className="btn btn-amber" disabled={accionando} onClick={finalizarAtencion}>
            {accionando ? "Finalizando…" : "Finalizar atención"}
          </button>
        )}
      </div>

      <Prescripciones idConsulta={consulta.id_consulta} />
      <Ordenes idConsulta={consulta.id_consulta} />
      <Certificado idConsulta={consulta.id_consulta} />
      <Comprobante idConsulta={consulta.id_consulta} />
    </div>
  );
}

function Prescripciones({ idConsulta }) {
  const { data, recargar } = useApi(() => PrescripcionesApi.porConsulta(idConsulta), [idConsulta]);
  const [form, setForm] = useState({ medicamento: "", dosis: "", frecuencia: "", duracion: "" });
  const [enviando, setEnviando] = useState(false);

  async function crear(e) {
    e.preventDefault();
    setEnviando(true);
    try {
      await PrescripcionesApi.crear({ id_consulta: idConsulta, ...form });
      setForm({ medicamento: "", dosis: "", frecuencia: "", duracion: "" });
      recargar();
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <hr className="section-divider" />
      <h3>Prescripciones</h3>
      {(data ?? []).map((p) => (
        <p key={p.id_prescripcion} style={{ fontSize: "0.88rem" }}>
          <strong>{p.medicamento}</strong> — {p.dosis}, {p.frecuencia}
          {p.duracion && `, por ${p.duracion}`}
        </p>
      ))}
      <form className="field-row" onSubmit={crear} style={{ marginTop: 8 }}>
        <input
          placeholder="Medicamento"
          required
          value={form.medicamento}
          onChange={(e) => setForm({ ...form, medicamento: e.target.value })}
        />
        <input
          placeholder="Dosis"
          required
          value={form.dosis}
          onChange={(e) => setForm({ ...form, dosis: e.target.value })}
        />
        <input
          placeholder="Frecuencia"
          required
          value={form.frecuencia}
          onChange={(e) => setForm({ ...form, frecuencia: e.target.value })}
        />
        <input
          placeholder="Duración (opcional)"
          value={form.duracion}
          onChange={(e) => setForm({ ...form, duracion: e.target.value })}
        />
        <button className="btn btn-ghost" type="submit" disabled={enviando}>
          + Añadir
        </button>
      </form>
    </div>
  );
}

function Ordenes({ idConsulta }) {
  const { data, recargar } = useApi(() => OrdenesApi.porConsulta(idConsulta), [idConsulta]);
  const [form, setForm] = useState({ tipo: "laboratorio", descripcion: "" });
  const [enviando, setEnviando] = useState(false);

  async function crear(e) {
    e.preventDefault();
    setEnviando(true);
    try {
      await OrdenesApi.crear({ id_consulta: idConsulta, ...form });
      setForm({ tipo: "laboratorio", descripcion: "" });
      recargar();
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <hr className="section-divider" />
      <h3>Órdenes médicas</h3>
      {(data ?? []).map((o) => (
        <p key={o.id_orden} style={{ fontSize: "0.88rem" }}>
          <span className="tag">{o.tipo}</span> {o.descripcion}
        </p>
      ))}
      <form className="field-row" onSubmit={crear} style={{ marginTop: 8 }}>
        <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
          <option value="laboratorio">Laboratorio</option>
          <option value="imagen">Imagen</option>
          <option value="otro">Otro</option>
        </select>
        <input
          placeholder="Descripción"
          required
          value={form.descripcion}
          onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
        />
        <button className="btn btn-ghost" type="submit" disabled={enviando}>
          + Añadir
        </button>
      </form>
    </div>
  );
}

function Certificado({ idConsulta }) {
  const [tipo, setTipo] = useState("reposo");
  const [emitido, setEmitido] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function emitir() {
    setEnviando(true);
    try {
      const res = await CertificadosApi.crear({ id_consulta: idConsulta, tipo });
      setEmitido(res);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <hr className="section-divider" />
      <h3>Certificado médico</h3>
      {emitido ? (
        <p style={{ fontSize: "0.88rem" }}>
          Emitido: <span className="tag">{emitido.numero_correlativo}</span> ({emitido.tipo})
        </p>
      ) : (
        <div className="field-row" style={{ marginTop: 8 }}>
          <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="reposo">Reposo</option>
            <option value="salud">Salud</option>
            <option value="personalizado">Personalizado</option>
          </select>
          <button className="btn btn-ghost" disabled={enviando} onClick={emitir}>
            Emitir certificado
          </button>
        </div>
      )}
    </div>
  );
}

function Comprobante({ idConsulta }) {
  const cuentas = useApi(() => CuentasApi.listar(), []);
  const [form, setForm] = useState({ tipo: "nota_de_venta", total: "", id_cuenta_contable: "" });
  const [emitido, setEmitido] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  async function emitir(e) {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      const res = await ComprobantesApi.crear({
        id_consulta: idConsulta,
        tipo: form.tipo,
        total: Number(form.total),
        id_cuenta_contable: Number(form.id_cuenta_contable),
      });
      setEmitido(res);
    } catch (err) {
      setError(err.detail ?? "No se pudo emitir el comprobante");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <hr className="section-divider" />
      <h3>Comprobante de pago</h3>
      <Alerta>{error}</Alerta>
      {emitido ? (
        <p style={{ fontSize: "0.88rem" }}>
          Emitido: <span className="tag">{emitido.numero_correlativo}</span> · $
          {emitido.total.toFixed(2)} · {emitido.estado}
        </p>
      ) : (
        <form className="field-row" onSubmit={emitir} style={{ marginTop: 8 }}>
          <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
            <option value="nota_de_venta">Nota de venta</option>
            <option value="factura">Factura</option>
          </select>
          <input
            type="number"
            step="0.01"
            placeholder="Total"
            required
            value={form.total}
            onChange={(e) => setForm({ ...form, total: e.target.value })}
          />
          <select
            required
            value={form.id_cuenta_contable}
            onChange={(e) => setForm({ ...form, id_cuenta_contable: e.target.value })}
          >
            <option value="">Cuenta contable…</option>
            {(cuentas.data ?? []).map((c) => (
              <option key={c.id_cuenta} value={c.id_cuenta}>
                {c.codigo} — {c.nombre_cuenta}
              </option>
            ))}
          </select>
          <button className="btn btn-ghost" type="submit" disabled={enviando}>
            Emitir
          </button>
        </form>
      )}
    </div>
  );
}

import { useState } from "react";
import { useApi } from "../lib/useApi";
import { CuentasApi, ComprobantesApi, ReportesApi } from "../lib/api";
import Cargando from "../components/Cargando";
import Alerta from "../components/Alerta";
import EstadoVacio from "../components/EstadoVacio";
import { formatearFecha } from "../lib/estados";

export default function Comprobantes() {
  const comprobantes = useApi(() => ComprobantesApi.listar(), []);
  const cuentas = useApi(() => CuentasApi.listar(), []);

  const [formCuenta, setFormCuenta] = useState({ codigo: "", nombre_cuenta: "", tipo: "INGRESO" });
  const [mostrarFormCuenta, setMostrarFormCuenta] = useState(false);
  const [errorCuenta, setErrorCuenta] = useState(null);

  const [rango, setRango] = useState({ desde: "", hasta: "" });
  const [resumen, setResumen] = useState(null);
  const [errorResumen, setErrorResumen] = useState(null);

  async function crearCuenta(e) {
    e.preventDefault();
    setErrorCuenta(null);
    try {
      await CuentasApi.crear(formCuenta);
      setFormCuenta({ codigo: "", nombre_cuenta: "", tipo: "INGRESO" });
      setMostrarFormCuenta(false);
      cuentas.recargar();
    } catch (err) {
      setErrorCuenta(err.detail ?? "No se pudo crear la cuenta");
    }
  }

  async function consultarResumen(e) {
    e.preventDefault();
    setErrorResumen(null);
    setResumen(null);
    try {
      const res = await ReportesApi.resumenComprobantes(rango.desde, rango.hasta);
      setResumen(res);
    } catch (err) {
      setErrorResumen(err.detail ?? "No se pudo generar el reporte");
    }
  }

  async function marcarPagado(id) {
    await ComprobantesApi.marcarPagado(id);
    comprobantes.recargar();
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Ingresos y egresos</h1>
          <p>Plan de cuentas, comprobantes de venta y reportes financieros del consultorio.</p>
        </div>
      </div>

      <h2 style={{ marginBottom: 12 }}>Plan de cuentas</h2>
      <div className="btn-row" style={{ marginTop: 0, marginBottom: 14 }}>
        <button className="btn btn-ghost" onClick={() => setMostrarFormCuenta((v) => !v)}>
          {mostrarFormCuenta ? "Cerrar" : "+ Nueva cuenta contable"}
        </button>
      </div>

      {mostrarFormCuenta && (
        <form className="form-panel" onSubmit={crearCuenta}>
          <Alerta>{errorCuenta}</Alerta>
          <div className="field-row">
            <div className="field">
              <label>Código</label>
              <input
                required
                value={formCuenta.codigo}
                onChange={(e) => setFormCuenta({ ...formCuenta, codigo: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Nombre de la cuenta</label>
              <input
                required
                value={formCuenta.nombre_cuenta}
                onChange={(e) => setFormCuenta({ ...formCuenta, nombre_cuenta: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Tipo</label>
              <select
                value={formCuenta.tipo}
                onChange={(e) => setFormCuenta({ ...formCuenta, tipo: e.target.value })}
              >
                <option value="INGRESO">Ingreso</option>
                <option value="EGRESO">Egreso</option>
              </select>
            </div>
          </div>
          <div className="btn-row">
            <button className="btn btn-primary" type="submit">
              Guardar cuenta
            </button>
          </div>
        </form>
      )}

      {cuentas.cargando ? (
        <Cargando texto="Cargando cuentas…" />
      ) : (cuentas.data ?? []).length === 0 ? (
        <EstadoVacio>Todavía no hay cuentas contables registradas.</EstadoVacio>
      ) : (
        <div className="grid grid-2" style={{ marginBottom: 30 }}>
          {cuentas.data.map((c) => (
            <div
              className="ficha"
              key={c.id_cuenta}
              style={{ "--tab-color": c.tipo === "INGRESO" ? "var(--green-600)" : "var(--red-600)" }}
            >
              <div className="ficha__top">
                <div>
                  <div className="ficha__title">{c.nombre_cuenta}</div>
                  <div className="ficha__meta">{c.tipo}</div>
                </div>
                <span className="tag">{c.codigo}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <h2 style={{ marginBottom: 12 }}>Comprobantes emitidos</h2>
      <Alerta>{comprobantes.error}</Alerta>
      {comprobantes.cargando ? (
        <Cargando texto="Cargando comprobantes…" />
      ) : (comprobantes.data ?? []).length === 0 ? (
        <EstadoVacio>Aún no se han emitido comprobantes.</EstadoVacio>
      ) : (
        <table className="table" style={{ marginBottom: 30 }}>
          <thead>
            <tr>
              <th>Correlativo</th>
              <th>Tipo</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Emisión</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {comprobantes.data.map((c) => (
              <tr key={c.id_comprobante}>
                <td className="mono">{c.numero_correlativo}</td>
                <td>{c.tipo}</td>
                <td>${c.total.toFixed(2)}</td>
                <td>{c.estado}</td>
                <td>{formatearFecha(c.fecha_emision)}</td>
                <td>
                  {c.estado !== "PAGADO" && (
                    <button className="btn btn-ghost" onClick={() => marcarPagado(c.id_comprobante)}>
                      Marcar pagado
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2 style={{ marginBottom: 12 }}>Resumen de comprobantes (RF-R03)</h2>
      <form className="field-row form-panel" onSubmit={consultarResumen}>
        <div className="field">
          <label>Desde</label>
          <input
            type="date"
            required
            value={rango.desde}
            onChange={(e) => setRango({ ...rango, desde: e.target.value })}
          />
        </div>
        <div className="field">
          <label>Hasta</label>
          <input
            type="date"
            required
            value={rango.hasta}
            onChange={(e) => setRango({ ...rango, hasta: e.target.value })}
          />
        </div>
        <div className="field" style={{ justifyContent: "flex-end" }}>
          <button className="btn btn-primary" type="submit">
            Generar reporte
          </button>
        </div>
      </form>

      <Alerta>{errorResumen}</Alerta>
      {resumen && (
        <div className="stat-row">
          <div className="stat">
            <div className="stat__value">{resumen.comprobantes.length}</div>
            <div className="stat__label">Comprobantes en el período</div>
          </div>
          <div className="stat">
            <div className="stat__value">${resumen.total_periodo.toFixed(2)}</div>
            <div className="stat__label">Total facturado</div>
          </div>
        </div>
      )}
    </>
  );
}

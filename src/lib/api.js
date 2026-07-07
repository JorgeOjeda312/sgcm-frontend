import { api } from "./http";

/* Configuración */
export const RolesApi = {
  listar: () => api.get("/roles/"),
  crear: (data) => api.post("/roles/", data),
};

export const UsuariosApi = {
  listar: () => api.get("/usuarios/"),
  crear: (data) => api.post("/usuarios/", data),
  desactivar: (id) => api.patch(`/usuarios/${id}/desactivar`),
};

/* Pacientes */
export const PacientesApi = {
  listar: () => api.get("/pacientes/"),
  buscar: (texto) => api.get(`/pacientes/buscar?q=${encodeURIComponent(texto)}`),
  obtener: (id) => api.get(`/pacientes/${id}`),
  historial: (id) => api.get(`/pacientes/${id}/historial`),
  crear: (data) => api.post("/pacientes/", data),
  actualizar: (id, data) => api.put(`/pacientes/${id}`, data),
  eliminar: (id) => api.del(`/pacientes/${id}`),
};

/* Médicos */
export const MedicosApi = {
  listar: () => api.get("/medicos/"),
  buscar: (nombre, especialidad) => {
    const params = new URLSearchParams();
    if (nombre) params.set("nombre", nombre);
    if (especialidad) params.set("especialidad", especialidad);
    const qs = params.toString();
    return api.get(`/medicos/buscar${qs ? `?${qs}` : ""}`);
  },
  crear: (data) => api.post("/medicos/", data),
  eliminar: (id) => api.del(`/medicos/${id}`),
};

/* Agenda de citas */
export const CitasApi = {
  listar: () => api.get("/citas/"),
  obtener: (id) => api.get(`/citas/${id}`),
  disponibilidad: (idMedico, fecha) =>
    api.get(`/citas/disponibilidad?id_medico=${idMedico}&fecha=${fecha}`),
  agendar: (data) => api.post("/citas/", data),
  confirmar: (id) => api.patch(`/citas/${id}/confirmar`),
  iniciarAtencion: (id) => api.patch(`/citas/${id}/iniciar-atencion`),
  finalizarAtencion: (id) => api.patch(`/citas/${id}/finalizar-atencion`),
  cancelar: (id, motivo_cancelacion) =>
    api.patch(`/citas/${id}/cancelar`, { motivo_cancelacion }),
  consultaPublica: (cedula) => api.get(`/citas/publico/por-cedula/${cedula}`),
};

/* Consultas médicas */
export const ConsultasApi = {
  listar: () => api.get("/consultas/"),
  obtener: (id) => api.get(`/consultas/${id}`),
  crear: (data) => api.post("/consultas/", data),
  actualizar: (id, data) => api.put(`/consultas/${id}`, data),
};

export const PrescripcionesApi = {
  porConsulta: (idConsulta) => api.get(`/prescripciones/por-consulta/${idConsulta}`),
  crear: (data) => api.post("/prescripciones/", data),
  marcarImpresa: (id) => api.patch(`/prescripciones/${id}/imprimir`),
};

export const OrdenesApi = {
  porConsulta: (idConsulta) => api.get(`/ordenes-medicas/por-consulta/${idConsulta}`),
  crear: (data) => api.post("/ordenes-medicas/", data),
};

export const CertificadosApi = {
  listar: () => api.get("/certificados/"),
  crear: (data) => api.post("/certificados/", data),
};

/* Ingresos y egresos */
export const CuentasApi = {
  listar: () => api.get("/cuentas-contables/"),
  crear: (data) => api.post("/cuentas-contables/", data),
};

export const ComprobantesApi = {
  listar: () => api.get("/comprobantes/"),
  crear: (data) => api.post("/comprobantes/", data),
  marcarPagado: (id) => api.patch(`/comprobantes/${id}/pagar`),
};

export const ReportesApi = {
  libroDiario: (desde, hasta) => api.get(`/reportes/libro-diario?desde=${desde}&hasta=${hasta}`),
  resumenComprobantes: (desde, hasta) =>
    api.get(`/reportes/resumen-comprobantes?desde=${desde}&hasta=${hasta}`),
};

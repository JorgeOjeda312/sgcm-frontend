# SGCM — Frontend

Frontend de la **Tarea Final — Integración de aplicación de software**,
materia Ingeniería de Software, Universidad Politécnica Salesiana (Sede
Guayaquil).

**Grupo:** Innovasoft
**Integrantes:** Jorge Ojeda · Cristhian Veloz · Domenica Franco · Martha Cárdenas

Interfaz web en **React** que consume la API REST del backend del SGCM
construido en la Tarea 02.03:
[`sgcm-backend`](https://github.com/JorgeOjeda312/sgcm-backend).

## 1. Identidad visual

El diseño toma como metáfora la **ficha clínica de papel** que el sistema
digitaliza (ver SRS, sección 1.2): cada tarjeta de la interfaz ("ficha")
lleva una pestaña de color a la izquierda, igual que un expediente físico
archivado por categoría. Los estados de una cita (`PENDIENTE`,
`CONFIRMADA`, `EN_ATENCION`, `ATENDIDA`, `CANCELADA`, `NO_PRESENTADA`) se
representan como distintivos de color que reflejan directamente el
Diagrama de Estados de la DDS (Tarea 02.02).

- Tipografía: **Fraunces** (títulos) + **IBM Plex Sans** (texto) + **IBM
  Plex Mono** (cédulas, correlativos, códigos de cuenta).
- Paleta: verde-teal profundo (`#0F322F` / `#1F5C56`) como color
  institucional, ámbar (`#C98A2C`) como acento de acción.

## 2. Estructura del proyecto

```
src/
├── lib/
│   ├── http.js        # Cliente fetch base + manejo de errores de la API
│   ├── api.js          # Un módulo de funciones por recurso del backend
│   ├── useApi.js         # Hook de carga de datos (loading/error/recargar)
│   └── estados.js         # Máquina de estados de Cita y helpers de fecha
├── components/         # Badge de estado, alertas, estados de carga/vacío
├── layout/AppShell.jsx  # Navegación lateral
└── pages/                # Una página por módulo funcional
    ├── Dashboard.jsx
    ├── Pacientes.jsx / PacienteDetalle.jsx
    ├── Medicos.jsx
    ├── Citas.jsx / CitaDetalle.jsx
    └── Comprobantes.jsx
```

## 3. Módulos cubiertos (trazabilidad con la SRS)

| Página | Requerimientos |
| --- | --- |
| Pacientes | RF-P01 a RF-P04 (registro, búsqueda, historial clínico) |
| Médicos | RF-CO01, RF-CO03 |
| Agenda de citas | RF-A01 a RF-A04 (disponibilidad, reserva, cancelación, transiciones de estado) |
| Detalle de cita → Consulta médica | RF-M01 a RF-M03 (consulta, prescripciones, órdenes) |
| Detalle de cita → Certificado | RF-CE01 |
| Ingresos y egresos | RF-C04, RF-IE01 a RF-IE03, RF-R03 |

## 4. Ejecución local

Requiere tener el backend del SGCM corriendo (ver su propio README).

```bash
npm install
cp .env.example .env      # ajustar VITE_API_URL si el backend no está en localhost:8000
npm run dev
```

Abrir <http://localhost:5173>.

### Compilar para producción

```bash
npm run build
npm run preview
```

## 5. Variables de entorno

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `VITE_API_URL` | URL base del backend SGCM | `http://127.0.0.1:8000` |

## 6. Seguimiento de tareas del equipo

Ver [`TASKS.md`](TASKS.md) para el desglose de responsabilidades por
integrante.

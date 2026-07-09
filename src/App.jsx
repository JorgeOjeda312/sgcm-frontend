import { Routes, Route } from "react-router-dom";
import AppShell from "./layout/AppShell";
import Dashboard from "./pages/Dashboard";
import Pacientes from "./pages/Pacientes";
import PacienteDetalle from "./pages/PacienteDetalle";
import Medicos from "./pages/Medicos";
import Citas from "./pages/Citas";
import CitaDetalle from "./pages/CitaDetalle";
import Comprobantes from "./pages/Comprobantes";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/pacientes" element={<Pacientes />} />
        <Route path="/pacientes/:id" element={<PacienteDetalle />} />
        <Route path="/medicos" element={<Medicos />} />
        <Route path="/citas" element={<Citas />} />
        <Route path="/citas/:id" element={<CitaDetalle />} />
        <Route path="/comprobantes" element={<Comprobantes />} />
      </Route>
    </Routes>
  );
}

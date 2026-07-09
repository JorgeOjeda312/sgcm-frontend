import { NavLink, Outlet } from "react-router-dom";

const LINKS = [
  { to: "/", label: "Panel general", end: true },
  { to: "/pacientes", label: "Pacientes" },
  { to: "/medicos", label: "Médicos" },
  { to: "/citas", label: "Agenda de citas" },
  { to: "/comprobantes", label: "Ingresos y egresos" },
];

export default function AppShell() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar__brand">
          SGCM
          <small>Sistema de Gestión de Citas Médicas</small>
        </div>
        <nav>
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => "sidebar__link" + (isActive ? " active" : "")}
            >
              <span className="sidebar__tab" />
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}

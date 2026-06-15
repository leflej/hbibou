import { NavLink, Route, Routes } from "react-router-dom";
import ScanPage from "./pages/ScanPage";
import ResidentsPage from "./pages/ResidentsPage";
import VehiclesPage from "./pages/VehiclesPage";
import AlertsPage from "./pages/AlertsPage";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
    isActive ? "bg-slate-700 text-white" : "text-slate-200 hover:bg-slate-700 hover:text-white"
  }`;

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-slate-800 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-xl font-bold text-white">Hbibou - Securite Residence</h1>
        <nav className="flex gap-2 flex-wrap">
          <NavLink to="/" className={navLinkClass} end>
            Controle d'acces
          </NavLink>
          <NavLink to="/residents" className={navLinkClass}>
            Residents
          </NavLink>
          <NavLink to="/vehicles" className={navLinkClass}>
            Vehicules
          </NavLink>
          <NavLink to="/alerts" className={navLinkClass}>
            Alertes
          </NavLink>
        </nav>
      </header>
      <main className="flex-1 p-4 sm:p-8 max-w-5xl mx-auto w-full">
        <Routes>
          <Route path="/" element={<ScanPage />} />
          <Route path="/residents" element={<ResidentsPage />} />
          <Route path="/vehicles" element={<VehiclesPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
        </Routes>
      </main>
    </div>
  );
}

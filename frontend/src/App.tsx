import { BrowserRouter, Routes, Route } from "react-router";
import Portal from "./pages/Portal";
import Accueil from "./pages/Accueil";
import { Navigate } from "react-router";


function RequireAuth({ children }: { children: React.ReactNode }) {
  return localStorage.getItem("token") ? <>{children}</> : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Portal />} />
        <Route path="/portal" element={<Portal />} />
        <Route path="/accueil" element={<RequireAuth><Accueil /></RequireAuth>} />
      </Routes>
    </BrowserRouter>
  );
}
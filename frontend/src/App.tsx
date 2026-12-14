import { BrowserRouter, Routes, Route } from "react-router";
import Portal from "./pages/Portal";
import Accueil from "./pages/Accueil";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Portal />} />
        <Route path="/portal" element={<Portal />} />
        <Route path="/accueil" element={<Accueil />} />
      </Routes>
    </BrowserRouter>
  );
}
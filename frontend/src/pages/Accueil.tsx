import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router";
import "./accueil.css";

type IconName =
  | "arrow" | "bookmark" | "briefcase" | "chart" | "grid" | "help" | "logout"
  | "menu" | "search" | "settings" | "shield" | "sparkles" | "team" | "wallet" | "x";

const ICONS: Record<IconName, ReactNode> = {
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  bookmark: <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4Z" />,
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
    </>
  ),
  chart: <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />,
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9a2.5 2.5 0 1 1 3.3 2.4c-.9.4-.9 1.1-.9 1.6M12 17h.01" />
    </>
  ),
  logout: <path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  settings: (
    <>
      <path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="8" cy="12" r="2" />
      <circle cx="18" cy="18" r="2" />
    </>
  ),
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10ZM9 12l2 2 4-4" />,
  sparkles: (
    <path d="m12 3-1.2 3.8L7 8l3.8 1.2L12 13l1.2-3.8L17 8l-3.8-1.2ZM5 15l-.7 2.3L2 18l2.3.7L5 21l.7-2.3L8 18l-2.3-.7ZM19 14l-.7 2.3-2.3.7 2.3.7L19 20l.7-2.3L22 17l-2.3-.7Z" />
  ),
  team: (
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 4a4 4 0 0 1 0 8M19 14a5 5 0 0 1 3 5v2" />
    </>
  ),
  wallet: (
    <>
      <path d="M4 5h14a2 2 0 0 1 2 2v13H4a2 2 0 0 1-2-2V5a3 3 0 0 1 3-3h11" />
      <path d="M16 12h6v5h-6a2.5 2.5 0 0 1 0-5Z" />
    </>
  ),
  x: <path d="m6 6 12 12M18 6 6 18" />,
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

type Solution = {
  id: number;
  title: string;
  description: string;
  icon: IconName;
  url: string;
};

// TODO: replace with real OCP solutions (later from your API)
const solutions: Solution[] = [
  { id: 1, title: "Solution #1", description: "Factures, dépenses, prévisions et rapports financiers.", icon: "wallet", url: "http://localhost:2000/equipment-inventory.html" },
  { id: 2, title: "Solution #2", description: "Congés, paie, avantages et informations des employés.", icon: "team", url: "http://localhost:2000/expense-report.html" },
  { id: 3, title: "Solution #3", description: "Tableaux de bord, données de performance et rapports.", icon: "chart", url: "http://localhost:2000/it-ticket.html" },
  { id: 4, title: "Solution #4", description: "Consultez et partagez les fichiers approuvés en sécurité.", icon: "shield", url: "http://localhost:2000/leave-request.html" },
  { id: 5, title: "Solution #5", description: "Planifiez le travail et suivez l'avancement des projets.", icon: "briefcase", url: "http://localhost:2000/room-booking.html" },

];

const STORAGE_KEY = "savedSolutions";

function loadSaved(): number[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export default function Accueil() {
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<number[]>(loadSaved);
  const [showSaved, setShowSaved] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }, [saved]);

  const search = query.trim().toLowerCase();
  const visible = solutions.filter(
    (s) =>
      `${s.title} ${s.description}`.toLowerCase().includes(search) &&
      (!showSaved || saved.includes(s.id)),
  );

  function toggleSaved(id: number) {
    setSaved((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  }

  function showView(onlySaved: boolean) {
    setShowSaved(onlySaved);
    setMenuOpen(false);
  }

  return (
    <div className="accueil">
      <header className="topbar">
        <button className="icon-btn lg:hidden!" onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu">
          <Icon name="menu" />
        </button>

        <img className="logo" src="/logos/ocp.svg" alt="OCP" />

        <label className="search">
          <span className="sr-only">Rechercher une solution</span>
          <Icon name="search" size={17} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher..." />
        </label>

        <Link to="/" onClick={() => localStorage.removeItem("token")} className="icon-btn" aria-label="Se déconnecter" title="Se déconnecter">              <Icon name="logout" />
        </Link>
      </header>

      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <button className="icon-btn self-end lg:hidden!" onClick={() => setMenuOpen(false)} aria-label="Fermer le menu">
          <Icon name="x" />
        </button>
        <nav className="flex flex-col gap-1">
          <button className={`nav-item ${showSaved ? "" : "active"}`} onClick={() => showView(false)}>
            <Icon name="grid" size={18} />
            Portfolio
          </button>
          <button className={`nav-item ${showSaved ? "active" : ""}`} onClick={() => showView(true)}>
            <Icon name="bookmark" size={18} />
            Enregistrées ({saved.length})
          </button>
        </nav>
        <div className="mt-6 flex flex-col gap-1 border-t border-[var(--line)] pt-4">
          <a href="#" className="nav-item">
            <Icon name="settings" size={18} />
            Paramètres
          </a>
          <a href="#" className="nav-item">
            <Icon name="help" size={18} />
            Aide
          </a>
        </div>
      </aside>

      {menuOpen && <button className="overlay" onClick={() => setMenuOpen(false)} aria-label="Fermer le menu" />}

      <main className="px-5 pt-24 pb-10 lg:pl-[272px] lg:pr-10">
        <div className="mx-auto max-w-[1100px]">
          <h1 className="text-3xl font-semibold text-[var(--forest)]">
            {showSaved ? "Solutions enregistrées" : "Portfolio"}
          </h1>

          {visible.length > 0 ? (
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {visible.map((s) => {
                const isSaved = saved.includes(s.id);
                return (
                  <article key={s.id} className="solution-card">
                    <div className="flex items-start justify-between">
                      <div className="solution-icon">
                        <Icon name={s.icon} size={22} />
                      </div>
                      <button
                        className={`save-btn ${isSaved ? "saved" : ""}`}
                        onClick={() => toggleSaved(s.id)}
                        aria-pressed={isSaved}
                        aria-label={`Enregistrer ${s.title}`}
                      >
                        <Icon name="bookmark" size={17} />
                      </button>
                    </div>
                    <h2 className="mt-4 text-base font-semibold">{s.title}</h2>
                    <p className="mt-1 flex-1 text-sm text-[var(--muted)]">{s.description}</p>
                    <a className="open-link" href={s.url} target="_blank" rel="noreferrer">
                      Ouvrir <Icon name="arrow" size={15} />
                    </a>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty">
              <p className="font-semibold">Aucune solution trouvée</p>
              <button
                className="open-link"
                onClick={() => {
                  setQuery("");
                  setShowSaved(false);
                }}
              >
                Tout afficher
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
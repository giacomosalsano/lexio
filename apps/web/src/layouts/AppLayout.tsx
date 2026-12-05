import { NavLink, Outlet } from "react-router-dom";

export function AppLayout() {
  return (
    <div className="app-shell min-h-screen">
      <header className="print:hidden border-b border-rule bg-paper/90">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3">
          <NavLink to="/verbs" className="flex items-center gap-3 text-ink">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-moss font-serif text-lg text-paper">
              Lx
            </span>
            <span>
              <span className="block font-serif text-[1.55rem] leading-none">Lexio</span>
              <span className="text-[11px] uppercase tracking-[0.18em] text-muted">lexio.world</span>
            </span>
          </NavLink>
          <nav className="flex items-center gap-2 text-sm" aria-label="Ferramentas">
            <NavLink
              to="/verbs"
              className={({ isActive }) =>
                `rounded-full px-3 py-1.5 ${isActive ? "bg-moss text-paper" : "text-ink"}`
              }
            >
              Verbos
            </NavLink>
            <span className="hidden rounded-full border border-dashed border-rule px-3 py-1.5 text-xs text-muted sm:inline">
              Mais ferramentas em breve
            </span>
          </nav>
        </div>
      </header>
      <main className="main-shell mx-auto w-full max-w-[1440px] px-4 py-5 print:p-0">
        <Outlet />
      </main>
    </div>
  );
}

import Link from "next/link";

const NAV_ITEMS = [
  { href: "/", label: "Main" },
  { href: "/terms", label: "Terms / Glossary" },
  { href: "/uniprot", label: "UniProt" },
  { href: "/protein-explorer", label: "Protein Explorer" },
  { href: "/prediction", label: "Prediction" },
  { href: "/structure", label: "Structure Viewer" },
  { href: "/about", label: "About" },
] as const;

export function SiteHeader() {
  return (
    <header className="border-b border-neutral-800 bg-neutral-950/95 px-3 py-3 text-neutral-100 sm:px-5 lg:px-6">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link className="shrink-0 text-base font-semibold text-white" href="/">
          Bio Protein Card <span className="text-emerald-400">v16</span>
        </Link>
        <nav aria-label="Main navigation" className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium sm:justify-end sm:text-sm">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} className="text-neutral-300 transition hover:text-emerald-300" href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

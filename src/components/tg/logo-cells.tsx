import { CLIENT_REFERENCES } from "@/data";

/**
 * The client references as a ruled grid of cells, one logo (or the name, for a client without a
 * logo file) centred in each: two across on phones, three from `sm`, four from `md`, six from `lg`.
 * The cells share their rules, so the grid reads as one table of names.
 */
export function LogoCells({ className = "" }: { className?: string }) {
  return <ul aria-label="Selected clients" className={`grid grid-cols-2 border-l border-t border-border sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 ${className}`}>
    {CLIENT_REFERENCES.map((client) => <li key={client.name} className="flex h-24 items-center justify-center border-b border-r border-border bg-surface px-5 sm:h-28">
      {client.logo
        // eslint-disable-next-line @next/next/no-img-element -- small static logos of differing shapes; sized by CSS
        ? <img src={client.logo} alt={client.name} loading="lazy" decoding="async" className={`w-auto max-w-[78%] object-contain mix-blend-multiply ${client.name === "TeamLease" ? "max-h-14 sm:max-h-16" : "max-h-9 sm:max-h-10"}`} />
        : <span className={`text-[1.0625rem] font-semibold tracking-tight ${client.className ?? "text-foreground"}`}>{client.name}</span>}
    </li>)}
  </ul>;
}

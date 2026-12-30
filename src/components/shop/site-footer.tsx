import Link from "next/link";

const links = [
  { href: "/shop/shipping", label: "Shipping" },
  { href: "/shop/returns", label: "Returns" },
  { href: "/shop/privacy", label: "Privacy" },
  { href: "/shop/terms", label: "Terms" },
  { href: "/shop/developers", label: "Headless API" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-[oklch(0.17_0.04_268)]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-heading text-base text-primary">Marketlane</p>
          <p>Independent sellers, one considered marketplace.</p>
        </div>
        <nav className="flex flex-wrap gap-4">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-primary">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}

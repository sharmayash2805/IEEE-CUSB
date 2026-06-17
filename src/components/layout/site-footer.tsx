import { Link } from "@tanstack/react-router";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-background">
      <div className="container-page py-12">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="space-y-3">
            <Logo />
            <p className="max-w-xs text-sm text-muted-foreground">
              IEEE Chandigarh University Student Branch — building the next generation of engineers
              through community, events, and craft.
            </p>
          </div>
          <FooterCol
            title="Platform"
            links={[
              { to: "/events", label: "Events" },
              { to: "/team", label: "Team" },
              { to: "/about", label: "About" },
            ]}
          />
          <FooterCol
            title="Account"
            links={[
              { to: "/login", label: "Sign in" },
              { to: "/signup", label: "Create account" },
              { to: "/contact", label: "Contact" },
            ]}
          />
          <FooterCol
            title="Branch"
            links={[
              { to: "/about", label: "Charter" },
              { to: "/about", label: "Code of conduct" },
              { to: "/about", label: "IEEE.org" },
            ]}
          />
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} IEEE Chandigarh University Student Branch.</p>
          <p className="font-mono">v0.1 · operating system for student innovation</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { to: string; label: string }[];
}) {
  return (
    <div>
      <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-foreground">
        {title}
      </h4>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.label}>
            <Link
              to={l.to}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
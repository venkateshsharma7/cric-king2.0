import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import Logo from "./Logo";
import { Avatar } from "./ui";

const LINKS = [
  { to: "/matches", label: "Matches" },
  { to: "/teams", label: "Teams" },
  { to: "/grounds", label: "Grounds" },
];

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? "bg-white/[0.06] text-white" : "text-zinc-400 hover:text-white"
  }`;

export default function Navbar() {
  const { signedIn, user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  // Close the mobile menu whenever the route changes.
  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setOpen(false);
  }

  const links = signedIn ? [{ to: "/dashboard", label: "Dashboard" }, ...LINKS] : LINKS;

  function handleSignOut() {
    signOut();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-ink-950/75 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center gap-6">
        <Link to="/" aria-label="CricKing home"><Logo /></Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => <NavLink key={l.to} to={l.to} className={linkClass}>{l.label}</NavLink>)}
        </nav>

        <div className="ml-auto hidden items-center gap-3 md:flex">
          {signedIn ? (
            <>
              <span className="flex items-center gap-2.5 text-sm text-zinc-300">
                <Avatar name={user.name} size="sm" />
                <span className="max-w-[10rem] truncate">{user.name}</span>
              </span>
              <button type="button" onClick={handleSignOut} className="btn-ghost px-3 py-2">Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost px-3 py-2">Sign in</Link>
              <Link to="/register" className="btn-primary px-4 py-2">Get started</Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="btn-secondary ml-auto px-3 py-2 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" className="container-page flex flex-col gap-1 border-t border-white/[0.06] py-3 md:hidden" aria-label="Mobile">
          {links.map((l) => <NavLink key={l.to} to={l.to} className={linkClass}>{l.label}</NavLink>)}
          {signedIn ? (
            <button type="button" onClick={handleSignOut} className="rounded-lg px-3 py-2 text-left text-sm text-zinc-400 hover:text-white">
              Sign out ({user.name})
            </button>
          ) : (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link to="/login" className="btn-secondary">Sign in</Link>
              <Link to="/register" className="btn-primary">Get started</Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}

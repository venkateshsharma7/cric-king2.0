import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api, { errorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import Logo from "./Logo";
import { Spinner } from "./ui";

const MODES = {
  login: {
    title: "Welcome back",
    subtitle: "Sign in to score matches and manage your team.",
    endpoint: "/auth/login",
    submit: "Sign in",
    fields: ["email", "password"],
    switchText: "New to CricKing?",
    switchLink: { to: "/register", label: "Create an account" },
  },
  register: {
    title: "Create your account",
    subtitle: "Free, and takes ten seconds.",
    endpoint: "/auth/register",
    submit: "Create account",
    fields: ["name", "email", "password"],
    switchText: "Already have an account?",
    switchLink: { to: "/login", label: "Sign in" },
  },
};

const FIELD = {
  name: { label: "Name", type: "text", autoComplete: "name", placeholder: "Virat Kohli" },
  email: { label: "Email", type: "email", autoComplete: "email", placeholder: "you@example.com" },
  password: { label: "Password", type: "password", placeholder: "At least 6 characters" },
};

// Shared sign-in / sign-up form. Registration signs the user straight in.
export default function AuthForm({ mode }) {
  const config = MODES[mode];
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const body = Object.fromEntries(config.fields.map((f) => [f, values[f]]));
      const res = await api.post(config.endpoint, body);
      signIn(res.data);
      navigate(location.state?.from || "/dashboard", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="container-page flex justify-center py-16 sm:py-24">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="mb-8 text-center">
          <Logo className="mb-6" />
          <h1 className="text-2xl font-bold tracking-tight text-white">{config.title}</h1>
          <p className="mt-2 text-sm text-zinc-400">{config.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4 p-6" noValidate>
          {config.fields.map((f) => (
            <div key={f}>
              <label htmlFor={f} className="label">{FIELD[f].label}</label>
              <input
                id={f}
                className="input"
                required
                type={FIELD[f].type}
                placeholder={f === "password" && mode === "login" ? "Your password" : FIELD[f].placeholder}
                autoComplete={f === "password" ? (mode === "login" ? "current-password" : "new-password") : FIELD[f].autoComplete}
                value={values[f]}
                onChange={(e) => setValues((v) => ({ ...v, [f]: e.target.value }))}
              />
            </div>
          ))}

          {error && (
            <p role="alert" className="rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>
          )}

          <button type="submit" disabled={busy} className="btn-primary w-full py-3">
            {busy && <Spinner />}
            {config.submit}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500">
          {config.switchText}{" "}
          <Link to={config.switchLink.to} state={location.state} className="font-medium text-pitch-400 hover:text-pitch-300">
            {config.switchLink.label}
          </Link>
        </p>
      </div>
    </div>
  );
}

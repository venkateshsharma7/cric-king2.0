import { lazy, Suspense } from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import RequireAuth from "./components/RequireAuth";
import { ToastProvider } from "./components/Toast";
import { Spinner } from "./components/ui";
import { AuthProvider } from "./lib/auth";
import Home from "./pages/Home";

// Everything but the landing page loads on demand.
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Teams = lazy(() => import("./pages/Teams"));
const Matches = lazy(() => import("./pages/Matches"));
const Grounds = lazy(() => import("./pages/Grounds"));
const LiveScore = lazy(() => import("./pages/LiveScore"));
const Scorecard = lazy(() => import("./pages/Scorecard"));

function NotFound() {
  return (
    <div className="container-page py-28 text-center">
      <p className="eyebrow mb-3">404</p>
      <h1 className="text-3xl font-bold text-white">That page is out of bounds</h1>
      <Link to="/" className="btn-primary mt-8">Back to home</Link>
    </div>
  );
}

const Loading = () => (
  <div className="flex justify-center py-32 text-zinc-500"><Spinner className="h-6 w-6" /></div>
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
              <Suspense fallback={<Loading />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
                  <Route path="/teams" element={<Teams />} />
                  <Route path="/matches" element={<Matches />} />
                  <Route path="/grounds" element={<Grounds />} />
                  <Route path="/live/:matchId" element={<LiveScore />} />
                  <Route path="/scorecard/:matchId" element={<Scorecard />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </main>
            <footer className="border-t border-white/[0.06] py-8">
              <div className="container-page flex flex-col items-center justify-between gap-2 text-xs text-zinc-500 sm:flex-row">
                <span>CricKing · built with React, Express, Socket.IO and MongoDB</span>
                <a href="https://github.com/venkateshsharma7/cric-king2.0" className="hover:text-zinc-300" target="_blank" rel="noreferrer">Source on GitHub</a>
              </div>
            </footer>
          </div>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

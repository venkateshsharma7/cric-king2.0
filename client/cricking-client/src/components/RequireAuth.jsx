import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth";

// Sends signed-out visitors to the sign-in page, then back here afterwards.
export default function RequireAuth({ children }) {
  const { signedIn } = useAuth();
  const location = useLocation();
  if (!signedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

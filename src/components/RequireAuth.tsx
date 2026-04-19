import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/auth";

interface Props {
  children: ReactNode;
  role?: "pharmacist" | "doctor";
}

/** Gate a route behind auth. If a role is provided, allow that role OR admin. */
export default function RequireAuth({ children, role }: Props) {
  const { user, role: userRole, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen sd-gradient flex items-center justify-center">
        <div className="text-sm text-muted-foreground">Loading…</div>
      </div>
    );
  }

  if (!user) {
    const search = new URLSearchParams();
    search.set("redirect", location.pathname);
    if (role) search.set("role", role);
    return <Navigate to={`/auth?${search.toString()}`} replace />;
  }

  if (role && userRole && userRole !== role && userRole !== "admin") {
    // Logged in but wrong role — bounce home with a query so we could toast later.
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

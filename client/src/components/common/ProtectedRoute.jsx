import { Navigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { getDefaultRouteByRole } from "../../utils/formatters";

function ProtectedRoute({ children, allowedRoles = [] }) {
  const { loading, isAuthenticated, user } = useAuth();

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-slate-600">Loading...</div>;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultRouteByRole(user.role)} replace />;
  }

  return children;
}

export default ProtectedRoute;

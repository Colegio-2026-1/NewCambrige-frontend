import { Navigate } from "react-router-dom";
import { useAuth } from "../api/AuthContext";

export default function ProtectedRoute({ children, allowedRoles, soloAdmin = false }) {
  const token = localStorage.getItem("access_token");
  const { roles, isAdmin, loadingRoles } = useAuth();

  // si no hay token
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Rutas exclusivas para administradores (tipo_usuario === "admin")
  if (soloAdmin) {
    if (loadingRoles) {
      return (
        <div className="status-message status-message--loading">
          Verificando permisos...
        </div>
      );
    }
    if (!isAdmin) return <Navigate to="/home" replace />;
  }

  // Si la ruta define actividades permitidas, se valida contra el tipo de
  // usuario y las actividades asignadas. El admin siempre tiene acceso.
  if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    if (loadingRoles) {
      return (
        <div className="status-message status-message--loading">
          Verificando permisos...
        </div>
      );
    }

    const permitido = isAdmin || allowedRoles.some((rol) => roles.includes(rol));
    if (!permitido) {
      return <Navigate to="/home" replace />;
    }
  }

  return children;
}

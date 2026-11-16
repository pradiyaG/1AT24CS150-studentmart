import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// <ProtectedRoute>            -> any logged-in person
// <ProtectedRoute adminOnly>  -> admins only
// <ProtectedRoute userOnly>   -> students only (cart)
export default function ProtectedRoute({ children, adminOnly = false, userOnly = false }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/products" replace />;
  if (userOnly && user.role !== "user") return <Navigate to="/products" replace />;
  return children;
}

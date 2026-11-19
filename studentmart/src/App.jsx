import { BrowserRouter, Navigate, Route, Routes, useInRouterContext } from "react-router-dom";
import "./styles/theme.css";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import ErrorBoundary from "./components/ErrorBoundary";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./components/Login";
import Register from "./components/Register";
import Logout from "./components/Logout";
import Dashboard from "./components/Dashboard";
import Profile from "./components/Profile";
import Edit from "./components/Edit";
import ProductGrid from "./components/ProductGrid";
import ProductForm from "./components/ProductForm";
import ProductDetails from "./components/ProductDetails";
import Cart from "./components/Cart";
import Orders from "./components/Orders";
import Customers from "./components/Customers";

export default function App() {
  // Works whether or not your main.jsx already wraps <App /> in <BrowserRouter>
  const alreadyInRouter = useInRouterContext();

  const content = (
    <AuthProvider>
      <CartProvider>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/logout" element={<Logout />} />

          {/* Logged-in area: sidebar layout */}
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            {/* Admin + User */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/edit" element={<Edit />} />
            <Route path="/products" element={<ProductGrid />} />
            <Route path="/products/:id" element={<ProductDetails />} />

            {/* Admin only */}
            <Route path="/add-product" element={<ProtectedRoute adminOnly><ProductForm /></ProtectedRoute>} />
            <Route path="/edit-product/:id" element={<ProtectedRoute adminOnly><ProductForm /></ProtectedRoute>} />
            <Route path="/customers"
  element={
    <ProtectedRoute adminOnly>
      <Customers />
    </ProtectedRoute>
  }
/>
            {/* Cart: admin + user */}
            <Route path="/cart" element={<Cart />} />
            <Route path="/orders" element={<Orders />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </CartProvider>
    </AuthProvider>
  );

  return <ErrorBoundary>{alreadyInRouter ? content : <BrowserRouter>{content}</BrowserRouter>}</ErrorBoundary>;
}
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../utils/api";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);

  const load = useCallback(async () => {
    if (!user) return setItems([]);
    try {
      const { data } = await api.get("/cart");
      setItems(data.items || []);
    } catch {
      setItems([]);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (request) => {
    const { data } = await request;
    setItems(data.items || []);
  };

  const value = {
    items,
    reload: load,
    count: items.reduce((n, i) => n + i.quantity, 0),
    add: (productId, quantity = 1) => run(api.post("/cart/add", { productId, quantity })),
    update: (productId, quantity) => run(api.put("/cart/update", { productId, quantity })),
    remove: (productId) => run(api.delete(`/cart/remove/${productId}`)),
    clear: () => run(api.delete("/cart/clear")),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
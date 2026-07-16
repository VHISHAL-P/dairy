import { createContext, useContext, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (product) => {
    // Check if item is out of stock in database
    if (product.stock <= 0) {
      toast.error(`${product.name} is currently out of stock.`);
      return;
    }

    setCartItems((items) => {
      const existing = items.find((item) => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          toast.error(`Only ${product.stock} units of ${product.name} are available in stock.`);
          return items;
        }
        toast.success(`Incremented quantity of ${product.name}.`);
        return items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      toast.success(`${product.name} added to cart.`);
      return [...items, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id, delta, maxStock) => {
    setCartItems((items) =>
      items.flatMap((item) => {
        if (item.id === id) {
          const nextQty = item.quantity + delta;
          if (nextQty > maxStock) {
            toast.error(`Only ${maxStock} units of ${item.name} are available in stock.`);
            return [item];
          }
          if (nextQty <= 0) {
            toast.success(`${item.name} removed from cart.`);
            return [];
          }
          return [{ ...item, quantity: nextQty }];
        }
        return [item];
      })
    );
  };

  const removeFromCart = (id) => {
    setCartItems((items) => {
      const item = items.find(i => i.id === id);
      if (item) toast.success(`${item.name} removed from cart.`);
      return items.filter((item) => item.id !== id);
    });
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const subtotal = useMemo(() => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0), [cartItems]);
  const total = subtotal;

  return (
    <CartContext.Provider value={{ cartItems, addToCart, updateQuantity, removeFromCart, clearCart, subtotal, total }}>
      {children}
    </CartContext.Provider>
  );
};

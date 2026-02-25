import { createContext, useContext, useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";

type CartItem = {
  id: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
};

type CartContextType = {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  addToCartWithAuthCheck: (
    item: CartItem,
    isAuthenticated: boolean
  ) => "added" | "login_prompt" | "redirect_login";
  removeFromCart: (id: string) => void;
  increaseQty: (id: string) => void;
  decreaseQty: (id: string) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
};

const CartContext = createContext<CartContextType | null>(null);

// Load cart from localStorage on init
const loadCart = (): CartItem[] => {
  try {
    const saved = localStorage.getItem("shopkart_cart");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>(loadCart);
  const guestAddAttemptAtRef = useRef<number | null>(null);
  const guestAddWindowMs = 10_000;

  // Persist cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("shopkart_cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((p) => p.id === item.id);
      if (existing) {
        toast.success("Quantity updated");
        return prev.map((p) =>
          p.id === item.id ? { ...p, quantity: p.quantity + 1 } : p
        );
      }
      toast.success("Added to cart");
      return [...prev, item];
    });
  };

  const addToCartWithAuthCheck = (
    item: CartItem,
    isAuthenticated: boolean
  ): "added" | "login_prompt" | "redirect_login" => {
    if (isAuthenticated) {
      guestAddAttemptAtRef.current = null;
      addToCart(item);
      return "added";
    }

    const now = Date.now();
    const hasRecentAttempt =
      guestAddAttemptAtRef.current !== null &&
      now - guestAddAttemptAtRef.current < guestAddWindowMs;

    if (!hasRecentAttempt) {
      guestAddAttemptAtRef.current = now;
      toast("Please login first. Click Add again to continue.");
      return "login_prompt";
    }

    guestAddAttemptAtRef.current = null;
    return "redirect_login";
  };

  const increaseQty = (id: string) => {
    setCart((prev) =>
      prev.map((p) => (p.id === id ? { ...p, quantity: p.quantity + 1 } : p))
    );
  };

  const decreaseQty = (id: string) => {
    setCart((prev) =>
      prev
        .map((p) => (p.id === id ? { ...p, quantity: p.quantity - 1 } : p))
        .filter((p) => p.quantity > 0)
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((p) => p.id !== id));
    toast.success("Removed from cart");
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        addToCartWithAuthCheck,
        removeFromCart,
        increaseQty,
        decreaseQty,
        clearCart,
        cartTotal,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
};

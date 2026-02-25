import ReactDOM from "react-dom/client";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { Toaster } from "react-hot-toast";
import { ThemeProviderWrapper } from "./context/ThemeContext";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <ThemeProviderWrapper>
    <AuthProvider>
      <CartProvider>
        <App />
        <Toaster position="top-center" />
      </CartProvider>
    </AuthProvider>
  </ThemeProviderWrapper>,
);

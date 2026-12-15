import { Outlet } from "react-router-dom";
import { AuthModal } from "@/features/auth/components/AuthModal";
import { CartDrawer } from "@/features/cart/components/CartDrawer";
import { CheckoutModal } from "@/features/orders/components/CheckoutModal";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <AuthModal />
      <CheckoutModal />
    </div>
  );
}

import {
  Languages,
  LogOut,
  Package,
  Search,
  Shield,
  ShoppingBag,
  User as UserIcon,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { formatTemplate, useTranslation } from "@/lib/i18n";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCartStore } from "@/stores/useCartStore";
import { useUiStore } from "@/stores/useUiStore";

export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const cartItems = useCartStore((s) => s.items);
  const searchQuery = useUiStore((s) => s.searchQuery);
  const setSearchQuery = useUiStore((s) => s.setSearchQuery);
  const setCartOpen = useUiStore((s) => s.setCartOpen);
  const setAuthModalOpen = useUiStore((s) => s.setAuthModalOpen);
  const { lang, setLang, t } = useTranslation();

  const itemCount = cartItems.reduce((sum, i) => sum + i.qty, 0);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    if (location.pathname !== "/") {
      navigate("/");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-wine-light/40 bg-wine text-white shadow-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-2.5 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src="/logo-gold.png"
            alt={t.brand.fullTitle}
            className="h-10 w-10 rounded-full bg-white object-cover p-0.5"
          />
          <div className="leading-tight">
            <span className="font-display text-lg tracking-wide">
              {t.brand.first} <em className="not-italic text-gold">{t.brand.second}</em>
            </span>
            <span className="block text-[11px] tracking-wider text-white/80">
              {t.brand.subtitle}
            </span>
          </div>
        </Link>

        <div className="relative order-3 w-full sm:order-2 sm:mx-4 sm:flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-mute" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder={t.nav.searchPlaceholder}
            aria-label={t.nav.searchAria}
            className="w-full rounded-lg bg-white py-2 pr-3 pl-9 text-sm text-ink placeholder:text-mute/80 outline-none focus:ring-2 focus:ring-gold"
          />
        </div>

        <nav className="order-2 ml-auto flex items-center gap-1.5 sm:order-3 sm:gap-2.5">
          <div
            className="inline-flex items-center rounded-lg border border-white/25 bg-wine-dark/50 p-0.5 text-xs"
            role="group"
            aria-label="Language selector"
          >
            <Languages className="mx-1.5 hidden h-3.5 w-3.5 text-gold sm:block" />
            <button
              type="button"
              onClick={() => setLang("hi")}
              className={`rounded-md px-2 py-1 font-medium transition ${
                lang === "hi"
                  ? "bg-gold text-ink"
                  : "text-white/85 hover:text-white"
              }`}
            >
              हिन्दी
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-md px-2 py-1 font-medium transition ${
                lang === "en"
                  ? "bg-gold text-ink"
                  : "text-white/85 hover:text-white"
              }`}
            >
              EN
            </button>
          </div>

          {user ? (
            <>
              {user.isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1 rounded-lg border border-gold/40 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-gold transition hover:bg-white/20 sm:text-sm"
                >
                  <Shield className="h-4 w-4" />
                  <span>{t.nav.admin}</span>
                </Link>
              )}
              <Link
                to="/orders"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-medium text-white/95 transition hover:bg-white/10"
              >
                <Package className="h-4 w-4" />
                <span className="hidden md:inline">{t.nav.myOrders}</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  if (location.pathname !== "/") navigate("/");
                }}
                title={formatTemplate(t.nav.loggedInAs, { name: user.name })}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm text-white/85 transition hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden md:inline">{t.nav.logout}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-white transition hover:bg-white/10"
            >
              <UserIcon className="h-4 w-4" />
              <span>{t.nav.login}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-3 py-1.5 text-sm font-semibold text-ink shadow-xs transition hover:bg-gold-light"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>
              {t.nav.cart} ({itemCount})
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}

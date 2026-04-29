import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingBag, ShoppingCart, Menu, X, Search, Settings } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useGetSettings } from "@workspace/api-client-react";

interface NavbarProps {
  onCartOpen: () => void;
  onSearch?: (q: string) => void;
}

export default function Navbar({ onCartOpen, onSearch }: NavbarProps) {
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const [focused, setFocused] = useState(false);
  const [location] = useLocation();
  const { data: settings } = useGetSettings();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const siteName = settings?.siteName ?? "RN Mobile Hub";
  const isActive = focused || searchVal.length > 0;

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onSearch?.(searchVal);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchVal]);

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">{siteName}</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/"
              className={`text-sm font-medium transition-colors ${location === "/" ? "text-primary" : "text-gray-600 hover:text-primary"}`}
            >
              Home
            </Link>
            <Link href="/?new=true" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">
              New Arrivals
            </Link>
            <Link href="/?sale=true" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">
              Sale
            </Link>
            <Link
              href="/admin-portal"
              className="flex items-center gap-1.5 text-sm font-bold text-white bg-primary hover:bg-primary/90 px-4 py-2 rounded-full shadow-md transition-all"
              data-testid="link-admin-desktop"
            >
              <Settings className="w-3.5 h-3.5" />
              Admin Panel
            </Link>
          </div>

          {/* Search — LED animated */}
          <div className={`hidden md:flex flex-1 max-w-sm search-led-wrap ${isActive ? "active" : ""}`}>
            <div className="search-led-inner w-full">
              <div className="relative">
                <Search className="search-icon-anim absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors" />
                <input
                  type="search"
                  placeholder="Search products..."
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-full text-sm focus:outline-none bg-transparent"
                  data-testid="input-search-navbar"
                />
              </div>
            </div>
          </div>

          {/* Cart */}
          <button
            onClick={onCartOpen}
            className="relative p-2 text-gray-700 hover:text-primary transition-colors"
            data-testid="button-open-cart"
          >
            <ShoppingCart className="w-6 h-6" />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-xs rounded-full flex items-center justify-center font-bold">
                {count}
              </span>
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 text-gray-700"
            onClick={() => setMenuOpen(!menuOpen)}
            data-testid="button-menu-toggle"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 flex flex-col gap-3">
            <MobileLedSearch onSearch={onSearch} />
            <Link
              href="/"
              className="text-sm font-medium text-gray-700"
              onClick={() => setMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/?new=true"
              className="text-sm font-medium text-gray-700"
              onClick={() => setMenuOpen(false)}
            >
              New Arrivals
            </Link>
            <Link
              href="/?sale=true"
              className="text-sm font-medium text-gray-700"
              onClick={() => setMenuOpen(false)}
            >
              Sale
            </Link>
            <div className="pt-1 border-t border-gray-100">
              <Link
                href="/admin-portal"
                className="flex items-center gap-2 text-sm font-semibold text-primary"
                onClick={() => setMenuOpen(false)}
                data-testid="link-admin-mobile"
              >
                <Settings className="w-4 h-4" />
                Admin Panel
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

function MobileLedSearch({ onSearch }: { onSearch?: (q: string) => void }) {
  const [val, setVal] = useState("");
  const [focused, setFocused] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isActive = focused || val.length > 0;

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onSearch?.(val);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [val]);

  return (
    <div className={`search-led-wrap ${isActive ? "active" : ""}`}>
      <div className="search-led-inner">
        <div className="relative">
          <Search className="search-icon-anim absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors" />
          <input
            type="search"
            placeholder="Search products..."
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-full text-sm focus:outline-none bg-transparent"
            data-testid="input-search-mobile"
          />
        </div>
      </div>
    </div>
  );
}

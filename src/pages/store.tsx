import { useState, useEffect, useRef } from "react";
import { Search, Wrench, RefreshCw, Monitor, Package, ArrowLeftRight, Cpu, Smartphone, SlidersHorizontal } from "lucide-react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import ProductCard from "@/components/ProductCard";
import ServiceModal, { type ServiceInfo } from "@/components/ServiceModal";
import { cn } from "@/lib/utils";

const SERVICE_DATA: ServiceInfo[] = [
  {
    label: "Mobile Repairing",
    icon: Wrench,
    color: "bg-red-600",
    description: "All brands — iPhone, Samsung, Xiaomi & more",
    items: [
      { name: "Screen / Glass Crack Repair", price: "Rs. 800+" },
      { name: "Battery Replacement", price: "Rs. 500+" },
      { name: "Charging Port Repair", price: "Rs. 600+" },
      { name: "Speaker / Mic Repair", price: "Rs. 400+" },
      { name: "Back Panel Replacement", price: "Rs. 300+" },
      { name: "Water Damage Repair", price: "Rs. 700+" },
    ],
    note: "Prices vary by brand & model. Call for exact quote.",
  },
  {
    label: "Software Update",
    icon: Cpu,
    color: "bg-blue-600",
    description: "iOS, Android OS & app updates",
    items: [
      { name: "iOS / Android OS Update", price: "Rs. 200" },
      { name: "System Restore / Recovery", price: "Rs. 300" },
      { name: "App Installation (bulk)", price: "Rs. 150" },
      { name: "Root / Jailbreak", price: "Rs. 500+" },
      { name: "IMEI Repair", price: "Rs. 1,000+" },
    ],
    note: "Software services carried out same day.",
  },
  {
    label: "LCD/Touch Replacement",
    icon: Monitor,
    color: "bg-purple-600",
    description: "Original & compatible displays",
    items: [
      { name: "iPhone LCD (Original)", price: "Rs. 3,500+" },
      { name: "iPhone LCD (Compatible)", price: "Rs. 2,000+" },
      { name: "Android LCD (Brand)", price: "Rs. 1,800+" },
      { name: "Android LCD (Compatible)", price: "Rs. 1,200+" },
      { name: "Touch Digitizer Only", price: "Rs. 800+" },
    ],
    note: "3-month warranty on LCD replacements.",
  },
  {
    label: "Formatting",
    icon: RefreshCw,
    color: "bg-orange-600",
    description: "Factory reset & data backup",
    items: [
      { name: "Phone Format / Factory Reset", price: "Rs. 200" },
      { name: "Data Backup (before format)", price: "Rs. 100" },
      { name: "Data Recovery", price: "Rs. 500+" },
      { name: "Phone Unlock / Pattern Remove", price: "Rs. 300" },
    ],
    note: "Always backup data before formatting.",
  },
  {
    label: "Accessories",
    icon: Package,
    color: "bg-green-600",
    description: "Cases, chargers, earphones & more",
    items: [
      { name: "Phone Cases & Covers", price: "Rs. 150+" },
      { name: "Tempered Glass / Screen Protector", price: "Rs. 100+" },
      { name: "Original Charger (branded)", price: "Rs. 500+" },
      { name: "Bluetooth Earphones", price: "Rs. 800+" },
      { name: "Power Bank", price: "Rs. 1,200+" },
      { name: "USB Cable (Type-C / Lightning)", price: "Rs. 120+" },
    ],
    note: "All accessories available in-store.",
  },
  {
    label: "Buy/Sell/Exchange",
    icon: ArrowLeftRight,
    color: "bg-yellow-600",
    description: "Trade-in your old phone for new",
    items: [
      { name: "Buy New Smartphone", price: "Market Price" },
      { name: "Sell Your Old Phone", price: "Best Rate" },
      { name: "Exchange Old → New", price: "Value + Diff" },
      { name: "Refurbished Phones", price: "Rs. 5,000+" },
    ],
    note: "Call us for trade-in valuation. Best prices guaranteed.",
  },
];

interface StorePageProps {
  searchQuery?: string;
}

export default function StorePage({ searchQuery = "" }: StorePageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [search, setSearch] = useState(searchQuery);
  const [searchFocused, setSearchFocused] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [showPriceFilter, setShowPriceFilter] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceInfo | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLocalSearch(searchQuery);
    setSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setSearch(localSearch), 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [localSearch]);

  const { data: categories = [], isLoading: catLoading } = useListCategories();
  const { data: allProducts = [], isLoading: prodLoading } = useListProducts({
    search: search || undefined,
    category: selectedCategory !== "all" ? selectedCategory : undefined,
  });

  const products = allProducts.filter((p) => {
    const mn = minPrice !== "" ? p.price >= Number(minPrice) : true;
    const mx = maxPrice !== "" ? p.price <= Number(maxPrice) : true;
    return mn && mx;
  });

  const searchIsActive = searchFocused || localSearch.length > 0;
  const priceActive = minPrice !== "" || maxPrice !== "";

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[400px] md:min-h-[500px] bg-gradient-to-br from-gray-950 via-gray-900 to-gray-800 overflow-hidden flex items-center">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=1920&q=80"
            alt="iPhone"
            className="w-full h-full object-cover opacity-25"
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-950 via-gray-950/80 to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16 flex items-center justify-between gap-8">
          <div className="max-w-xl">
            <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">NEW COLLECTION 2026</p>
            <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight mb-4">
              iPhone 17<br />
              <span className="text-primary">Pro Max</span>
            </h1>
            <p className="text-gray-300 mb-8 text-lg">
              Latest iPhones & smartphones delivered across Nepal. Best prices, best quality.
            </p>
            <a
              href="#products"
              className="inline-block bg-primary text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-primary/90 transition-colors shadow-lg"
            >
              Shop Now
            </a>
          </div>

          <div className="hidden lg:flex flex-col items-center gap-4 flex-shrink-0">
            <img
              src="https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&q=90"
              alt="iPhone 17 Pro Max Orange"
              className="w-64 h-auto object-contain drop-shadow-2xl rounded-3xl"
              style={{ filter: "hue-rotate(20deg) saturate(1.3)" }}
              onError={(e) => { e.currentTarget.style.display = "none"; }}
            />
            <span className="text-xs text-orange-400 font-semibold tracking-wider uppercase bg-orange-400/10 px-3 py-1 rounded-full border border-orange-400/30">
              Orange Color — New Arrival
            </span>
          </div>
        </div>
      </section>

      {/* Services — Clickable */}
      <section className="bg-white border-b border-gray-100 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 text-center">
            Tap a service to see prices
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {SERVICE_DATA.map((svc) => {
              const Icon = svc.icon;
              return (
                <button
                  key={svc.label}
                  onClick={() => setSelectedService(svc)}
                  className="service-card flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 text-center w-full"
                  title={`View ${svc.label} prices`}
                >
                  <div className="service-icon w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="service-label text-xs font-medium text-gray-700">{svc.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search + Price Filter Row */}
        <div className="flex flex-wrap gap-3 mb-4 items-center">
          {/* LED Search */}
          <div className={`search-led-wrap flex-1 min-w-[200px] max-w-md ${searchIsActive ? "active" : ""}`}>
            <div className="search-led-inner">
              <div className="relative">
                <Search className="search-icon-anim absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors" />
                <input
                  type="search"
                  placeholder="Search products..."
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-full text-sm focus:outline-none bg-transparent"
                  data-testid="input-search-main"
                />
              </div>
            </div>
          </div>

          {/* Price Filter Toggle */}
          <button
            onClick={() => setShowPriceFilter(!showPriceFilter)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium border transition-colors",
              showPriceFilter || priceActive
                ? "bg-primary text-white border-primary"
                : "bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary"
            )}
            data-testid="button-price-filter"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Price Filter {priceActive && "•"}
          </button>

          {localSearch && (
            <button onClick={() => setLocalSearch("")} className="text-xs text-gray-500 hover:text-primary transition-colors">
              Clear search
            </button>
          )}
        </div>

        {/* Price Range Inputs */}
        {showPriceFilter && (
          <div className="flex flex-wrap items-center gap-3 mb-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
            <span className="text-sm font-medium text-gray-600">Budget (NPR):</span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min Price"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-32 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white"
                data-testid="input-min-price"
              />
              <span className="text-gray-400">—</span>
              <input
                type="number"
                placeholder="Max Price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-32 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white"
                data-testid="input-max-price"
              />
            </div>
            {priceActive && (
              <button
                onClick={() => { setMinPrice(""); setMaxPrice(""); }}
                className="text-xs text-gray-500 hover:text-primary transition-colors"
              >
                Clear
              </button>
            )}
            {/* Quick price shortcuts */}
            <div className="flex gap-2 flex-wrap">
              {[
                { label: "Under 20K", max: "20000" },
                { label: "20K–50K", min: "20000", max: "50000" },
                { label: "50K–100K", min: "50000", max: "100000" },
                { label: "Above 100K", min: "100000" },
              ].map((r) => (
                <button
                  key={r.label}
                  onClick={() => { setMinPrice(r.min ?? ""); setMaxPrice(r.max ?? ""); }}
                  className="px-3 py-1 rounded-full text-xs border border-gray-200 text-gray-600 hover:border-primary hover:text-primary transition-colors bg-white"
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Category Filters */}
        {!catLoading && (
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "flex-shrink-0 px-5 py-2 rounded-full text-sm font-semibold border transition-colors",
                selectedCategory === "all"
                  ? "bg-primary text-white border-primary"
                  : "bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary"
              )}
              data-testid="button-category-all"
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.name)}
                className={cn(
                  "flex-shrink-0 px-5 py-2 rounded-full text-sm font-semibold border transition-colors whitespace-nowrap",
                  selectedCategory === cat.name
                    ? "bg-primary text-white border-primary"
                    : "bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary"
                )}
                data-testid={`button-category-${cat.id}`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Count */}
        <p className="text-sm text-gray-600 mb-4" data-testid="text-product-count">
          {prodLoading ? "Loading..." : `${products.length} product${products.length !== 1 ? "s" : ""} found`}
          {priceActive && <span className="text-primary ml-1">(filtered by price)</span>}
        </p>

        {/* Grid */}
        {prodLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden animate-pulse">
                <div className="aspect-square bg-gray-100" />
                <div className="p-3 flex flex-col gap-2">
                  <div className="h-3 bg-gray-100 rounded w-2/3" />
                  <div className="h-4 bg-gray-100 rounded" />
                  <div className="h-8 bg-gray-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Smartphone className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium">No products found</p>
            <p className="text-sm mt-1">Try adjusting your search, category, or price filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Service Modal */}
      <ServiceModal service={selectedService} onClose={() => setSelectedService(null)} />
    </div>
  );
}

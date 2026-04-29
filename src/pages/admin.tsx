import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  Package,
  Tag,
  ShoppingCart,
  Settings,
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
  X,
  LogOut,
  TrendingUp,
  DollarSign,
  Clock,
  CheckCircle,
  Loader2,
} from "lucide-react";
import {
  useListProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  getListProductsQueryKey,
  useListCategories,
  useCreateCategory,
  useDeleteCategory,
  getListCategoriesQueryKey,
  useListOrders,
  useUpdateOrder,
  getListOrdersQueryKey,
  useGetSettings,
  useUpdateSettings,
  getGetSettingsQueryKey,
  useAdminLogin,
  useGetOrderStats,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { formatNPR } from "@/lib/utils";

type Tab = "revenue" | "products" | "categories" | "orders" | "settings";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem("adminAuth") === "true");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState<Tab>("revenue");
  const adminLogin = useAdminLogin();
  const { toast } = useToast();

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    adminLogin.mutate(
      { data: { password } },
      {
        onSuccess: (data) => {
          if (data.success) {
            localStorage.setItem("adminAuth", "true");
            setIsAuthenticated(true);
          } else {
            toast({ title: "Invalid password", variant: "destructive" });
          }
        },
        onError: () => {
          toast({ title: "Invalid password", variant: "destructive" });
        },
      }
    );
  }

  function handleLogout() {
    localStorage.removeItem("adminAuth");
    setIsAuthenticated(false);
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Admin Panel</h1>
          <p className="text-gray-500 text-sm mb-6">Enter your password to continue</p>
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              data-testid="input-admin-password"
            />
            <button
              type="submit"
              disabled={adminLogin.isPending}
              className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60"
              data-testid="button-admin-login"
            >
              {adminLogin.isPending ? "Logging in..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Admin Panel</h1>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm text-primary hover:underline">
              &larr; Store
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
              data-testid="button-admin-logout"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex gap-1 bg-white rounded-xl border border-gray-200 p-1 w-fit mb-6 overflow-x-auto">
          {(["revenue", "products", "categories", "orders", "settings"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize whitespace-nowrap ${
                tab === t ? "bg-primary text-white" : "text-gray-600 hover:bg-gray-50"
              }`}
              data-testid={`button-tab-${t}`}
            >
              {t === "revenue" && <TrendingUp className="w-4 h-4" />}
              {t === "products" && <Package className="w-4 h-4" />}
              {t === "categories" && <Tag className="w-4 h-4" />}
              {t === "orders" && <ShoppingCart className="w-4 h-4" />}
              {t === "settings" && <Settings className="w-4 h-4" />}
              {t === "revenue" ? "Revenue" : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {tab === "revenue" && <RevenueTab />}
        {tab === "products" && <ProductsTab />}
        {tab === "categories" && <CategoriesTab />}
        {tab === "orders" && <OrdersTab />}
        {tab === "settings" && <SettingsTab />}
      </div>
    </div>
  );
}

// ─── Revenue Dashboard Tab ────────────────────────────────────────────────────

function RevenueTab() {
  const { data: stats, isLoading } = useGetOrderStats();
  const { data: orders = [] } = useListOrders();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        <Loader2 className="w-8 h-8 animate-spin mr-2" />
        Loading revenue data...
      </div>
    );
  }

  const totalRevenue = stats?.totalRevenue ?? 0;
  const totalOrders = stats?.total ?? 0;
  const completedOrders = stats?.completed ?? 0;
  const pendingOrders = stats?.pending ?? 0;
  const processingOrders = stats?.processing ?? 0;

  const recentCompleted = orders
    .filter((o) => o.status === "completed")
    .slice(-5)
    .reverse();

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900 mb-6">Revenue Dashboard</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gradient-to-br from-primary to-red-700 text-white rounded-2xl p-5 shadow-md">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-5 h-5 opacity-80" />
            <span className="text-xs font-semibold uppercase tracking-wider opacity-80">Total Revenue</span>
          </div>
          <p className="text-2xl font-extrabold">{formatNPR(totalRevenue)}</p>
          <p className="text-xs opacity-70 mt-1">From completed orders</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <ShoppingCart className="w-5 h-5 text-gray-400" />
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Total Orders</span>
          </div>
          <p className="text-2xl font-extrabold text-gray-900">{totalOrders}</p>
          <p className="text-xs text-gray-400 mt-1">All time</p>
        </div>

        <div className="bg-white rounded-2xl border border-green-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span className="text-xs font-semibold uppercase tracking-wider text-green-500">Completed</span>
          </div>
          <p className="text-2xl font-extrabold text-gray-900">{completedOrders}</p>
          <p className="text-xs text-gray-400 mt-1">
            {totalOrders > 0 ? Math.round((completedOrders / totalOrders) * 100) : 0}% of orders
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-yellow-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-yellow-500" />
            <span className="text-xs font-semibold uppercase tracking-wider text-yellow-500">Pending</span>
          </div>
          <p className="text-2xl font-extrabold text-gray-900">{pendingOrders + processingOrders}</p>
          <p className="text-xs text-gray-400 mt-1">{pendingOrders} pending, {processingOrders} processing</p>
        </div>
      </div>

      {/* Order Status Bar */}
      {totalOrders > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-6">
          <p className="text-sm font-semibold text-gray-700 mb-3">Order Breakdown</p>
          <div className="flex rounded-full overflow-hidden h-4 mb-2">
            {completedOrders > 0 && (
              <div
                className="bg-green-500 transition-all"
                style={{ width: `${(completedOrders / totalOrders) * 100}%` }}
                title={`Completed: ${completedOrders}`}
              />
            )}
            {processingOrders > 0 && (
              <div
                className="bg-blue-500 transition-all"
                style={{ width: `${(processingOrders / totalOrders) * 100}%` }}
                title={`Processing: ${processingOrders}`}
              />
            )}
            {pendingOrders > 0 && (
              <div
                className="bg-yellow-400 transition-all"
                style={{ width: `${(pendingOrders / totalOrders) * 100}%` }}
                title={`Pending: ${pendingOrders}`}
              />
            )}
          </div>
          <div className="flex gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" />Completed</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />Processing</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />Pending</span>
          </div>
        </div>
      )}

      {/* Recent Completed Orders */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <p className="text-sm font-semibold text-gray-700 mb-3">Recent Completed Orders</p>
        {recentCompleted.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">No completed orders yet.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {recentCompleted.map((order) => (
              <div key={order.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{order.customerName}</p>
                  <p className="text-xs text-gray-400">{order.customerPhone} &bull; {new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <span className="text-sm font-bold text-primary">{formatNPR(order.total)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Products Tab ─────────────────────────────────────────────────────────────

function ProductsTab() {
  const { data: products = [], isLoading } = useListProducts();
  const { data: categories = [] } = useListCategories();
  const deleteProduct = useDeleteProduct();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<null | typeof products[0]>(null);

  function handleDelete(id: number) {
    if (!confirm("Delete this product?")) return;
    deleteProduct.mutate(
      { id },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListProductsQueryKey() });
          toast({ title: "Product deleted" });
        },
      }
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Products</h2>
          <p className="text-sm text-gray-500">Manage your store's inventory</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-lg font-medium hover:bg-primary/90 transition-colors"
          data-testid="button-add-product"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {isLoading ? (
        <div className="text-gray-400 text-center py-8">Loading...</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Image</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Details</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Price</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Stock</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50" data-testid={`row-product-${p.id}`}>
                  <td className="px-4 py-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden">
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">No img</div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{p.name}</p>
                    <p className="text-gray-400 text-xs">{p.categoryName ?? "Uncategorized"}</p>
                  </td>
                  <td className="px-4 py-3 font-medium">{formatNPR(p.price)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${p.stock > 5 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {p.stock} units
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => setEditing(p)} className="p-1.5 text-gray-500 hover:text-primary" data-testid={`button-edit-product-${p.id}`}>
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="p-1.5 text-gray-500 hover:text-red-500" data-testid={`button-delete-product-${p.id}`}>
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-gray-400">No products yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {(showAdd || editing) && (
        <ProductModal
          categories={categories}
          editProduct={editing ?? undefined}
          onClose={() => { setShowAdd(false); setEditing(null); }}
        />
      )}
    </div>
  );
}

interface Category { id: number; name: string; }
interface ProductForm {
  name: string;
  price: string;
  stock: string;
  categoryId: string;
  imageUrl: string;
  description: string;
  isNewArrival: boolean;
  isOnSale: boolean;
}

function ProductModal({
  categories,
  editProduct,
  onClose,
}: {
  categories: Category[];
  editProduct?: { id: number; name: string; price: number; stock: number; categoryId?: number | null; imageUrl?: string | null; description?: string | null; isNewArrival: boolean; isOnSale: boolean };
  onClose: () => void;
}) {
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const qc = useQueryClient();
  const { toast } = useToast();

  const [form, setForm] = useState<ProductForm>({
    name: editProduct?.name ?? "",
    price: editProduct?.price?.toString() ?? "0",
    stock: editProduct?.stock?.toString() ?? "0",
    categoryId: editProduct?.categoryId?.toString() ?? "",
    imageUrl: editProduct?.imageUrl ?? "",
    description: editProduct?.description ?? "",
    isNewArrival: editProduct?.isNewArrival ?? false,
    isOnSale: editProduct?.isOnSale ?? false,
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const data = {
      name: form.name,
      price: parseInt(form.price) || 0,
      stock: parseInt(form.stock) || 0,
      categoryId: form.categoryId ? parseInt(form.categoryId) : undefined,
      imageUrl: form.imageUrl || undefined,
      description: form.description || undefined,
      isNewArrival: form.isNewArrival,
      isOnSale: form.isOnSale,
      rating: 4,
    };

    if (editProduct) {
      updateProduct.mutate(
        { id: editProduct.id, data },
        {
          onSuccess: () => {
            qc.invalidateQueries({ queryKey: getListProductsQueryKey() });
            toast({ title: "Product updated" });
            onClose();
          },
        }
      );
    } else {
      createProduct.mutate(
        { data },
        {
          onSuccess: () => {
            qc.invalidateQueries({ queryKey: getListProductsQueryKey() });
            toast({ title: "Product created" });
            onClose();
          },
        }
      );
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-xl font-bold">{editProduct ? "Edit Product" : "Add Product"}</h3>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600" data-testid="button-close-product-modal">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="e.g. Samsung Galaxy A55"
              data-testid="input-product-name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price (NPR) *</label>
            <input
              required
              type="number"
              min="0"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              data-testid="input-product-price"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity *</label>
            <input
              required
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              data-testid="input-product-stock"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              data-testid="select-product-category"
            >
              <option value="">No Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Image URL (PostImages link)</label>
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="https://i.postimg.cc/..."
              data-testid="input-product-image-url"
            />
            <p className="text-xs text-gray-400 mt-1">Paste direct image link here.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              rows={3}
              placeholder="Product description..."
              data-testid="input-product-description"
            />
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isNewArrival}
                onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                className="accent-primary"
                data-testid="checkbox-new-arrival"
              />
              New Arrival
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isOnSale}
                onChange={(e) => setForm({ ...form, isOnSale: e.target.checked })}
                className="accent-primary"
                data-testid="checkbox-on-sale"
              />
              On Sale
            </label>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
              data-testid="button-cancel-product"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createProduct.isPending || updateProduct.isPending}
              className="flex-1 bg-primary text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60"
              data-testid="button-save-product"
            >
              {editProduct ? "Update Product" : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Categories Tab ───────────────────────────────────────────────────────────

function CategoriesTab() {
  const { data: categories = [], isLoading } = useListCategories();
  const createCategory = useCreateCategory();
  const deleteCategory = useDeleteCategory();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    createCategory.mutate(
      { data: { name: form.name, description: form.description || undefined } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
          toast({ title: "Category created" });
          setShowAdd(false);
          setForm({ name: "", description: "" });
        },
      }
    );
  }

  function handleDelete(id: number) {
    if (!confirm("Delete this category?")) return;
    deleteCategory.mutate(
      { id },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
          toast({ title: "Category deleted" });
        },
      }
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Categories</h2>
          <p className="text-sm text-gray-500">Organize your products</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-lg font-medium hover:bg-primary/90 transition-colors"
          data-testid="button-add-category"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      {isLoading ? (
        <div className="text-gray-400 text-center py-8">Loading...</div>
      ) : (
        <div className="flex flex-col gap-3">
          {categories.map((c) => (
            <div key={c.id} className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-center justify-between" data-testid={`row-category-${c.id}`}>
              <div>
                <p className="font-medium text-gray-900">{c.name}</p>
                {c.description && <p className="text-xs text-gray-400">{c.description}</p>}
              </div>
              <button
                onClick={() => handleDelete(c.id)}
                className="p-1.5 text-gray-400 hover:text-red-500"
                data-testid={`button-delete-category-${c.id}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {categories.length === 0 && (
            <div className="text-center py-8 text-gray-400 bg-white rounded-xl border border-gray-200">No categories yet</div>
          )}
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-xl font-bold">Add Category</h3>
              <button onClick={() => setShowAdd(false)} className="p-2 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-6 flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="e.g. Smartphones"
                  data-testid="input-category-name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  rows={3}
                  placeholder="Category description..."
                  data-testid="input-category-description"
                />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowAdd(false)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium" data-testid="button-cancel-category">
                  Cancel
                </button>
                <button type="submit" disabled={createCategory.isPending} className="flex-1 bg-gray-900 text-white py-2.5 rounded-lg text-sm font-semibold disabled:opacity-60" data-testid="button-create-category">
                  {createCategory.isPending ? "Creating..." : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Orders Tab ───────────────────────────────────────────────────────────────

function OrdersTab() {
  const { data: orders = [], isLoading } = useListOrders();
  const updateOrder = useUpdateOrder();
  const qc = useQueryClient();
  const [expanded, setExpanded] = useState<number | null>(null);

  function handleStatusChange(id: number, status: string) {
    updateOrder.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListOrdersQueryKey() });
        },
      }
    );
  }

  function parseItems(items: string) {
    try {
      return JSON.parse(items) as { name: string; price: number; quantity: number }[];
    } catch {
      return [];
    }
  }

  const STATUS_COLORS: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    processing: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-gray-900">Orders</h2>
        <p className="text-sm text-gray-500">Process and track customer orders</p>
      </div>

      {isLoading ? (
        <div className="text-gray-400 text-center py-8">Loading...</div>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map((order, idx) => (
            <div key={order.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden" data-testid={`card-order-${order.id}`}>
              <div className="px-4 py-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-600 text-sm flex-shrink-0">
                  #{order.id}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900">{order.customerName}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    {" "}
                    &bull;{" "}
                    {new Date(order.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">{formatNPR(order.total)}</p>
                  <p className="text-xs text-gray-400">{parseItems(order.items).length} items</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-600"}`}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
                <button
                  onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                  className="p-1 text-gray-400 hover:text-gray-600"
                  data-testid={`button-expand-order-${order.id}`}
                >
                  {expanded === order.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </button>
              </div>

              {expanded === order.id && (
                <div className="border-t border-gray-100 px-4 py-4 bg-gray-50">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Customer Details</p>
                      <p className="text-sm text-gray-700">{order.customerName}</p>
                      <p className="text-sm text-gray-700">{order.customerPhone}</p>
                      <p className="text-sm text-gray-700">{order.customerAddress}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Order Items</p>
                      {parseItems(order.items).map((item, i) => (
                        <p key={i} className="text-sm text-gray-700">
                          {item.name} x{item.quantity} — {formatNPR(item.price * item.quantity)}
                        </p>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase mb-1 block">Update Status</label>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                      data-testid={`select-order-status-${order.id}`}
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          ))}
          {orders.length === 0 && (
            <div className="text-center py-8 text-gray-400 bg-white rounded-xl border border-gray-200">No orders yet</div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Settings Tab ─────────────────────────────────────────────────────────────

function SettingsTab() {
  const { data: settings, isLoading } = useGetSettings();
  const updateSettings = useUpdateSettings();
  const qc = useQueryClient();
  const { toast } = useToast();

  const [form, setForm] = useState({
    siteName: "",
    ownerName: "",
    phone1: "",
    phone2: "",
    email: "",
    location: "",
    googleMapsUrl: "",
    profilePhotoUrl: "",
    tiktok: "",
    adminPassword: "",
  });

  useEffect(() => {
    if (settings) {
      setForm({
        siteName: settings.siteName ?? "",
        ownerName: settings.ownerName ?? "",
        phone1: settings.phone1 ?? "",
        phone2: settings.phone2 ?? "",
        email: settings.email ?? "",
        location: settings.location ?? "",
        googleMapsUrl: settings.googleMapsUrl ?? "",
        profilePhotoUrl: settings.profilePhotoUrl ?? "",
        tiktok: settings.tiktok ?? "",
        adminPassword: settings.adminPassword ?? "",
      });
    }
  }, [settings]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateSettings.mutate(
      { data: form },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
          toast({ title: "Settings saved successfully!" });
        },
        onError: () => {
          toast({ title: "Failed to save settings", variant: "destructive" });
        },
      }
    );
  }

  if (isLoading) return <div className="text-gray-400 text-center py-8">Loading...</div>;

  return (
    <div className="max-w-2xl">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-gray-900">General Settings</h2>
        <p className="text-sm text-gray-500">These changes reflect globally on the website</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Website Name</label>
            <input
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              data-testid="input-settings-site-name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Owner Name</label>
            <input
              value={form.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              data-testid="input-settings-owner-name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone 1</label>
            <input
              value={form.phone1}
              onChange={(e) => setForm({ ...form, phone1: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              data-testid="input-settings-phone1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone 2</label>
            <input
              value={form.phone2}
              onChange={(e) => setForm({ ...form, phone2: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              data-testid="input-settings-phone2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              data-testid="input-settings-email"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">TikTok Handle</label>
            <input
              value={form.tiktok}
              onChange={(e) => setForm({ ...form, tiktok: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="@rnmobilehub01"
              data-testid="input-settings-tiktok"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
          <input
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            data-testid="input-settings-location"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Google Maps URL</label>
          <input
            type="url"
            value={form.googleMapsUrl}
            onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            placeholder="https://maps.google.com/..."
            data-testid="input-settings-maps-url"
          />
          <p className="text-xs text-gray-400 mt-1">Paste the Google Maps share link for your shop location</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Profile Photo URL</label>
          <input
            type="url"
            value={form.profilePhotoUrl}
            onChange={(e) => setForm({ ...form, profilePhotoUrl: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            placeholder="https://i.postimg.cc/..."
            data-testid="input-settings-profile-photo"
          />
          <p className="text-xs text-gray-400 mt-1">URL to your shop/profile photo (PostImages or any direct link)</p>
        </div>

        <div className="border-t pt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Admin Password</label>
          <input
            type="password"
            value={form.adminPassword}
            onChange={(e) => setForm({ ...form, adminPassword: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            placeholder="Change admin password"
            data-testid="input-settings-password"
          />
        </div>

        <button
          type="submit"
          disabled={updateSettings.isPending}
          className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60"
          data-testid="button-save-settings"
        >
          {updateSettings.isPending ? "Saving..." : "Save Settings"}
        </button>
      </form>
    </div>
  );
}

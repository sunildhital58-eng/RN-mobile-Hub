import { useState } from "react";
import { X, Trash2, Plus, Minus, ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatNPR } from "@/lib/utils";
import { useCreateOrder } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

interface CartSheetProps {
  open: boolean;
  onClose: () => void;
}

export default function CartSheet({ open, onClose }: CartSheetProps) {
  const { items, removeItem, updateQuantity, clearCart, total } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const createOrder = useCreateOrder();
  const { toast } = useToast();

  function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.phone || !form.address) return;

    const orderItems = JSON.stringify(items.map((i) => ({
      productId: i.productId,
      name: i.name,
      price: i.price,
      quantity: i.quantity,
    })));

    createOrder.mutate(
      {
        data: {
          customerName: form.name,
          customerPhone: form.phone,
          customerAddress: form.address,
          items: orderItems,
          total,
        },
      },
      {
        onSuccess: () => {
          toast({ title: "Order placed!", description: "Your order has been received. We'll contact you soon." });
          clearCart();
          setCheckingOut(false);
          setForm({ name: "", phone: "", address: "" });
          onClose();
        },
        onError: () => {
          toast({ title: "Error", description: "Failed to place order. Please try again.", variant: "destructive" });
        },
      }
    );
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white h-full overflow-y-auto shadow-xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary" />
            Your Cart
          </h2>
          <button onClick={onClose} className="p-2 text-gray-500 hover:text-gray-700" data-testid="button-close-cart">
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-gray-400 p-8">
            <ShoppingCart className="w-16 h-16 opacity-20" />
            <p className="text-lg font-medium">Your cart is empty</p>
            <p className="text-sm text-center">Add some products to get started</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {!checkingOut ? (
              <>
                <div className="p-4 flex flex-col gap-3">
                  {items.map((item) => (
                    <div key={item.productId} className="flex gap-3 p-3 bg-gray-50 rounded-lg" data-testid={`cart-item-${item.productId}`}>
                      <div className="w-16 h-16 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-300">
                            <ShoppingCart className="w-8 h-8" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-900 truncate">{item.name}</p>
                        <p className="text-primary font-bold text-sm">{formatNPR(item.price)}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300"
                            data-testid={`button-decrease-${item.productId}`}
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300"
                            data-testid={`button-increase-${item.productId}`}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-col items-end justify-between">
                        <button
                          onClick={() => removeItem(item.productId)}
                          className="text-gray-400 hover:text-primary"
                          data-testid={`button-remove-${item.productId}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <p className="text-sm font-bold text-gray-900">{formatNPR(item.price * item.quantity)}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-4 border-t bg-white">
                  <div className="flex justify-between mb-4">
                    <span className="font-medium text-gray-700">Total</span>
                    <span className="font-bold text-lg text-gray-900">{formatNPR(total)}</span>
                  </div>
                  <button
                    onClick={() => setCheckingOut(true)}
                    className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
                    data-testid="button-proceed-checkout"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={handleCheckout} className="p-4 flex flex-col gap-4">
                <h3 className="text-lg font-bold text-gray-900">Delivery Details</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="Your name"
                    data-testid="input-customer-name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="+977 98XXXXXXXX"
                    data-testid="input-customer-phone"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Address *</label>
                  <textarea
                    required
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="Your full address"
                    rows={3}
                    data-testid="input-customer-address"
                  />
                </div>
                <div className="border-t pt-4">
                  <div className="flex justify-between mb-4">
                    <span className="font-medium text-gray-700">Total</span>
                    <span className="font-bold text-lg text-gray-900">{formatNPR(total)}</span>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setCheckingOut(false)}
                      className="flex-1 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50"
                      data-testid="button-back-cart"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={createOrder.isPending}
                      className="flex-1 bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60"
                      data-testid="button-place-order"
                    >
                      {createOrder.isPending ? "Placing..." : "Place Order"}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

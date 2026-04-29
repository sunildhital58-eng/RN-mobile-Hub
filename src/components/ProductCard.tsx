import { ShoppingCart, Star } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatNPR } from "@/lib/utils";

interface Product {
  id: number;
  name: string;
  price: number;
  rating: number;
  imageUrl?: string | null;
  isOnSale?: boolean;
  isNewArrival?: boolean;
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();

  function handleAdd() {
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
    });
  }

  const stars = Math.min(Math.max(Math.round(product.rating), 1), 5);

  return (
    <div
      className="product-card-glow bg-white rounded-xl border border-gray-100 overflow-hidden"
      data-testid={`card-product-${product.id}`}
    >
      {/* Image */}
      <div className="relative aspect-square bg-gray-50 overflow-hidden">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingCart className="w-12 h-12 text-gray-200" />
          </div>
        )}
        {product.isOnSale && (
          <span className="badge-sparkle absolute top-2 right-2 bg-primary text-white text-xs font-bold px-2 py-1 rounded">
            SALE
          </span>
        )}
        {product.isNewArrival && (
          <span className="badge-sparkle absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded">
            NEW
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        {/* Rating */}
        <div className="flex items-center gap-1 mb-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`w-3 h-3 ${i < stars ? "text-yellow-400 fill-yellow-400" : "text-gray-200"}`}
            />
          ))}
          <span className="text-xs text-gray-400 ml-1">({product.rating}.0)</span>
        </div>

        <p className="font-medium text-sm text-gray-900 truncate mb-2" data-testid={`text-product-name-${product.id}`}>
          {product.name}
        </p>

        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-gray-900" data-testid={`text-price-${product.id}`}>
            {formatNPR(product.price)}
          </span>
          <button
            onClick={handleAdd}
            className="flex items-center gap-1 bg-primary text-white px-3 py-2 rounded-lg text-xs font-semibold hover:bg-primary/90 transition-colors"
            data-testid={`button-add-${product.id}`}
          >
            <ShoppingCart className="w-3 h-3" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}

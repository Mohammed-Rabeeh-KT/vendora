import { memo } from 'react';
import { Link } from 'react-router-dom';

const FALLBACK_IMAGE =
  'https://placehold.co/600x400/1e293b/f8fafc?text=No+Image';

const ProductCard = memo(function ProductCard({
  product,
  currentUserId,
  isInCart,
  onAddToCart,
}) {
  const sellerId = product.seller?._id || product.seller;
  const isOwner = Boolean(currentUserId && sellerId && currentUserId === sellerId);
  const imageSrc = product.imageUrl || FALLBACK_IMAGE;

  return (
    <article className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between transition hover:shadow-md">
      <div>
        <Link to={`/products/${product._id}`} className="block relative h-48 bg-slate-100 overflow-hidden">
          <img
            src={imageSrc}
            alt={product.title}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
            className="w-full h-full object-cover transition duration-300 hover:scale-105"
          />
          <span className="absolute top-3 left-3 bg-slate-900/80 text-white text-xs font-medium px-2.5 py-1 rounded-full">
            {product.category}
          </span>
        </Link>

        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <Link
              to={`/products/${product._id}`}
              className="font-semibold text-slate-900 text-lg line-clamp-1 hover:text-indigo-600 transition"
            >
              {product.title}
            </Link>
            <span className="font-bold text-indigo-600 text-lg shrink-0">
              ₹{Number(product.price).toLocaleString('en-IN')}
            </span>
          </div>

          <p className="text-slate-600 text-sm mt-2 line-clamp-2">
            {product.description}
          </p>

          {product.seller?.name && (
            <p className="text-xs text-slate-400 mt-3">
              Seller: {product.seller.name}
            </p>
          )}
        </div>
      </div>

      <div className="px-4 pb-4 pt-2 border-t border-slate-100">
        {isOwner ? (
          <Link
            to={`/sell/${product._id}`}
            className="block w-full text-center py-2 px-4 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-medium text-sm transition"
          >
            Edit Listing
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => onAddToCart(product)}
            disabled={isInCart}
            className={`w-full py-2 px-4 rounded-lg font-medium text-sm transition ${
              isInCart
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
            }`}
          >
            {isInCart ? 'Added to Cart ✓' : 'Add to Cart'}
          </button>
        )}
      </div>
    </article>
  );
});

export default ProductCard;

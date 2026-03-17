/**
 * HydroElite Coaching - Public Shop Page
 * Product grid with out-of-stock visual states for stability
 */
import { useState, useEffect } from 'react';
import { productsApi } from '../utils/api';
import { whatsappActions } from '../utils/whatsapp';
import { CardGridSkeleton } from '../components/Skeleton';

/**
 * Product Card Component
 * Handles both in-stock and out-of-stock states
 */
const ProductCard = ({ product }) => {
  const isOutOfStock = !product.is_available || product.stock_quantity === 0;
  const hasImage = product.image_url;

  return (
    <div className={`group relative bg-white/5 backdrop-blur-sm rounded-2xl border overflow-hidden transition-all duration-300 ${
      isOutOfStock 
        ? 'border-white/5 opacity-75' 
        : 'border-white/10 hover:border-cyan-500/30 hover:-translate-y-1'
    }`}>
      {/* Product Image */}
      <div className="relative h-56 bg-slate-800/50 overflow-hidden">
        {hasImage ? (
          <img
            src={product.image_url}
            alt={product.name}
            className={`w-full h-full object-cover transition-transform duration-500 ${
              isOutOfStock ? 'grayscale' : 'group-hover:scale-110'
            }`}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-20 h-20 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-slate-900/70 flex items-center justify-center backdrop-blur-sm">
            <div className="px-4 py-2 bg-red-500/20 border border-red-500/30 rounded-full">
              <span className="text-red-400 font-semibold text-sm">Out of Stock</span>
            </div>
          </div>
        )}

        {/* Category Badge */}
        <div className="absolute top-3 left-3">
          <span className="px-3 py-1 bg-slate-900/80 backdrop-blur-sm text-slate-300 text-xs font-medium rounded-full border border-white/10">
            {product.category || 'General'}
          </span>
        </div>

        {/* Stock Badge (if low stock) */}
        {!isOutOfStock && product.stock_quantity > 0 && product.stock_quantity <= 3 && (
          <div className="absolute top-3 right-3">
            <span className="px-3 py-1 bg-amber-500/20 backdrop-blur-sm text-amber-400 text-xs font-semibold rounded-full border border-amber-500/30">
              Only {product.stock_quantity} left
            </span>
          </div>
        )}
      </div>

      {/* Product Content */}
      <div className="p-5">
        {/* Title */}
        <h3 className={`text-lg font-bold mb-2 transition-colors ${
          isOutOfStock ? 'text-slate-500' : 'text-white group-hover:text-cyan-400'
        }`}>
          {product.name}
        </h3>

        {/* Description */}
        <p className={`text-sm mb-4 line-clamp-2 ${isOutOfStock ? 'text-slate-600' : 'text-slate-400'}`}>
          {product.description || 'Premium swimming gear for your training needs.'}
        </p>

        {/* Price & Action */}
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-xl font-bold ${isOutOfStock ? 'text-slate-500' : 'text-cyan-400'}`}>
              KSh {Number(product.price).toLocaleString()}
            </p>
            {!isOutOfStock && product.stock_quantity > 0 && (
              <p className="text-xs text-slate-500">
                {product.stock_quantity} in stock
              </p>
            )}
          </div>

          {/* CTA Button */}
          <button
            onClick={() => !isOutOfStock && whatsappActions.purchaseProduct(product)}
            disabled={isOutOfStock}
            className={`px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200 ${
              isOutOfStock
                ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40'
            }`}
          >
            {isOutOfStock ? 'Unavailable' : 'Inquire'}
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Category Filter Button
 */
const CategoryFilter = ({ category, active, onClick, count }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap ${
      active
        ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/25'
        : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-white/10'
    }`}
  >
    {category}
    <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${active ? 'bg-white/20' : 'bg-white/10'}`}>
      {count}
    </span>
  </button>
);

/**
 * Main Public Shop Page
 */
const PublicShop = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');

  // Fetch products on mount
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const data = await productsApi.getAll();
        setProducts(data.products || []);
        setFilteredProducts(data.products || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Filter products when category changes
  useEffect(() => {
    if (activeCategory === 'All') {
      setFilteredProducts(products);
    } else {
      setFilteredProducts(products.filter(p => p.category === activeCategory));
    }
  }, [activeCategory, products]);

  // Get unique categories and counts
  const categories = ['All', ...new Set(products.map(p => p.category).filter(Boolean))];
  const getCategoryCount = (category) => 
    category === 'All' ? products.length : products.filter(p => p.category === category).length;

  // Calculate stats
  const availableCount = products.filter(p => p.is_available && p.stock_quantity > 0).length;
  const outOfStockCount = products.filter(p => !p.is_available || p.stock_quantity === 0).length;

  return (
    <div className="min-h-screen">
      {/* Hero Header */}
      <section className="relative py-20 md:py-28 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-violet-900/30 via-blue-950 to-slate-900" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-violet-500/10 via-transparent to-transparent" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
            Swim <span className="text-violet-400">Gear</span> Shop
          </h1>
          <p className="text-slate-300 text-lg max-w-2xl mx-auto">
            Premium swimming equipment for training and competition. 
            Quality gear to help you perform at your best.
          </p>

          {/* Quick Stats */}
          {!loading && !error && products.length > 0 && (
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <div className="px-4 py-2 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
                <span className="text-violet-400 font-bold">{availableCount}</span>
                <span className="text-slate-400 text-sm ml-2">Available</span>
              </div>
              {outOfStockCount > 0 && (
                <div className="px-4 py-2 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
                  <span className="text-slate-400 font-bold">{outOfStockCount}</span>
                  <span className="text-slate-500 text-sm ml-2">Out of Stock</span>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Products Grid Section */}
      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category Filters */}
          {categories.length > 1 && (
            <div className="flex flex-wrap gap-3 mb-10 justify-center">
              {categories.map((category) => (
                <CategoryFilter
                  key={category}
                  category={category}
                  active={activeCategory === category}
                  onClick={() => setActiveCategory(category)}
                  count={getCategoryCount(category)}
                />
              ))}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="py-8">
              <CardGridSkeleton count={8} />
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-6 bg-red-500/10 rounded-full flex items-center justify-center">
                <svg className="w-10 h-10 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Failed to Load Products</h3>
              <p className="text-slate-400 mb-6">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-3 bg-violet-500 hover:bg-violet-400 text-white font-semibold rounded-xl transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && filteredProducts.length === 0 && (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-6 bg-white/5 rounded-full flex items-center justify-center">
                <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No Products Found</h3>
              <p className="text-slate-400">
                {activeCategory === 'All' 
                  ? 'There are no products available at the moment.' 
                  : `No products available in ${activeCategory}.`}
              </p>
            </div>
          )}

          {/* Products Grid */}
          {!loading && !error && filteredProducts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How to Order Section */}
      <section className="py-16 bg-slate-950/50 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
              How to <span className="text-violet-400">Order</span>
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Ordering is simple and convenient through WhatsApp
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-violet-500/10 rounded-2xl flex items-center justify-center border border-violet-500/20">
                <span className="text-2xl font-bold text-violet-400">1</span>
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Browse Products</h3>
              <p className="text-slate-400 text-sm">
                Find the swimming gear you need from our curated collection
              </p>
            </div>

            {/* Step 2 */}
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-violet-500/10 rounded-2xl flex items-center justify-center border border-violet-500/20">
                <span className="text-2xl font-bold text-violet-400">2</span>
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Click Inquire</h3>
              <p className="text-slate-400 text-sm">
                Tap the inquire button to open WhatsApp with product details
              </p>
            </div>

            {/* Step 3 */}
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-violet-500/10 rounded-2xl flex items-center justify-center border border-violet-500/20">
                <span className="text-2xl font-bold text-violet-400">3</span>
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Arrange Pickup</h3>
              <p className="text-slate-400 text-sm">
                Confirm availability and arrange pickup or delivery with the coach
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center mt-10">
            <button
              onClick={() => whatsappActions.customInquiry('Product Inquiry', 'I have a question about your swim gear products.')}
              className="px-8 py-4 bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-400 hover:to-purple-500 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-violet-500/25"
            >
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Chat with Coach
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PublicShop;

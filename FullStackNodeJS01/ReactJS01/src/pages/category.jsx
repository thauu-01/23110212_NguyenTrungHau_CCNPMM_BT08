import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProductCard from '../components/product/ProductCard';
import { useProductActions } from '../store/hooks';

const CategoryPage = () => {
  const { category } = useParams();
  const { fetchProductsByCategory } = useProductActions();
  
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [localLoading, setLocalLoading] = useState(false);
  
  const loadMoreRef = useRef(null);

  // Reset states when category changes
  useEffect(() => {
    setProducts([]);
    setPage(1);
    setTotalPages(1);
  }, [category]);

  // Load products based on category and page
  useEffect(() => {
    const loadCategoryData = async () => {
      if (!category) return;
      
      setLocalLoading(true);
      try {
        const res = await fetchProductsByCategory(category, page, 4);
        if (res) {
          const fetchedProducts = res.products || [];
          if (page === 1) {
            setProducts(fetchedProducts);
          } else {
            // Append products without duplicates
            setProducts(prev => {
              const prevIds = new Set(prev.map(p => p._id));
              const uniqueNew = fetchedProducts.filter(p => !prevIds.has(p._id));
              return [...prev, ...uniqueNew];
            });
          }
          setTotalPages(res.totalPages || 1);
        }
      } catch (err) {
        console.error("Error loading products by category:", err);
      } finally {
        setLocalLoading(false);
      }
    };

    loadCategoryData();
  }, [category, page]);

  // Infinite Scroll Intersection Observer
  useEffect(() => {
    if (page >= totalPages || localLoading || !loadMoreRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setPage(prev => prev + 1);
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    );

    observer.observe(loadMoreRef.current);

    return () => {
      if (loadMoreRef.current) {
        observer.unobserve(loadMoreRef.current);
      }
    };
  }, [page, totalPages, localLoading, products]);

  const handleManualLoadMore = () => {
    if (page < totalPages) {
      setPage(prev => prev + 1);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-16 px-6 sm:px-12 lg:px-16 relative overflow-hidden">
      {/* Background Decorative Blob */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-200/20 rounded-full blur-3xl -z-10"></div>
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-200/20 rounded-full blur-3xl -z-10"></div>

      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 mb-8 text-xs font-semibold text-gray-500 uppercase tracking-widest">
          <Link to="/" className="hover:text-blue-600 transition-colors">Trang chủ</Link>
          <span>/</span>
          <span className="text-blue-600">Danh mục</span>
          <span>/</span>
          <span className="text-gray-900">{category}</span>
        </div>

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16 border-b border-gray-100 pb-8">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-ping"></div>
              <span className="text-blue-600 font-bold tracking-widest text-xs uppercase">Danh mục giày</span>
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
              {category} Collection
            </h1>
            <p className="text-gray-600 text-sm leading-relaxed max-w-xl">
              Khám phá bộ sưu tập sản phẩm "{category}" chất lượng đỉnh cao, êm ái lý tưởng cho mỗi chuyển động của bạn.
            </p>
          </div>
          
          <div className="text-xs font-bold text-gray-500 bg-white px-4 py-2 border border-gray-200 rounded-xl shadow-sm">
            Hiển thị <span className="text-blue-600 text-sm">{products.length}</span> sản phẩm
          </div>
        </div>

        {/* Product Grid */}
        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product, index) => (
              <div 
                key={`${product._id}-${index}`}
                className="animate-fade-in transform transition-all"
                style={{ animationDelay: `${(index % 4) * 100}ms` }}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        ) : !localLoading && (
          <div className="py-24 text-center bg-white rounded-3xl border border-dashed border-gray-200 shadow-sm max-w-lg mx-auto">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-50 rounded-2xl mb-6 text-4xl">
              👟
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Chưa có sản phẩm nào</h3>
            <p className="text-gray-500 text-sm max-w-xs mx-auto">Bộ sưu tập này đang được chuẩn bị. Bạn vui lòng quay lại sau nhé!</p>
          </div>
        )}

        {/* Skeletal Loader Placeholder */}
        {localLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
            {[...Array(4)].map((_, i) => (
              <div key={`skeleton-${i}`} className="bg-white rounded-xl border border-gray-100 p-5 space-y-4 animate-pulse">
                <div className="aspect-[4/5] bg-gray-100 rounded-lg w-full"></div>
                <div className="h-4 bg-gray-100 rounded w-1/3"></div>
                <div className="h-5 bg-gray-100 rounded w-3/4"></div>
                <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                  <div className="h-6 bg-gray-100 rounded w-1/3"></div>
                  <div className="h-5 bg-gray-100 rounded w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Load More Ref / Fallback Button */}
        {page < totalPages && !localLoading && (
          <div className="flex flex-col items-center justify-center mt-16 gap-4" ref={loadMoreRef}>
            <button
              onClick={handleManualLoadMore}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
            >
              Tải thêm sản phẩm
            </button>
            <span className="text-xs text-gray-400 font-semibold italic animate-pulse">Cuộn xuống dưới để tự động tải thêm...</span>
          </div>
        )}

        {/* End of products indicator */}
        {page >= totalPages && products.length > 0 && (
          <div className="flex flex-col items-center justify-center mt-20 pb-8 text-center">
            <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center text-green-600 font-bold mb-4 shadow-sm">
              ✓
            </div>
            <p className="text-sm font-bold text-gray-800">Bạn đã xem hết toàn bộ sản phẩm</p>
            <p className="text-xs text-gray-500 mt-1">Cảm ơn bạn đã đồng hành cùng ShoeShop!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;

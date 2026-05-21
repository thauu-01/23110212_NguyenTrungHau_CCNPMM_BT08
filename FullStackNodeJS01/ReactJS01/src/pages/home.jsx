import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import HeroBanner from '../components/product/HeroBanner';
import ProductSection from '../components/product/ProductSection';
import ProductCard from '../components/product/ProductCard';
import { useProductActions } from '../store/hooks';

// Custom Horizontal Scroller Component
const HorizontalScroller = ({ title, subtitle, products, loading }) => {
  const scrollRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      const maxScroll = scrollWidth - clientWidth;
      const progress = maxScroll > 0 ? (scrollLeft / maxScroll) * 100 : 0;
      setScrollProgress(progress);
    }
  };

  const scroll = (direction) => {
    if (scrollRef.current) {
      const { clientWidth } = scrollRef.current;
      const scrollAmount = direction === 'left' ? -clientWidth * 0.75 : clientWidth * 0.75;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className="py-16 px-6 sm:px-12 lg:px-16 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Header with Navigation */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-blue-600 rounded-full"></div>
              <span className="text-blue-600 font-bold tracking-widest text-xs uppercase">{subtitle}</span>
            </div>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
              {title}
            </h2>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center gap-3 self-end sm:self-auto">
            <button
              onClick={() => scroll('left')}
              className="w-11 h-11 bg-white border border-gray-200 hover:border-blue-500 rounded-xl flex items-center justify-center text-gray-600 hover:text-blue-600 shadow-sm hover:shadow-md transition-all active:scale-95 text-lg font-bold"
            >
              ←
            </button>
            <button
              onClick={() => scroll('right')}
              className="w-11 h-11 bg-white border border-gray-200 hover:border-blue-500 rounded-xl flex items-center justify-center text-gray-600 hover:text-blue-600 shadow-sm hover:shadow-md transition-all active:scale-95 text-lg font-bold"
            >
              →
            </button>
          </div>
        </div>

        {/* Scroll Container */}
        {loading ? (
          <div className="flex gap-6 overflow-x-hidden py-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="min-w-[280px] max-w-[280px] bg-white rounded-xl border border-gray-100 p-5 space-y-4 animate-pulse">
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
        ) : products && products.length > 0 ? (
          <div className="relative">
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="flex gap-6 overflow-x-auto py-4 scroll-smooth snap-x snap-mandatory"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {products.map((product) => (
                <div
                  key={product._id}
                  className="min-w-[280px] max-w-[280px] snap-start transform transition-all duration-300 hover:scale-[1.01]"
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>

            {/* Custom Pagination Indicator Bar */}
            <div className="mt-8 w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-600 to-indigo-600 h-full transition-all duration-300 rounded-full"
                style={{ width: `${Math.max(8, scrollProgress)}%` }}
              ></div>
            </div>
          </div>
        ) : (
          <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-gray-200">
            <p className="text-gray-500 text-sm">Chưa có sản phẩm nào</p>
          </div>
        )}
      </div>
    </section>
  );
};

const HomePage = () => {
  const { fetchTopProducts, fetchNewProducts, fetchPromotions } = useProductActions();
  
  const [topProducts, setTopProducts] = useState({ bestSellers: [], mostViewed: [] });
  const [topLoading, setTopLoading] = useState(false);
  const [newProducts, setNewProducts] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadHomePageData = async () => {
      setTopLoading(true);
      setLoading(true);
      try {
        const topRes = await fetchTopProducts();
        if (topRes) {
          setTopProducts(topRes);
        }
        
        const [news, promo] = await Promise.all([
          fetchNewProducts(),
          fetchPromotions()
        ]);
        
        setNewProducts(news || []);
        setPromotions(promo || []);
      } catch (err) {
        console.error("Error loading home page collections:", err);
      } finally {
        setTopLoading(false);
        setLoading(false);
      }
    };

    loadHomePageData();
  }, []);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Hero Banner */}
      <HeroBanner />

      <div className="flex flex-col bg-gradient-to-b from-gray-50 to-white">
        {/* TOP 10 BEST SELLERS - HORIZONTAL SCROLLER */}
        <HorizontalScroller
          title="🔥 10 Sản Phẩm Bán Chạy Nhất"
          subtitle="Top Bán Chạy"
          products={topProducts.bestSellers}
          loading={topLoading}
        />

        {/* TOP 10 MOST VIEWED - HORIZONTAL SCROLLER */}
        <HorizontalScroller
          title="👁️ Sản Phẩm Xem Nhiều Nhất"
          subtitle="Xem Nhiều Nhất"
          products={topProducts.mostViewed}
          loading={topLoading}
        />

        {/* Promotion Products */}
        <ProductSection
          title="🎉 Khuyến Mãi Đặc Biệt"
          products={promotions}
          loading={loading}
          bgColor="from-blue-50 to-indigo-50"
        />

        {/* New Products */}
        <ProductSection
          title="✨ Sản Phẩm Mới Nhất"
          products={newProducts}
          loading={loading}
          bgColor="from-white to-blue-50"
        />
      </div>

      
        
    </div>
  );
};

export default HomePage;

import ProductCard from "./ProductCard";
import { Link } from "react-router-dom";
import { Spin, Empty } from "antd";

const ProductSection = ({ title, products, loading = false, bgColor = "from-white to-white" }) => {
  return (
    <section className={`py-16 px-16 bg-gradient-to-b ${bgColor} relative overflow-hidden`}>
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Title Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              <span className="text-blue-600 font-bold tracking-widest text-xs uppercase">Bộ sưu tập</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight leading-tight">
              {title}
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed max-w-2xl">
              Khám phá những đôi giày chất lượng cao với thiết kế hiện đại và đế êm ái
            </p>
          </div>
          <Link to="/search" className="inline-flex items-center gap-2 text-blue-600 font-bold hover:gap-4 transition-all group text-base whitespace-nowrap">
            <span>Xem tất cả</span>
            <span className="group-hover:translate-x-1 transition-transform text-lg">→</span>
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-32">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-blue-600 text-center px-2">
                Tải dữ liệu...
              </div>
            </div>
          </div>
        ) : products && products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {products.map((product, index) => (
              <div 
                key={product._id}
                className="animate-fade-in transform transition-all hover:scale-105"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        ) : (
          <div className="py-32 text-center bg-white rounded-3xl border-2 border-dashed border-gray-200 shadow-lg">
            <div className="inline-flex items-center justify-center w-28 h-28 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-3xl shadow-xl mb-8 text-6xl">
              👟
            </div>
            <h3 className="text-3xl font-bold text-gray-800 mb-4">Chưa có sản phẩm nào</h3>
            <p className="text-gray-600 max-w-md mx-auto text-lg leading-relaxed">Chúng tôi đang cập nhật các mẫu giày mới nhất. Vui lòng quay lại sau nhé!</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductSection;

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Spin, Button, Checkbox, InputNumber, Row, Col, Select, Radio, Pagination } from 'antd';
import { FilterOutlined, CloseOutlined } from '@ant-design/icons';
import ProductCard from '../components/product/ProductCard';
import { useProductActions } from '../store/hooks';
const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { searchProducts } = useProductActions();
  const { searchResults: products, loading, filters, currentPage, totalPages, paginationData } = useSelector(state => state.product);
  // Filter states
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [selectedBrands, setSelectedBrands] = useState(
    searchParams.get('brand') ? [searchParams.get('brand')] : []
  );
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || ''
  );
  const [priceRange, setPriceRange] = useState([0, 200]);
  const [localFilters, setLocalFilters] = useState({
    isNew: searchParams.get('isNew') === 'true',
    isBestSeller: searchParams.get('isBestSeller') === 'true',
    isPromotion: searchParams.get('isPromotion') === 'true',
  });
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'newest');
  const [currentPage2, setCurrentPage2] = useState(1);

  useEffect(() => {
    setCurrentPage2(1); // Reset to first page when filters change
    fetchProducts(1);
  }, [keyword, selectedBrands, selectedCategory, priceRange, localFilters, sortBy]);

  const handlePageChange = (page) => {
    setCurrentPage2(page);
    fetchProducts(page);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to top on page change
  };

  const fetchProducts = async (page = 1) => {
    try {
      const params = {
        keyword,
        brand: selectedBrands.length > 0 ? selectedBrands[0] : undefined,
        category: selectedCategory || undefined,
        minPrice: priceRange[0],
        maxPrice: priceRange[1],
        isNew: localFilters.isNew,
        isBestSeller: localFilters.isBestSeller,
        isPromotion: localFilters.isPromotion,
        sortBy,
        page,
        limit: 6,
      };
      Object.keys(params).forEach(
        key => params[key] === undefined && delete params[key]
      );
      await searchProducts(params);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };
  const handleBrandChange = (brand) => {
    setSelectedBrands(
      selectedBrands.includes(brand)
        ? selectedBrands.filter(b => b !== brand)
        : [brand]
    );
  };
  const handleFilterChange = (filterName) => {
    setLocalFilters(prev => ({
      ...prev,
      [filterName]: !prev[filterName]
    }));
  };
  const handleClearFilters = () => {
    setKeyword('');
    setSelectedBrands([]);
    setSelectedCategory('');
    setPriceRange([0, 200]);
    setLocalFilters({ isNew: false, isBestSeller: false, isPromotion: false });
    setSortBy('newest');
  };
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #f8fafc 0%, #eef2ff 50%, #f8fafc 100%)' }}>
      <div style={{ maxWidth: '82rem', margin: '0 auto', padding: '40px 2.5rem 60px' }}>
        {/* Page Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '36px', fontWeight: 800, color: '#1e293b', letterSpacing: '-0.5px' }}>
            🔍 Tìm Kiếm Sản Phẩm
          </h1>
          {keyword && (
            <p style={{ fontSize: '16px', color: '#64748b', marginTop: '6px' }}>
              Kết quả tìm kiếm cho: <span style={{ fontWeight: 700, color: '#6366f1' }}>"{keyword}"</span>
            </p>
          )}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '32px', alignItems: 'start' }}>
          {/* Sidebar Filters */}
          <div style={{
            background: 'white', borderRadius: '24px',
            padding: '32px', 
            boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
            border: '1px solid #e2e8f0',
            position: 'sticky', top: '180px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FilterOutlined style={{ color: '#6366f1' }} /> Bộ Lọc
              </h3>
            </div>
            {/* Brand Filter */}
            <div style={{ marginBottom: '28px', paddingBottom: '24px', borderBottom: '1px solid #f1f5f9' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#1e293b', marginBottom: '16px' }}>Thương Hiệu</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {['Nike', 'Adidas'].map(brand => (
                  <label key={brand} style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '10px 16px', borderRadius: '12px',
                    background: selectedBrands.includes(brand) ? '#eef2ff' : '#f8fafc',
                    border: `2px solid ${selectedBrands.includes(brand) ? '#6366f1' : '#e2e8f0'}`,
                    cursor: 'pointer', transition: 'all 0.2s',
                    fontSize: '15px', fontWeight: 600, color: '#334155'
                  }}>
                    <Checkbox
                      checked={selectedBrands.includes(brand)}
                      onChange={() => handleBrandChange(brand)}
                    />
                    {brand}
                  </label>
                ))}
              </div>
            </div>
            {/* Category Filter */}
            <div style={{ marginBottom: '28px', paddingBottom: '24px', borderBottom: '1px solid #f1f5f9' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#1e293b', marginBottom: '16px' }}>Danh Mục</h4>
              <Select
                placeholder="Chọn danh mục"
                value={selectedCategory || undefined}
                onChange={setSelectedCategory}
                allowClear
                style={{ width: '100%' }}
                size="large"
                options={[
                  { label: 'Running', value: 'Running' },
                  { label: 'Basketball', value: 'Basketball' },
                  { label: 'Casual', value: 'Casual' },
                  { label: 'Soccer', value: 'Soccer' },
                ]}
              />
            </div>
            {/* Price Filter */}
            <div style={{ marginBottom: '28px', paddingBottom: '24px', borderBottom: '1px solid #f1f5f9' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#1e293b', marginBottom: '16px' }}>Khoảng Giá ($)</h4>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <InputNumber
                  min={0} max={priceRange[1]}
                  value={priceRange[0]}
                  onChange={(val) => setPriceRange([val || 0, priceRange[1]])}
                  size="large"
                  style={{ flex: 1, borderRadius: '12px' }}
                  placeholder="Từ"
                />
                <span style={{ fontSize: '16px', color: '#94a3b8', fontWeight: 700 }}>—</span>
                <InputNumber
                  min={priceRange[0]} max={500}
                  value={priceRange[1]}
                  onChange={(val) => setPriceRange([priceRange[0], val || 200])}
                  size="large"
                  style={{ flex: 1, borderRadius: '12px' }}
                  placeholder="Đến"
                />
              </div>
            </div>
            {/* Special Filters */}
            <div style={{ marginBottom: '28px', paddingBottom: '24px', borderBottom: '1px solid #f1f5f9' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#1e293b', marginBottom: '16px' }}>Loại Sản Phẩm</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { key: 'isNew', label: '✨ Sản phẩm mới' },
                  { key: 'isBestSeller', label: '🔥 Bán chạy nhất' },
                  { key: 'isPromotion', label: '🎁 Khuyến mãi' }
                ].map(filter => (
                  <label key={filter.key} style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '10px 16px', borderRadius: '12px',
                    background: localFilters[filter.key] ? '#eef2ff' : '#f8fafc',
                    border: `2px solid ${localFilters[filter.key] ? '#6366f1' : '#e2e8f0'}`,
                    cursor: 'pointer', transition: 'all 0.2s',
                    fontSize: '15px', fontWeight: 600, color: '#334155'
                  }}>
                    <Checkbox
                      checked={localFilters[filter.key]}
                      onChange={() => handleFilterChange(filter.key)}
                    />
                    {filter.label}
                  </label>
                ))}
              </div>
            </div>
            {/* Sort */}
            <div style={{ marginBottom: '28px' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#1e293b', marginBottom: '16px' }}>Sắp Xếp Theo</h4>
              <Radio.Group value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { value: 'newest', label: '🕐 Mới nhất' },
                  { value: 'price_asc', label: '💰 Giá thấp → cao' },
                  { value: 'price_desc', label: '💎 Giá cao → thấp' },
                  { value: 'best_seller', label: '🏆 Bán chạy nhất' }
                ].map(option => (
                  <Radio key={option.value} value={option.value}
                    style={{ fontSize: '15px', fontWeight: 500, padding: '6px 0' }}>
                    {option.label}
                  </Radio>
                ))}
              </Radio.Group>
            </div>
            {/* Clear Button */}
            <Button
              type="default" block size="large"
              icon={<CloseOutlined />}
              onClick={handleClearFilters}
              style={{
                height: '48px', borderRadius: '14px',
                fontSize: '15px', fontWeight: 700,
                border: '2px solid #e2e8f0'
              }}
            >
              Xóa Tất Cả Bộ Lọc
            </Button>
          </div>
          {/* Products Grid */}
          <div>
            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                <Spin size="large" />
              </div>
            ) : products && products.length > 0 ? (
              <>
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  marginBottom: '24px', padding: '16px 24px',
                  background: 'white', borderRadius: '16px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)', border: '1px solid #e2e8f0'
                }}>
                  <span style={{ fontSize: '15px', color: '#64748b' }}>
                    Tìm thấy <strong style={{ fontSize: '18px', color: '#6366f1' }}>{paginationData?.total || products.length}</strong> sản phẩm
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
                {paginationData && paginationData.totalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', marginTop: '40px' }}>
                    <Pagination
                      current={currentPage2}
                      pageSize={6}
                      total={paginationData.total}
                      onChange={handlePageChange}
                      showSizeChanger={false}
                      showQuickJumper
                      style={{ fontSize: '15px' }}
                    />
                  </div>
                )}
              </>
            ) : (
              <div style={{
                textAlign: 'center', padding: '80px 40px',
                background: 'white', borderRadius: '24px',
                boxShadow: '0 4px 24px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0'
              }}>
                <div style={{ fontSize: '72px', marginBottom: '24px' }}>🔍</div>
                <h3 style={{ fontSize: '24px', fontWeight: 800, color: '#1e293b', marginBottom: '8px' }}>
                  Không tìm thấy sản phẩm
                </h3>
                <p style={{ fontSize: '16px', color: '#64748b' }}>
                  Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default SearchPage;

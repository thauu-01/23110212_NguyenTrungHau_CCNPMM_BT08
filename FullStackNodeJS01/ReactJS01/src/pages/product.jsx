import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Spin, Button, InputNumber, Tag, Row, Col, Empty, notification, Rate, Progress, Pagination, Avatar } from 'antd';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination as SwiperPagination, Thumbs } from 'swiper/modules';
import { ShoppingCartOutlined, HeartOutlined, HeartFilled, ArrowLeftOutlined, EyeOutlined, StarFilled, UserOutlined, ShoppingOutlined } from '@ant-design/icons';
import ProductCard from '../components/product/ProductCard';
import { useProductActions } from '../store/hooks';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
import {
  addToCartApi,
  trackProductViewApi,
  toggleWishlistApi,
  checkWishlistApi,
  getSimilarProductsApi,
  getProductReviewsApi
} from '../util/api';

import { connectSocket } from '../util/socket';

const StarBar = ({ star, count, total }) => {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
      <span style={{ width: '20px', fontSize: '13px', color: '#64748b', textAlign: 'right' }}>{star}</span>
      <StarFilled style={{ color: '#f59e0b', fontSize: '12px' }} />
      <Progress percent={pct} showInfo={false} strokeColor="#f59e0b" trailColor="#f1f5f9" style={{ flex: 1, margin: 0 }} size="small" />
      <span style={{ width: '30px', fontSize: '13px', color: '#64748b' }}>{count}</span>
    </div>
  );
};

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { fetchProductById } = useProductActions();
  const { currentProduct: product, loading } = useSelector(state => state.product);
  const { isAuthenticated } = useSelector(state => state.auth);

  const [quantity, setQuantity] = useState(1);
  const [currentStock, setCurrentStock] = useState(0);
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [inWishlist, setInWishlist] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewTotal, setReviewTotal] = useState(0);
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [ratingStats, setRatingStats] = useState([]);

  useEffect(() => {
    if (product) {
      setCurrentStock(product.stock || 0);
    }
  }, [product]);

  useEffect(() => {
    if (id) {
      fetchProductById(id).catch(() => notification.error({ message: 'Không thể tải sản phẩm' }));
      trackProductViewApi(id).catch(() => {});
      loadSimilar(id);
      loadReviews(id, 1);
      if (isAuthenticated) checkWishlistStatus(id);
    }

    // Connect socket and listen to stock updates
    const s = connectSocket();
    const handleStockUpdate = (data) => {
      if (data && data.productId === id) {
        setCurrentStock(data.stock);
        notification.info({
          message: 'Cập nhật tồn kho',
          description: `Sản phẩm này vừa có cập nhật số lượng tồn kho mới: ${data.stock} sản phẩm`,
          placement: 'bottomRight'
        });
      }
    };

    s.on('product-stock-updated', handleStockUpdate);

    return () => {
      s.off('product-stock-updated', handleStockUpdate);
    };
  }, [id]);

  const loadSimilar = async (productId) => {
    try {
      const res = await getSimilarProductsApi(productId);
      if (res?.EC === 0) setSimilarProducts(res.DT || []);
    } catch (_) {}
  };

  const loadReviews = async (productId, page) => {
    setReviewLoading(true);
    try {
      const res = await getProductReviewsApi(productId, { page, limit: 5 });
      if (res?.EC === 0) {
        setReviews(res.DT.reviews || []);
        setReviewTotal(res.DT.total || 0);
        setRatingStats(res.DT.ratingStats || []);
      }
    } catch (_) {}
    setReviewLoading(false);
  };

  const checkWishlistStatus = async (productId) => {
    try {
      const res = await checkWishlistApi(productId);
      if (res?.EC === 0) setInWishlist(res.DT.inWishlist);
    } catch (_) {}
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      notification.warning({ message: 'Vui lòng đăng nhập để thêm vào giỏ hàng' });
      navigate('/login');
      return;
    }
    try {
      const res = await addToCartApi({
        productId: product._id,
        quantity,
        price: product.salePrice || product.price,
        name: product.name,
        image: product.images?.[0]
      });
      if (res?.EC === 0) {
        notification.success({ message: 'Thành công', description: `Đã thêm ${quantity} ${product.name} vào giỏ hàng` });
      } else {
        notification.error({ message: res?.EM || 'Lỗi thêm vào giỏ hàng' });
      }
    } catch (_) {
      notification.error({ message: 'Đã có lỗi xảy ra' });
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      notification.warning({ message: 'Vui lòng đăng nhập để sử dụng tính năng yêu thích' });
      navigate('/login');
      return;
    }
    setWishlistLoading(true);
    try {
      const res = await toggleWishlistApi(product._id);
      if (res?.EC === 0) {
        setInWishlist(res.DT.inWishlist);
        notification.success({ message: res.EM });
      }
    } catch (_) {
      notification.error({ message: 'Đã có lỗi xảy ra' });
    }
    setWishlistLoading(false);
  };

  const handleReviewPageChange = (page) => {
    setReviewPage(page);
    loadReviews(id, page);
  };

  if (loading) return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Spin size="large" />
    </div>
  );

  if (!product) return (
    <div style={{ maxWidth: '82rem', margin: '0 auto', padding: '40px 2.5rem' }}>
      <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}
        style={{ fontSize: '15px', color: '#6366f1', fontWeight: 600, marginBottom: '16px' }}>Quay lại</Button>
      <Empty description="Không tìm thấy sản phẩm" />
    </div>
  );

  const discount = product.salePrice ? Math.round(((product.price - product.salePrice) / product.price) * 100) : 0;

  // Build rating distribution map
  const ratingMap = {};
  ratingStats.forEach(s => { ratingMap[s._id] = s.count; });

  return (
    <div style={{ background: 'linear-gradient(180deg, #f8fafc 0%, #eef2ff 50%, #f8fafc 100%)' }}>
      <div style={{ maxWidth: '72rem', margin: '0 auto', padding: '32px 2.5rem 60px' }}>
        {/* Back Button */}
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}
          style={{ fontSize: '15px', color: '#6366f1', fontWeight: 600, marginBottom: '24px', padding: '4px 0' }}>
          ← Quay lại
        </Button>

        {/* Product Detail Card */}
        <div style={{ background: 'white', borderRadius: '24px', padding: '40px', marginBottom: '40px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
          <Row gutter={[48, 32]}>
            {/* Images */}
            <Col xs={24} md={12}>
              <div style={{ position: 'sticky', top: '180px' }}>
                {product.images && product.images.length > 0 ? (
                  <>
                    <Swiper
                      modules={[Navigation, SwiperPagination, Thumbs]}
                      navigation pagination={{ clickable: true }}
                      thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                      style={{ height: '460px', borderRadius: '20px', overflow: 'hidden', marginBottom: '16px' }}
                    >
                      {product.images.map((image, index) => (
                        <SwiperSlide key={index}>
                          <img src={image} alt={`${product.name} ${index + 1}`}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </SwiperSlide>
                      ))}
                    </Swiper>
                    {product.images.length > 1 && (
                      <Swiper onSwiper={setThumbsSwiper} slidesPerView={4} spaceBetween={12}
                        watchSlidesProgress modules={[Thumbs]}>
                        {product.images.map((image, index) => (
                          <SwiperSlide key={index} style={{ cursor: 'pointer' }}>
                            <img src={image} alt={`${product.name} ${index + 1}`}
                              style={{ width: '100%', height: '80px', objectFit: 'cover', borderRadius: '12px', border: '2px solid #e2e8f0' }} />
                          </SwiperSlide>
                        ))}
                      </Swiper>
                    )}
                  </>
                ) : (
                  <div style={{ background: 'linear-gradient(135deg, #f1f5f9, #e2e8f0)', height: '400px', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '64px' }}>👟</span>
                  </div>
                )}
              </div>
            </Col>

            {/* Product Info */}
            <Col xs={24} md={12}>
              <div style={{ padding: '8px 0' }}>
                {/* Badges */}
                <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
                  {product.isNew && <Tag color="blue" style={{ padding: '5px 16px', fontSize: '13px', fontWeight: 700, borderRadius: '8px' }}>Mới</Tag>}
                  {product.isBestSeller && <Tag color="red" style={{ padding: '5px 16px', fontSize: '13px', fontWeight: 700, borderRadius: '8px' }}>Bán Chạy</Tag>}
                  {product.isPromotion && <Tag color="green" style={{ padding: '5px 16px', fontSize: '13px', fontWeight: 700, borderRadius: '8px' }}>Khuyến Mãi</Tag>}
                  {discount > 0 && <Tag color="orange" style={{ padding: '5px 16px', fontSize: '13px', fontWeight: 700, borderRadius: '8px' }}>Giảm {discount}%</Tag>}
                </div>

                {/* Title & Brand */}
                <h1 style={{ fontSize: '32px', fontWeight: 800, color: '#1e293b', marginBottom: '8px', lineHeight: 1.2 }}>
                  {product.name}
                </h1>
                <p style={{ fontSize: '16px', color: '#64748b', marginBottom: '16px' }}>
                  Hãng: <span style={{ fontWeight: 700, color: '#6366f1' }}>{product.brand}</span>
                </p>

                {/* Rating + Stats */}
                <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#fef3c7', borderRadius: '12px' }}>
                    <Rate disabled defaultValue={product.rating} allowHalf style={{ fontSize: '16px' }} />
                    <span style={{ fontSize: '14px', fontWeight: 700, color: '#92400e' }}>
                      {product.rating} ({product.reviewCount || 0} đánh giá)
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 16px', background: '#dcfce7', borderRadius: '12px' }}>
                    <ShoppingOutlined style={{ color: '#166534' }} />
                    <span style={{ fontSize: '14px', fontWeight: 700, color: '#166534' }}>{product.buyerCount || product.sold || 0} lượt mua</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 16px', background: '#dbeafe', borderRadius: '12px' }}>
                    <EyeOutlined style={{ color: '#1d4ed8' }} />
                    <span style={{ fontSize: '14px', fontWeight: 700, color: '#1d4ed8' }}>{product.views || 0} lượt xem</span>
                  </div>
                </div>

                {/* Price */}
                <div style={{ marginBottom: '24px', padding: '20px 24px', background: '#fafbfc', borderRadius: '16px' }}>
                  {product.salePrice ? (
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'baseline' }}>
                      <span style={{ fontSize: '36px', fontWeight: 800, color: '#dc2626' }}>${product.salePrice.toFixed(2)}</span>
                      <span style={{ fontSize: '22px', color: '#94a3b8', textDecoration: 'line-through' }}>${product.price.toFixed(2)}</span>
                      <span style={{ fontSize: '15px', fontWeight: 700, color: 'white', background: 'linear-gradient(135deg, #ef4444, #dc2626)', padding: '4px 12px', borderRadius: '8px' }}>-{discount}%</span>
                    </div>
                  ) : (
                    <span style={{ fontSize: '36px', fontWeight: 800, color: '#dc2626' }}>${product.price.toFixed(2)}</span>
                  )}
                </div>

                {/* Stock Info */}
                <div style={{ marginBottom: '24px', display: 'flex', gap: '16px', alignItems: 'center' }}>
                  <div style={{ padding: '10px 20px', borderRadius: '12px', background: currentStock > 0 ? '#dcfce7' : '#fee2e2', color: currentStock > 0 ? '#166534' : '#991b1b', fontSize: '15px', fontWeight: 700 }}>
                    {currentStock > 0 ? `✓ Còn ${currentStock} sản phẩm` : '✗ Hết hàng'}
                  </div>
                </div>

                {/* Description */}
                {product.description && (
                  <div style={{ marginBottom: '24px', padding: '20px 24px', background: '#f8fafc', borderRadius: '16px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>📝 Mô tả</h3>
                    <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.8 }}>{product.description}</p>
                  </div>
                )}

                {/* Category */}
                {product.category && (
                  <div style={{ marginBottom: '24px' }}>
                    <span style={{ fontSize: '15px', color: '#64748b' }}>
                      Danh mục: <span style={{ fontWeight: 700, color: '#6366f1', padding: '4px 14px', background: '#eef2ff', borderRadius: '8px', marginLeft: '4px' }}>{product.category}</span>
                    </span>
                  </div>
                )}

                {/* Quantity Selector */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '28px', padding: '16px 24px', background: '#f8fafc', borderRadius: '16px' }}>
                  <span style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>Số lượng:</span>
                  <InputNumber min={1} max={currentStock} value={quantity} onChange={(val) => setQuantity(val)}
                    size="large" style={{ width: '100px', borderRadius: '12px' }} disabled={currentStock === 0} />
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '16px' }}>
                  <Button type="primary" size="large" icon={<ShoppingCartOutlined />}
                    onClick={handleAddToCart} disabled={currentStock === 0}
                    style={{ flex: 1, height: '56px', fontSize: '16px', fontWeight: 700, borderRadius: '16px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', boxShadow: '0 8px 30px rgba(99,102,241,0.3)' }}>
                    Thêm vào giỏ hàng
                  </Button>
                  <Button size="large"
                    icon={inWishlist ? <HeartFilled style={{ color: '#ef4444' }} /> : <HeartOutlined />}
                    onClick={handleToggleWishlist} loading={wishlistLoading}
                    style={{
                      height: '56px', fontSize: '16px', fontWeight: 600, borderRadius: '16px', padding: '0 24px',
                      border: inWishlist ? '2px solid #ef4444' : '1px solid #e2e8f0',
                      color: inWishlist ? '#ef4444' : '#64748b',
                      background: inWishlist ? '#fff1f2' : 'white'
                    }}>
                    {inWishlist ? 'Đã Yêu Thích' : 'Yêu Thích'}
                  </Button>
                </div>
              </div>
            </Col>
          </Row>
        </div>

        {/* Reviews Section */}
        <div style={{ background: 'white', borderRadius: '24px', padding: '40px', marginBottom: '40px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#1e293b', marginBottom: '8px' }}>
            ⭐ Đánh Giá Sản Phẩm
          </h2>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '32px' }}>
            <p style={{ fontSize: '15px', color: '#64748b', margin: 0 }}>
              {reviewTotal} đánh giá từ khách hàng đã mua
            </p>
            <div style={{ padding: '8px 16px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '12px', fontSize: '14px', color: '#0369a1', fontWeight: 500 }}>
              💡 Để đánh giá sản phẩm, vui lòng truy cập <Link to="/orders" style={{ color: '#0284c7', fontWeight: 700, textDecoration: 'underline' }}>Lịch Sử Đơn Hàng</Link> (áp dụng cho sản phẩm đã mua thành công).
            </div>
          </div>

          {reviewTotal > 0 ? (
            <Row gutter={[32, 24]}>
              {/* Rating Overview */}
              <Col xs={24} md={8}>
                <div style={{ textAlign: 'center', padding: '24px', background: 'linear-gradient(135deg, #fef3c7, #fde68a)', borderRadius: '20px' }}>
                  <div style={{ fontSize: '56px', fontWeight: 900, color: '#92400e', lineHeight: 1 }}>
                    {product.rating || 0}
                  </div>
                  <Rate disabled value={product.rating} allowHalf style={{ fontSize: '20px', margin: '8px 0' }} />
                  <p style={{ color: '#78350f', fontWeight: 600, margin: 0 }}>{reviewTotal} đánh giá</p>
                </div>
                <div style={{ marginTop: '20px' }}>
                  {[5, 4, 3, 2, 1].map(star => (
                    <StarBar key={star} star={star} count={ratingMap[star] || 0} total={reviewTotal} />
                  ))}
                </div>
              </Col>

              {/* Review List */}
              <Col xs={24} md={16}>
                {reviewLoading ? (
                  <div style={{ textAlign: 'center', padding: '40px' }}><Spin /></div>
                ) : (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {reviews.map(review => (
                        <div key={review._id} style={{ padding: '20px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                            <Avatar icon={<UserOutlined />}
                              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', flexShrink: 0 }} />
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '15px' }}>
                                  {review.userId?.name || 'Khách hàng'}
                                </span>
                                <span style={{ fontSize: '13px', color: '#94a3b8' }}>
                                  {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                                </span>
                              </div>
                              <Rate disabled value={review.rating} style={{ fontSize: '14px', marginBottom: '8px' }} />
                              {review.comment && (
                                <p style={{ color: '#475569', fontSize: '15px', margin: 0, lineHeight: 1.6 }}>
                                  {review.comment}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    {reviewTotal > 5 && (
                      <div style={{ textAlign: 'center', marginTop: '24px' }}>
                        <Pagination current={reviewPage} total={reviewTotal} pageSize={5}
                          onChange={handleReviewPageChange} showSizeChanger={false} />
                      </div>
                    )}
                  </>
                )}
              </Col>
            </Row>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>💬</div>
              <p style={{ fontSize: '16px' }}>Chưa có đánh giá nào. Hãy là người đầu tiên đánh giá!</p>
            </div>
          )}
        </div>

        {/* Similar Products */}
        {similarProducts.length > 0 && (
          <div style={{ background: 'white', borderRadius: '24px', padding: '40px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
            <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#1e293b', marginBottom: '8px' }}>Sản Phẩm Tương Tự</h2>
            <p style={{ fontSize: '15px', color: '#64748b', marginBottom: '32px' }}>Những sản phẩm bạn có thể quan tâm</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarProducts.slice(0, 4).map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        )}

        {/* Related Products (from DB) */}
        {!similarProducts.length && product.relatedProducts && product.relatedProducts.length > 0 && (
          <div style={{ background: 'white', borderRadius: '24px', padding: '40px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
            <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#1e293b', marginBottom: '8px' }}>Sản Phẩm Liên Quan</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {product.relatedProducts.map(rp => <ProductCard key={rp._id} product={rp} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetailPage;
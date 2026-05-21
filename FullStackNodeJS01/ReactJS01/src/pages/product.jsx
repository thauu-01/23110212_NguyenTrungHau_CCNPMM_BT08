import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Spin, Button, InputNumber, Tag, Row, Col, Empty, notification } from 'antd';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Thumbs } from 'swiper/modules';
import { ShoppingCartOutlined, HeartOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import ProductCard from '../components/product/ProductCard';
import { useProductActions } from '../store/hooks';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
import { addToCartApi } from '../util/api';
import { fetchCartStart, fetchCartSuccess, fetchCartFailure } from '../store/slices/cartSlice';
const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { fetchProductById } = useProductActions();
  const { currentProduct: product, loading } = useSelector(state => state.product);
  const { isAuthenticated } = useSelector(state => state.auth);
  const [quantity, setQuantity] = useState(1);
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  useEffect(() => {
    if (id) {
      fetchProductById(id).catch(error => {
        notification.error({
          message: 'Lỗi',
          description: 'Không thể tải thông tin sản phẩm'
        });
      });
    }
  }, [id]);
  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      notification.warning({ message: 'Vui lòng đăng nhập để thêm vào giỏ hàng' });
      navigate('/login');
      return;
    }
    try {
      const payload = {
        productId: product._id,
        quantity: quantity,
        price: product.salePrice || product.price,
        name: product.name,
        image: product.images?.[0]
      };
      
      const res = await addToCartApi(payload);
      if (res && res.EC === 0) {
        notification.success({
          message: 'Thành công',
          description: `Đã thêm ${quantity} ${product.name} vào giỏ hàng`
        });
      } else {
        notification.error({ message: res?.EM || 'Lỗi thêm vào giỏ hàng' });
      }
    } catch (error) {
      notification.error({ message: 'Đã có lỗi xảy ra' });
    }
  };
  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!product) {
    return (
      <div style={{ maxWidth: '82rem', margin: '0 auto', padding: '40px 2.5rem' }}>
        <Button 
          type="text" icon={<ArrowLeftOutlined />}
          onClick={() => navigate(-1)}
          style={{ fontSize: '15px', color: '#6366f1', fontWeight: 600, marginBottom: '16px' }}
        >
          Quay lại
        </Button>
        <Empty description="Không tìm thấy sản phẩm" />
      </div>
    );
  }
  const discount = product.salePrice 
    ? Math.round(((product.price - product.salePrice) / product.price) * 100) 
    : 0;
  return (
    <div style={{ background: 'linear-gradient(180deg, #f8fafc 0%, #eef2ff 50%, #f8fafc 100%)' }}>
      <div style={{ maxWidth: '72rem', margin: '0 auto', padding: '32px 2.5rem 60px' }}>
        {/* Back Button */}
        <Button 
          type="text" icon={<ArrowLeftOutlined />}
          onClick={() => navigate(-1)}
          style={{ fontSize: '15px', color: '#6366f1', fontWeight: 600, marginBottom: '24px', padding: '4px 0' }}
        >
          ← Quay lại
        </Button>
        {/* Product Detail Card */}
        <div style={{ 
          background: 'white', borderRadius: '24px', 
          padding: '40px', marginBottom: '40px',
          boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0'
        }}>
          <Row gutter={[48, 32]}>
            {/* Images */}
            <Col xs={24} md={12}>
              <div style={{ position: 'sticky', top: '180px' }}>
                {product.images && product.images.length > 0 ? (
                  <>
                    <Swiper
                      modules={[Navigation, Pagination, Thumbs]}
                      navigation
                      pagination={{ clickable: true }}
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
                      <Swiper
                        onSwiper={setThumbsSwiper}
                        slidesPerView={4} spaceBetween={12}
                        watchSlidesProgress={true} modules={[Thumbs]}
                      >
                        {product.images.map((image, index) => (
                          <SwiperSlide key={index} style={{ cursor: 'pointer' }}>
                            <img src={image} alt={`${product.name} ${index + 1}`}
                              style={{ 
                                width: '100%', height: '80px', objectFit: 'cover',
                                borderRadius: '12px', border: '2px solid #e2e8f0'
                              }} />
                          </SwiperSlide>
                        ))}
                      </Swiper>
                    )}
                  </>
                ) : (
                  <div style={{ 
                    background: 'linear-gradient(135deg, #f1f5f9, #e2e8f0)', 
                    height: '400px', borderRadius: '20px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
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
                {/* Rating */}
                <div style={{ 
                  display: 'flex', alignItems: 'center', gap: '8px',
                  marginBottom: '24px', padding: '10px 16px',
                  background: '#fef3c7', borderRadius: '12px', width: 'fit-content'
                }}>
                  <span style={{ color: '#f59e0b', fontSize: '18px' }}>★★★★★</span>
                  <span style={{ fontSize: '15px', fontWeight: 600, color: '#92400e' }}>({product.rating} đánh giá)</span>
                </div>
                {/* Price */}
                <div style={{ 
                  marginBottom: '24px', paddingBottom: '24px', 
                  borderBottom: '1px solid #f1f5f9',
                  padding: '20px 24px', background: '#fafbfc', borderRadius: '16px'
                }}>
                  {product.salePrice ? (
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'baseline' }}>
                      <span style={{ fontSize: '36px', fontWeight: 800, color: '#dc2626' }}>${product.salePrice.toFixed(2)}</span>
                      <span style={{ fontSize: '22px', color: '#94a3b8', textDecoration: 'line-through' }}>${product.price.toFixed(2)}</span>
                      <span style={{ 
                        fontSize: '15px', fontWeight: 700, color: 'white',
                        background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                        padding: '4px 12px', borderRadius: '8px'
                      }}>-{discount}%</span>
                    </div>
                  ) : (
                    <span style={{ fontSize: '36px', fontWeight: 800, color: '#dc2626' }}>${product.price.toFixed(2)}</span>
                  )}
                </div>
                {/* Stock Info */}
                <div style={{ 
                  marginBottom: '24px', display: 'flex', gap: '16px', alignItems: 'center'
                }}>
                  <div style={{ 
                    padding: '10px 20px', borderRadius: '12px',
                    background: product.stock > 0 ? '#dcfce7' : '#fee2e2',
                    color: product.stock > 0 ? '#166534' : '#991b1b',
                    fontSize: '15px', fontWeight: 700
                  }}>
                    {product.stock > 0 ? `✓ Còn ${product.stock} sản phẩm` : '✗ Hết hàng'}
                  </div>
                  <span style={{ fontSize: '15px', color: '#64748b' }}>Đã bán: <strong>{product.sold}</strong></span>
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
                <div style={{ 
                  display: 'flex', alignItems: 'center', gap: '16px',
                  marginBottom: '28px', padding: '16px 24px',
                  background: '#f8fafc', borderRadius: '16px'
                }}>
                  <span style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>Số lượng:</span>
                  <InputNumber
                    min={1} max={product.stock}
                    value={quantity}
                    onChange={(val) => setQuantity(val)}
                    size="large"
                    style={{ width: '100px', borderRadius: '12px' }}
                    disabled={product.stock === 0}
                  />
                </div>
                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '16px' }}>
                  <Button
                    type="primary" size="large"
                    icon={<ShoppingCartOutlined />}
                    onClick={handleAddToCart}
                    disabled={product.stock === 0}
                    style={{ 
                      flex: 1, height: '56px', fontSize: '16px', fontWeight: 700,
                      borderRadius: '16px',
                      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none',
                      boxShadow: '0 8px 30px rgba(99,102,241,0.3)'
                    }}
                  >
                    Thêm vào giỏ hàng
                  </Button>
                  <Button
                    size="large" icon={<HeartOutlined />}
                    style={{ height: '56px', fontSize: '16px', fontWeight: 600, borderRadius: '16px', padding: '0 24px' }}
                  >
                    Yêu thích
                  </Button>
                </div>
              </div>
            </Col>
          </Row>
        </div>
        {/* Related Products */}
        {product.relatedProducts && product.relatedProducts.length > 0 && (
          <div style={{ 
            background: 'white', borderRadius: '24px', padding: '40px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0'
          }}>
            <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#1e293b', marginBottom: '8px' }}>
              Sản Phẩm Tương Tự
            </h2>
            <p style={{ fontSize: '15px', color: '#64748b', marginBottom: '32px' }}>
              Những sản phẩm bạn có thể quan tâm
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {product.relatedProducts.map((relatedProduct) => (
                <ProductCard key={relatedProduct._id} product={relatedProduct} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default ProductDetailPage;
import { ShoppingCartOutlined, HeartOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
const ProductCard = ({ product }) => {
  const discount = product.salePrice ? Math.round(((product.price - product.salePrice) / product.price) * 100) : 0;
  return (
    <Link to={`/product/${product._id}`} className="block group h-full">
      <div style={{
        background: 'white',
        borderRadius: '20px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        overflow: 'hidden',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative'
      }}
      className="hover:shadow-xl hover:scale-[1.03] hover:border-indigo-300"
      >
        {/* Image Container */}
        <div style={{
          position: 'relative',
          aspectRatio: '4/5',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #f8fafc, #eef2ff)',
          padding: '12px'
        }}>
          <img
            src={product.images?.[0] || '/placeholder.jpg'}
            alt={product.name}
            style={{
              width: '100%', height: '100%',
              objectFit: 'cover',
              borderRadius: '14px',
              transition: 'transform 0.7s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
            className="group-hover:scale-110"
          />
          {/* Discount Badge */}
          {discount > 0 && (
            <div style={{
              position: 'absolute', top: '16px', left: '16px',
              background: 'linear-gradient(135deg, #ef4444, #dc2626)',
              color: 'white',
              padding: '6px 14px', borderRadius: '10px',
              fontSize: '13px', fontWeight: 700,
              boxShadow: '0 4px 12px rgba(239,68,68,0.3)',
              zIndex: 10
            }}>
              -{discount}%
            </div>
          )}
          {/* Quick Actions */}
          <div className="translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
            style={{
              position: 'absolute', top: '16px', right: '16px',
              display: 'flex', flexDirection: 'column', gap: '10px',
              transition: 'all 0.3s ease', zIndex: 10
            }}>
            <button style={{
              width: '42px', height: '42px',
              background: 'white', borderRadius: '12px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#94a3b8', border: 'none', cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              transition: 'all 0.3s'
            }}>
              <HeartOutlined style={{ fontSize: '18px' }} />
            </button>
            <button style={{
              width: '42px', height: '42px',
              background: 'white', borderRadius: '12px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#94a3b8', border: 'none', cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              transition: 'all 0.3s'
            }}>
              <ShoppingCartOutlined style={{ fontSize: '18px' }} />
            </button>
          </div>
        </div>
        {/* Product Info - generous padding */}
        <div style={{
          padding: '20px 24px 24px',
          flex: 1,
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* Brand & Rating */}
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', marginBottom: '12px'
          }}>
            <span style={{
              fontSize: '12px', fontWeight: 800,
              color: '#6366f1',
              textTransform: 'uppercase',
              letterSpacing: '1.5px'
            }}>
              {product.brand}
            </span>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              background: '#fef3c7',
              padding: '4px 10px',
              borderRadius: '20px'
            }}>
              <span style={{ color: '#f59e0b', fontSize: '13px' }}>★</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#92400e' }}>
                {product.rating || '4.9'}
              </span>
            </div>
          </div>
          {/* Product Name */}
          <h3 style={{
            fontWeight: 700,
            color: '#1e293b',
            fontSize: '15px',
            lineHeight: 1.5,
            marginBottom: '16px',
            minHeight: '45px',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            transition: 'color 0.3s'
          }} className="group-hover:text-indigo-600">
            {product.name}
          </h3>
          {/* Price & Stock - pushed to bottom */}
          <div style={{
            marginTop: 'auto',
            paddingTop: '16px',
            borderTop: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {product.salePrice ? (
                <>
                  <span style={{ fontSize: '20px', fontWeight: 800, color: '#1e293b' }}>
                    ${product.salePrice.toFixed(2)}
                  </span>
                  <span style={{ fontSize: '13px', color: '#94a3b8', textDecoration: 'line-through' }}>
                    ${product.price.toFixed(2)}
                  </span>
                </>
              ) : (
                <span style={{ fontSize: '20px', fontWeight: 800, color: '#1e293b' }}>
                  ${product.price.toFixed(2)}
                </span>
              )}
            </div>
            <div style={{
              padding: '6px 14px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: 700,
              background: product.stock > 0 ? '#dcfce7' : '#fee2e2',
              color: product.stock > 0 ? '#166534' : '#991b1b'
            }}>
              {product.stock > 0 ? 'Còn hàng' : 'Hết hàng'}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};
export default ProductCard;

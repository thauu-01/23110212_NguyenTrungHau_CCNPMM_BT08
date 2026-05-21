import { Link } from 'react-router-dom';
const HeroBanner = () => {
  return (
    <div className="relative flex items-center overflow-hidden text-white"
      style={{ 
        background: 'linear-gradient(135deg, #312e81 0%, #5b21b6 30%, #7c3aed 50%, #a855f7 70%, #ec4899 100%)',
        minHeight: '520px', padding: '60px 0'
      }}>
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-400/20 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute -bottom-24 -left-24 w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-[120px]"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-10 bg-[radial-gradient(circle,white_1px,transparent_1px)] bg-[length:40px_40px]"></div>
      </div>
      <div style={{ maxWidth: '82rem', margin: '0 auto', padding: '0 2.5rem', width: '100%' }}
        className="grid md:grid-cols-2 gap-16 items-center relative z-10">
        {/* Left Content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }} className="text-center md:text-left">
          <div style={{ 
            display: 'inline-flex', alignItems: 'center', gap: '10px',
            background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(12px)',
            padding: '10px 20px', borderRadius: '30px',
            border: '1px solid rgba(255,255,255,0.2)',
            fontSize: '13px', fontWeight: 700, letterSpacing: '2px',
            textTransform: 'uppercase', width: 'fit-content'
          }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#facc15' }}></span>
            New Arrival 2026
          </div>
          
          <h1 style={{ fontSize: '52px', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-1px' }} className="animate-slide-up">
            Nâng Tầm <br/>
            <span style={{ 
              background: 'linear-gradient(90deg, #fde68a, #fdba74, #fde68a)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
            }}>Phong Cách</span>
          </h1>
          
          <p style={{ fontSize: '16px', lineHeight: 1.8, color: 'rgba(219, 234, 254, 0.9)', maxWidth: '500px' }}>
            Khám phá bộ sưu tập giày Nike & Adidas độc quyền. Thiết kế hiện đại, công nghệ vượt trội mang lại sự thoải mái tối đa.
          </p>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', paddingTop: '8px' }} className="justify-center md:justify-start">
            <Link to="/search"
              style={{ 
                padding: '14px 36px', background: 'white', color: '#4338ca',
                borderRadius: '14px', fontWeight: 800, fontSize: '15px',
                textDecoration: 'none', display: 'inline-block',
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                transition: 'all 0.3s'
              }}>
              MUA NGAY →
            </Link>
            <Link to="/search?isPromotion=true"
              style={{ 
                padding: '14px 36px',
                border: '2px solid rgba(255,255,255,0.35)',
                backdropFilter: 'blur(12px)',
                borderRadius: '14px', fontWeight: 800, fontSize: '15px',
                color: 'white', textDecoration: 'none', display: 'inline-block',
                transition: 'all 0.3s'
              }}>
              🎁 ƯU ĐÃI HOT
            </Link>
          </div>
          {/* Stats */}
          <div style={{ 
            display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '32px',
            paddingTop: '32px', borderTop: '1px solid rgba(255,255,255,0.1)',
            maxWidth: '420px'
          }} className="mx-auto md:mx-0">
            {[
              { value: '1.2k+', label: 'Sản phẩm' },
              { value: '45k+', label: 'Khách hàng' },
              { value: '4.9★', label: 'Tin dùng' }
            ].map(stat => (
              <div key={stat.label}>
                <div style={{ fontSize: '28px', fontWeight: 800 }}>{stat.value}</div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(191, 219, 254, 0.7)', textTransform: 'uppercase', letterSpacing: '2px', marginTop: '4px' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* Right Visual */}
        <div className="relative group perspective-1000 hidden md:flex" style={{ justifyContent: 'center', alignItems: 'center' }}>
          <div className="relative z-20 animate-float" style={{ filter: 'drop-shadow(0 35px 35px rgba(0,0,0,0.5))' }}>
            <span style={{ fontSize: '280px', display: 'block', userSelect: 'none' }}>👟</span>
          </div>
          
          {/* Decorative */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-tr from-yellow-400 to-orange-500 rounded-full opacity-20 blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-white/10 rounded-full animate-spin-slow"></div>
          
          {/* Floating Badge - wider with more padding */}
          <div style={{ 
            position: 'absolute', top: '24px', right: '24px',
            background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(16px)',
            padding: '20px 28px', borderRadius: '20px',
            border: '1px solid rgba(255,255,255,0.25)',
            textAlign: 'center', minWidth: '140px'
          }} className="animate-bounce-slow">
            <div style={{ fontSize: '28px', fontWeight: 800, lineHeight: 1.2 }}>🔥 100%</div>
            <div style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '2px', opacity: 0.8, fontWeight: 700, marginTop: '6px' }}>
              Chính hãng
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default HeroBanner;

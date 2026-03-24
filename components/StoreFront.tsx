'use client';

import { useState, useEffect, useRef } from 'react';
import Navbar from './Navbar';
import Hero from './Hero';
import ProductCard from './ProductCard';
import Footer from './Footer';

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
};

export default function StoreFront({ initialProducts }: { initialProducts: Product[] }) {
  const [cart, setCart] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [isOrdering, setIsOrdering] = useState(false);
  const isOrderingRef = useRef(false);
  const [customOrder, setCustomOrder] = useState({
    colorShape: '',
    nameMessage: '',
    details: '',
    deliveryNotes: ''
  });
  
  const removeFromCart = (indexToRemove: number) => {
    setCart(cart.filter((_, idx) => idx !== indexToRemove));
  };
  
  // Custom cursor refs
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const posParams = useRef({ mx: 0, my: 0, rx: 0, ry: 0 });

  useEffect(() => {
    document.body.classList.add('hide-cursor-global');
    
    // Custom cursor logic
    const handleMouseMove = (e: MouseEvent) => {
      posParams.current.mx = e.clientX;
      posParams.current.my = e.clientY;
    };

    document.addEventListener('mousemove', handleMouseMove);

    let animationFrameId: number;
    const animateCursor = () => {
      const { mx, my, rx, ry } = posParams.current;
      posParams.current.rx += (mx - rx) * 0.2;
      posParams.current.ry += (my - ry) * 0.2;
      
      if (cursorRef.current && ringRef.current) {
        cursorRef.current.style.transform = `translate(${mx - 2}px, ${my - 2}px)`;
        ringRef.current.style.transform = `translate(${posParams.current.rx - 28}px, ${posParams.current.ry - 28}px)`;
      }
      animationFrameId = requestAnimationFrame(animateCursor);
    };
    animateCursor();

    // Scroll observer
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
    
    setTimeout(() => {
      document.querySelectorAll('.fade-up').forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight) el.classList.add('visible');
      });
    }, 100);

    return () => {
      document.body.classList.remove('hide-cursor-global');
      document.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
    };
  }, []);

  // Handle cursor visibility when modal opens/closes
  useEffect(() => {
    if (isCartOpen) {
      document.body.classList.remove('hide-cursor-global');
      if (cursorRef.current) cursorRef.current.style.display = 'none';
      if (ringRef.current) ringRef.current.style.display = 'none';
    } else {
      document.body.classList.add('hide-cursor-global');
      if (cursorRef.current) cursorRef.current.style.display = 'block';
      if (ringRef.current) ringRef.current.style.display = 'block';
    }
  }, [isCartOpen]);

  const addToCart = (product: Product) => {
    setCart([...cart, product]);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2500);
  };

  const handleCheckout = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isOrderingRef.current) return;
    if (cart.length === 0) {
      alert('السلة فارغة!');
      return;
    }
    
    isOrderingRef.current = true;
    setIsOrdering(true);
    try {
      // 1. Log to database via Next.js API
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart, total: cart.reduce((acc, p) => acc + p.price, 0) })
      });
      
      if (!res.ok) throw new Error('Failed to log order');
      
      // 2. Redirect to WhatsApp
      const itemsText = cart.map(item => `- ${item.name} (${item.price} ج.م)`).join('%0A');
      const total = cart.reduce((acc, p) => acc + p.price, 0);
      const message = `مرحباً، أود طلب هذه المنتجات:%0A${itemsText}%0A%0Aالإجمالي: ${total} ج.م`;
      const waNumber = '201128025204'; // Actual WhatsApp number
      window.location.href = `https://wa.me/${waNumber}?text=${message}`;
      
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء معالجة الطلب، يرجى المحاولة مرة أخرى.');
    } finally {
      isOrderingRef.current = false;
      setIsOrdering(false);
    }
  };

  const handleLinkHover = (enter: boolean) => {
    if (ringRef.current) {
      if (enter) {
        ringRef.current.style.width = '50px';
        ringRef.current.style.height = '50px';
        ringRef.current.style.borderColor = 'var(--gold)';
      } else {
        ringRef.current.style.width = '36px';
        ringRef.current.style.height = '36px';
        ringRef.current.style.borderColor = 'var(--rose)';
      }
    }
  };

  return (
    <>
      <div className="cursor" id="cursor" ref={cursorRef}></div>
      <div className="cursor-ring" id="cursorRing" ref={ringRef}></div>
      <div className={`toast ${toastVisible ? 'show' : ''}`} id="toast">✨ تم إضافة المنتج للسلة!</div>

      <Navbar cartCount={cart.length} isOrdering={isOrdering} handleCheckout={(e) => { e.preventDefault(); setIsCartOpen(true); }} handleLinkHover={handleLinkHover} />
      
      {/* ARTISANAL CART MODAL */}
      <div className={`artisan-modal-overlay ${isCartOpen ? 'open' : ''}`} onClick={(e) => {
        if (e.target === e.currentTarget) setIsCartOpen(false);
      }}>
        <div className="artisan-modal">
          <div className="artisan-modal-header">
            <button className="btn-close" onClick={() => setIsCartOpen(false)} onMouseEnter={() => handleLinkHover(true)} onMouseLeave={() => handleLinkHover(false)}>✕</button>
            <h1 className="display-lg">سلة المشتريات</h1>
            <span className="label-sm">الخطوة الأخيرة</span>
          </div>
          
          <div className="artisan-modal-body">
            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                <div className="display-lg" style={{ opacity: 0.2, marginBottom: '1rem' }}>فارغة</div>
                <p className="body-lg">سلتك الخالية بانتظار لمستك الفنية ✦</p>
              </div>
            ) : (
              cart.map((item, index) => (
                <div key={`${item.id}-${index}`} className="artisan-cart-item">
                  <img src={item.image_url || '/logo.png'} alt={item.name} className="artisan-cart-img" />
                  <div className="artisan-cart-info">
                    <div className="label-sm artisan-chip">{item.category === 'custom' ? 'طلب خاص' : (item.category || 'منتج')}</div>
                    <h3 className="body-lg" style={{ fontWeight: 700 }}>{item.name}</h3>
                    {item.description && <p className="body-lg" style={{ fontSize: '0.85rem', opacity: 0.7 }}>{item.description.length > 50 ? item.description.substring(0, 50) + '...' : item.description}</p>}
                    <div className="artisan-cart-meta">
                      <span className="body-lg" style={{ fontWeight: 700, color: 'var(--sys-primary)' }}>{item.price > 0 ? `${item.price} ج.م` : 'يتحدد لاحقاً'}</span>
                      <button className="btn-tertiary-artisan" onClick={() => removeFromCart(index)} onMouseEnter={() => handleLinkHover(true)} onMouseLeave={() => handleLinkHover(false)}>
                        إزالة
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          
          <div className="artisan-modal-footer">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
              <span className="body-lg">الإجمالي تقديرياً</span>
              <span className="display-lg" style={{ fontSize: '2rem' }}>{cart.reduce((acc, p) => acc + p.price, 0)} ج.م</span>
            </div>
            <button 
              className="btn-primary-artisan" 
              onClick={(e) => {
                if (cart.length > 0 && !isOrdering) {
                  setIsCartOpen(false);
                  handleCheckout(e);
                }
              }}
              onMouseEnter={() => handleLinkHover(true)} 
              onMouseLeave={() => handleLinkHover(false)}
              disabled={cart.length === 0 || isOrdering}
              style={{ opacity: (cart.length === 0 || isOrdering) ? 0.6 : 1 }}
            >
              <span style={{ fontFamily: 'Tajawal, sans-serif' }}>{isOrdering ? 'جاري التحويل...' : 'إتمام الطلب عبر واتساب'}</span>
              <span>✦</span>
            </button>
          </div>
        </div>
      </div>
      
      <Hero handleLinkHover={handleLinkHover} />

      {/* MARQUEE */}
      <div className="marquee-section">
        <div className="marquee-track">
          <span>رزن يدوي</span><span className="dot">✦</span>
          <span>مجوهرات فريدة</span><span className="dot">✦</span>
          <span>إكسسوارات مخصصة</span><span className="dot">✦</span>
          <span>هدايا مميزة</span><span className="dot">✦</span>
          <span>صنع بحب</span><span className="dot">✦</span>
          <span>Hoor Resin Art</span><span className="dot">✦</span>
          <span>رزن يدوي</span><span className="dot">✦</span>
          <span>مجوهرات فريدة</span><span className="dot">✦</span>
          <span>إكسسوارات مخصصة</span><span className="dot">✦</span>
          <span>هدايا مميزة</span><span className="dot">✦</span>
          <span>صنع بحب</span><span className="dot">✦</span>
          <span>Hoor Resin Art</span><span className="dot">✦</span>
        </div>
      </div>

      {/* FEATURED PRODUCTS */}
      <section className="featured" id="featured">
        <div className="section-header fade-up">
          <div className="section-label">✦ أحدث القطع</div>
          <h2 className="section-title">منتجاتنا <em>المميزة</em></h2>
        </div>

        <div className="products-grid">
          {initialProducts.length > 0 ? (
            initialProducts.map((p, i) => (
              <ProductCard 
                key={p.id} 
                product={p} 
                addToCart={addToCart} 
                handleLinkHover={handleLinkHover} 
              />
            ))
          ) : (
             <div style={{ textAlign: 'center', width: '100%', gridColumn: '1/-1', color: 'var(--text-light)' }}>لا توجد منتجات حالياً. سيتم إضافتها قريباً! ✨</div>
          )}
        </div>
      </section>

      {/* CUSTOM ORDER */}
      <section className="custom-section fade-up" id="custom">
        <div className="custom-text" style={{ position: 'relative', zIndex: 1 }}>
          <div className="custom-label">✦ خدمة مميزة</div>
          <h2 className="custom-title">نصنعلك <em>حلمك</em><br/>بأيدينا 💕</h2>
          <p className="custom-desc">
            عايزة قطعة خاصة بيكِ؟ مكتوب عليها اسمك أو تاريخ مميز؟
            احنا هنا عشان نحوّل كل فكرة في دماغك لقطعة رزن تحفة ✨
          </p>
          <button 
             onClick={(e) => {
               e.preventDefault();
               if(!customOrder.colorShape && !customOrder.nameMessage && !customOrder.details) {
                 alert("يرجى إدخال تفاصيل الطلب الخاص أولاً!");
                 return;
               }
               const product: Product = {
                 id: 'custom-' + Date.now(),
                 name: 'طلب خاص (Custom Order)',
                 description: `اللون والشكل: ${customOrder.colorShape || '-'} | الاسم/الرسالة: ${customOrder.nameMessage || '-'} | التفاصيل: ${customOrder.details || '-'} | ملاحظات التوصيل: ${customOrder.deliveryNotes || '-'}`,
                 price: 0, 
                 category: 'custom',
                 image_url: '/logo.png' 
               };
               addToCart(product);
               setCustomOrder({ colorShape: '', nameMessage: '', details: '', deliveryNotes: '' });
             }}
             className="btn-light" 
             onMouseEnter={() => handleLinkHover(true)} 
             onMouseLeave={() => handleLinkHover(false)}
          >
            إضافة للسلة 🛒
          </button>
        </div>
        <div className="custom-visual">
          <div className="custom-item">
            <div className="icon">🎨</div>
            <p>اختاري اللون والشكل</p>
            <input 
              type="text" 
              className="custom-input" 
              placeholder="مثال: بحر وأمواج، زهري، الخ..."
              value={customOrder.colorShape}
              onChange={(e) => setCustomOrder(prev => ({ ...prev, colorShape: e.target.value }))}
            />
          </div>
          <div className="custom-item">
            <div className="icon">✍️</div>
            <p>اكتبي اسمك أو رسالتك</p>
            <input 
              type="text" 
              className="custom-input" 
              placeholder="مثال: سارة، تاريخ التخرج..."
              value={customOrder.nameMessage}
              onChange={(e) => setCustomOrder(prev => ({ ...prev, nameMessage: e.target.value }))}
            />
          </div>
          <div className="custom-item">
            <div className="icon">🌸</div>
            <p>اختاري التفاصيل</p>
            <textarea 
              className="custom-input custom-textarea" 
              placeholder="أي تفاصيل أخرى في بالك..."
              value={customOrder.details}
              onChange={(e) => setCustomOrder(prev => ({ ...prev, details: e.target.value }))}
              rows={2}
            />
          </div>
          <div className="custom-item">
            <div className="icon">📦</div>
            <p>يوصلك في 5-7 أيام</p>
            <input 
              type="text" 
              className="custom-input" 
              placeholder="ملاحظات لتوصيل الطلب (اختياري)"
              value={customOrder.deliveryNotes}
              onChange={(e) => setCustomOrder(prev => ({ ...prev, deliveryNotes: e.target.value }))}
            />
          </div>
        </div>
      </section>

      {/* WHY US */}
      <section className="why fade-up" id="about">
        <div className="section-header">
          <div className="section-label">✦ ليه Hoor</div>
          <h2 className="section-title">لأننا <em>نهتم</em> بكل تفصيلة</h2>
        </div>
        <div className="why-grid">
          <div className="why-card">
            <span className="why-icon">🤲</span>
            <div className="why-title">صنع يدوي 100%</div>
            <p className="why-desc">كل قطعة تتصنع بإيدينا بكل حب واهتمام، مفيش قطعتين زي بعض أبداً</p>
          </div>
          <div className="why-card">
            <span className="why-icon">🌿</span>
            <div className="why-title">خامات عالية الجودة</div>
            <p className="why-desc">بنستخدم رزن وألوان عالمية آمنة وتدوم لسنين طويلة</p>
          </div>
          <div className="why-card">
            <span className="why-icon">💝</span>
            <div className="why-title">تغليف مميز</div>
            <p className="why-desc">كل طلب بيتغلف بعناية في علبة هدية جميلة، مناسب للهدايا الخاصة</p>
          </div>
          <div className="why-card">
            <span className="why-icon">🚚</span>
            <div className="why-title">توصيل لكل مكان</div>
            <p className="why-desc">بنوصّل لكل محافظات مصر، والشحن متاح لجميع الأماكن</p>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="testimonials fade-up">
        <div className="section-header">
          <div className="section-label">✦ آراء عملاؤنا</div>
          <h2 className="section-title">بيقولوا عنا <em>إيه؟</em></h2>
        </div>
        <div className="testimonials-grid">
          <div className="testimonial-card">
            <div className="stars">⭐⭐⭐⭐⭐</div>
            <p className="testimonial-text">ربنا يبارك في الأيادي اللي صنعت الخاتم ده! جميل جداً وفاق توقعاتي بمراحل 😍 الشحن كان سريع والتغليف تحفة</p>
            <div className="testimonial-author">
              <div className="avatar av-1">👩</div>
              <div>
                <div className="author-name">سارة محمد</div>
                <div className="author-loc">📍 القاهرة</div>
              </div>
            </div>
          </div>
          {/* Add more testimonials here or map them if needed */}
        </div>
      </section>

      <Footer />
    </>
  );
}

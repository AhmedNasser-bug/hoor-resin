'use client';

import { memo } from 'react';

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
};

// Optimized: Using React.memo to prevent O(n) re-renders of the product list when the cart state updates
const ProductCard = memo(function ProductCard({ product, addToCart, handleLinkHover }: { product: Product, addToCart: (p: Product) => void, handleLinkHover: (t: boolean) => void }) {
  return (
    <div className="product-card fade-up">
      <div className="product-img" style={product.image_url ? { backgroundImage: `url(${product.image_url})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}>
        {!product.image_url && <span className="emoji">✨</span>}
        {product.category === 'sale' && <span className="product-badge badge-sale">خصم</span>}
        {product.category === 'new' && <span className="product-badge badge-new">جديد</span>}
      </div>
      <div className="product-info">
        <div className="product-cat">{product.category || 'منتجات'}</div>
        <div className="product-name">{product.name}</div>
        <div className="product-desc">{product.description}</div>
        <div className="product-bottom">
          <div className="product-price"><span className="currency">ج.م </span>{product.price}</div>
          <button className="btn-add" onClick={() => addToCart(product)} onMouseEnter={() => handleLinkHover(true)} onMouseLeave={() => handleLinkHover(false)}>أضف للسلة +</button>
        </div>
      </div>
    </div>
  );
});

export default ProductCard;

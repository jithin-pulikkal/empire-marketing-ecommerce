import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight, ArrowRight, Zap, Droplets, Wrench, Sprout,
  ShieldCheck, Truck, Headphones, Heart, Plus, Minus, ShoppingBag, CheckCircle
} from 'lucide-react';
import { API_BASE_URL } from '../services/apiConfig';
import ProductPrice from '../components/ProductPrice';
import { sellingPrice } from '../utils/pricing';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import supplies from '../assets/empire/supplies.png';
import { useAuth } from '../context/AuthContext';

function getCategoryIcon(name) {
  const n = (name || '').toUpperCase();
  if (n.includes('ELECTR') || n.includes('BREAKER') || n.includes('CAPACITOR')) return Zap;
  if (n.includes('PLUMB') || n.includes('VALVE') || n.includes('WALVE') || n.includes('WATER')) return Droplets;
  if (n.includes('DRIP') || n.includes('SPRINKLER') || n.includes('IRRIGAT')) return Sprout;
  return Wrench;
}

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [qty, setQty] = useState({});
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('featured');

  const { isLoggedIn, userInfo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const term = new URLSearchParams(location.search).get('q') || '';
  const api = API_BASE_URL;

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`${api}/catalog/products`).then(r => {
        if (!r.ok) throw new Error('The catalog could not be loaded. Please ensure the store API is running.');
        return r.json();
      }),
      fetch(`${api}/catalog/categories`).then(r => {
        if (!r.ok) throw new Error('Categories could not be loaded.');
        return r.json();
      })
    ]).then(([p, c]) => {
      if (active) {
        setProducts(p);
        setCategories(c);
      }
    }).catch(e => {
      if (active) setError(e.message);
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => { active = false; };
  }, [api]);

  useEffect(() => {
    if (term) {
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [term]);

  const add = async (p, wishlist = false) => {
    if (!isLoggedIn || !userInfo?.Ledcode) {
      navigate('/login');
      return;
    }
    const customerCode = userInfo.Ledcode;
    const customerName = userInfo?.LedName || 'Customer';

    try {
      const endpoint = wishlist ? '/wishlist/add' : '/cart/add';
      const r = await fetch(api + endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ID: p.ID,
          itemId: p.ID,
          ItemName: p.ItemName,
          itemName: p.ItemName,
          uniqueCode: p.ID,
          MRP: p.MRP,
          itemPrice: sellingPrice(p) || p.DP || p.Retail || p.MOP || p.MRP || 0,
          Qty: qty[p.ID] || 1,
          quantity: qty[p.ID] || 1,
          ledcode: customerCode,
          ledname: customerName,
          ledemail: userInfo?.Email || ''
        })
      });

      const data = await r.json();
      if (!r.ok) throw new Error(data.message || 'Please try again');
      setStatus(wishlist ? `Saved "${p.ItemName}" to your wishlist.` : `Added "${p.ItemName}" to your shopping bag.`);
      setTimeout(() => setStatus(''), 4000);
    } catch (e) {
      setStatus(e.message);
      setTimeout(() => setStatus(''), 4000);
    }
  };

  let shown = products.filter(p => {
    const matchesCategory = !category || p.CategoryId === category;
    const matchesStock = !inStockOnly || p.Qty > 0;
    const matchesSearch = !term || (p.ItemName + ' ' + p.ID + ' ' + (p.Category || '')).toLowerCase().includes(term.toLowerCase());
    return matchesCategory && matchesStock && matchesSearch;
  });

  if (sort === 'low') {
    shown = [...shown].sort((a, b) => (sellingPrice(a) || 0) - (sellingPrice(b) || 0));
  } else if (sort === 'high') {
    shown = [...shown].sort((a, b) => (sellingPrice(b) || 0) - (sellingPrice(a) || 0));
  } else if (sort === 'stock') {
    shown = [...shown].sort((a, b) => (b.Qty || 0) - (a.Qty || 0));
  }

  const inStockCount = products.filter(p => p.Qty > 0).length;

  return (
    <div className="empire-store">
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className="empire-hero">
          <div className="wrap hero-grid">
            <div>
              <span className="eyebrow light">THE RIGHT SUPPLIES. EVERY TIME.</span>
              <h1>Better products.<br />Stronger <em>possibilities.</em></h1>
              <p>From the first connection to the finishing touch. Discover dependable electrical, irrigation and plumbing essentials, all in one place.</p>
              <a href="#catalog" className="empire-button white">Explore {products.length > 0 ? `${products.length.toLocaleString()} Products` : 'Collection'} <ArrowUpRight size={20} /></a>
              <div className="hero-note">
                <span className="hero-line" /> {inStockCount} products in stock now · Direct ERP Inventory
              </div>
            </div>
            <div className="hero-art">
              <img className="hero-art-photo" src={supplies} alt="Electrical, plumbing and irrigation supplies on teal display stands" />
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="benefits wrap">
          {[
            [ShieldCheck, 'Dependable quality', 'Products selected with care'],
            [Truck, 'Built for your business', 'Retail, contractor and bulk requirements'],
            [Headphones, 'People you can count on', 'Local support, lasting relationships']
          ].map(([Icon, title, copy]) => (
            <div key={title}>
              <Icon size={27} />
              <span><strong>{title}</strong><small>{copy}</small></span>
            </div>
          ))}
        </section>

        {/* Categories Grid */}
        <section className="wrap category-section">
          <div className="section-head">
            <div>
              <span className="eyebrow">FIND YOUR ESSENTIALS</span>
              <h2>Made for the work you do.</h2>
            </div>
            <a href="#catalog" onClick={() => { setCategory(0); setInStockOnly(false); }}>
              View all products ({products.length}) <ArrowRight size={18} />
            </a>
          </div>
          <div className="category-grid">
            {categories.map((c, i) => {
              const Icon = getCategoryIcon(c.Name);
              const count = products.filter(p => p.CategoryId === c.Id).length;
              return (
                <button
                  key={c.Id}
                  className={`category-card tone-${i % 8} ${category === c.Id ? 'ring-2 ring-teal-600' : ''}`}
                  onClick={() => {
                    setCategory(c.Id);
                    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <span className="category-no">0{i + 1}</span>
                  <Icon size={46} strokeWidth={1.2} />
                  <div>
                    <h3>{c.Name}</h3>
                    <small style={{ color: '#64748b', fontSize: '0.8rem', display: 'block', marginTop: '2px' }}>
                      {count > 0 ? `${count} items` : 'Catalog'}
                    </small>
                    <ArrowUpRight size={20} />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Product Catalog */}
        <section className="catalog-section" id="catalog">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">THE EMPIRE COLLECTION</span>
                <h2>{term ? `Results for “${term}”` : 'Everyday essentials. Exceptional value.'}</h2>
              </div>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem', cursor: 'pointer', userSelect: 'none' }}>
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={e => setInStockOnly(e.target.checked)}
                    style={{ accentColor: '#0f766e', cursor: 'pointer', width: '16px', height: '16px' }}
                  />
                  <span>In-stock only ({inStockCount})</span>
                </label>
                <select aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value)}>
                  <option value="featured">Featured products</option>
                  <option value="low">Price: low to high</option>
                  <option value="high">Price: high to low</option>
                  <option value="stock">Highest stock</option>
                </select>
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="catalog-tabs">
              <button className={!category ? 'selected' : ''} onClick={() => setCategory(0)}>
                All products ({products.length})
              </button>
              {categories.map(c => (
                <button key={c.Id} className={category === c.Id ? 'selected' : ''} onClick={() => setCategory(c.Id)}>
                  {c.Name}
                </button>
              ))}
              <span style={{ marginLeft: 'auto', fontWeight: '500' }}>Showing {shown.length} items</span>
            </div>

            {status && (
              <div style={{
                background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534',
                padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1rem',
                display: 'flex', alignItems: 'center', gap: '0.5rem'
              }}>
                <CheckCircle size={18} /> {status}
              </div>
            )}

            {error && (
              <p role="status" className="catalog-message" style={{ color: '#dc2626' }}>
                {error}
              </p>
            )}

            {loading && (
              <p role="status" className="catalog-message">
                Loading Empire catalog from ERP database…
              </p>
            )}

            {/* Product Cards Grid */}
            <div className="product-grid">
              {shown.slice(0, 100).map(p => (
                <article className="empire-product" key={p.ID}>
                  <div className="product-visual">
                    <Link to={`/fullimage/${encodeURIComponent(p.ItemName)}/${p.ID}/${userInfo?.CustomerType || 'CUSTOMER'}`} aria-label={`View ${p.ItemName}`}>
                      <img
                        src={`/api/onlineorder/product-image/${p.ID}`}
                        alt={p.ItemName}
                        style={{ width: 180, height: 180, objectFit: 'contain' }}
                        loading="lazy"
                      />
                    </Link>
                    <button
                      className="save-product"
                      onClick={() => add(p, true)}
                      aria-label={`Save ${p.ItemName}`}
                      title="Save to wishlist"
                    >
                      <Heart size={18} />
                    </button>
                  </div>
                  <div className="product-body">
                    <span className="product-code">{p.Category || 'General'} / EM-{p.ID}</span>
                    <Link to={`/fullimage/${encodeURIComponent(p.ItemName)}/${p.ID}/${userInfo?.CustomerType || 'CUSTOMER'}`}>
                      <h3>{p.ItemName}</h3>
                    </Link>
                    <div className="price-row" style={{ marginTop: '0.5rem', marginBottom: '0.75rem' }}>
                      <ProductPrice product={p} />
                      <span style={{ fontSize: '0.85rem', color: p.Qty > 0 ? '#15803d' : '#94a3b8' }}>
                        {p.Qty > 0 ? `In stock · ${p.Qty}` : 'Out of stock'}
                      </span>
                    </div>
                    <div className="product-purchase">
                      <div className="quantity">
                        <button
                          aria-label={`Decrease ${p.ItemName} quantity`}
                          onClick={() => setQty({ ...qty, [p.ID]: Math.max(1, (qty[p.ID] || 1) - 1) })}
                        >
                          <Minus size={13} />
                        </button>
                        <span>{qty[p.ID] || 1}</span>
                        <button
                          aria-label={`Increase ${p.ItemName} quantity`}
                          onClick={() => setQty({ ...qty, [p.ID]: (qty[p.ID] || 1) + 1 })}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <button className="add-button" onClick={() => add(p)}>
                        <ShoppingBag size={16} /> Add to bag
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {shown.length > 100 && (
              <p style={{ textAlign: 'center', marginTop: '2rem', color: '#64748b' }}>
                Showing first 100 products of {shown.length.toLocaleString()}. Use category tabs or search to find specific supplies.
              </p>
            )}

            {!loading && !error && !shown.length && (
              <p className="empty-catalog">
                No products match your selection. Try clearing filters or searching for another term.
              </p>
            )}
          </div>
        </section>

        {/* About Section */}
        <section className="wrap empire-about">
          <div>
            <span className="eyebrow">ROOTED IN TRUST. GROWING TOGETHER.</span>
            <h2>Your projects.<br />Our commitment.</h2>
          </div>
          <div>
            <p>From our home in Malappuram, we bring dependable supplies closer to the people who build, grow and create. That's the Empire Marketing promise.</p>
            <Link to="/about">Get to know Empire <ArrowUpRight size={18} /></Link>
          </div>
        </section>

        {/* Trade Banner */}
        <section className="wrap trade-banner">
          <div>
            <span className="eyebrow light">LET'S BUILD SOMETHING BETTER</span>
            <h2>Buying for your next big project?</h2>
            <p>Talk to our team about product selection and bulk wholesale requirements.</p>
          </div>
          <Link className="empire-button white" to="/contact">Get in touch <ArrowUpRight size={19} /></Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, ShoppingBag, Heart, Menu, ArrowRight, Truck, CreditCard, RefreshCw, ShieldCheck, SlidersHorizontal, ChevronDown, Smartphone, Laptop, Camera, Headphones, Tv, Home, X } from "lucide-react";

type Product = { products_id?: number|string; products_name?: string; name?: string; products_price?: number|string; price?: number|string; products_image?: string; image?: string; products_description?: string; [key:string]: unknown };
type Category = { categories_id?: number|string; categories_name?: string; name?: string; image?: string };

const categories = [
  {label:"Mobiles",icon:Smartphone,tag:"Latest phones"},
  {label:"Laptops",icon:Laptop,tag:"Work & gaming"},
  {label:"Cameras",icon:Camera,tag:"Capture more"},
  {label:"Audio",icon:Headphones,tag:"Sound & music"},
  {label:"TV & Display",icon:Tv,tag:"Upgrade your view"},
  {label:"Home Appliances",icon:Home,tag:"Everyday comfort"},
];

const money = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) ? "Rs. " + n.toLocaleString("en-IN") : "Price on request";
};

export default function HomePage() {
  const [products,setProducts] = useState<Product[]>([]);
  const [cats,setCats] = useState<Category[]>([]);
  const [query,setQuery] = useState("");
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [cart,setCart] = useState<Product[]>([]);
  const [saved,setSaved] = useState<string[]>([]);
  const [sort,setSort] = useState("default");
  const [mobileMenu,setMobileMenu] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/catalog").then(async r => {
      const data = await r.json();
      if (!r.ok) throw new Error(data.message || "Could not load products");
      if (alive) { setProducts(Array.isArray(data.products) ? data.products : []); setCats(Array.isArray(data.categories) ? data.categories : []); setError(data.configured ? "" : "Connect your Laravel API credentials to load the live catalog."); }
    }).catch(e => { if(alive) setError(e.message || "Catalog is temporarily unavailable."); }).finally(()=>{if(alive)setLoading(false);});
    return () => { alive=false; };
  },[]);

  const filtered = useMemo(() => {
    const q=query.trim().toLowerCase();
    const list=products.filter(p => String(p.products_name || p.name || "").toLowerCase().includes(q));
    if(sort==="low") return [...list].sort((a,b)=>Number(a.products_price||a.price)-Number(b.products_price||b.price));
    if(sort==="high") return [...list].sort((a,b)=>Number(b.products_price||b.price)-Number(a.products_price||a.price));
    return list;
  },[products,query,sort]);

  const add = (p:Product) => setCart(old => [...old,p]);
  const toggleSave = (p:Product) => { const id=String(p.products_id || p.products_name); setSaved(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]); };
  const imageFor = (p:Product) => {
    const raw=String(p.products_image || p.image || "");
    if(!raw) return "";
    if(raw.startsWith("http")) return raw;
    return (process.env.NEXT_PUBLIC_IMAGE_BASE_URL || "https://fatafatsewa.com/") + raw.replace(/^\//,"");
  };

  return <main>
    <div className="topline">Free delivery across Nepal <span>•</span> Easy EMI options <span>•</span> Genuine products</div>
    <header className="header">
      <a className="brand" href="#"><span className="brand-mark">f</span><span>fatafat<span className="brand-orange">sewa</span><small>SHOP SMART. PAY EASY.</small></span></a>
      <nav className={mobileMenu?"nav nav-open":"nav"}><a href="#categories">Categories</a><a href="#products">Shop</a><a href="/emi-partners">EMI Banking Partners</a><a href="#footer">Support</a></nav>
      <div className="header-actions">
        <label className="search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search mobiles, laptops..." /></label>
        <button className="icon-btn" aria-label="Wishlist"><Heart size={20}/><i>{saved.length}</i></button>
        <button className="cart-btn"><ShoppingBag size={18}/> Cart <b>{cart.length}</b></button>
        <button className="menu-btn" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Toggle menu"><Menu/></button>
      </div>
    </header>

    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><span/> SMARTER SHOPPING STARTS HERE</div><h1>Big dreams.<br/><em>Easy payments.</em></h1><p>Upgrade your everyday with the latest technology. Shop your favourites and pay your way with easy EMI options.</p><div className="hero-actions"><a className="primary-btn" href="#products">Explore products <ArrowRight size={18}/></a><a className="text-link" href="/emi-partners">Discover EMI plans</a></div><div className="hero-proof"><div className="proof-avatars"><span>✓</span><span>✓</span><span>✓</span></div><small>Making quality products accessible to all</small></div></div>
      <div className="hero-art"><div className="hero-glow"/><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="device phone"><div className="phone-screen"><div className="phone-island"/><div className="screen-time">9:41</div><div className="screen-wallpaper"/></div></div><div className="device laptop"><div className="laptop-screen"><div className="laptop-glow"/></div><div className="laptop-base"/></div><div className="emi-float"><span>0%</span><small>Easy EMI</small></div><div className="spark spark-one">✦</div><div className="spark spark-two">✧</div></div>
    </section>

    <section className="trust-strip"><div><Truck/><span><b>Free delivery</b><small>Across Nepal</small></span></div><div><CreditCard/><span><b>Easy EMI</b><small>Flexible payment plans</small></span></div><div><RefreshCw/><span><b>Exchange offers</b><small>Upgrade with your old device</small></span></div><div><ShieldCheck/><span><b>Trusted shopping</b><small>Genuine products</small></span></div></section>

    <section className="section" id="categories"><div className="section-head"><div><span className="kicker">FIND YOUR NEXT FAVOURITE</span><h2>Shop by category</h2><p>Everything you need, all in one place.</p></div><a href="#products" className="view-link">View all <ArrowRight size={16}/></a></div><div className="category-grid">{categories.map((c,i)=>{const Icon=c.icon;return <a className="category-card" href="#products" key={c.label}><span className={"category-icon tone-"+i}><Icon size={25}/></span><b>{c.label}</b><small>{c.tag}</small><ArrowRight className="category-arrow" size={17}/></a>})}</div></section>

    <section className="promo-band" id="benefits"><div><span className="kicker light">YOUR UPGRADE, YOUR WAY</span><h2>More ways to bring<br/>home what you love.</h2><p>Flexible payment options and exchange benefits designed around you.</p><a href="#products" className="light-btn">Explore offers <ArrowRight size={17}/></a></div><div className="promo-cards"><div className="promo-card"><span className="promo-symbol">0%</span><b>0% Interest Options</b><small>Choose available plans at checkout</small></div><div className="promo-card"><span className="promo-symbol">↗</span><b>Exchange & save</b><small>Give your old device a new purpose</small></div></div></section>

    <section className="section products-section" id="products"><div className="section-head"><div><span className="kicker">CURATED FOR YOU</span><h2>Explore products</h2><p>Discover the tech that moves you forward.</p></div><div className="product-tools"><label><SlidersHorizontal size={16}/><select value={sort} onChange={e=>setSort(e.target.value)}><option value="default">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select><ChevronDown size={14}/></label></div></div>
      {error && <div className="notice"><b>Live catalog connection</b><span>{error}</span></div>}
      {loading ? <div className="loading-grid">{[1,2,3,4].map(n=><div className="skeleton" key={n}/>)}</div> : filtered.length ? <div className="product-grid">{filtered.slice(0,12).map((p,i)=>{const id=String(p.products_id||p.products_name||i);const img=imageFor(p);return <article className="product-card" key={id}><div className="product-image">{img?<img src={img} alt={String(p.products_name||p.name||"Product")} onError={e=>{e.currentTarget.style.display="none";}}/>:<span className="product-placeholder"><Smartphone size={46}/></span>}<button onClick={()=>toggleSave(p)} className={"save-btn "+(saved.includes(id)?"saved":"")} aria-label="Save product"><Heart size={18} fill={saved.includes(id)?"currentColor":"none"}/></button>{i===0&&<span className="product-tag">Popular</span>}</div><div className="product-info"><small>FATAFAT SEWA PICKS</small><h3>{String(p.products_name||p.name||"Product")}</h3><div className="price">{money(p.products_price||p.price)}</div><div className="product-bottom"><span>EMI options available</span><div className="product-actions"><a href={"/product/"+encodeURIComponent(String(p.products_id || id))}>Details</a><button onClick={()=>add(p)}>Add <ShoppingBag size={15}/></button></div></div></div></article>})}</div> : <div className="empty-state">{query ? "No matching products found. Try another search." : "Your live products will appear here once the API is connected."}</div>}
    </section>
    <section className="bottom-cta"><div><span className="kicker light">NEED A HAND?</span><h2>Let's find the right upgrade for you.</h2><p>Our team is here to help you shop with confidence.</p></div><a href="https://fatafatsewa.com/contact-us" className="light-btn">Talk to our team <ArrowRight size={17}/></a></section>
    <footer id="footer"><div className="footer-brand"><a className="brand" href="#"><span className="brand-mark">f</span><span>fatafat<span className="brand-orange">sewa</span><small>SHOP SMART. PAY EASY.</small></span></a><p>Making quality products accessible to all.</p></div><div><b>Explore</b><a href="#categories">Categories</a><a href="#products">Products</a><a href="#benefits">EMI & Exchange</a></div><div><b>Help</b><a href="https://fatafatsewa.com/contact-us">Contact us</a><a href="https://fatafatsewa.com">Current website</a></div><div className="copyright">© {new Date().getFullYear()} Fatafat Sewa. Built for a better way to shop.</div></footer>
  </main>;
}

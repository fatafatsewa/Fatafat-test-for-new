"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronRight,
  CreditCard, Filter, Heart, Menu, PackageCheck, RefreshCw, Search,
  ShieldCheck, Smartphone, Truck, Wallet, X
} from "lucide-react";

type Product = {
  products_id?: number | string;
  products_name?: string;
  name?: string;
  products_price?: number | string;
  price?: number | string;
  discount_price?: number | string;
  products_image?: string;
  image?: string;
  products_slug?: string;
  manufacturers_name?: string;
  products_model?: string;
  products_type?: number | string;
  defaultStock?: number | string;
  [key: string]: unknown;
};

const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || "https://fatafatsewa.com/";
const money = (value: unknown) => {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0
    ? "Rs. " + Math.round(amount).toLocaleString("en-IN")
    : "Price on request";
};
const productPrice = (p: Product) => Number(p.discount_price || p.products_price || p.price || 0);
const productPriceUpdatedAt = (p: Product): string => {
  const keys = ["price_updated_at", "price_updated_on", "products_price_updated_at", "updated_at", "date_modified", "last_updated", "updatedAt", "modified_at"];
  for (const key of keys) {
    const value = p[key];
    if (typeof value === "string" && value.trim()) {
      const parsed = new Date(value);
      if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
    }
    if (typeof value === "number" && Number.isFinite(value)) {
      const parsed = new Date(value < 1e12 ? value * 1000 : value);
      if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
    }
  }
  return "";
};
const formatNepalDate = (value: string) => new Intl.DateTimeFormat("en-NP", {
  day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kathmandu"
}).format(new Date(value));
const productName = (p: Product) => String(p.products_name || p.name || "Nothing product");
const productImage = (p: Product) => {
  const path = String(p.products_image || p.image || "");
  if (!path) return "";
  return /^https?:\/\//i.test(path) ? path : IMAGE_BASE.replace(/\/+$/, "") + "/" + path.replace(/^\/+/, "");
};
const isBrandProduct = (p: Product) =>
  /\b(nothing|cmf)\b/i.test([p.manufacturers_name, p.products_name, p.name, p.products_model].filter(Boolean).join(" "));

const demoProducts: Product[] = [
  { products_id: "demo-1", products_name: "Nothing Phone (3)", products_model: "12GB RAM · 256GB Storage", products_price: 129999, manufacturers_name: "Nothing", products_slug: "demo-nothing-phone-3" },
  { products_id: "demo-2", products_name: "Nothing Phone (3a) Pro", products_model: "12GB RAM · 256GB Storage", products_price: 89999, manufacturers_name: "Nothing", products_slug: "demo-nothing-phone-3a-pro" },
  { products_id: "demo-3", products_name: "Nothing Phone (3a)", products_model: "8GB RAM · 128GB Storage", products_price: 64999, manufacturers_name: "Nothing", products_slug: "demo-nothing-phone-3a" },
  { products_id: "demo-4", products_name: "Nothing Phone (2a) Plus", products_model: "12GB RAM · 256GB Storage", products_price: 59999, manufacturers_name: "Nothing", products_slug: "demo-nothing-phone-2a-plus" },
  { products_id: "demo-5", products_name: "CMF Phone 2 Pro", products_model: "8GB RAM · 128GB Storage", products_price: 42999, manufacturers_name: "CMF", products_slug: "demo-cmf-phone-2-pro" },
  { products_id: "demo-6", products_name: "CMF Phone 1", products_model: "8GB RAM · 128GB Storage", products_price: 29999, manufacturers_name: "CMF", products_slug: "demo-cmf-phone-1" }
];

const faqs = [
  {
    q: "What is the price of Nothing Phone in Nepal?",
    a: "Nothing Phone prices depend on the model, storage variant and current availability. The live product list on this page uses the Fatafat Sewa product catalogue; check the product card for the latest listed price."
  },
  {
    q: "Can I buy Nothing Phone on EMI in Nepal?",
    a: "EMI may be available on eligible products through supported bank credit cards. Available banks, tenure, down payment and charges depend on the selected product and your card eligibility. Confirm the exact plan at checkout before placing an order."
  },
  {
    q: "Which EMI tenures can I choose?",
    a: "The calculator lets you estimate 3, 6, 9 or 18 monthly instalments. It is an illustrative calculation; the actual tenure options and final payable amount are the ones confirmed for your product and bank."
  },
  {
    q: "Can I exchange my old phone for a Nothing Phone?",
    a: "You can enquire about the Fatafat Sewa mobile exchange service. Exchange eligibility and valuation depend on the old phone's model, condition and verification."
  },
  {
    q: "Does Fatafat Sewa deliver Nothing Phones outside Kathmandu?",
    a: "Fatafat Sewa offers delivery across Nepal, subject to service coverage and product availability. Confirm the delivery details when ordering."
  },
  {
    q: "How does citizenship-based EMI work?",
    a: "You can enquire about financing through the available Fatafat Sewa finance programme. Citizenship is an identity document, not automatic approval. The finance provider may request additional documents and checks; down payment, fees, tenure and approval depend on its current terms."
  },
  {
    q: "How does the old-phone exchange process work?",
    a: "Share your old phone's model and condition for an initial enquiry. If it is eligible, the device is inspected and a final valuation is provided. If you accept the valuation and terms, the approved exchange amount can be applied to your new purchase as confirmed by Fatafat Sewa."
  },
  {
    q: "Are CMF phones included on this page?",
    a: "Yes. This page groups Nothing and CMF smartphones so you can compare the available models in one place."
  }
];

export default function NothingBrandClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiMessage, setApiMessage] = useState("Demo catalogue is active. Product names and prices below are sample content, not confirmed Fatafat Sewa offers.");
  const [isDemo, setIsDemo] = useState(true);
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState("all");
  const [sort, setSort] = useState("featured");
  const [selectedId, setSelectedId] = useState("");
  const [tenure, setTenure] = useState(9);
  const [downPayment, setDownPayment] = useState(40);
  const [mobileNav, setMobileNav] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);
  const latestPriceUpdate = useMemo(() => {
    if (isDemo) return "";
    const dates = products.map(productPriceUpdatedAt).filter(Boolean).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    return dates[0] || "";
  }, [products, isDemo]);

  useEffect(() => {
    let active = true;
    fetch("/api/catalog")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "The product catalogue could not be loaded.");
        if (!active) return;
        const all = Array.isArray(data.products) ? (data.products as Product[]).filter(isBrandProduct) : [];
        if (data.configured && all.length) {
          setProducts(all);
          setIsDemo(false);
          setApiMessage("");
        } else {
          setProducts(demoProducts);
          setIsDemo(true);
          setApiMessage("Demo catalogue is active. Product names and prices below are sample content, not confirmed Fatafat Sewa offers.");
        }
      })
      .catch((error) => {
        if (active) { setProducts(demoProducts); setIsDemo(true); setApiMessage("Demo catalogue is active. Product names and prices below are sample content, not confirmed Fatafat Sewa offers."); }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const visibleProducts = useMemo(() => {
    const term = query.trim().toLowerCase();
    let list = products.filter((p) => {
      const name = productName(p).toLowerCase();
      const model = String(p.products_model || "").toLowerCase();
      const familyMatch = family === "all" || (family === "cmf" ? /\bcmf\b/i.test(name + " " + model) : /\bnothing\b/i.test(name + " " + model));
      return familyMatch && (!term || (name + " " + model).includes(term));
    });
    if (sort === "low") list = [...list].sort((a, b) => productPrice(a) - productPrice(b));
    if (sort === "high") list = [...list].sort((a, b) => productPrice(b) - productPrice(a));
    if (sort === "name") list = [...list].sort((a, b) => productName(a).localeCompare(productName(b)));
    return list;
  }, [products, query, family, sort]);

  useEffect(() => {
    if (visibleProducts.length && !visibleProducts.some((p) => String(p.products_id || p.products_slug) === selectedId)) {
      setSelectedId(String(visibleProducts[0].products_id || visibleProducts[0].products_slug || ""));
    }
  }, [visibleProducts, selectedId]);

  const selectedProduct = visibleProducts.find((p) => String(p.products_id || p.products_slug || "") === selectedId) || visibleProducts[0];
  const selectedPrice = selectedProduct ? productPrice(selectedProduct) : 0;
  const principal = selectedPrice * (1 - downPayment / 100);
  const monthly = tenure > 0 ? principal / tenure : 0;
  const startingPrice = products.map(productPrice).filter((p) => p > 0).sort((a, b) => a - b)[0];
  const displayed = showAll ? visibleProducts : visibleProducts.slice(0, 8);

  const toggleSaved = (p: Product) => {
    const id = String(p.products_id || p.products_slug || productName(p));
    setSaved((old) => old.includes(id) ? old.filter((x) => x !== id) : [...old, id]);
  };
  const detailUrl = (p: Product) => p.products_slug
    ? "https://fatafatsewa.com/product-detail/" + encodeURIComponent(String(p.products_slug))
    : "https://fatafatsewa.com";
  const banksNote = "Bank eligibility, available tenure, interest, processing fees and other charges vary by product and card. Confirm the final terms before purchase.";

  return (
    <main className="np-page">
      <div className="np-topline">Free delivery across Nepal <span>•</span> Flexible EMI options <span>•</span> Genuine products</div>
      <header className="np-header">
        <a className="np-logo" href="https://fatafatsewa.com" aria-label="Fatafat Sewa home">
          <span className="np-logo-mark">f</span><span>fatafat<span>sewa</span><small>SHOP SMART. PAY EASY.</small></span>
        </a>
        <nav className={mobileNav ? "np-nav np-nav-open" : "np-nav"}>
          <a href="#price-list" onClick={() => setMobileNav(false)}>Price list</a>
          <a href="#emi" onClick={() => setMobileNav(false)}>EMI options</a>
          <a href="#exchange" onClick={() => setMobileNav(false)}>Exchange</a>
          <a href="#faqs" onClick={() => setMobileNav(false)}>FAQs</a>
        </nav>
        <div className="np-header-actions">
          <a className="np-wishlist" href="#products" aria-label="Saved products"><Heart size={18}/><span>{saved.length}</span></a>
          <a className="np-shop-btn" href="#products">Shop phones <ArrowUpRight size={16}/></a>
          <button className="np-menu" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle navigation">{mobileNav ? <X/> : <Menu/>}</button>
        </div>
      </header>

      <section className="np-hero">
        <div className="np-hero-copy">
          <div className="np-brand-lockup" aria-label="Nothing brand"><span className="np-dotmark" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></span><span className="np-wordmark">NOTHING</span></div>
          <div className="np-eyebrow"><span/> NOTHING × CMF COLLECTION</div>
          <h1>Nothing Phone Price<br/><em>in Nepal.</em></h1>
          <p>Explore Nothing and CMF phones in Nepal. Compare models, check prices and find flexible EMI options with Fatafat Sewa.</p>
          <div className="np-hero-actions">
            <a className="np-primary" href="#price-list">Explore phones <ArrowRight size={17}/></a>
            <a className="np-secondary" href="#emi">Calculate EMI</a>
          </div>
          <div className="np-hero-meta">
            <span><Check size={15}/> {isDemo ? "Sample catalogue prices" : "Live catalogue prices"}</span>
            <span><Check size={15}/> EMI estimate tool</span>
          </div>
        </div>
        <div className="np-hero-visual">
          <div className="np-visual-orb"/>
          <div className="np-glyph">✳</div>
          {products[0] && productImage(products[0]) ? (
            <img className="np-hero-product" src={productImage(products[0])} alt={productName(products[0])} />
          ) : (
            <div className="np-phone-art"><div className="np-phone-camera"/><div className="np-phone-glyph">◉</div><span>NOTHING</span></div>
          )}
          <div className="np-float-card"><b>{products.length || "—"}</b><span>models listed</span></div>
          <div className="np-float-label">DESIGNED TO STAND OUT</div>
        </div>
      </section>

      <section className="np-section np-products" id="products">
        <div className="np-section-head">
          <div><span className="np-kicker">{isDemo ? "SAMPLE PRODUCT SHOWCASE" : "FIND YOUR NEXT PHONE"}</span><h2>Shop Nothing & CMF phones</h2><p>Open a product to see its details, availability and purchase options.</p></div>
          <span className="np-count">{visibleProducts.length} results</span>
        </div>
        {loading ? <div className="np-product-grid">{[1,2,3,4].map((n) => <div className="np-skeleton" key={n}/>)}</div> :
          displayed.length ? <div className="np-product-grid">{displayed.map((p, i) => {
            const id = String(p.products_id || p.products_slug || i);
            const image = productImage(p);
            const price = productPrice(p);
            return <article className="np-product-card" id={"product-" + encodeURIComponent(id)} key={id}>
              <div className="np-product-image">
                {image ? <img src={image} alt={productName(p)} loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }}/> : <div className="np-product-placeholder"><Smartphone size={42}/><span>NOTHING</span></div>}
                <button className={saved.includes(id) ? "np-save saved" : "np-save"} onClick={() => toggleSaved(p)} aria-label="Save product"><Heart size={17} fill={saved.includes(id) ? "currentColor" : "none"}/></button>
                <span className="np-product-badge">{/\bcmf\b/i.test(productName(p)) ? "CMF" : "NOTHING"}</span>
              </div>
              <div className="np-product-info">
                <span className="np-product-brand">{p.manufacturers_name || "FATAFAT SEWA"}</span>
                <h3>{productName(p)}</h3>
                <div className="np-product-price">{money(price)}</div>{isDemo && <small className="np-demo-tag">Sample price · not a live offer</small>}
                <div className="np-product-foot"><span>EMI eligibility varies</span>{isDemo ? <details className="np-preview-details"><summary>View Full Details <ArrowRight size={14}/></summary><p>This is an illustrative sample product. Live specifications, stock and purchase links will appear when the verified product catalogue is connected.</p></details> : <a href={detailUrl(p)}>View Full Details <ArrowRight size={14}/></a>}</div>
              </div>
            </article>;
          })}</div> : <div className="np-empty"><Smartphone size={28}/><b>No matching phones found</b><span>Try another search or select “All phones”.</span><button onClick={() => {setQuery("");setFamily("all");}}>Clear filters</button></div>}
        {visibleProducts.length > 8 && <button className="np-show-more" onClick={() => setShowAll(!showAll)}>{showAll ? "Show fewer" : "Show all " + visibleProducts.length + " models"} <ChevronDown size={16}/></button>}
      </section>


      <section className="np-trust">
        <div><Truck/><span><b>Delivery across Nepal</b><small>Coverage-dependent</small></span></div>
        <div><CreditCard/><span><b>Eligible EMI plans</b><small>Bank and card conditions apply</small></span></div>
        <div><RefreshCw/><span><b>Exchange enquiry</b><small>Old phone valuation</small></span></div>
        <div><ShieldCheck/><span><b>Shopping support</b><small>Help when you need it</small></span></div>
      </section>


      <section className="np-section" id="price-list">
        <div className="np-section-head">
          <div><span className="np-kicker">{isDemo ? "DEMO PRODUCT CATALOGUE" : "LIVE PRODUCT CATALOGUE"}</span><h2>Nothing Phone price list in Nepal</h2><p>{isDemo ? "Explore an illustrative sample of Nothing and CMF models. Prices are for layout demonstration only." : "Compare Nothing and CMF models currently listed in the Fatafat Sewa catalogue."}</p></div>
          <span className="np-count">{loading ? "Loading…" : products.length + " models"}</span>
        </div>
        <div className="np-price-updated" aria-live="polite">
          <span className="np-update-dot"/>
          {loading ? "Checking catalogue update date…" : isDemo ? "Sample prices · No live price update date" : latestPriceUpdate ? "Prices last updated: " + formatNepalDate(latestPriceUpdate) : "Price update date not supplied by catalogue"}
        </div>
        {apiMessage && <div className="np-api-note"><span className="np-note-icon">i</span><div><b>{isDemo ? "Demo preview data" : "Catalogue connection"}</b><p>{apiMessage}</p></div></div>}
        <div className="np-toolbar">
          <div className="np-family-tabs" role="group" aria-label="Filter by brand">
            <button className={family === "all" ? "active" : ""} onClick={() => setFamily("all")}>All phones</button>
            <button className={family === "nothing" ? "active" : ""} onClick={() => setFamily("nothing")}>Nothing</button>
            <button className={family === "cmf" ? "active" : ""} onClick={() => setFamily("cmf")}>CMF</button>
          </div>
          <div className="np-tools-right">
            <label className="np-search"><Search size={16}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search model or variant"/></label>
            <label className="np-sort"><Filter size={15}/><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="name">Name: A to Z</option></select><ChevronDown size={14}/></label>
          </div>
        </div>

        <div className="np-price-table-wrap">
          <table className="np-price-table">
            <thead><tr><th>Model</th><th>{isDemo ? "Sample price (NPR)" : "Price in Nepal"}</th><th>Indicative 9-month EMI*</th><th/></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={4} className="np-table-state">Loading live Nothing and CMF prices…</td></tr> :
                visibleProducts.length ? visibleProducts.map((p, i) => {
                  const price = productPrice(p);
                  const monthlyEstimate = price > 0 ? (price * 0.6) / 9 : 0;
                  return <tr key={String(p.products_id || p.products_slug || i)}>
                    <td><a className="np-model-link" href={"#product-" + encodeURIComponent(String(p.products_id || p.products_slug || i))}><span className="np-model-cell"><span className="np-mini-device"><Smartphone size={19}/></span><span><b>{productName(p)}</b><small>{String(p.products_model || p.manufacturers_name || "Official catalogue listing")}</small></span></span></a></td>
                    <td className="np-price-cell">{money(price)}</td>
                    <td className="np-emi-cell">{price > 0 ? money(monthlyEstimate) + "/mo" : "Check availability"}</td>
                    <td><a className="np-table-link" href={isDemo ? "#product-" + encodeURIComponent(String(p.products_id || p.products_slug || i)) : detailUrl(p)}>{isDemo ? "View Full Details" : "View Full Details"} <ArrowUpRight size={14}/></a></td>
                  </tr>;
                }) : <tr><td colSpan={4} className="np-table-state">{loading ? "Loading…" : "No Nothing or CMF models matched. Try clearing the search or check the catalogue connection."}</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="np-disclaimer">*9-month figure is an illustration using 40% down payment and the remaining 60% divided equally over 9 months, before bank fees or interest. Actual EMI availability and payable amount depend on the selected product and eligible bank card.</p>
      </section>

      <section className="np-section np-model-guide" id="compare-nothing">
        <div className="np-section-head"><div><span className="np-kicker">CHOOSE WITH CONFIDENCE</span><h2>Which Nothing phone should you choose?</h2><p>Compare the priorities that matter before choosing a model and storage variant.</p></div></div>
        <div className="np-model-guide-grid">
          <article><span className="np-model-guide-icon"><Smartphone size={21}/></span><h3>Nothing Phone series</h3><p>Compare the exact Phone model for its performance tier, camera system, display, battery, software support and design. Check the full specification sheet for the variant sold in Nepal.</p><a href="#price-list">Compare listed models <ArrowRight size={14}/></a></article>
          <article><span className="np-model-guide-icon"><Wallet size={21}/></span><h3>CMF by Nothing</h3><p>Consider CMF models when value and everyday essentials are your priority. Compare chipset, camera setup, display, charging and storage against similarly priced phones.</p><a href="#price-list">Explore CMF options <ArrowRight size={14}/></a></article>
          <article><span className="np-model-guide-icon"><CreditCard size={21}/></span><h3>Buying on a budget</h3><p>Compare the total payable price, not only the monthly instalment. Check down payment, tenure, processing fees, interest (if any) and whether your chosen card or finance plan is eligible.</p><a href="#emi">Estimate your EMI <ArrowRight size={14}/></a></article>
        </div>
        <div className="np-comparison-note"><b>Before comparing prices:</b> Match the exact model, RAM, storage, colour, warranty and seller conditions. A lower price for a different variant is not a like-for-like comparison.</div>
      </section>

      <section className="np-emi-band" id="emi">
        <div className="np-emi-copy">
          <span className="np-kicker np-kicker-light">PLAN YOUR PURCHASE</span>
          <h2>Estimate your<br/><em>monthly EMI.</em></h2>
          <p>Choose a Nothing or CMF phone, set a down payment and explore an indicative monthly instalment.</p>
          <div className="np-emi-benefits"><span><Check size={15}/> 3, 6, 9 and 18-month estimates</span><span><Check size={15}/> Adjustable down payment</span></div>
        </div>
        <div className="np-calculator">
          <div className="np-calc-top"><div><span>EMI ESTIMATOR</span><b>Build your payment plan</b></div><Wallet size={23}/></div>
          <label className="np-field-label">Choose your phone</label>
          <select className="np-calc-select" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
            {visibleProducts.map((p, i) => <option key={String(p.products_id || p.products_slug || i)} value={String(p.products_id || p.products_slug || "")}>{productName(p)} — {money(productPrice(p))}</option>)}
          </select>
          <div className="np-calc-row"><label className="np-field-label">Down payment</label><b>{downPayment}% <small>({money(selectedPrice * downPayment / 100)})</small></b></div>
          <input className="np-range" type="range" min="0" max="50" step="5" value={downPayment} onChange={(e) => setDownPayment(Number(e.target.value))} aria-label="Down payment percentage"/>
          <div className="np-range-labels"><span>0%</span><span>50%</span></div>
          <label className="np-field-label">Installment duration</label>
          <div className="np-tenures">{[3,6,9,18].map((n) => <button key={n} className={tenure === n ? "selected" : ""} onClick={() => setTenure(n)}>{n} months</button>)}</div>
          <div className="np-calc-result"><span>Estimated monthly payment</span><strong>{selectedPrice > 0 ? money(monthly) : "—"}</strong><small>Estimated financed amount: {money(principal)}</small></div>
          <p className="np-calc-disclaimer">Illustrative 0% interest calculation only. This is not a bank quote or approval. {banksNote}</p>
        </div>
      </section>

      <section className="np-section np-process" id="how-to-buy">
        <div className="np-section-head"><div><span className="np-kicker">FLEXIBLE PAYMENT OPTIONS</span><h2>How EMI works at Fatafat Sewa</h2><p>Choose the payment route that suits you. All applications and card transactions are subject to provider and bank approval.</p></div></div>
        <div className="np-emi-options">
          <article className="np-emi-option np-card-option">
            <div className="np-option-icon"><CreditCard size={23}/></div>
            <span className="np-option-kicker">OPTION 01 · BANK CREDIT CARD</span>
            <h3>EMI with a credit card</h3>
            <p>Already have an eligible credit card? Select a supported bank and available tenure for your chosen phone.</p>
            <ol>
              <li><b>Choose your phone</b><span>Select the model and variant you want.</span></li>
              <li><b>Check your card</b><span>Confirm that your bank card and product are eligible.</span></li>
              <li><b>Select a tenure</b><span>Choose an available EMI period and review the final payable amount.</span></li>
              <li><b>Complete payment</b><span>Follow the bank's transaction and conversion instructions.</span></li>
            </ol>
            <div className="np-bank-panel">
              <b>Bank partners to check</b>
              <p>Availability can vary by card, product and tenure.</p>
              <div className="np-bank-chips">
                {["Nabil Bank","Himalayan Bank","Kumari Bank","Global IME Bank","NIC ASIA Bank","NMB Bank","NIMB","Laxmi Sunrise Bank","Standard Chartered","Prabhu Bank","Machhapuchchhre Bank","Citizens Bank","Prime Commercial Bank"].map((bank) => <span key={bank}>{bank}</span>)}
              </div>
            </div>
          </article>
          <article className="np-emi-option np-citizenship-option">
            <div className="np-option-icon"><ShieldCheck size={23}/></div>
            <span className="np-option-kicker">OPTION 02 · FINANCING APPLICATION</span>
            <h3>EMI with citizenship</h3>
            <p>Don't have a credit card? You can enquire about a citizenship-based financing option through Fatafat Sewa's Hulas Finserv arrangement.</p>
            <ol>
              <li><b>Choose your phone</b><span>Tell us the model and price you want to finance.</span></li>
              <li><b>Submit your details</b><span>Provide your citizenship and any additional documents requested by the finance provider.</span></li>
              <li><b>Complete verification</b><span>The provider reviews your application, eligibility and repayment terms.</span></li>
              <li><b>Confirm your plan</b><span>Proceed only after approval and reviewing the down payment, instalments and applicable charges.</span></li>
            </ol>
            <div className="np-finance-note"><b>Hulas Finserv</b><span>Financing partner enquiry · Approval and terms depend on the provider's assessment.</span></div>
            <a className="np-emi-contact" href="https://fatafatsewa.com/contact-us">Ask about citizenship EMI <ArrowRight size={15}/></a>
          </article>
        </div>
        <div className="np-emi-bottom-note"><ShieldCheck size={17}/><p><b>Please note:</b> Citizenship is an identification document, not automatic EMI approval. Additional documents, income or eligibility checks, down payment, fees, tenure and approval conditions may apply. Confirm the current requirements and final repayment schedule with Fatafat Sewa before applying.</p></div>
        <p className="np-terms-note">{banksNote}</p>
      </section>

      <section className="np-section np-exchange-section" id="exchange">
        <div className="np-section-head"><div><span className="np-kicker">TRADE IN · UPGRADE · SAVE</span><h2>Exchange your old phone for a Nothing Phone</h2><p>Have a phone you no longer use? Enquire about exchanging it and applying an approved valuation towards your next purchase.</p></div></div>
        <div className="np-exchange-layout">
          <div className="np-exchange-steps">
            <article><span>01</span><div><b>Tell us about your old phone</b><p>Share the brand, model, storage, age and a brief description of its condition.</p></div></article>
            <article><span>02</span><div><b>Get an initial exchange estimate</b><p>Our team reviews the details and explains whether the device may qualify for an exchange assessment.</p></div></article>
            <article><span>03</span><div><b>Device inspection and final valuation</b><p>The phone is checked for physical condition, display, functions and other relevant factors. The final value may differ from an initial estimate.</p></div></article>
            <article><span>04</span><div><b>Confirm your new phone</b><p>If you accept the final value and terms, the approved exchange amount can be applied to the purchase as confirmed by our team.</p></div></article>
          </div>
          <aside className="np-exchange-aside">
            <div className="np-exchange-icon"><RefreshCw size={25}/></div>
            <h3>Get ready for an exchange</h3>
            <ul>
              <li>Keep your old phone available for inspection.</li>
              <li>Know the correct model and storage variant.</li>
              <li>Be ready to share the IMEI and requested ownership details.</li>
              <li>Back up your data before handing over the device.</li>
              <li>Remove personal accounts and factory-reset the phone only after the exchange is approved and you are ready to hand it over.</li>
            </ul>
            <p className="np-exchange-caveat">Exchange is subject to device eligibility, inspection, ownership verification, final valuation and current programme terms. Not every device or condition may qualify.</p>
            <a href="https://fatafatsewa.com/contact-us" className="np-primary">Request an exchange assessment <ArrowRight size={16}/></a>
          </aside>
        </div>
      </section>

      <section className="np-section np-buying">
        <div className="np-section-head"><div><span className="np-kicker">BEFORE YOU DECIDE</span><h2>How to choose a Nothing phone</h2><p>Compare the features that matter most to your everyday use.</p></div></div>
        <div className="np-guide-grid">
          <article><span className="np-guide-num">01</span><b>Performance</b><p>Compare the chipset, RAM and storage for the apps, games and multitasking you use.</p></article>
          <article><span className="np-guide-num">02</span><b>Camera</b><p>Look at camera hardware, video features and independent sample results for your use.</p></article>
          <article><span className="np-guide-num">03</span><b>Battery & charging</b><p>Check battery capacity, charging speed and the charger included with the product.</p></article>
          <article><span className="np-guide-num">04</span><b>Software support</b><p>Review the software version and update commitment for the exact model.</p></article>
        </div>
      </section>


      <section className="np-section np-seo-content" id="about-nothing">
        <div className="np-section-head">
          <div><span className="np-kicker">BRAND & BUYING GUIDE</span><h2>Explore Nothing phones in Nepal</h2><p>A practical guide to the Nothing and CMF smartphone range, pricing and shopping considerations.</p></div>
        </div>
        <div className="np-seo-intro">
          <p>Nothing is a consumer technology brand known for a distinctive design language, clean-looking software and products that stand apart from conventional smartphone styling. Its phones combine everyday essentials—display, cameras, performance, battery life and connectivity—with a recognisable exterior design. If you are researching <strong>Nothing Phone price in Nepal</strong>, compare the exact model and memory configuration rather than choosing by model name alone.</p>
          <p>This Fatafat Sewa brand page brings Nothing smartphones and selected CMF models together in one place. Use the price list above to compare the sample or catalogue listings, then review product details for the precise RAM, storage, colour, warranty and availability. The product range and prices shown in this preview are demonstration content until connected to verified live inventory.</p>
        </div>
        <div className="np-seo-columns">
          <article><h3>Nothing Phone series</h3><p>Nothing-branded phones are designed for people who want a distinctive-looking device for communication, photography, entertainment and daily productivity. Compare the processor generation, display quality, camera combination, battery capacity, charging support and software-update policy. Higher memory or storage variants may cost more, so compare like-for-like configurations when checking prices in Nepal.</p></article>
          <article><h3>CMF phones</h3><p>CMF is part of the wider Nothing product family and offers a separate design approach. CMF models are worth comparing when shopping within a specific budget. Check each model's specifications and included accessories before deciding; features and compatibility differ from one phone to another.</p></article>
          <article><h3>What affects the price in Nepal?</h3><p>The final retail price can vary by model, RAM and storage, colour, stock status, import and distribution channel, seller promotion and warranty terms. A price seen in a sample table is not a confirmed selling price. Before ordering, verify today's price, stock and what is included in the box.</p></article>
          <article><h3>Choosing the right model</h3><p>For smooth everyday use, compare the chipset and RAM. For photos and video, review camera hardware and sample results. For long days away from a charger, compare battery capacity and charging speed. If you keep many apps, photos and videos, choose storage with room to grow. Check network compatibility and software support for the exact regional variant.</p></article>
        </div>
        <div className="np-seo-callout">
          <h3>Why shop with Fatafat Sewa?</h3>
          <p>Fatafat Sewa helps customers compare gadgets and explore flexible ways to pay. Depending on the product and current programme, eligible customers may be able to enquire about bank-card EMI, an exchange for an old phone and delivery options across Nepal. EMI is not automatic: participating banks, eligible cards, down payment, tenure, processing fees and approval conditions can vary. Confirm the terms for your selected phone before making a payment.</p>
          <p>Ready to compare more devices? Browse <a href="https://fatafatsewa.com/category/mobile-phones">mobile phones</a>, explore <a href="https://fatafatsewa.com">Fatafat Sewa's product catalogue</a>, or <a href="https://fatafatsewa.com/contact-us">contact the team</a> to ask about a specific model. The EMI estimator above is a simple illustration, not a bank quotation or a promise of approval.</p>
        </div>
        <p className="np-seo-disclaimer">{isDemo ? "Demo notice: product names, variants and NPR amounts on this preview are illustrative sample data. They are not live inventory, official Nothing pricing or confirmed Fatafat Sewa offers." : "Prices and availability can change. Confirm the product listing, variant, warranty and final payable amount before ordering."}</p>
      </section>

      <section className="np-faq-section" id="faqs">
        <div className="np-faq-inner">
          <div><span className="np-kicker">NEED TO KNOW?</span><h2>Frequently asked<br/>questions.</h2><p>Quick answers about Nothing phones, prices and EMI at Fatafat Sewa.</p><a href="https://fatafatsewa.com/contact-us">Still have a question? Contact us <ArrowUpRight size={15}/></a></div>
          <div className="np-faq-list">{faqs.map((faq, i) => <details key={faq.q} open={i === 0}><summary>{faq.q}<ChevronDown size={18}/></summary><p>{faq.a}</p></details>)}</div>
        </div>
      </section>

      <section className="np-last-cta"><div><span className="np-kicker np-kicker-light">YOUR NEXT PHONE IS CLOSER</span><h2>Find your Nothing.<br/>Make it yours.</h2><p>Compare the live catalogue and choose the phone that fits your needs.</p></div><a href="#price-list" className="np-light-btn">Browse Nothing phones <ArrowUpRight size={17}/></a></section>

      <footer className="np-footer">
        <a className="np-logo" href="https://fatafatsewa.com"><span className="np-logo-mark">f</span><span>fatafat<span>sewa</span><small>SHOP SMART. PAY EASY.</small></span></a>
        <p>Making quality products accessible to all.</p>
        <div><a href="https://fatafatsewa.com">Fatafat Sewa</a><a href="https://fatafatsewa.com/contact-us">Contact</a><a href="#price-list">Nothing Phone prices</a></div>
        <small>© {new Date().getFullYear()} Fatafat Sewa Private Limited. Demo product names and prices are illustrative only; live prices and availability must be confirmed.</small>
      </footer>
    </main>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, Check, ChevronRight, CreditCard, Heart, Minus, Plus, RefreshCw, ShieldCheck, ShoppingBag, Smartphone, Truck } from "lucide-react";

type Product = {
  variants?: { label: string; price: number }[];
  products_id?: number | string;
  products_name?: string;
  name?: string;
  products_price?: number | string;
  price?: number | string;
  products_image?: string;
  image?: string;
  products_description?: string;
  description?: string;
  [key: string]: unknown;
};

const fallbackProducts: Product[] = [
  { products_id: "nothing-3a-lite", products_name: "Nothing Phone 3a Lite", products_price: 54999, manufacturers_name: "Nothing", variants: [{ label: "8GB / 128GB", price: 54999 }] },
  { products_id: "nothing-4b", products_name: "Nothing Phone 4b", products_price: 64999, manufacturers_name: "Nothing", variants: [{ label: "8GB / 128GB", price: 64999 }] },
  { products_id: "nothing-4a", products_name: "Nothing Phone 4a", products_price: 69999, manufacturers_name: "Nothing", variants: [{ label: "8GB / 128GB", price: 69999 }, { label: "8GB / 256GB", price: 79999 }, { label: "12GB / 256GB", price: 83999 }] },
  { products_id: "nothing-4a-pro", products_name: "Nothing Phone 4a Pro", products_price: 109999, manufacturers_name: "Nothing", variants: [{ label: "12GB / 256GB", price: 109999 }] },
  { products_id: "nothing-3", products_name: "Nothing Phone 3", products_price: 109999, manufacturers_name: "Nothing", variants: [{ label: "16GB / 512GB", price: 109999 }] },
];


const demoContent: Record<string, { description: string; specs: [string,string][]; highlights: string[] }> = {
  "nothing-3a-lite": { description: "Demo description for the Nothing Phone 3a Lite product page. Compare the listed configuration, review payment estimates and enquire about exchange and delivery. Exact regional specifications, warranty and stock must be verified before purchase.", specs: [["Model","Nothing Phone 3a Lite (demo listing)"],["RAM / Storage","8GB / 128GB (demo listing)"],["Display","Replace with verified official specification"],["Processor","Replace with verified official specification"],["Rear camera","Replace with verified official specification"],["Front camera","Replace with verified official specification"],["Battery","Replace with verified official specification"],["Charging","Replace with verified official specification"],["Software","Confirm current version and update policy"],["Network","Confirm Nepal network compatibility"],["Warranty","Confirm seller / distributor warranty"]], highlights:["Model and memory configuration overview","Illustrative monthly EMI calculator","Old-phone exchange enquiry","Delivery information for Nepal","Warranty and regional-variant checklist","Official specifications pending verification"] },
  "nothing-4b": { description: "Demo description for the Nothing Phone 4b product page. Review the demo configuration, estimate monthly payments and enquire about exchanging an eligible old phone. Confirm exact Nepal-market specifications, warranty and availability before ordering.", specs: [["Model","Nothing Phone 4b (demo listing)"],["RAM / Storage","8GB / 128GB (demo listing)"],["Display","Replace with verified official specification"],["Processor","Replace with verified official specification"],["Rear camera","Replace with verified official specification"],["Front camera","Replace with verified official specification"],["Battery","Replace with verified official specification"],["Charging","Replace with verified official specification"],["Software","Confirm current version and update policy"],["Network","Confirm Nepal network compatibility"],["Warranty","Confirm seller / distributor warranty"]], highlights:["Model and memory configuration overview","Illustrative monthly EMI calculator","Old-phone exchange enquiry","Delivery information for Nepal","Warranty and regional-variant checklist","Official specifications pending verification"] },
  "nothing-4a": { description: "Demo description for the Nothing Phone 4a product page. Select a memory configuration, review its listed price and estimate monthly instalments. You can also enquire about an old-phone exchange and delivery. Verify official specifications and current stock before purchase.", specs: [["Model","Nothing Phone 4a (demo listing)"],["RAM / Storage","Choose a listed variant above"],["Display","Replace with verified official specification"],["Processor","Replace with verified official specification"],["Rear camera","Replace with verified official specification"],["Front camera","Replace with verified official specification"],["Battery","Replace with verified official specification"],["Charging","Replace with verified official specification"],["Software","Confirm current version and update policy"],["Network","Confirm Nepal network compatibility"],["Warranty","Confirm seller / distributor warranty"]], highlights:["Multiple memory configurations in this demo","Price changes with selected variant","Adjustable EMI estimate","Old-phone exchange enquiry","Delivery information for Nepal","Official specifications pending verification"] },
  "nothing-4a-pro": { description: "Demo description for the Nothing Phone 4a Pro product page. Review the demo memory configuration, estimate monthly payments and enquire about exchange and delivery. Replace all placeholders with verified official details for the exact Nepal-market variant before publishing a live offer.", specs: [["Model","Nothing Phone 4a Pro (demo listing)"],["RAM / Storage","12GB / 256GB (demo listing)"],["Display","Replace with verified official specification"],["Processor","Replace with verified official specification"],["Rear camera","Replace with verified official specification"],["Front camera","Replace with verified official specification"],["Battery","Replace with verified official specification"],["Charging","Replace with verified official specification"],["Software","Confirm current version and update policy"],["Network","Confirm Nepal network compatibility"],["Warranty","Confirm seller / distributor warranty"]], highlights:["Model and memory configuration overview","Illustrative monthly EMI calculator","Old-phone exchange enquiry","Delivery information for Nepal","Warranty and regional-variant checklist","Official specifications pending verification"] },
  "nothing-3": { description: "Demo description for the Nothing Phone 3 product page. Explore the product layout, memory configuration, EMI estimator, exchange enquiry and delivery information. Confirm the exact device specifications, Nepal warranty and current stock before ordering.", specs: [["Model","Nothing Phone 3 (demo listing)"],["RAM / Storage","16GB / 512GB (demo listing)"],["Display","Replace with verified official specification"],["Processor","Replace with verified official specification"],["Rear camera","Replace with verified official specification"],["Front camera","Replace with verified official specification"],["Battery","Replace with verified official specification"],["Charging","Replace with verified official specification"],["Software","Confirm current version and update policy"],["Network","Confirm Nepal network compatibility"],["Warranty","Confirm seller / distributor warranty"]], highlights:["Model and memory configuration overview","Illustrative monthly EMI calculator","Old-phone exchange enquiry","Delivery information for Nepal","Warranty and regional-variant checklist","Official specifications pending verification"] }
};

const money = (value: number) => "Rs. " + Math.round(value).toLocaleString("en-IN");
const textValue = (value: unknown) => typeof value === "string" || typeof value === "number" ? String(value) : "";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const productId = decodeURIComponent(String(params.id || ""));
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [tenure, setTenure] = useState(9);
  const [downPayment, setDownPayment] = useState(40);
  const [added, setAdded] = useState(false);
  const [saved, setSaved] = useState(false);
  const [variantIndex, setVariantIndex] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/catalog")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to load the product catalogue.");
        if (active) setProducts(Array.isArray(data.products) ? data.products : []);
      })
      .catch((err) => { if (active) setError(err instanceof Error ? err.message : "Product catalogue is unavailable."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const product = useMemo(() => {
    const liveProduct = products.find((item) =>
      String(item.products_id || "") === productId ||
      String(item.products_slug || "") === productId ||
      String(item.slug || "") === productId
    );
    if (liveProduct) return liveProduct;
    return fallbackProducts.find((item) =>
      String(item.products_id || "") === productId ||
      String(item.products_slug || "") === productId ||
      String(item.slug || "") === productId
    );
  }, [products, productId]);

  const name = textValue(product?.products_name || product?.name) || "Product";
  const variants = product?.variants || [];
  const price = Number(variants[variantIndex]?.price || product?.products_price || product?.price || 0);
  const rawImage = textValue(product?.products_image || product?.image);
  const image = rawImage ? (rawImage.startsWith("http") ? rawImage : (process.env.NEXT_PUBLIC_IMAGE_BASE_URL || "https://fatafatsewa.com/") + rawImage.replace(/^\//, "")) : "";
  const financed = price * (1 - downPayment / 100);
  const monthly = tenure > 0 ? financed / tenure : 0;
  const demo = demoContent[productId];
  const description = textValue(product?.products_description || product?.description).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() || demo?.description || "Product details will be updated when verified catalogue information is available.";
  const excluded = new Set(["products_id","products_name","name","products_price","price","products_image","image","products_description","description","products_slug","slug"]);
  const specs = product ? Object.entries(product).filter(([key, value]) => !excluded.has(key) && value !== null && value !== "" && typeof value !== "object" && !key.startsWith("_")).slice(0, 12) : [];

  const addToCart = () => {
    const cart = typeof window !== "undefined" ? JSON.parse(window.localStorage.getItem("fatafat-cart") || "[]") : [];
    const id = String(product?.products_id || productId);
    const existing = cart.find((item: { id: string }) => item.id === id);
    const next = existing
      ? cart.map((item: { id: string; quantity: number }) => item.id === id ? { ...item, quantity: item.quantity + quantity } : item)
      : [...cart, { id, name, price, image, quantity }];
    window.localStorage.setItem("fatafat-cart", JSON.stringify(next));
    setAdded(true);
  };

  if (loading) return <main className="pdp-shell"><div className="pdp-loading">Loading product details…</div></main>;
  if (!product) return <main className="pdp-shell"><a className="pdp-back" href="/"><ArrowLeft size={17}/> Back to shop</a><div className="pdp-not-found"><Smartphone size={42}/><h1>Product not found</h1><p>{error || "This product may no longer be available in the live catalogue."}</p><a className="pdp-primary" href="/">Browse products</a></div></main>;

  return <main className="pdp-shell">
    <style jsx global>{`
      
.pdp-demo-phone img{width:min(100%,420px);height:390px;object-fit:contain}.pdp-demo-phone{display:grid;justify-items:center;gap:10px;color:#8994a5;font-size:10px;text-align:center}
.pdp-demo-notice{margin:14px 0;padding:10px 12px;border:1px solid #f4d7c2;background:#fff8f2;color:#9a4b1c;border-radius:7px;font-size:10px;line-height:1.5}
.pdp-demo-phone{display:grid;justify-items:center;gap:14px;color:#8994a5;font-size:10px;text-align:center}
.pdp-phone-frame{width:205px;height:390px;border:7px solid #20242b;border-radius:30px;background:linear-gradient(145deg,#f3f4f5,#dfe2e5);position:relative;box-shadow:18px 20px 35px #101b3525}
.pdp-camera{position:absolute;width:43px;height:43px;border:6px solid #30343a;border-radius:50%;background:radial-gradient(circle,#131820 0 38%,#9ba2a8 41% 55%,#20252b 58%)}
.pdp-camera.one{top:23px;left:22px}.pdp-camera.two{top:77px;left:22px}.pdp-camera.three{top:23px;left:77px;width:23px;height:23px;border-width:4px}
.pdp-glyph{position:absolute;top:150px;left:50%;transform:translateX(-50%);font-size:55px;letter-spacing:8px;color:#fff;text-shadow:0 0 2px #999}
.pdp-phone-frame b{position:absolute;bottom:22px;left:0;right:0;font-size:9px;letter-spacing:4px;color:#6b737b}
.pdp-highlights{margin-top:24px}.pdp-highlights ul{padding-left:19px;display:grid;grid-template-columns:1fr 1fr;gap:10px;color:#526078;font-size:12px;line-height:1.6}
.pdp-buying{margin-top:24px}.pdp-buy-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:18px;margin-top:18px}.pdp-buy-grid article{border:1px solid #edf0f4;border-radius:9px;padding:18px}.pdp-buy-grid svg{color:#f36b21}.pdp-buy-grid h3{font-size:14px;color:#17223b}.pdp-buy-grid p,.pdp-buy-grid a{font-size:11px;line-height:1.7;color:#69758a}
.pdp-faq{margin-top:24px}.pdp-faq details{border-top:1px solid #edf0f4;padding:14px 0}.pdp-faq summary{font-size:13px;font-weight:700;color:#26344d;cursor:pointer}.pdp-faq p{font-size:12px;line-height:1.7;color:#69758a}

.pdp-mobile-buy{display:none}.pdp-shell{min-height:100vh;background:#fff;color:#17223b;font-family:Arial,sans-serif}
      .pdp-top{background:#101b35;color:#e4eaf4;text-align:center;padding:9px 12px;font-size:11px}
      .pdp-header{height:72px;border-bottom:1px solid #e9edf3;display:flex;align-items:center;justify-content:space-between;padding:0 max(calc((100% - 1160px)/2),5%);gap:16px}
      .pdp-brand{font-size:21px;font-weight:800;color:#101b35;letter-spacing:-1px}.pdp-brand span{color:#f36b21}
      .pdp-back{display:inline-flex;align-items:center;gap:8px;color:#68758a;font-size:13px;text-decoration:none}
      .pdp-wrap{max-width:1160px;margin:auto;padding:28px 20px 70px}
      .pdp-crumb{font-size:11px;color:#8994a5;margin:0 0 24px}.pdp-crumb a{color:#69758a;text-decoration:none}
      .pdp-main{display:grid;grid-template-columns:1fr 1fr;gap:54px;align-items:start}
      .pdp-gallery{background:#f7f8fa;border:1px solid #edf0f4;border-radius:14px;min-height:470px;display:grid;place-items:center;position:relative;padding:35px}
      .pdp-gallery img{width:100%;height:390px;object-fit:contain}
      .pdp-img-placeholder{color:#b8c1ce;display:grid;place-items:center;gap:12px}
      .pdp-wish{position:absolute;right:18px;top:18px;width:42px;height:42px;border:1px solid #e8ebf0;background:#fff;border-radius:50%;display:grid;place-items:center;color:#69758a}
      .pdp-wish.active{color:#f36b21}
      .pdp-info{padding:8px 0}.pdp-label{font-size:10px;letter-spacing:1.5px;font-weight:800;color:#f36b21}
      .pdp-info h1{font-size:32px;line-height:1.2;letter-spacing:-1px;color:#101b35;margin:12px 0}
      .pdp-sub{font-size:13px;line-height:1.7;color:#758196;margin:0 0 22px}
      .pdp-price{font-size:29px;font-weight:800;color:#101b35}.pdp-variant-picker{margin:18px 0}.pdp-variant-picker>b{display:block;font-size:12px;margin-bottom:10px}.pdp-variant-picker>div{display:flex;gap:8px;flex-wrap:wrap}.pdp-variant-picker button{border:1px solid #e2e7ee;background:#fff;color:#344158;border-radius:7px;padding:10px 12px;font-size:11px}.pdp-variant-picker button.selected{border:1.5px solid #f36b21;background:#fff6f0;color:#c95112;font-weight:700}.pdp-stock{display:inline-flex;align-items:center;gap:6px;color:#21865a;font-size:11px;margin:12px 0 20px}
      .pdp-rule{height:1px;background:#edf0f4;margin:20px 0}
      .pdp-qty-row{display:flex;align-items:center;justify-content:space-between;margin:18px 0}.pdp-qty-row b{font-size:12px}
      .pdp-qty{display:flex;align-items:center;border:1px solid #e5e9ef;border-radius:7px;overflow:hidden}.pdp-qty button{width:34px;height:34px;border:0;background:#f8f9fb;color:#26344d}.pdp-qty span{width:38px;text-align:center;font-size:12px;font-weight:700}
      .pdp-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pdp-primary,.pdp-secondary{height:48px;border-radius:7px;display:flex;align-items:center;justify-content:center;gap:9px;font-size:12px;font-weight:700;text-decoration:none;cursor:pointer}
      .pdp-primary{border:0;background:#f36b21;color:white}.pdp-secondary{border:1px solid #101b35;background:white;color:#101b35}
      .pdp-added{margin-top:12px;background:#edf8f1;color:#21734b;padding:11px 13px;border-radius:7px;font-size:12px}
      .pdp-benefits{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:24px}
      .pdp-benefit{border:1px solid #edf0f4;border-radius:8px;padding:12px 9px;display:flex;align-items:center;gap:8px;color:#f36b21}
      .pdp-benefit b{display:block;color:#27354c;font-size:10px}.pdp-benefit small{display:block;color:#8994a5;font-size:9px;margin-top:3px}
      .pdp-emi{margin-top:42px;border:1px solid #e9edf3;border-radius:12px;padding:24px;background:#fbfcfd}
      .pdp-section-title{font-size:20px;color:#101b35;margin:0 0 7px}.pdp-muted{font-size:12px;color:#7b8799;line-height:1.6;margin:0 0 20px}
      .pdp-field{display:flex;justify-content:space-between;gap:16px;align-items:center;margin:15px 0;font-size:12px;color:#39465c}
      .pdp-field select{border:1px solid #e1e6ed;border-radius:6px;padding:9px;background:white;color:#27354c}
      .pdp-range{width:100%;accent-color:#f36b21}
      .pdp-emi-result{background:#101b35;color:#fff;border-radius:9px;padding:17px;margin-top:20px}
      .pdp-emi-result small{font-size:10px;color:#c4cede}.pdp-emi-result strong{display:block;font-size:25px;margin:5px 0}
      .pdp-disclaimer{font-size:10px;color:#8893a4;line-height:1.6;margin:12px 0 0}
      .pdp-lower{display:grid;grid-template-columns:1.1fr .9fr;gap:24px;margin-top:45px}
      .pdp-panel{border:1px solid #e9edf3;border-radius:12px;padding:24px}.pdp-panel h2{font-size:19px;color:#101b35;margin:0 0 16px}
      .pdp-desc{font-size:13px;line-height:1.8;color:#69758a}
      .pdp-spec{display:grid;grid-template-columns:1fr 1fr;gap:0 18px}.pdp-spec div{padding:11px 0;border-bottom:1px solid #edf0f4;min-width:0}.pdp-spec small{display:block;font-size:9px;color:#929cac;text-transform:capitalize;margin-bottom:5px}.pdp-spec b{font-size:11px;color:#354258;overflow-wrap:anywhere}
      .pdp-loading,.pdp-not-found{max-width:700px;margin:100px auto;text-align:center;color:#69758a;padding:25px}.pdp-not-found h1{color:#101b35}.pdp-not-found p{font-size:13px}
      @media(max-width:760px){.pdp-mobile-buy{position:fixed;z-index:30;bottom:0;left:0;right:0;background:#fff;border-top:1px solid #e9edf3;padding:10px 15px calc(10px + env(safe-area-inset-bottom));display:flex;align-items:center;justify-content:space-between;box-shadow:0 -8px 25px #101b3510}.pdp-mobile-buy small{display:block;font-size:9px;color:#8994a5}.pdp-mobile-buy b{font-size:16px;color:#101b35}.pdp-mobile-buy button{border:0;background:#f36b21;color:white;border-radius:7px;padding:12px 18px;font-weight:700;font-size:12px;display:flex;align-items:center;gap:8px}.pdp-wrap{padding-bottom:100px}.pdp-header{height:62px}.pdp-wrap{padding:20px 15px 45px}.pdp-main,.pdp-lower{grid-template-columns:1fr;gap:25px}.pdp-gallery{min-height:330px;padding:20px}.pdp-gallery img{height:290px}.pdp-info h1{font-size:27px}.pdp-benefits{gap:6px}.pdp-benefit{padding:10px 6px}.pdp-benefit svg{width:16px}.pdp-benefit b{font-size:9px}.pdp-benefit small{font-size:8px}.pdp-emi,.pdp-panel{padding:18px}.pdp-buy-grid{grid-template-columns:1fr}.pdp-highlights ul{grid-template-columns:1fr}.pdp-spec{grid-template-columns:1fr 1fr}}
    `}</style>
    <div className="pdp-top">Free delivery across Nepal <span> · </span> Flexible EMI options <span> · </span> Genuine products</div>
    <header className="pdp-header"><a href="/" className="pdp-brand">fatafat<span>sewa</span></a><a href="/" className="pdp-back"><ArrowLeft size={16}/> Continue shopping</a></header>
    <div className="pdp-wrap">
      <div className="pdp-crumb"><a href="/">Home</a> <ChevronRight size={12} style={{display:"inline"}}/> <a href="/brand/nothing-phone-price-in-nepal">Nothing phones</a> <ChevronRight size={12} style={{display:"inline"}}/> {name}</div>
      <section className="pdp-main">
        <div className="pdp-gallery">
          {image ? <img src={image} alt={name}/> : <div className="pdp-demo-phone"><img src="/images/nothing-demo-phone.svg" alt={name + " illustrative demo image, not official product photography"}/><small>Illustrative demo image · not an official product photograph</small></div>}
          <button className={"pdp-wish " + (saved ? "active" : "")} onClick={() => setSaved(!saved)} aria-label="Save product"><Heart fill={saved ? "currentColor" : "none"} size={19}/></button>
        </div>
        <div className="pdp-info">
          <span className="pdp-label">{textValue(product?.manufacturers_name) || "FATAFAT SEWA"} · PRODUCT DETAILS</span>
          <h1>{name}</h1>
          <p className="pdp-sub">Explore the model, compare its configuration, estimate monthly payments and enquire about exchanging your old phone. Confirm current stock and final terms before ordering.</p>{demo && <div className="pdp-demo-notice">DEMO CONTENT — image and specification placeholders. Verify official model details before publishing.</div>}
          <div className="pdp-price">{price > 0 ? money(price) : "Price on request"}</div>
          {variants.length > 1 && <div className="pdp-variant-picker"><b>Choose RAM & storage</b><div>{variants.map((variant, index) => <button key={variant.label} className={variantIndex === index ? "selected" : ""} onClick={() => setVariantIndex(index)}>{variant.label}</button>)}</div></div>}
          <div className="pdp-stock"><Check size={14}/> Genuine product · Availability confirmed before order</div>
          <div className="pdp-rule"/>
          <div className="pdp-qty-row"><b>Quantity</b><div className="pdp-qty"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity"><Minus size={14}/></button><span>{quantity}</span><button onClick={() => setQuantity(quantity + 1)} aria-label="Increase quantity"><Plus size={14}/></button></div></div>
          <div className="pdp-actions"><button className="pdp-primary" onClick={addToCart}><ShoppingBag size={17}/> Add to cart</button><a className="pdp-secondary" href="https://fatafatsewa.com/contact-us">Enquire to buy</a></div>
          {added && <div className="pdp-added">Added to your cart on this device. Checkout is not connected in this test storefront yet.</div>}
          <div className="pdp-benefits">
            <div className="pdp-benefit"><Truck size={19}/><span><b>Delivery</b><small>Across Nepal</small></span></div>
            <div className="pdp-benefit"><CreditCard size={19}/><span><b>EMI options</b><small>Eligibility applies</small></span></div>
            <div className="pdp-benefit"><RefreshCw size={19}/><span><b>Exchange</b><small>Ask for an estimate</small></span></div>
          </div>
        </div>
      </section>
      <section className="pdp-emi" id="emi">
        <span className="pdp-label">PLAN YOUR PAYMENT</span><h2 className="pdp-section-title">Estimate your monthly EMI</h2>
        <p className="pdp-muted">Adjust your down payment and tenure to see an illustrative monthly estimate.</p>
        <div className="pdp-field"><b>Down payment</b><strong>{downPayment}% · {money(price * downPayment / 100)}</strong></div>
        <input className="pdp-range" type="range" min="0" max="80" step="5" value={downPayment} onChange={e => setDownPayment(Number(e.target.value))}/>
        <div className="pdp-field"><b>Installment duration</b><select value={tenure} onChange={e => setTenure(Number(e.target.value))}><option value={3}>3 months</option><option value={6}>6 months</option><option value={9}>9 months</option><option value={18}>18 months</option></select></div>
        <div className="pdp-emi-result"><small>Estimated monthly payment · 0% interest illustration</small><strong>{price > 0 ? money(monthly) : "Price unavailable"}</strong><small>Financed amount: {money(financed)}</small></div>
        <p className="pdp-disclaimer">This is an estimate, not a bank quotation or approval. Participating banks, eligible cards, available tenures, fees and final repayment amounts depend on the selected product and provider. Confirm current terms before payment.</p>
      </section>
      <section className="pdp-panel pdp-highlights"><h2>Key highlights</h2><ul>{(demo?.highlights || ["Product overview","Price and variant information","EMI payment estimate","Exchange enquiry","Delivery information","Warranty details to confirm"]).map((item) => <li key={item}>{item}</li>)}</ul></section><section className="pdp-panel pdp-buying" id="exchange"><span className="pdp-label">BUY WITH CONFIDENCE</span><h2>EMI, exchange and delivery</h2><div className="pdp-buy-grid"><article><CreditCard/><h3>EMI options</h3><p>Use the calculator above to estimate 3, 6, 9 or 18 monthly instalments. Bank-card eligibility, available tenure, processing fees and final payable amount must be confirmed before payment.</p></article><article><RefreshCw/><h3>Exchange your old phone</h3><p>Enquire about an exchange assessment. Final valuation depends on model, condition, functionality and ownership verification.</p><a href="https://fatafatsewa.com/contact-us">Request exchange assessment</a></article><article><Truck/><h3>Delivery across Nepal</h3><p>Delivery depends on service coverage, stock and address. Confirm delivery charges and estimated arrival time before ordering.</p><a href="https://fatafatsewa.com/contact-us">Ask about delivery</a></article><article><ShieldCheck/><h3>Warranty and authenticity</h3><p>Confirm the exact regional variant, seller warranty, distributor coverage, included accessories and invoice details before purchase.</p></article></div></section><section className="pdp-lower">
        <article className="pdp-panel"><h2>Product description</h2><p className="pdp-desc">{description || "Detailed product description will appear here when it is provided by the Fatafat Sewa product catalogue."}</p></article>
        <article className="pdp-panel"><h2>Product specifications</h2>{demo?.specs ? <div className="pdp-spec">{demo.specs.map(([key,value]) => <div key={key}><small>{key}</small><b>{value}</b></div>)}</div> : specs.length ? <div className="pdp-spec">{specs.map(([key,value]) => <div key={key}><small>{key.replace(/^products_/, "").replace(/_/g," ")}</small><b>{textValue(value)}</b></div>)}</div> : <p className="pdp-desc">Additional specifications will appear when verified catalogue data is available.</p>}</article>
      </section><section className="pdp-panel pdp-faq"><h2>Frequently asked questions</h2><details><summary>Can I buy this phone on EMI in Nepal?</summary><p>Use the EMI estimator for an illustration. Actual plans depend on product, eligible card or finance provider, tenure and applicable fees.</p></details><details><summary>Can I exchange my old mobile?</summary><p>You can enquire about an exchange assessment. Final value is confirmed after checking model, condition, functionality and ownership.</p></details><details><summary>Does Fatafat Sewa deliver outside Kathmandu?</summary><p>Delivery is subject to location coverage and product availability. Confirm delivery details before ordering.</p></details><details><summary>Are these demo specifications final?</summary><p>No. This preview uses placeholders. Verify the exact Nepal-market variant and official specifications before purchase.</p></details></section>
    </div>
  </main>;
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, BadgeCheck, Check, ChevronRight, CreditCard, Gift, Heart, MessageSquare, Minus, Plus, RefreshCw, ShieldCheck, ShoppingBag, Smartphone, Star, Truck, Zap } from "lucide-react";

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
  { products_id: "nothing-3", products_name: "Nothing Phone 3", products_price: 109999, manufacturers_name: "Nothing", variants: [{ label: "16GB / 512GB", price: 109999 }] }
];

const demoContent: Record<string, { description: string; specs: [string,string][]; highlights: string[] }> = {
  "nothing-3a-lite": { description: "A demo product detail listing for Nothing Phone 3a Lite. Review the listed memory configuration, explore payment estimates and contact Fatafat Sewa to confirm the exact Nepal-market model, official specifications, warranty and stock.", specs: [["Model","Nothing Phone 3a Lite (demo listing)"],["RAM / Storage","8GB / 128GB (demo listing)"],["Display","Official specification to be verified"],["Processor","Official specification to be verified"],["Rear camera","Official specification to be verified"],["Front camera","Official specification to be verified"],["Battery","Official specification to be verified"],["Charging","Official specification to be verified"],["Software","Confirm current version"],["Warranty","Confirm Nepal warranty"]], highlights:["8GB RAM and 128GB storage demo variant","Monthly EMI estimate calculator","Old-phone exchange enquiry","Delivery enquiry across Nepal","Warranty and authenticity checklist","Official specifications pending verification"] },
  "nothing-4b": { description: "A demo product detail listing for Nothing Phone 4b. Review the listed memory configuration, explore payment estimates and contact Fatafat Sewa to confirm the exact Nepal-market model, official specifications, warranty and stock.", specs: [["Model","Nothing Phone 4b (demo listing)"],["RAM / Storage","8GB / 128GB (demo listing)"],["Display","Official specification to be verified"],["Processor","Official specification to be verified"],["Rear camera","Official specification to be verified"],["Front camera","Official specification to be verified"],["Battery","Official specification to be verified"],["Charging","Official specification to be verified"],["Software","Confirm current version"],["Warranty","Confirm Nepal warranty"]], highlights:["8GB RAM and 128GB storage demo variant","Monthly EMI estimate calculator","Old-phone exchange enquiry","Delivery enquiry across Nepal","Warranty and authenticity checklist","Official specifications pending verification"] },
  "nothing-4a": { description: "A demo product detail listing for Nothing Phone 4a. Select a listed memory configuration, compare its price and estimate monthly payments. Contact Fatafat Sewa to confirm official specifications, warranty and current availability.", specs: [["Model","Nothing Phone 4a (demo listing)"],["RAM / Storage","Select a variant above"],["Display","Official specification to be verified"],["Processor","Official specification to be verified"],["Rear camera","Official specification to be verified"],["Front camera","Official specification to be verified"],["Battery","Official specification to be verified"],["Charging","Official specification to be verified"],["Software","Confirm current version"],["Warranty","Confirm Nepal warranty"]], highlights:["Choose from multiple demo memory variants","Price updates with selected variant","Monthly EMI estimate calculator","Old-phone exchange enquiry","Delivery enquiry across Nepal","Official specifications pending verification"] },
  "nothing-4a-pro": { description: "A demo product detail listing for Nothing Phone 4a Pro. Review the listed memory configuration, explore payment estimates and contact Fatafat Sewa to confirm the exact Nepal-market model, official specifications, warranty and stock.", specs: [["Model","Nothing Phone 4a Pro (demo listing)"],["RAM / Storage","12GB / 256GB (demo listing)"],["Display","Official specification to be verified"],["Processor","Official specification to be verified"],["Rear camera","Official specification to be verified"],["Front camera","Official specification to be verified"],["Battery","Official specification to be verified"],["Charging","Official specification to be verified"],["Software","Confirm current version"],["Warranty","Confirm Nepal warranty"]], highlights:["12GB RAM and 256GB storage demo variant","Monthly EMI estimate calculator","Old-phone exchange enquiry","Delivery enquiry across Nepal","Warranty and authenticity checklist","Official specifications pending verification"] },
  "nothing-3": { description: "A demo product detail listing for Nothing Phone 3. Review the listed memory configuration, explore payment estimates and contact Fatafat Sewa to confirm the exact Nepal-market model, official specifications, warranty and stock.", specs: [["Model","Nothing Phone 3 (demo listing)"],["RAM / Storage","16GB / 512GB (demo listing)"],["Display","Official specification to be verified"],["Processor","Official specification to be verified"],["Rear camera","Official specification to be verified"],["Front camera","Official specification to be verified"],["Battery","Official specification to be verified"],["Charging","Official specification to be verified"],["Software","Confirm current version"],["Warranty","Confirm Nepal warranty"]], highlights:["16GB RAM and 512GB storage demo variant","Monthly EMI estimate calculator","Old-phone exchange enquiry","Delivery enquiry across Nepal","Warranty and authenticity checklist","Official specifications pending verification"] }
};

const money = (value: number) => "Rs. " + Math.round(value).toLocaleString("en-IN");
const textValue = (value: unknown) => typeof value === "string" || typeof value === "number" ? String(value) : "";

export default function ProductDetailClient() {
  const params = useParams<{ id: string }>();
  const productId = decodeURIComponent(String(params.id || ""));
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [tenure, setTenure] = useState(9);
  const [downPayment, setDownPayment] = useState(0);
  const [added, setAdded] = useState(false);
  const [saved, setSaved] = useState(false);
  const [variantIndex, setVariantIndex] = useState(productId === "nothing-4a" ? 2 : 0);
  const [reviewName, setReviewName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewNotice, setReviewNotice] = useState("");
  const [exchangeModel, setExchangeModel] = useState("");
  const [exchangeCondition, setExchangeCondition] = useState("Good");
  const [exchangePhone, setExchangePhone] = useState("");
  const [exchangeNotice, setExchangeNotice] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [bundleSelected, setBundleSelected] = useState<string[]>(["demo-earbuds", "demo-charger"]);
  const [demoReviews, setDemoReviews] = useState<{name:string;text:string;rating:number}[]>([]);

  useEffect(() => {
    try {
      const cart = JSON.parse(window.localStorage.getItem("fatafat-cart") || "[]");
      setCartCount(Array.isArray(cart) ? cart.reduce((n, item) => n + Number(item.quantity || 0), 0) : 0);
      const savedReviews = JSON.parse(window.localStorage.getItem("fatafat-demo-reviews") || "[]");
      if (Array.isArray(savedReviews)) setDemoReviews(savedReviews);
    } catch {}
    let active = true;
    fetch("/api/catalog").then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load the product catalogue.");
      if (active) setProducts(Array.isArray(data.products) ? data.products : []);
    }).catch((err) => {
      if (active) setError(err instanceof Error ? err.message : "Product catalogue is unavailable.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const product = useMemo(() => products.find((item) =>
    String(item.products_id || "") === productId ||
    String(item.products_slug || "") === productId ||
    String(item.slug || "") === productId
  ) || fallbackProducts.find((item) => String(item.products_id || "") === productId), [products, productId]);

  const name = textValue(product?.products_name || product?.name) || "Product";
  const variants = product?.variants || [];
  const price = Number(variants[variantIndex]?.price || product?.products_price || product?.price || 0);
  const rawImage = textValue(product?.products_image || product?.image);
  const image = rawImage ? (rawImage.startsWith("http") ? rawImage : (process.env.NEXT_PUBLIC_IMAGE_BASE_URL || "https://fatafatsewa.com/") + rawImage.replace(/^\//, "")) : (productId === "nothing-4a" ? "https://cdn.jiostore.online/v2/jmd-asp/jdprod/wrkr/products/pictures/item/free/original/nothing/494743287/0/iP5WWr4pOU-mcz3JwCc2-NothingPhone4a-494743287-i-1.jpg" : "");
  const demo = demoContent[productId];
  const bankFinanced = price;
  const bankMonthly = tenure > 0 ? bankFinanced / tenure : 0;
  const neofinDownPayment = price * 0.4;
  const neofinFinanced = price * 0.6;
  const neofinMonthly = neofinFinanced / 9;
  const description = textValue(product?.products_description || product?.description).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() || demo?.description || "Product details will be updated when verified catalogue information is available.";
  const specs = demo?.specs || (product ? Object.entries(product).filter(([key, value]) => !["products_id","products_name","name","products_price","price","products_image","image","products_description","description","products_slug","slug"].includes(key) && value !== null && value !== "" && typeof value !== "object" && !key.startsWith("_")).slice(0, 12).map(([k,v]) => [k.replace(/^products_/, "").replace(/_/g," "), textValue(v)] as [string,string]) : []);
  const sku = textValue(product?.products_model || product?.sku || product?.products_id || productId);

  const addCartItems = (items: {id:string;name:string;price:number;image:string;quantity:number}[]) => {
    try {
      const cart = JSON.parse(window.localStorage.getItem("fatafat-cart") || "[]");
      const next = Array.isArray(cart) ? [...cart] : [];
      items.forEach((item) => {
        const found = next.find((entry: {id:string}) => entry.id === item.id);
        if (found) found.quantity = Number(found.quantity || 0) + item.quantity;
        else next.push(item);
      });
      window.localStorage.setItem("fatafat-cart", JSON.stringify(next));
      setCartCount(next.reduce((n, item) => n + Number(item.quantity || 0), 0));
      setAdded(true);
    } catch {
      setAdded(false);
    }
  };

  const addToCart = () => addCartItems([{id:String(product?.products_id || productId),name,price,image,quantity}]);

  const submitExchange = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const request = {productId, productName:name, oldPhone:exchangeModel, condition:exchangeCondition, phone:exchangePhone, createdAt:new Date().toISOString(), demo:true};
    const requests = JSON.parse(window.localStorage.getItem("fatafat-demo-exchange") || "[]");
    window.localStorage.setItem("fatafat-demo-exchange", JSON.stringify([...requests, request]));
    setExchangeNotice("Demo exchange request saved on this device. No pickup or valuation has been booked.");
  };

  const related = [
    {id:"nothing-3a-lite",name:"Nothing Phone 3a Lite",price:54999,image:"/images/nothing-demo-phone.svg",tag:"Nothing"},
    {id:"nothing-4b",name:"Nothing Phone 4b",price:64999,image:"/images/nothing-demo-phone.svg",tag:"Nothing"},
    {id:"nothing-3",name:"Nothing Phone 3",price:109999,image:"/images/nothing-demo-phone.svg",tag:"Nothing"}
  ].filter(item => item.id !== productId);
  const bundle = [
    {id:"demo-earbuds",name:"Wireless Earbuds",price:4999,image:"/images/demo-earbuds.svg"},
    {id:"demo-charger",name:"45W Fast Charger",price:2499,image:"/images/demo-charger.svg"},
    {id:"demo-powerbank",name:"20,000mAh Power Bank",price:3999,image:"/images/demo-powerbank.svg"}
  ];
  const similarBrands = [
    {id:"demo-samsung",name:"Samsung Galaxy A Series",price:42999,image:"/images/demo-smartwatch.svg",brand:"Samsung"},
    {id:"demo-xiaomi",name:"Xiaomi Redmi Note Series",price:36999,image:"/images/demo-powerbank.svg",brand:"Xiaomi"},
    {id:"demo-motorola",name:"Motorola Edge Series",price:52999,image:"/images/demo-earbuds.svg",brand:"Motorola"}
  ];
  const bundleTotal = bundle.filter(item => bundleSelected.includes(item.id)).reduce((sum,item)=>sum+item.price,0) + price;

  const submitReview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = [...demoReviews, {name:reviewName,text:reviewText,rating:reviewRating}];
    setDemoReviews(next);
    window.localStorage.setItem("fatafat-demo-reviews", JSON.stringify(next));
    setReviewName("");
    setReviewText("");
    setReviewNotice("Your demo review has been saved on this device.");
  };

  if (loading) return <main className="shop"><div className="loading">Preparing your product page…</div></main>;
  if (!product) return <main className="shop"><a href="/" className="back"><ArrowLeft size={16}/> Back to shop</a><div className="notfound"><Smartphone size={42}/><h1>Product not found</h1><p>{error || "This product is not available in the preview catalogue."}</p><a href="/brand/nothing-phone-price-in-nepal">Browse Nothing phones</a></div></main>;

  return <main className="shop">
    <style jsx global>{`

      .gift{display:block!important;border:1px solid #ffd9bd!important;background:linear-gradient(135deg,#fff8f1 0%,#fff 72%)!important;padding:15px!important;box-shadow:0 8px 22px #e9772510}
      .gifthead{display:flex;align-items:center;gap:12px}
      .gifthead .gifticon{width:42px;height:42px;border-radius:12px;background:#ffeadb;color:#e96820;display:grid;place-items:center;flex-shrink:0}
      .gifthead b{font-size:12px!important;letter-spacing:.35px;color:#7d3915!important}
      .gifthead small{font-size:9px!important;color:#9b755f!important}
      .giftitems{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:14px}
      .giftitems>div{position:relative;background:#fff;border:1px solid #f2dfd2;border-radius:11px;padding:12px 10px;min-width:0;box-shadow:0 3px 10px #5b33100a}
      .giftitems b{display:block;color:#3b2b22;font-size:10px;line-height:1.35;min-height:27px}
      .giftitems strong{display:inline-flex;margin:8px 0 5px;background:#e8f8ee;color:#16804a;border-radius:5px;padding:4px 9px;font-size:9px;letter-spacing:.5px}
      .giftitems small{display:block;color:#8c7a70;font-size:9px}
      .giftitems>div:before{content:"GIFT";position:absolute;right:7px;top:7px;font-size:7px;letter-spacing:.6px;color:#e56b2a;font-weight:900}
      .quick{background:linear-gradient(180deg,#fff,#fbfcfe)}
      .qspec{border:1px solid #edf0f4;background:#f9fafc}
      .details{box-shadow:0 12px 36px #17223b08}
      .visual{box-shadow:0 12px 36px #17223b08}
      .pricebox{box-shadow:inset 3px 0 #f36b21}
      .primary{transition:transform .18s ease,box-shadow .18s ease}
      .primary:hover{transform:translateY(-1px);box-shadow:0 10px 22px #f36b2140}
      .actioncard{box-shadow:0 8px 24px #17223b06;transition:transform .18s ease,box-shadow .18s ease}
      .actioncard:hover{transform:translateY(-2px);box-shadow:0 14px 30px #17223b0d}
      @media(max-width:600px){.giftitems{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.giftitems>div{padding:10px 7px}.giftitems b{font-size:9px}.giftitems small{font-size:8px}.giftitems strong{font-size:8px;padding:4px 6px}}
\n      .shop{--ink:#111827;--muted:#687386;--orange:#f36b21;--line:#e8ebf0;min-height:100vh;background:#f7f8fa;color:var(--ink);font-family:Arial, sans-serif;padding-bottom:90px}
      .promo{background:#111b32;color:#f6f7fb;text-align:center;padding:9px 12px;font-size:11px;letter-spacing:.15px}
      .head{height:64px;background:#fff;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:28px;padding:0 max(calc((100% - 1440px)/2),3%)}
      .logo{font-weight:900;font-size:22px;letter-spacing:-1px;color:#111b32;text-decoration:none;min-width:210px}.logo em{font-style:normal;color:var(--orange)}.logo small{display:block;font-size:9px;letter-spacing:0;color:#657087;font-weight:600}
      .searchbox{height:40px;border:1px solid #dfe4eb;border-radius:10px;display:flex;align-items:center;justify-content:space-between;padding-left:15px;color:#8a94a4;font-size:11px;flex:1;max-width:560px}.searchbox span{height:40px;width:48px;background:var(--orange);color:#fff;border-radius:0 9px 9px 0;display:grid;place-items:center}.headtools{display:flex;align-items:center;gap:20px;color:#29364e;font-size:10px}.headtools span{display:flex;align-items:center;gap:6px}.shopnav{height:44px;background:#fff;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:center;gap:28px;font-size:10px;font-weight:700;color:#26334b}.shopnav a{color:inherit;text-decoration:none}.shopnav a:first-child{background:var(--orange);color:#fff;padding:12px 18px;border-radius:7px}
      .wrap{max-width:1240px;margin:auto;padding:22px 22px 70px}
      .crumb{font-size:11px;color:#929baa;margin:0 0 20px}.crumb a{color:#69758a;text-decoration:none}
      .product{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;align-items:start}
      .visual{position:relative;top:0;background:linear-gradient(145deg,#fff,#eef1f5);border:1px solid var(--line);border-radius:18px;min-height:540px;display:grid;place-items:center;overflow:hidden;padding-left:68px}.gallerythumbs{position:absolute;left:12px;top:55px;bottom:55px;display:flex;flex-direction:column;gap:9px;z-index:2}.thumb{width:48px;height:58px;border:1px solid #dfe4eb;border-radius:9px;background:#fff;display:grid;place-items:center;overflow:hidden;color:#59667b;font-size:8px}.thumb img{width:100%;height:100%;object-fit:contain;padding:3px}.thumb.active{border:2px solid var(--orange)}.watchvideo{position:absolute;bottom:14px;left:85px;background:#fff;border:1px solid #e2e6ed;border-radius:22px;padding:8px 12px;font-size:9px;display:flex;gap:6px;align-items:center}
      .visual img{width:100%;height:510px;object-fit:contain;padding:24px}
      .visual .demoimg{width:min(76%,430px);height:500px;object-fit:contain}
      .demo-tag{position:absolute;left:18px;top:18px;background:#fff;border:1px solid #e8ebf0;border-radius:30px;padding:8px 12px;color:#9a4b1c;font-size:9px;font-weight:800;letter-spacing:.5px}
      .wish{position:absolute;right:18px;top:18px;width:42px;height:42px;border:1px solid var(--line);background:#fff;border-radius:50%;display:grid;place-items:center;color:#647084;cursor:pointer}.wish.on{color:#ed4f63}
      .gallery-note{position:absolute;bottom:14px;left:12px;right:12px;text-align:center;color:#929baa;font-size:9px}
      .details{background:#fff;border:0;border-radius:14px;padding:8px 4px;box-shadow:none}
      .brandline{display:flex;align-items:center;gap:8px;color:var(--orange);font-size:10px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase}
      .details h1{font-size:34px;line-height:1.12;letter-spacing:-1.3px;margin:13px 0 9px;color:#111b32}
      .ratingline{display:flex;align-items:center;gap:8px;font-size:11px;color:#788397}.stars{color:#f5a623;display:flex;gap:2px}.sku{margin-left:auto;color:#8b95a5;font-size:10px}
      .short{font-size:12px;line-height:1.7;color:#707b8e;margin:17px 0}
      .pricebox{background:#fff8f3;border:1px solid #ffeadc;border-radius:13px;padding:15px 17px;margin:17px 0}
      .price{font-size:30px;font-weight:900;color:#e95e17;letter-spacing:-.7px}.pricehint{font-size:10px;color:#9b6a4b;margin-top:4px}
      .variant-title{font-size:11px;font-weight:800;margin:18px 0 9px}.variants{display:flex;gap:8px;flex-wrap:wrap}.variant{padding:10px 12px;border:1px solid #e0e5ec;background:#fff;border-radius:9px;color:#4c586d;font-size:10px;cursor:pointer}.variant.active{border:1.5px solid var(--orange);background:#fff7f1;color:#bd4b12;font-weight:800}
      .gift{display:block}.gifthead{display:flex;align-items:center;gap:12px}.giftitems{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:12px}.giftitems>div{background:#fff;border:1px solid #f5dfcf;border-radius:9px;padding:10px 8px;min-width:0}.giftitems b{display:block;color:#70401f;font-size:10px}.giftitems strong{display:inline-block;margin:7px 0 4px;background:#e8f8ee;color:#18804b;border-radius:5px;padding:3px 7px;font-size:9px}.giftitems small{display:block;color:#9d755c;font-size:8px}@media(max-width:600px){.giftitems{grid-template-columns:1fr 1fr}.giftitems>div:last-child{grid-column:1/-1}}.gift{display:flex;align-items:center;gap:12px;border:1px dashed #f3b27e;background:#fffaf5;border-radius:12px;padding:13px;margin:18px 0}.gifticon{width:39px;height:39px;border-radius:10px;background:#ffeadb;color:#ed6a21;display:grid;place-items:center;flex-shrink:0}.gift b{font-size:11px;color:#874115;display:block}.gift small{font-size:9px;color:#9d755c;line-height:1.5}
      .buyrow{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:16px}.primary,.secondary{height:48px;border-radius:10px;display:flex;align-items:center;justify-content:center;gap:8px;font-size:12px;font-weight:800;cursor:pointer;text-decoration:none}.primary{border:0;background:var(--orange);color:white;box-shadow:0 7px 16px #f36b2133}.secondary{border:0;color:#fff;background:#075eea}.apply-emi{box-shadow:0 7px 16px #075eea22}
      .added{background:#edfaf2;color:#21734b;border-radius:8px;padding:10px;margin-top:10px;font-size:11px}
      .assurances{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:18px}.assurance{display:flex;gap:7px;align-items:center;padding:10px 8px;border:1px solid #edf0f4;border-radius:10px;color:var(--orange)}.assurance b{display:block;color:#334057;font-size:9px}.assurance small{display:block;color:#929baa;font-size:8px;margin-top:3px}
      .quick{margin-top:16px;border:1px solid var(--line);border-radius:14px;padding:17px}.sectionhead{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}.sectionhead h2{font-size:17px;margin:0;color:#111b32}.sectionhead a{font-size:10px;color:var(--orange);text-decoration:none;font-weight:700}
      .quickgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.qspec{background:#f7f8fa;border-radius:9px;padding:12px 8px;min-width:0}.qspec small{display:block;color:#8a95a6;font-size:9px;margin-bottom:6px}.qspec b{font-size:10px;color:#344057;overflow-wrap:anywhere}
      .promoactions{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:15px 0 4px}.actioncard{background:#fff;border:1px solid var(--line);border-radius:14px;padding:13px;display:flex;gap:10px;align-items:flex-start;min-width:0}.actionicon{width:36px;height:36px;flex-shrink:0;border-radius:10px;background:#fff0e7;color:var(--orange);display:grid;place-items:center}.actionicon svg{width:18px;height:18px}.actioncard h3{margin:1px 0 5px;font-size:12px;color:#17223b}.actioncard p{margin:0 0 7px;color:#778296;font-size:9px;line-height:1.5}.actioncard a{font-size:9px;font-weight:800;color:var(--orange);text-decoration:none}.emi-card{border-color:#ffd8c2;background:linear-gradient(135deg,#fff8f3,#fff)}.exchange-card{border-color:#dce8f6;background:linear-gradient(135deg,#f5f9ff,#fff)}.exchange-card .actionicon{background:#e8f1ff;color:#2866b2}
      
      .sidepromo{display:grid;gap:12px}.giftpanel{border:1px solid #ffd9e2!important;border-radius:15px!important;background:linear-gradient(145deg,#fff3f7,#fff)!important;padding:14px!important;margin:0!important}.giftpanel .gifthead strong{display:block;color:#b81239;font-size:23px;margin:3px 0}.giftpanel .gifthead b{font-size:13px!important;color:#a20e32!important}.giftpanel .gifticon{background:#ffe2ea;color:#d51e4c}.giftpanel .giftitems{grid-template-columns:1fr;margin-top:10px}.giftpanel .giftitems>div{display:grid;grid-template-columns:1fr auto;align-items:center;padding:10px;border-radius:10px}.giftpanel .giftitems b{font-size:10px;min-height:0}.giftpanel .giftitems small{grid-column:1;color:#8a6b74}.giftpanel .giftitems strong{grid-column:2;grid-row:1/3;align-self:center}.giftpanel .giftitems>div:before{display:none}.trustpanel{background:#f6f9ff;border:1px solid #dce7ff;border-radius:15px;padding:15px}.trustpanel h3{font-size:12px;display:flex;align-items:center;gap:8px;margin:0 0 15px}.trustpanel p{display:flex;align-items:center;gap:10px;font-size:10px;margin:13px 0;color:#273b60}.trustpanel p svg{width:17px;height:17px;color:#075eea}.specstrip{display:grid;grid-template-columns:repeat(5,1fr);gap:0;background:#fff8f3;border:1px solid #ffeadf;border-radius:13px;margin:16px 0;padding:12px}.specstrip>div{display:flex;align-items:center;gap:9px;padding:0 12px;border-right:1px solid #e4d9d4;min-width:0}.specstrip>div:last-child{border:0}.specstrip svg{color:var(--orange);width:22px;height:22px;flex-shrink:0}.specstrip b,.specstrip small{display:block;font-size:9px}.specstrip small{color:#788397;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.producttabs{display:flex;gap:34px;background:#fff;border-bottom:1px solid var(--line);padding:14px 18px;margin:0 0 14px;border-radius:12px}.producttabs a{font-size:11px;font-weight:700;color:#344057;text-decoration:none}.producttabs a:first-child{color:var(--orange);border-bottom:2px solid var(--orange);padding-bottom:5px}
      .emi{margin-top:24px;background:#111b32;color:#fff;border-radius:18px;padding:25px;display:grid;grid-template-columns:1fr 1fr;gap:26px;align-items:center}
      .emi-options{display:block!important}.emi-intro{max-width:720px;margin-bottom:18px}.emi-option-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.emi-option{min-width:0;border:1px solid #34435d;border-radius:14px;padding:18px;background:#17243b}.emi-option h3{font-size:17px;margin:12px 0 7px;color:#fff}.emi-option>p{font-size:11px;color:#c4ccda;line-height:1.6;min-height:36px}.emi-option-head{display:flex;align-items:center;justify-content:space-between;color:#ffad7a;font-size:9px;font-weight:900;letter-spacing:1px}.neofin-option{background:#182b43;border-color:#2c526e}.neofin-option .emi-option-head{color:#a8dcff}.neofin-points{list-style:none;padding:0;margin:18px 0;display:grid;gap:11px}.neofin-points li{display:flex;gap:8px;font-size:10px;line-height:1.5;color:#e2eaf3}.neofin-points svg{flex:0 0 auto;color:#70c6a0}.neofin-quote{display:grid;gap:5px;padding:15px;background:#203d57;border:1px solid #345b78;border-radius:11px;margin-top:18px}.neofin-quote small,.neofin-quote span{font-size:9px;color:#b9cfe0}.neofin-quote strong{font-size:20px;color:#fff}.neofin-apply{display:flex;align-items:center;justify-content:center;gap:7px;margin-top:12px;padding:12px;border-radius:9px;background:#1682c4;color:#fff;text-decoration:none;font-size:11px;font-weight:800}.eyebrow{font-size:9px;color:#ffad7a;font-weight:800;letter-spacing:1.4px}.emi h2{font-size:22px;margin:9px 0}.emi p{font-size:11px;color:#c4ccda;line-height:1.7;margin:0}.field{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:11px;margin:12px 0;color:#e2e7ef}.field select{background:#26324a;border:1px solid #46516a;border-radius:8px;padding:9px;color:white}.range{width:100%;accent-color:#ff8a4c}.result{background:#26324a;border:1px solid #46516a;border-radius:12px;padding:16px;margin-top:14px}.result small{font-size:9px;color:#c4ccda}.result strong{display:block;font-size:27px;margin:5px 0;color:#fff}.disclaimer{font-size:9px;color:#aab4c4;line-height:1.6;margin-top:10px}
      .bank-partners{margin:14px 0;padding:12px;background:#202f48;border:1px solid #3b4d68;border-radius:12px}.bank-partners-title{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px;color:#fff;font-size:11px}.bank-partners-title small{font-size:8px;font-weight:800;letter-spacing:.7px;color:#ffb17f;background:#3a3440;padding:4px 6px;border-radius:5px}.bank-partner-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.bank-chip{display:flex;align-items:center;gap:7px;min-width:0;min-height:34px;padding:5px 7px;background:#fff;border:1px solid #e5eaf1;border-radius:7px;color:#25344b}.bank-chip i{display:grid;place-items:center;flex:0 0 23px;width:23px;height:23px;border-radius:5px;background:#eef3f9;color:#18365b;font-size:8px;font-style:normal;font-weight:900;letter-spacing:-.3px}.bank-chip b{font-size:8px;line-height:1.2;overflow-wrap:anywhere}.bank-note{display:block;margin-top:8px;font-size:8px;line-height:1.45;color:#bdc9d9}
      @media(min-width:900px){.bank-partner-list{grid-template-columns:repeat(3,minmax(0,1fr))}}
      @media(max-width:600px){.bank-partners{padding:9px;margin:10px 0}.bank-partner-list{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.bank-chip{min-height:32px;padding:4px 5px;gap:5px}.bank-chip i{flex-basis:21px;width:21px;height:21px;font-size:7px}.bank-chip b{font-size:7px}.result{padding:13px}.result small{display:block;font-size:9px;line-height:1.5}.result strong{font-size:27px;line-height:1.2}}
      .below{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:24px}.panel{background:#fff;border:1px solid var(--line);border-radius:16px;padding:22px}.panel h2{font-size:18px;color:#111b32;margin:0 0 14px}.desc{font-size:12px;line-height:1.8;color:#6d788b}.speclist{display:grid;grid-template-columns:1fr 1fr;gap:0 18px}.speclist div{border-bottom:1px solid #edf0f4;padding:11px 0}.speclist small{display:block;font-size:9px;color:#8e98a7;text-transform:capitalize;margin-bottom:5px}.speclist b{font-size:10px;color:#344057}
      .reviews{margin-top:24px}.reviewintro{display:flex;align-items:center;gap:12px;background:#f8f9fb;padding:14px;border-radius:12px;margin-bottom:15px}.reviewintro strong{font-size:24px;color:#111b32}.reviewintro span{font-size:10px;color:#7d8899}.reviewform{display:grid;gap:10px;margin-top:15px}.reviewform input,.reviewform textarea{width:100%;border:1px solid #e2e7ee;border-radius:9px;padding:12px;font:inherit;font-size:11px}.reviewform textarea{min-height:90px;resize:vertical}.ratingpick{display:flex;gap:5px;color:#f5a623}.ratingpick button{border:0;background:none;color:inherit;padding:2px;cursor:pointer}.notice{background:#fff7ef;color:#92501f;border-radius:8px;padding:10px;font-size:10px;line-height:1.5}
      .faq{margin-top:24px}.faq details{border-top:1px solid #edf0f4;padding:14px 0}.faq summary{font-size:12px;font-weight:800;cursor:pointer;color:#26344d}.faq details p{font-size:11px;line-height:1.7;color:#6f7b8e}
      .mobilebar{display:none}.loading,.notfound{max-width:680px;margin:100px auto;text-align:center;padding:25px;color:#687386}.notfound h1{color:#111b32}
      @media(max-width:1100px){.product{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.sidepromo{grid-column:1/-1;grid-template-columns:1fr 1fr}.giftpanel .giftitems{grid-template-columns:repeat(3,1fr)}.giftpanel .giftitems>div{display:block}.giftpanel .giftitems strong{display:inline-flex}.giftpanel .giftitems small{display:block}}
      @media(max-width:900px){.product{grid-template-columns:1fr 1fr;gap:16px}.sidepromo{grid-column:1/-1}.visual{position:relative;top:auto;min-height:450px}.visual img,.visual .demoimg{height:420px}.details{padding:22px}.promoactions{grid-template-columns:1fr 1fr}}
      @media(max-width:600px){.head{height:58px;padding:0 12px;gap:8px}.logo{min-width:0;font-size:18px}.logo small{font-size:8px}.searchbox{display:none}.headtools{gap:12px}.headtools span{font-size:0}.headtools svg{width:20px;height:20px}.shopnav{display:none}.product{grid-template-columns:1fr;gap:8px}.visual{min-height:340px;padding-left:48px}.gallerythumbs{left:7px;top:48px;gap:6px}.thumb{width:38px;height:48px}.visual img,.visual .demoimg{height:310px}.details{padding:8px 2px}.sidepromo{grid-template-columns:1fr;grid-column:auto}.trustpanel{display:none}.giftpanel .giftitems{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.giftpanel .giftitems>div{padding:8px 6px}.giftpanel .giftitems b{font-size:8px}.giftpanel .giftitems small{font-size:7px}.giftpanel .giftitems strong{font-size:7px;padding:3px 5px}.specstrip{grid-template-columns:repeat(4,1fr);overflow:hidden;padding:8px 3px}.specstrip>div{padding:0 5px;gap:4px}.specstrip>div:nth-child(5){display:none}.specstrip svg{width:17px;height:17px}.specstrip b,.specstrip small{font-size:7px}.producttabs{overflow-x:auto;gap:22px;padding:12px 10px;white-space:nowrap}.producttabs a{font-size:10px}.promoactions{grid-template-columns:1fr 1fr;gap:7px;margin:12px 0}.promoactions .actioncard{padding:10px 8px;gap:7px}.promoactions .actionicon{width:30px;height:30px}.promoactions h3{font-size:10px}.promoactions p{font-size:8px}.promoactions a{font-size:8px}.shop{padding-bottom:100px}.promo{font-size:9px}.head{height:56px;padding:0 15px}.logo{font-size:20px}.wrap{padding:14px 12px 45px}.crumb{margin-bottom:12px}.product{gap:12px}.visual{min-height:335px;border-radius:15px}.visual img,.visual .demoimg{height:310px;padding:14px}.demo-tag{top:10px;left:10px;font-size:8px;padding:6px 9px}.wish{top:10px;right:10px;width:36px;height:36px}.gallery-note{font-size:8px}.details{border-radius:15px;padding:17px}.details h1{font-size:26px;margin:9px 0}.sku{font-size:8px}.short{font-size:11px;margin:12px 0}.price{font-size:26px}.pricebox{padding:12px}.gift{margin:13px 0;padding:10px}.buyrow{gap:7px}.primary,.secondary{height:45px;font-size:11px}.assurances{gap:5px}.assurance{padding:8px 5px;gap:4px}.assurance svg{width:15px}.assurance b{font-size:8px}.assurance small{font-size:7px}.quick{padding:13px;margin-top:12px}.quickgrid{grid-template-columns:1fr 1fr}.qspec{padding:10px}.promoactions{grid-template-columns:1fr 1fr;gap:7px;margin-top:10px}.promoactions .actioncard{padding:9px 7px;gap:6px}.promoactions .actionicon{width:28px;height:28px}.promoactions h3{font-size:9px}.promoactions p{font-size:7px}.promoactions a{font-size:7px}.actioncard{padding:15px}.emi{grid-template-columns:1fr;gap:14px;padding:18px;margin-top:14px;border-radius:15px}.emi h2{font-size:19px}.below{grid-template-columns:1fr;gap:12px;margin-top:14px}.panel{padding:16px}.panel h2{font-size:16px}.speclist{grid-template-columns:1fr 1fr;gap:0 12px}.reviews{margin-top:14px}.mobilebar{position:fixed;z-index:40;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:space-between;gap:6px;background:#fff;border-top:1px solid var(--line);padding:8px 9px calc(8px + env(safe-area-inset-bottom));box-shadow:0 -8px 24px #101b3514}.mobilebar small{display:block;color:#8994a5;font-size:7px}.mobilebar b{font-size:13px;color:#e95e17}.mobilebar button,.mobilebar a{border:0;border-radius:9px;padding:12px 10px;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:5px;flex:1;text-decoration:none}.stickycart{background:var(--orange);color:#fff}.stickyemi{background:#075eea;color:#fff}.faq{margin-top:14px}}
      /* Swipeable product rails: exactly two cards visible on mobile */
      .bundle-grid,.demo-grid{display:flex!important;flex-wrap:nowrap!important;gap:12px!important;overflow-x:auto!important;overflow-y:hidden!important;scroll-snap-type:x mandatory!important;scroll-padding:2px!important;padding:3px 2px 12px!important;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#c8d2df transparent}
      .bundle-grid>.demo-card,.demo-grid>.demo-card{flex:0 0 calc((100% - 24px)/3)!important;min-width:0!important;scroll-snap-align:start!important}
      .bundle-grid>.demo-card img,.demo-grid>.demo-card img{height:132px!important;object-fit:contain!important}
      @media(max-width:700px){
        .bundle-grid,.demo-grid{gap:9px!important;padding:2px 1px 10px!important}
        .bundle-grid>.demo-card,.demo-grid>.demo-card{flex:0 0 calc((100% - 9px)/2)!important;width:calc((100% - 9px)/2)!important}
        .bundle-grid>.demo-card img,.demo-grid>.demo-card img{height:108px!important;border-radius:8px!important}
        .bundle-grid>.demo-card b,.demo-grid>.demo-card b{font-size:10px!important;line-height:1.35!important}
        .bundle-grid>.demo-card strong,.demo-grid>.demo-card strong{font-size:12px!important}
      }
      /* Mobile layout repair based on the supplied device screenshot */
      @media(max-width:700px){
        .quickgrid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}
        .qspec{padding:10px!important;min-height:88px!important;overflow:hidden!important}
        .qspec small{font-size:9px!important;line-height:1.3!important}
        .qspec b{display:-webkit-box!important;-webkit-line-clamp:2!important;-webkit-box-orient:vertical!important;overflow:hidden!important;overflow-wrap:anywhere!important;word-break:normal!important;font-size:10px!important;line-height:1.45!important}
        .giftpanel{padding:12px!important;border-color:#f2d8c9!important;background:#fffaf7!important}
        .giftpanel .gifthead{align-items:center!important;gap:10px!important}
        .giftpanel .gifthead strong{font-size:21px!important;color:#f36b21!important}
        .giftpanel .gifthead b{font-size:12px!important;color:#18243a!important}
        .giftpanel .gifthead small{font-size:8px!important;color:#7a8494!important}
        .giftpanel .gifticon{width:42px!important;height:42px!important;flex-shrink:0!important;background:#fff0e7!important;color:#f36b21!important}
        .giftpanel .giftitems{display:flex!important;flex-wrap:nowrap!important;gap:8px!important;overflow-x:auto!important;overflow-y:hidden!important;scroll-snap-type:x mandatory!important;padding:2px 1px 8px!important;margin-top:10px!important}
        .giftpanel .giftitems>div{display:flex!important;flex:0 0 calc((100% - 8px)/2)!important;min-width:0!important;min-height:78px!important;flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;gap:4px!important;padding:10px!important;border:1px solid #e8eaf0!important;border-radius:11px!important;background:#fff!important;box-shadow:0 2px 8px #18243a08!important;scroll-snap-align:start!important}
        .giftpanel .giftitems b{font-size:10px!important;line-height:1.3!important;color:#26344b!important}
        .giftpanel .giftitems small{font-size:8px!important;color:#778195!important}
        .giftpanel .giftitems strong{position:static!important;display:inline-flex!important;align-self:flex-start!important;margin-top:2px!important;padding:3px 7px!important;border-radius:5px!important;background:#edf7f1!important;color:#16834b!important;font-size:8px!important}
        .specstrip{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:0!important;padding:7px!important;overflow:hidden!important;background:#fffaf6!important}
        .specstrip>div{min-width:0!important;overflow:hidden!important;padding:9px 7px!important;gap:7px!important;border-right:1px solid #eee4de!important;border-bottom:1px solid #eee4de!important}
        .specstrip>div:nth-child(2n){border-right:0!important}
        .specstrip>div:nth-last-child(-n+2){border-bottom:0!important}
        .specstrip>div:nth-child(5){display:none!important}
        .specstrip svg{width:18px!important;height:18px!important;flex:0 0 18px!important}
        .specstrip b{font-size:9px!important;line-height:1.25!important}
        .specstrip small{font-size:8px!important;line-height:1.25!important;white-space:normal!important;display:-webkit-box!important;-webkit-line-clamp:2!important;-webkit-box-orient:vertical!important;overflow:hidden!important;overflow-wrap:anywhere!important}
        .producttabs{display:flex!important;gap:22px!important;overflow-x:auto!important;overflow-y:hidden!important;white-space:nowrap!important;scrollbar-width:none!important;padding:12px 10px!important}
        .producttabs::-webkit-scrollbar{display:none!important}
        .producttabs a{flex:0 0 auto!important;font-size:10px!important}
        .emi{margin-top:12px!important;padding:18px!important;gap:14px!important}
      }
      /* Fatafat Sewa product experience — clean orange/blue commerce system */
      .shop{background:#fff!important;color:#172033!important;font-family:Inter,Arial,sans-serif!important;--orange:#f36b21;--blue:#1557a6}
      .promo{display:none!important}
      .head{height:76px!important;max-width:1440px!important;margin:auto!important;padding:0 28px!important;gap:22px!important}
      .logo{min-width:220px!important;font-size:25px!important;color:#1557a6!important}
      .logo em{color:#f36b21!important}
      .logo small{color:#667085!important;font-size:10px!important}
      .searchbox{max-width:none!important;height:44px!important;border-radius:24px!important;background:#f8fafc!important;font-size:13px!important}
      .searchbox span{height:44px!important;width:52px!important;border-radius:0 24px 24px 0!important;background:#1557a6!important}
      .headtools{gap:22px!important;font-size:11px!important}
      .shopnav{height:46px!important;gap:30px!important;font-size:11px!important}
      .shopnav a:first-child{background:#1557a6!important;border-radius:6px!important}
      .wrap{max-width:1320px!important;padding:20px 26px 110px!important}
      .crumb{font-size:11px!important;margin-bottom:18px!important}
      .product{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:28px!important;align-items:start!important}
      .visual{height:550px!important;min-height:550px!important;border:1px solid #e9edf3!important;border-radius:16px!important;background:#f7f9fc!important;padding:56px 18px 18px!important;box-shadow:none!important}
      .visual>img{height:455px!important;width:100%!important;object-fit:contain!important;padding:8px!important}
      .gallerythumbs{left:14px!important;top:auto!important;bottom:14px!important;right:14px!important;height:54px!important;display:flex!important;flex-direction:row!important;justify-content:center!important;gap:10px!important}
      .thumb{width:52px!important;height:52px!important;border-radius:9px!important}
      .demo-tag{left:16px!important;top:14px!important;background:#eaf2ff!important;color:#1557a6!important;border:0!important;border-radius:5px!important}
      .wish{right:15px!important;top:13px!important}
      .watchvideo{display:none!important}
      .details{background:#fff!important;border:1px solid #e9edf3!important;border-radius:16px!important;padding:22px!important;box-shadow:0 5px 20px #16243a08!important}
      .brandline{font-size:10px!important;color:#1557a6!important;letter-spacing:1px!important}
      .details h1{font-size:30px!important;line-height:1.18!important;margin:10px 0!important}
      .ratingline{font-size:11px!important}
      .short{font-size:12px!important;line-height:1.65!important;margin:13px 0!important}
      .pricebox{background:#fff8f3!important;border:1px solid #ffe0ce!important;border-left:4px solid #f36b21!important;border-radius:10px!important;padding:15px 17px!important;margin:13px 0!important;box-shadow:none!important}
      .price{font-size:32px!important;color:#f36b21!important}
      .pricehint{font-size:10px!important;color:#758094!important}
      .promoactions{gap:10px!important;margin:14px 0!important}
      .actioncard{border-radius:11px!important;min-height:92px!important;padding:12px!important;box-shadow:none!important}
      .emi-card{background:#edf4ff!important;border-color:#dbe8fb!important}
      .exchange-card{background:#fff5ee!important;border-color:#ffe1d1!important}
      .actionicon{border-radius:9px!important;background:#fff!important;color:#1557a6!important}
      .exchange-card .actionicon{color:#f36b21!important}
      .actioncard h3{font-size:12px!important}
      .actioncard p{font-size:9px!important}
      .actioncard a{font-size:9px!important;color:#1557a6!important}
      .variant-title{font-size:12px!important;margin:14px 0 8px!important}
      .variant{font-size:11px!important;padding:10px 14px!important}
      .variant.active{background:#fff4ed!important;border-color:#f36b21!important;color:#c65315!important}
      .buyrow{margin-top:15px!important;gap:10px!important}
      .primary,.secondary{height:48px!important;border-radius:8px!important;font-size:12px!important}
      .primary{background:#f36b21!important;box-shadow:none!important}
      .secondary,.apply-emi{background:#1557a6!important;color:#fff!important}
      .assurances{margin-top:15px!important}
      .assurance{justify-content:center!important;background:#f8fafc!important;border-color:#edf0f4!important;color:#f36b21!important}
      .quick{margin-top:14px!important;padding:14px!important;border-radius:11px!important}
      .quickgrid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
      .qspec{padding:11px!important}
      .sidepromo{grid-column:1/-1!important;display:grid!important;grid-template-columns:minmax(0,1.25fr) minmax(0,.75fr)!important;gap:14px!important;margin-top:0!important}
      .giftpanel{border:1px solid #ffe0d1!important;border-radius:14px!important;background:#fff9f5!important;padding:15px!important}
      .giftpanel .gifthead strong{font-size:24px!important;color:#f36b21!important}
      .giftpanel .gifthead b{font-size:13px!important;color:#172033!important}
      .giftpanel .gifthead small{font-size:9px!important;color:#758094!important}
      .giftpanel .gifticon{background:#ffede2!important;color:#f36b21!important}
      .giftpanel .giftitems{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:9px!important}
      .giftpanel .giftitems>div{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:4px!important;background:#fff!important;border:1px solid #edf0f4!important;border-radius:10px!important;padding:9px!important}
      .giftpanel .giftitems img{width:100%!important;height:78px!important;object-fit:contain!important;background:#f8fafc!important;border-radius:7px!important}
      .giftpanel .giftitems b{font-size:10px!important;color:#243148!important}
      .giftpanel .giftitems small{font-size:8px!important;color:#7b8494!important}
      .giftpanel .giftitems strong{display:inline-flex!important;margin:2px 0 0!important;background:#eaf7ef!important;color:#16834b!important}
      .trustpanel{background:#f5f8fd!important;border:1px solid #e0e9f7!important;border-radius:14px!important;padding:16px!important}
      .trustpanel h3{font-size:13px!important}
      .trustpanel p{font-size:10px!important}
      .trustpanel p svg{color:#1557a6!important}
      .specstrip{grid-template-columns:repeat(5,minmax(0,1fr))!important;background:#fff8f3!important;border-color:#ffe7da!important;border-radius:12px!important;margin:17px 0!important}
      .specstrip>div{padding:8px 10px!important}
      .specstrip svg{color:#f36b21!important}
      .specstrip b{font-size:10px!important}
      .specstrip small{font-size:9px!important}
      .producttabs{display:flex!important;gap:30px!important;overflow-x:auto!important;white-space:nowrap!important;padding:14px 16px!important;border-radius:0!important;border-bottom:1px solid #e9edf3!important}
      .producttabs a{font-size:11px!important;flex:0 0 auto!important}
      .emi{margin-top:18px!important;background:#111d35!important;border-radius:14px!important;padding:25px!important}
      .below{grid-template-columns:1.15fr .85fr!important;gap:14px!important;margin-top:18px!important}
      .panel{border-radius:13px!important;padding:18px!important}
      .demo-section{margin-top:18px!important}
      .demo-grid{display:flex!important;flex-wrap:nowrap!important;gap:12px!important;overflow-x:auto!important;scroll-snap-type:x mandatory!important;padding:4px 2px 12px!important}
      .demo-grid>.demo-card{flex:0 0 calc((100% - 12px)/2)!important;min-width:0!important;scroll-snap-align:start!important}
      .demo-card{border:1px solid #e8edf4!important;border-radius:11px!important;padding:10px!important}
      .demo-card img{height:120px!important;background:#f7f9fc!important;border-radius:8px!important}
      .demo-card b{font-size:11px!important}
      .demo-card strong{color:#f36b21!important;font-size:13px!important}
      .demo-add{background:#f36b21!important}
      .bundle-footer{display:flex!important;align-items:center!important;justify-content:space-between!important}
      .bundle-footer .primary{width:auto!important;padding:0 18px!important}
      .mobilebar{display:none!important}
      @media(max-width:767px){
        .head{height:62px!important;padding:0 14px!important;gap:8px!important}
        .logo{min-width:0!important;font-size:19px!important}
        .logo small{font-size:8px!important}
        .searchbox{display:none!important}
        .headtools{gap:11px!important}
        .headtools span{font-size:0!important}
        .headtools svg{width:19px!important;height:19px!important}
        .shopnav{display:none!important}
        .wrap{width:100%!important;max-width:100%!important;padding:12px 13px 110px!important}
        .crumb{font-size:9px!important;margin:0 0 11px!important}
        .product{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:10px!important}
        .visual{width:100%!important;height:355px!important;min-height:355px!important;padding:45px 10px 65px!important;border-radius:13px!important}
        .visual>img{height:245px!important;padding:5px!important}
        .gallerythumbs{left:10px!important;right:10px!important;bottom:8px!important;top:auto!important;height:46px!important;flex-direction:row!important;justify-content:center!important}
        .thumb{width:43px!important;height:43px!important}
        .demo-tag{left:10px!important;top:9px!important;font-size:8px!important;padding:6px 8px!important}
        .wish{right:9px!important;top:8px!important;width:34px!important;height:34px!important}
        .details{width:100%!important;min-width:0!important;padding:14px!important;border-radius:13px!important}
        .details h1{font-size:23px!important;line-height:1.2!important;margin:7px 0!important}
        .short{font-size:10px!important;margin:9px 0!important}
        .price{font-size:27px!important}
        .pricebox{padding:12px!important;margin:10px 0!important}
        .promoactions{grid-template-columns:1fr 1fr!important;gap:7px!important;margin:10px 0!important}
        .actioncard{min-height:94px!important;padding:9px!important;gap:6px!important}
        .actionicon{width:29px!important;height:29px!important}
        .actioncard h3{font-size:10px!important}
        .actioncard p{font-size:8px!important;line-height:1.4!important}
        .actioncard a{font-size:8px!important}
        .variant-title{margin:11px 0 7px!important}
        .variant{font-size:9px!important;padding:8px 10px!important}
        .buyrow{display:grid!important;grid-template-columns:1fr 1fr!important}
        .primary,.secondary{height:43px!important;font-size:10px!important}
        .assurances{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:5px!important}
        .assurance{padding:7px 4px!important;gap:4px!important}
        .assurance b{font-size:8px!important}
        .assurance small{font-size:7px!important}
        .quick{padding:10px!important}
        .quickgrid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important}
        .qspec{min-height:75px!important;padding:8px!important}
        .qspec b{font-size:9px!important;line-height:1.4!important;overflow-wrap:anywhere!important}
        .sidepromo{grid-column:auto!important;grid-template-columns:minmax(0,1fr)!important;gap:9px!important}
        .giftpanel{padding:11px!important}
        .giftpanel .gifthead strong{font-size:21px!important}
        .giftpanel .giftitems{display:flex!important;overflow-x:auto!important;gap:8px!important;padding-bottom:6px!important}
        .giftpanel .giftitems>div{flex:0 0 calc((100% - 8px)/2)!important;min-width:0!important;padding:8px!important}
        .giftpanel .giftitems img{height:82px!important}
        .giftpanel .giftitems b{font-size:9px!important}
        .trustpanel{display:grid!important;padding:12px!important}
        .trustpanel h3{font-size:11px!important;margin-bottom:8px!important}
        .trustpanel p{font-size:9px!important;margin:7px 0!important}
        .trustpanel p svg{width:15px!important;height:15px!important}
        .specstrip{grid-template-columns:repeat(2,minmax(0,1fr))!important;padding:6px!important;margin:10px 0!important}
        .specstrip>div{padding:8px 6px!important;gap:6px!important;min-width:0!important}
        .specstrip>div:nth-child(2n){border-right:0!important}
        .specstrip>div:nth-child(5){display:none!important}
        .specstrip svg{width:17px!important;height:17px!important;flex:0 0 17px!important}
        .specstrip b{font-size:8px!important}
        .specstrip small{font-size:7px!important;white-space:normal!important;line-height:1.3!important}
        .producttabs{gap:20px!important;padding:12px 9px!important;margin-bottom:8px!important}
        .producttabs a{font-size:9px!important}
        .emi{display:block!important;padding:16px!important;margin-top:12px!important}.emi-option-grid{grid-template-columns:minmax(0,1fr)!important;gap:12px!important}.emi-option{padding:14px!important}.emi-option>p{min-height:0!important}
        .emi h2{font-size:18px!important}
        .below{grid-template-columns:minmax(0,1fr)!important;gap:10px!important;margin-top:12px!important}
        .panel{padding:13px!important}
        .panel h2{font-size:15px!important}
        .demo-section{margin-top:12px!important}
        .demo-grid{gap:8px!important}
        .demo-grid>.demo-card{flex:0 0 calc((100% - 8px)/2)!important;width:calc((100% - 8px)/2)!important}
        .demo-card img{height:105px!important}
        .demo-card b{font-size:9px!important}
        .demo-card strong{font-size:11px!important}
        .bundle-footer{align-items:center!important;gap:8px!important}
        .bundle-footer .primary{height:38px!important;font-size:9px!important;padding:0 9px!important}
        .mobilebar{display:flex!important;position:fixed!important;z-index:40!important;left:0!important;right:0!important;bottom:0!important;align-items:center!important;gap:7px!important;background:#fff!important;border-top:1px solid #e8edf4!important;padding:8px 9px calc(8px + env(safe-area-inset-bottom))!important;box-shadow:0 -6px 20px #17243a12!important}
        .mobilebar .stickyprice{min-width:85px!important}
        .mobilebar small{font-size:7px!important;color:#778195!important}
        .mobilebar b{font-size:12px!important;color:#f36b21!important}
        .mobilebar button,.mobilebar a{height:42px!important;padding:0 7px!important;font-size:9px!important;flex:1!important}
      }

    `}</style>
    <div className="promo">FATAFAT SEWA · SHOP SMARTER · EMI OPTIONS · EXCHANGE YOUR OLD PHONE</div>
    <header className="head"><a className="logo" href="/">Fatafat<em>Sewa</em><small>Buy Now · Pay Later</small></a><div className="searchbox">Search for Mobile, Laptop, Drone and more… <span><Smartphone size={16}/></span></div><div className="headtools"><span><MessageSquare size={17}/> Support</span><span><Heart size={18}/> Wishlist</span><a href="#demo-cart" className="headcart"><ShoppingBag size={18}/> Cart ({cartCount})</a></div></header><nav className="shopnav"><a href="/">☰ All Categories</a><span>Mobile⌄</span><span>Laptop⌄</span><span>Gadgets⌄</span><span>Drone⌄</span><span>Appliances⌄</span><span>Brands⌄</span><a href="#emi">◉ EMI Zone</a><a href="#exchange">♻ Exchange</a><a href="#gifts">🎁 Offers</a></nav>
    <div className="wrap">
      <div className="crumb"><a href="/">Home</a>　›　<a href="/brand/nothing-phone-price-in-nepal">Nothing phones</a>　›　{name}</div>
      <section className="product">
        <div className="visual">
          <div className="gallerythumbs"><button className="thumb active">{image ? <img src={image} alt="Product front"/> : <img src="/images/nothing-demo-phone.svg" alt="Product front"/>}</button><button className="thumb">{image ? <img src={image} alt="Product rear"/> : <img src="/images/nothing-demo-phone.svg" alt="Product rear"/>}</button><button className="thumb"><Smartphone size={22}/></button><button className="thumb"><span>▶ 360°</span></button></div>
          <span className="demo-tag">{image ? "PRODUCT PHOTO" : "DEMO PRODUCT VISUAL"}</span>
          <button className={"wish " + (saved ? "on" : "")} onClick={() => setSaved(!saved)} aria-label="Add to wishlist"><Heart size={19} fill={saved ? "currentColor" : "none"}/></button>
          {image ? <img src={image} alt={name}/> : <img className="demoimg" src="/images/nothing-demo-phone.svg" alt={name + " illustrative demo phone image"}/>}
          {demo && !image && <small className="gallery-note">Illustrative demo artwork · not official product photography</small>}
          <span className="watchvideo"><Zap size={13}/> Watch Video</span>
        </div>
        <div className="details">
          <div className="brandline"><BadgeCheck size={14}/> Nothing · Mobile phone</div>
          <h1>{name}</h1>
          <div className="ratingline"><span className="stars"><Star size={13} fill="currentColor"/><Star size={13} fill="currentColor"/><Star size={13} fill="currentColor"/><Star size={13} fill="currentColor"/><Star size={13}/></span><span>No verified reviews yet</span><span className="sku">SKU: {sku}</span></div>
          <p className="short">{description}</p>
          {demo && <div className="notice">Preview content: listed specifications and offers are demo placeholders until verified by the product team.</div>}
          <div className="pricebox"><div className="price">{price > 0 ? money(price) : "Price on request"}</div><div className="pricehint">Listed price · Final availability and terms confirmed before order</div></div>
          <section className="promoactions" aria-label="Payment and exchange options">
            <article className="actioncard emi-card"><span className="actionicon"><CreditCard/></span><div><h3>Buy with EMI</h3><p>Check estimated monthly payments and available bank-card plans.</p><a href="#emi">VIEW EMI OPTIONS　→</a></div></article>
            <article className="actioncard exchange-card"><span className="actionicon"><RefreshCw/></span><div><h3>Exchange your old phone</h3><p>Get an exchange assessment based on your phone model and condition.</p><a href="#exchange">GET EXCHANGE VALUE　→</a></div></article>
          </section>
          {variants.length > 1 && <><div className="variant-title">Choose RAM & storage</div><div className="variants">{variants.map((v,i) => <button key={v.label} className={"variant " + (variantIndex === i ? "active" : "")} onClick={() => setVariantIndex(i)}>{v.label}</button>)}</div></>}
          <div className="buyrow"><button className="primary" onClick={addToCart}><ShoppingBag size={16}/> Add to cart</button><a className="secondary apply-emi" href="#emi"><CreditCard size={16}/> Apply EMI</a></div>
          {added && <div className="added">Added to this device's demo cart. Checkout is not connected in this preview.</div>}
          <div className="assurances"><div className="assurance"><Truck size={18}/><span><b>Delivery</b><small>Across Nepal*</small></span></div><div className="assurance"><ShieldCheck size={18}/><span><b>Warranty</b><small>Verify terms</small></span></div><div className="assurance"><RefreshCw size={18}/><span><b>Exchange</b><small>Old phone</small></span></div></div>
          <div className="quick"><div className="sectionhead"><h2>Quick specifications</h2><a href="#specifications">View all specs <ArrowRight size={11} style={{display:"inline"}}/></a></div><div className="quickgrid">{specs.slice(0,4).map(([k,v]) => <div className="qspec" key={k}><small>{k}</small><b>{v}</b></div>)}</div></div>
        </div>
        <aside className="sidepromo"><section className="gift giftpanel" id="gifts"><div className="gifthead"><span className="gifticon"><Gift size={23}/></span><span><b>Free Gifts Worth</b><strong>Rs. 4,997</strong><small>Illustrative promotional bundle · verify eligibility</small></span></div><div className="giftitems"><div><img src="/images/demo-charger.svg" alt="45W adapter"/><b>45W Adapter</b><small>Worth Rs. 2,499</small><strong>FREE</strong></div><div><img src="/images/demo-glass.svg" alt="Tempered glass"/><b>Tempered Glass</b><small>Worth Rs. 999</small><strong>FREE</strong></div><div><img src="/images/demo-case.svg" alt="Protective cover"/><b>Protective Cover</b><small>Worth Rs. 1,499</small><strong>FREE</strong></div></div></section><section className="trustpanel"><h3><ShieldCheck size={18}/> Why Buy from Fatafat Sewa?</h3><p><Truck/> Free Delivery across Nepal</p><p><BadgeCheck/> Warranty terms verified before order</p><p><RefreshCw/> Easy Exchange enquiry</p><p><CreditCard/> Bank EMI options</p><p><MessageSquare/> Customer Support</p></section></aside>
      </section>
      <section className="specstrip">{specs.slice(0,5).map(([k,v])=><div key={k}><Smartphone/><span><b>{k}</b><small>{v}</small></span></div>)}</section>
      <nav className="producttabs"><a href="#overview">Overview</a><a href="#specifications">Specifications</a><a href="#reviews">Reviews</a><a href="#emi">EMI & Exchange</a><a href="#gifts">In the Box</a></nav>


      <section className="emi emi-options" id="emi">
        <div className="emi-intro"><span className="eyebrow">TWO WAYS TO PAY</span><h2>Choose your EMI option</h2><p>Choose bank credit card EMI or Neofin Hire Purchase. Each option has separate eligibility and final repayment terms.</p></div>
        <div className="emi-option-grid">
          <article className="emi-option">
            <div className="emi-option-head"><CreditCard size={20}/><span>BANK EMI</span></div>
            <h3>Bank Credit Card EMI</h3><p>Pay in monthly instalments using an eligible partner-bank credit card, with 0% down payment and up to 18 months tenure.</p>
            <div className="field"><b>Down payment</b><strong>0% · {money(0)}</strong></div>
            <div className="bank-partners"><div className="bank-partners-title"><b>Available partner banks</b><small>13 BANKS</small></div><div className="bank-partner-list">{[{name:"Himalayan Bank",logo:"H"},{name:"Kumari Bank",logo:"K"},{name:"Nabil Bank",logo:"N"},{name:"Standard Chartered",logo:"SC"},{name:"Laxmi Sunrise Bank",logo:"LS"},{name:"NIC Asia Bank",logo:"NIC"},{name:"Global IME Bank",logo:"G"},{name:"Prabhu Bank",logo:"P"},{name:"Machhapuchhre Bank",logo:"M"},{name:"NIMB Bank",logo:"NIMB"},{name:"NMB Bank",logo:"NMB"},{name:"Citizens Bank International",logo:"C"},{name:"Prime Commercial Bank",logo:"PC"}].map(bank => <span className="bank-chip" key={bank.name}><i>{bank.logo}</i><b>{bank.name}</b></span>)}</div><small className="bank-note">Credit-card EMI availability and eligibility are subject to the respective bank's confirmation.</small></div>
            <div className="field"><b>Tenure</b><select value={tenure} onChange={e => setTenure(Number(e.target.value))}><option value={3}>3 months</option><option value={6}>6 months</option><option value={9}>9 months</option><option value={12}>12 months</option><option value={18}>18 months</option></select></div>
            <div className="result"><small>Illustrative monthly payment · 0% interest</small><strong>{money(bankMonthly)}</strong><small>Product price / financed amount: {money(bankFinanced)}</small></div>
            <div className="disclaimer">0% interest and 0% down payment. Bank service charges may apply; confirm applicable charges, card eligibility and final repayment schedule with the bank.</div>
          </article>
          <article className="emi-option neofin-option">
            <div className="emi-option-head"><Zap size={20}/><span>HIRE PURCHASE</span></div>
            <h3>Neofin Hire Purchase</h3><p>Get this phone with 40% down payment and the balance over 9 months, subject to applicant and guarantor verification.</p>
            <ul className="neofin-points"><li><Check size={15}/> 40% down payment</li><li><Check size={15}/> 9-month instalment plan</li><li><Check size={15}/> No service charge</li><li><Check size={15}/> Approval process within 30 minutes</li><li><Check size={15}/> Applicant citizenship and guarantor citizenship required</li></ul>
            <div className="neofin-quote"><small>Neofin plan · calculated from this product price</small><strong>Down payment: {money(neofinDownPayment)} (40%)</strong><span>Remaining balance: {money(neofinFinanced)} · 9 monthly instalments of {money(neofinMonthly)} · no service charge</span></div>
            <a className="neofin-apply" href="https://fatafatsewa.com/contact-us">Enquire about Neofin EMI <ChevronRight size={16}/></a>
            <div className="disclaimer">Processing is typically within 30 minutes after the applicant’s and guarantor’s citizenship documents are submitted, subject to verification and approval.</div>
          </article>
        </div>
      </section>

      <section className="below" id="overview">
        <article className="panel"><h2>Product Overview</h2><p className="desc">{description}</p><h2 style={{marginTop:22}}>Why shop with Fatafat Sewa?</h2><p className="desc">Compare product details, ask about bank EMI, request an old-phone exchange assessment and confirm delivery and warranty information before ordering.</p></article>
        <article className="panel" id="specifications"><h2>Full specifications</h2><div className="speclist">{specs.map(([k,v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}</div></article>
      </section>

      <section className="panel reviews" id="reviews"><div className="sectionhead"><h2>Customer reviews</h2><a href="#write-review">Write a review　＋</a></div><div className="reviewintro"><strong>{demoReviews.length ? (demoReviews.reduce((s,r)=>s+r.rating,0)/demoReviews.length).toFixed(1) : "—"} / 5</strong><span>{demoReviews.length ? demoReviews.length+" demo review(s) saved on this device." : "No verified customer reviews yet."}</span></div>{demoReviews.map((review,i)=><div className="demo-review" key={i}><b>{review.name}</b><span>{"★".repeat(review.rating)}{"☆".repeat(5-review.rating)}</span><p>{review.text}</p><small>Demo review · stored on this device</small></div>)}<div id="write-review"><h2>Write your review</h2><form className="reviewform" onSubmit={submitReview}><div className="ratingpick" aria-label="Select rating">{[1,2,3,4,5].map(n => <button type="button" key={n} onClick={() => setReviewRating(n)} aria-label={n + " stars"}><Star size={21} fill={n <= reviewRating ? "currentColor" : "none"}/></button>)}</div><input required value={reviewName} onChange={e => setReviewName(e.target.value)} placeholder="Your name"/><textarea required value={reviewText} onChange={e => setReviewText(e.target.value)} placeholder="Share your product experience"/><button className="primary" type="submit">Submit review</button>{reviewNotice && <div className="notice">{reviewNotice}</div>}</form></div></section>

      <section className="panel" id="exchange"><h2>Exchange your old phone</h2><p className="desc">Enter your old phone details to save a demo exchange enquiry. Final valuation requires a physical/device check.</p><form className="reviewform" onSubmit={submitExchange}><input required value={exchangeModel} onChange={e=>setExchangeModel(e.target.value)} placeholder="Old phone brand and model"/><select value={exchangeCondition} onChange={e=>setExchangeCondition(e.target.value)}><option>Excellent</option><option>Good</option><option>Fair</option><option>Damaged</option></select><input required inputMode="tel" value={exchangePhone} onChange={e=>setExchangePhone(e.target.value)} placeholder="Your contact number"/><button className="primary" type="submit"><RefreshCw size={15}/> Request demo exchange assessment</button>{exchangeNotice && <div className="notice">{exchangeNotice}</div>}</form></section>

      <section className="panel demo-section" id="people-bought"><div className="sectionhead"><h2>People Also Bought Together</h2><span className="demolabel">DEMO PICKS</span></div><p className="desc">Popular add-ons to pair with this phone. Select items and add the bundle to your demo cart.</p><div className="demo-grid bundle-grid">{bundle.map(item=><label className="demo-card" key={item.id}><img src={item.image} alt={item.name}/><span className="democheck"><input type="checkbox" checked={bundleSelected.includes(item.id)} onChange={e=>setBundleSelected(old=>e.target.checked?[...old,item.id]:old.filter(id=>id!==item.id))}/></span><b>{item.name}</b><strong>{money(item.price)}</strong></label>)}</div><div className="bundle-footer"><span>Bundle total <b>{money(bundleTotal)}</b></span><button className="primary" onClick={()=>addCartItems([{id:String(product?.products_id||productId),name,price,image,quantity:1},...bundle.filter(item=>bundleSelected.includes(item.id)).map(item=>({...item,quantity:1}))])}><ShoppingBag size={15}/> Add selected bundle</button></div></section>

      <section className="panel demo-section"><div className="sectionhead"><h2>Related Products</h2><span className="demolabel">DEMO CATALOGUE</span></div><div className="demo-grid">{related.map(item=><article className="demo-card" key={item.id}><a href={"/product/"+item.id}><img src={item.image} alt={item.name}/></a><small>{item.tag}</small><b>{item.name}</b><strong>{money(item.price)}</strong><button className="demo-add" onClick={()=>addCartItems([{...item,quantity:1}])}>Add to Cart</button></article>)}</div></section>

      <section className="panel demo-section"><div className="sectionhead"><h2>Similar Products from Other Brands</h2><span className="demolabel">DEMO CATALOGUE</span></div><div className="demo-grid">{similarBrands.map(item=><article className="demo-card" key={item.id}><img src={item.image} alt={item.name}/><small>{item.brand}</small><b>{item.name}</b><strong>{money(item.price)}</strong><button className="demo-add" onClick={()=>addCartItems([{...item,quantity:1}])}>Add to Cart</button></article>)}</div></section>

      <section className="panel faq"><h2>Frequently asked questions</h2><details><summary>Can I apply for EMI on this phone?</summary><p>Use the estimator to plan an illustrative instalment. Actual plans depend on bank, card eligibility, tenure and applicable charges.</p></details><details><summary>Can I exchange my old phone?</summary><p>Yes, you can request an assessment. Final valuation depends on the old phone's model, condition and verification.</p></details><details><summary>Are gifts included with this phone?</summary><p>Gift offers must be confirmed for the selected model and current promotion. The gift panel on this preview is a design placeholder.</p></details><details><summary>Are these specifications verified?</summary><p>Demo models show placeholder technical details. Confirm exact regional model specifications, warranty and availability before purchase.</p></details></section>
    </div>
    <div className="mobilebar"><span className="stickyprice"><small>PRICE</small><b>{money(price)}</b></span><button className="stickycart" onClick={addToCart}><ShoppingBag size={15}/> Add to Cart</button><a className="stickyemi" href="#emi"><CreditCard size={15}/> Apply EMI</a></div>
  </main>;
}

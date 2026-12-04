// Deterministic Web Stories generation. No publishing or catalog writes.
const money=n=>"Rs. "+(n/100).toLocaleString("en-IN",{maximumFractionDigits:2});
function cents(v){if(!/^\d{1,9}(\.\d{1,2})?$/.test(String(v)))throw Error("Invalid NPR amount");const n=Math.round(Number(v)*100);if(!Number.isSafeInteger(n)||n<=0)throw Error("Invalid NPR amount");return n;}
function https(v){try{const u=new URL(v);return u.protocol==="https:"&&!u.username&&!u.password;}catch{return false;}}
export function priceStory(event,product,policy={percent:5,amount:2000}){
 const e=event?.evidence||{}; const issues=[];
 if(!["price_drop","price_hike"].includes(event?.kind))issues.push("Not a price event");
 if(e.currency!=="NPR"||e.variant_id!==product?.variant_id)issues.push("Variant or currency mismatch");
 if(product?.approved!==true||product?.important!==true)issues.push("Approved important product required");
 if(product?.image_rights_verified!==true||!https(product?.image_url)||!https(product?.product_url))issues.push("Approved image and product link required");
 if(typeof product?.name!=="string"||!product.name.trim()||product.name.length>100)issues.push("Valid product name required");
 const stamp=Date.parse(e.observed_at);if(!Number.isFinite(stamp)||stamp>Date.now()+300000)issues.push("Invalid event time");
 let old=0,current=0;try{old=cents(e.previous_npr);current=cents(e.current_npr);if(current!==cents(product?.approved_selling_price))issues.push("Stale catalog price");}catch{issues.push("Invalid price");}
 const delta=current-old, percent=old?Math.abs(delta)/old*100:0;
 if(!delta||(delta<0?"price_drop":"price_hike")!==event?.kind)issues.push("Price direction mismatch");
 if(!Number.isFinite(policy.percent)||!Number.isFinite(policy.amount)||policy.percent<=0||policy.amount<=0)issues.push("Invalid thresholds");
 if(percent<policy.percent&&Math.abs(delta)<policy.amount*100)issues.push("Below configured thresholds");
 if(issues.length)return {eligible:false,issues};
 const drop=delta<0, name=product.name;
 const visual=chooseVisual(product);
 return {eligible:true,issues:[],story:{id:event.id,variant_id:e.variant_id,direction:drop?"drop":"hike",visual,title:name+(drop?" price drops":" price rises"),old:money(old),current:money(current),change:money(Math.abs(delta)),percent:percent.toFixed(1)+"%",observed_at:e.observed_at,image_url:product.image_url,product_url:product.product_url,status:"draft_validation_required",pages:[
 {label:"PRICE WATCH",heading:name,body:drop?"A lower approved price. Here is what changed.":"An approved price increase. Here is what changed."},
 {label:"PREVIOUS PRICE",heading:money(old),body:"Recorded before this price change."},
 {label:"NEW PRICE",heading:money(current),body:"Approved catalog price when this event was recorded."},
 {label:drop?"SAVINGS":"PRICE INCREASE",heading:money(Math.abs(delta)),body:percent.toFixed(1)+"% "+(drop?"lower":"higher")+" than the previous recorded price."},
 {label:"BUYING CHECKLIST",heading:"Compare before buying",body:"Confirm the exact variant, warranty, current stock and total cost."},
 {label:"PRICE CONTEXT",heading:"Make an informed choice",body:"This records a price event. Check the latest product listing before buying."}
 ]}};
}
export function fixture(direction="drop",category="smartphone"){
 const old=direction==="hike"?"40000":"50000",current=direction==="hike"?"50000":"40000";
 return priceStory({id:"demo-"+direction,kind:"price_"+direction,evidence:{variant_id:"DEMO-ONLY",currency:"NPR",previous_npr:old,current_npr:current,observed_at:"2026-12-04T00:00:00Z"}},{variant_id:"DEMO-ONLY",name:category==="laptop"?"Example laptop":category==="camera"?"Example camera":"Example smartphone",category,image_width:1000,image_height:1000,approved:true,important:true,approved_selling_price:current,image_rights_verified:true,image_url:"https://example.com/illustration",product_url:"https://example.com/product"});
}
const escape=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function chooseVisual(product={}){
 const category=String(product.category||"").toLowerCase();
 const brand=String(product.brand||"").toLowerCase();
 const width=Number(product.image_width),height=Number(product.image_height);
 const known=Number.isInteger(width)&&Number.isInteger(height)&&width>0&&height>0&&width<=20000&&height<=20000;
 const ratio=known?width/height:1;
 const shape=ratio>1.25?"wide":ratio<0.8?"tall":"square";
 const wide=/laptop|camera|drone|television|(^|\s)tv(\s|$)/.test(category);
 const tall=/refrigerator|fridge|washing|appliance/.test(category);
 const stage=wide||shape==="wide"?"wide":tall||shape==="tall"?"tall":"square";
 const palette=brand.includes("apple")?"graphite":brand.includes("samsung")?"blue":brand.includes("nothing")?"mono":/xiaomi|redmi|poco/.test(brand)?"orange":brand.includes("oneplus")?"red":"navy";
 return {shape,stage,palette,width:known?width:0,height:known?height:0,transparent:product.image_transparency_verified===true,needs_image_review:!known||Math.min(width,height)<600};
}
export function renderAmp(story,origin,slug){
 const o=new URL(origin);if(o.protocol!=="https:"&&o.hostname!=="localhost")throw Error("Invalid origin");
 const base=o.origin+"/web-stories/",canonical=base+slug;
 const category=slug.includes("laptop")?"laptop":slug.includes("camera")?"camera":"phone";
 const poster=base+"poster.svg",logo=base+"logo.svg";
 const image=base+category+"-square.svg";
 const direction=story.direction==="hike"?"hike":"drop";
 const stage=story.visual?.stage==="wide"?"wide":story.visual?.stage==="tall"?"tall":"square";
 const moneyBlock='<div class="price-pair"><div><span>PREVIOUS</span><strong class="previous">'+escape(story.old)+'</strong></div><div><span>AT PRICE EVENT</span><strong>'+escape(story.current)+'</strong></div></div>';
 const product='<div class="product-stage '+stage+'"><amp-img src="'+escape(image)+'" layout="fill" alt="Synthetic '+category+' illustration on a square white background"></amp-img></div>';
 const pages=story.pages.map((p,i)=>{
   const pageClass=i===0?"cover":i===1?"previous-page":i===2?"reveal":i===3?"saving":i===4?"checklist":"conclusion";
   const heading=(i===0?'<h1>':'<h2>')+escape(p.heading)+(i===0?'</h1>':'</h2>');
   let main="";
   if(i===0)main='<div class="intro"><p class="kicker">'+escape(p.label)+'</p>'+heading+'</div>'+product+'<div class="bottom"><p class="sub">PRICE AT EVENT</p><p class="hero-price">'+escape(story.current)+'</p><p>'+escape(p.body)+'</p></div>';
   else if(i===1)main='<div class="intro"><p class="kicker">'+escape(p.label)+'</p>'+heading+'</div>'+product+'<div class="bottom"><p>'+escape(p.body)+'</p><p class="sub">Historical price, not a current offer</p></div>';
   else if(i===2)main='<div class="intro"><p class="kicker">'+escape(p.label)+'</p>'+heading+'</div>'+product+'<div class="bottom">'+moneyBlock+'<p>'+escape(p.body)+'</p></div>';
   else if(i===3)main='<div class="intro"><p class="kicker">'+escape(p.label)+'</p><div class="big-number">'+escape(story.percent)+'</div>'+heading+'</div><div class="info-card">'+moneyBlock+'<p>'+escape(p.body)+'</p></div><div class="bottom"><p class="sub">Compared with previous recorded price</p></div>';
   else if(i===4)main='<div class="intro"><p class="kicker">'+escape(p.label)+'</p>'+heading+'</div><div class="info-card"><div class="check-row"><b>01</b> Exact model and variant</div><div class="check-row"><b>02</b> Current stock and warranty</div><div class="check-row"><b>03</b> Total price and EMI terms</div></div><div class="bottom"><p>'+escape(p.body)+'</p></div>';
   else main='<div class="intro"><p class="kicker">'+escape(p.label)+'</p>'+heading+'</div>'+product+'<div class="bottom"><p>'+escape(p.body)+'</p><p class="sub">Event: '+escape(story.observed_at.slice(0,10))+'</p></div>';
   return '<amp-story-page id="page-'+(i+1)+'"><amp-story-grid-layer template="vertical" class="scene '+direction+' '+pageClass+'"><div class="frame"><div class="top"><span>FATAFAT SEWA</span><span>0'+(i+1)+' / 06</span></div>'+main+'<p class="foot">TEST FIXTURE · NOT A LIVE OFFER</p></div></amp-story-grid-layer></amp-story-page>';
 }).join("");
 const css='amp-story{font-family:Arial,sans-serif;color:#fff;background:#101b35}.scene{padding:0;background:radial-gradient(circle at 90% 12%,#334a73,#101b35 60%)}.frame{height:100%;box-sizing:border-box;padding:64px 22px 52px;display:flex;flex-direction:column;gap:12px;overflow:hidden}.top{display:flex;justify-content:space-between;gap:8px;font-size:11px;font-weight:700;letter-spacing:1px;color:#ffc39c}.intro{flex:none}.kicker{color:#ffad73;font-size:12px;font-weight:800;letter-spacing:1.6px;margin:0 0 5px}h1,h2{font-size:clamp(24px,7vw,40px);line-height:1.08;margin:0;overflow-wrap:anywhere}p{font-size:clamp(14px,4vw,19px);line-height:1.3;margin:0}.product-stage{flex:1;min-height:0;max-height:48%;width:100%;box-sizing:border-box;border-radius:18px;background:#fff;position:relative;padding:7px;box-shadow:0 14px 28px #080f2450;display:flex;align-items:center;justify-content:center;overflow:hidden}.product-stage amp-img{position:absolute;top:7px;left:7px;right:7px;bottom:7px;width:auto;height:auto;object-fit:contain}.product-stage amp-img img{object-fit:contain}.product-stage.wide{max-height:43%}.product-stage.tall{max-height:52%}.bottom{margin-top:auto;display:flex;flex-direction:column;gap:6px;flex:none}.sub{font-size:11px;letter-spacing:.7px;color:#bac9df;font-weight:700}.hero-price{font-size:clamp(29px,9vw,48px);font-weight:800;line-height:1.05}.drop .hero-price,.drop .big-number{color:#83ebbd}.hike .hero-price,.hike .big-number{color:#ffc18a}.price-pair{display:grid;grid-template-columns:1fr 1fr;gap:7px}.price-pair>div{padding:9px;border:1px solid #ffffff45;border-radius:10px;background:#ffffff12;min-width:0}.price-pair span{display:block;font-size:9px;letter-spacing:.5px;color:#cbd5e1}.price-pair strong{display:block;font-size:clamp(13px,4vw,20px);margin-top:5px;overflow-wrap:anywhere}.previous{text-decoration:line-through;color:#cbd5e1}.saving{background:linear-gradient(155deg,#102c28,#101b35)}.saving.hike{background:linear-gradient(155deg,#522d20,#101b35)}.big-number{font-weight:800;font-size:clamp(48px,15vw,84px);margin:24px 0 10px}.info-card{margin-top:12px;padding:15px;border-radius:15px;background:#ffffff12;border:1px solid #ffffff33;display:flex;flex-direction:column;gap:16px}.check-row{display:flex;align-items:center;gap:12px;font-size:clamp(14px,4.2vw,20px);line-height:1.25}.check-row b{color:#ffb47e}.foot{font-size:9px;letter-spacing:.4px;color:#b8c6d9;text-align:center;margin-top:5px;flex:none}.previous-page{background:linear-gradient(155deg,#1d293f,#0d172c)}.reveal{background:radial-gradient(circle at 80% 35%,#38496a,#101b35)}.checklist{background:linear-gradient(155deg,#233c62,#101b35)}.conclusion{background:linear-gradient(155deg,#713917,#101b35 70%)}@media(max-height:620px){.frame{padding:46px 16px 36px;gap:7px}.product-stage{max-height:44%;border-radius:12px}.info-card{padding:10px;gap:10px}.big-number{margin:10px 0}.foot{font-size:8px}}';
 return '<!doctype html><html amp lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,minimum-scale=1,initial-scale=1"><title>'+escape(story.title)+' — test preview</title><meta name="robots" content="noindex,nofollow"><meta name="description" content="Illustrative price-change Web Story, not a live offer."><link rel="canonical" href="'+escape(canonical)+'"><script async src="https://cdn.ampproject.org/v0.js"></script><script async custom-element="amp-story" src="https://cdn.ampproject.org/v0/amp-story-1.0.js"></script><style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style><noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;-ms-animation:none;animation:none}</style></noscript><style amp-custom>'+css+'</style></head><body><amp-story standalone title="'+escape(story.title)+'" publisher="Fatafat Sewa — test" publisher-logo-src="'+escape(logo)+'" poster-portrait-src="'+escape(poster)+'">'+pages+'</amp-story></body></html>';
}
export const squareFixtures={
 phone:'<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000"><rect width="1000" height="1000" fill="#fff"/><ellipse cx="510" cy="860" rx="300" ry="32" fill="#e3e7ee"/><rect x="190" y="105" width="340" height="750" rx="48" fill="#354659"/><rect x="208" y="123" width="304" height="714" rx="34" fill="#aab9c9"/><circle cx="270" cy="192" r="37" fill="#243145"/><circle cx="270" cy="284" r="37" fill="#243145"/><rect x="460" y="85" width="350" height="770" rx="50" fill="#192435"/><rect x="474" y="100" width="322" height="740" rx="38" fill="#7892c1"/><path d="M474 700Q720 300 796 190V840H474Z" fill="#4b679d"/><circle cx="635" cy="120" r="11" fill="#172235"/></svg>',
 laptop:'<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000"><rect width="1000" height="1000" fill="#fff"/><ellipse cx="500" cy="750" rx="445" ry="28" fill="#e3e7ee"/><rect x="155" y="225" width="690" height="445" rx="25" fill="#263346"/><rect x="174" y="244" width="652" height="405" rx="11" fill="#6f8db9"/><path d="M174 640L560 244H826V649H174Z" fill="#425d91"/><path d="M155 670H845L956 735H44Z" fill="#b5bfca"/><rect x="44" y="735" width="912" height="22" rx="10" fill="#65778e"/></svg>',
 camera:'<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000"><rect width="1000" height="1000" fill="#fff"/><ellipse cx="500" cy="760" rx="420" ry="30" fill="#e3e7ee"/><rect x="100" y="320" width="800" height="410" rx="65" fill="#263346"/><path d="M345 320L405 240H595L655 320Z" fill="#263346"/><circle cx="505" cy="522" r="225" fill="#465266"/><circle cx="505" cy="522" r="180" fill="#162236"/><circle cx="505" cy="522" r="130" fill="#5275a4"/><circle cx="505" cy="522" r="85" fill="#1b344f"/><circle cx="465" cy="477" r="30" fill="#9ec8dc" opacity=".7"/><rect x="154" y="361" width="88" height="30" rx="8" fill="#a9b6c5"/></svg>'
};
export const posterSvg='<svg xmlns="http://www.w3.org/2000/svg" width="750" height="1000" viewBox="0 0 750 1000"><rect width="750" height="1000" fill="#101b35"/><circle cx="590" cy="310" r="280" fill="#263c64"/><circle cx="120" cy="690" r="230" fill="#bd5524"/><rect x="260" y="150" width="230" height="420" rx="38" fill="#0b1427" stroke="#b2c4e0" stroke-width="8"/><rect x="277" y="170" width="196" height="380" rx="24" fill="#405d8d"/><path d="M320 370l50 45 85-110" fill="none" stroke="#ffab72" stroke-width="18" stroke-linecap="round"/><text x="375" y="630" fill="#fff" font-family="Arial" font-size="33" text-anchor="middle">PRICE WATCH</text></svg>';
export const logoSvg='<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" rx="16" fill="#f36b21"/><text x="48" y="64" text-anchor="middle" font-size="48" font-family="Arial" font-weight="bold" fill="white">F</text></svg>';

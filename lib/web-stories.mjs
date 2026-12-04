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
 return {eligible:true,issues:[],story:{id:event.id,variant_id:e.variant_id,title:name+(drop?" price drops":" price rises"),old:money(old),current:money(current),change:money(Math.abs(delta)),percent:percent.toFixed(1)+"%",observed_at:e.observed_at,image_url:product.image_url,product_url:product.product_url,status:"draft_validation_required",pages:[
 {label:"PRICE WATCH",heading:name,body:drop?"A lower approved price. Here is what changed.":"An approved price increase. Here is what changed."},
 {label:"PREVIOUS PRICE",heading:money(old),body:"Recorded before this price change."},
 {label:"NEW PRICE",heading:money(current),body:"Approved catalog price when this event was recorded."},
 {label:drop?"SAVINGS":"PRICE INCREASE",heading:money(Math.abs(delta)),body:percent.toFixed(1)+"% "+(drop?"lower":"higher")+" than the previous recorded price."},
 {label:"BUYING CHECKLIST",heading:"Compare before buying",body:"Confirm the exact variant, warranty, current stock and total cost."},
 {label:"PRICE CONTEXT",heading:"Make an informed choice",body:"This records a price event. Check the latest product listing before buying."}
 ]}};
}
export function fixture(direction="drop"){
 const old=direction==="hike"?"40000":"50000",current=direction==="hike"?"50000":"40000";
 return priceStory({id:"demo-"+direction,kind:"price_"+direction,evidence:{variant_id:"DEMO-ONLY",currency:"NPR",previous_npr:old,current_npr:current,observed_at:"2026-12-04T00:00:00Z"}},{variant_id:"DEMO-ONLY",name:"Example smartphone",approved:true,important:true,approved_selling_price:current,image_rights_verified:true,image_url:"https://example.com/illustration",product_url:"https://example.com/product"});
}
const escape=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function renderAmp(story,origin,slug){
 const o=new URL(origin);if(o.protocol!=="https:"&&o.hostname!=="localhost")throw Error("Invalid origin");
 const base=o.origin+"/web-stories/",canonical=base+slug;
 const poster=base+"poster.svg",logo=base+"logo.svg";
 const pages=story.pages.map((p,i)=>'<amp-story-page id="page-'+(i+1)+'"><amp-story-grid-layer template="fill"><amp-img src="'+escape(poster)+'" width="750" height="1000" layout="responsive" alt="Illustrative price watch graphic"></amp-img></amp-story-grid-layer><amp-story-grid-layer template="vertical" class="overlay"><div class="top">FATAFAT SEWA / TEST FIXTURE</div><div class="content"><p class="kicker">'+escape(p.label)+'</p>'+(i===0?'<h1>':'<h2>')+escape(p.heading)+(i===0?'</h1>':'</h2>')+'<p>'+escape(p.body)+'</p></div><p class="foot">Illustration only · not a live offer</p></amp-story-grid-layer></amp-story-page>').join("");
 return '<!doctype html><html amp lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,minimum-scale=1,initial-scale=1"><title>'+escape(story.title)+' — test preview</title><meta name="robots" content="noindex,nofollow"><meta name="description" content="Illustrative price-change Web Story, not a live offer."><link rel="canonical" href="'+escape(canonical)+'"><script async src="https://cdn.ampproject.org/v0.js"></script><script async custom-element="amp-story" src="https://cdn.ampproject.org/v0/amp-story-1.0.js"></script><style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style><noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;-ms-animation:none;animation:none}</style></noscript><style amp-custom>amp-story{font-family:Arial,sans-serif;color:white;background:#101b35}.overlay{background:linear-gradient(180deg,#101b35b0 0%,#101b3520 30%,#101b35ed 70%);padding:34px 24px}.top{font-weight:bold;font-size:12px;letter-spacing:2px;color:#ffb285}.content{margin-top:auto;margin-bottom:36px}.kicker{font-size:15px;font-weight:bold;letter-spacing:2px;color:#ff9d61}h1,h2{font-size:40px;line-height:1.1;margin:12px 0}p{font-size:19px;line-height:1.4}.foot{font-size:12px;color:#dce5f6}</style></head><body><amp-story standalone title="'+escape(story.title)+'" publisher="Fatafat Sewa — test" publisher-logo-src="'+escape(logo)+'" poster-portrait-src="'+escape(poster)+'">'+pages+'</amp-story></body></html>';
}
export const posterSvg='<svg xmlns="http://www.w3.org/2000/svg" width="750" height="1000" viewBox="0 0 750 1000"><rect width="750" height="1000" fill="#101b35"/><circle cx="590" cy="310" r="280" fill="#263c64"/><circle cx="120" cy="690" r="230" fill="#bd5524"/><rect x="260" y="150" width="230" height="420" rx="38" fill="#0b1427" stroke="#b2c4e0" stroke-width="8"/><rect x="277" y="170" width="196" height="380" rx="24" fill="#405d8d"/><path d="M320 370l50 45 85-110" fill="none" stroke="#ffab72" stroke-width="18" stroke-linecap="round"/><text x="375" y="630" fill="#fff" font-family="Arial" font-size="33" text-anchor="middle">PRICE WATCH</text></svg>';
export const logoSvg='<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" rx="16" fill="#f36b21"/><text x="48" y="64" text-anchor="middle" font-size="48" font-family="Arial" font-weight="bold" fill="white">F</text></svg>';

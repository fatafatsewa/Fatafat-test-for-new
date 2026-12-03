export const hirePartners = [
 {slug:"hulas-finserv",name:"Hulas Finserv",months:12,domain:"hulasfinserv.com",color:"#17663c",detail:"Ask about eligible Samsung and Himstar products."},
 {slug:"neofin",name:"NeoFin Hire Purchase",months:9,domain:"neofin.com.np",color:"#1555a0",detail:"Ask about eligible consumer electronics."},
 {slug:"batas",name:"BATAS Hire Purchase",months:12,domain:"",color:"#a64622",detail:"Confirm eligible products with Fatafat Sewa."},
 {slug:"maw",name:"MAW Hire Purchase",months:12,domain:"mawhirepurchase.com",color:"#234b87",detail:"Ask about eligible Xiaomi and Redmi products."},
 {slug:"jagadamba",name:"Jagadamba Hire Purchase",months:12,domain:"",color:"#b34b19",detail:"Confirm eligible products with Fatafat Sewa."}
] as const;
export const hirePolicy={downPercent:40,interest:0,serviceCharge:0,targetApprovalMinutes:30} as const;
export type HirePartner=typeof hirePartners[number];
export function hireFaq(p:HirePartner){return [
 ["Can I buy on "+p.name+" EMI without a credit card?","Yes. Eligible customers can apply for citizenship-based EMI through Fatafat Sewa, subject to financing approval."],
 ["How much is the down payment?",p.slug==="hulas-finserv"?"40% on standard plans; 20% on eligible Galaxy Fold 8 Ultra and Flip 8 models with the 24-month plan.":hirePolicy.downPercent+"% of the eligible product price."],
 ["How long is the EMI plan?",p.slug==="hulas-finserv"?"12 months at zero interest, or 24 months for eligible Samsung mobiles priced above Rs. 60,000 and eligible Galaxy Fold 8 Ultra / Flip 8 models.":p.months+" monthly installments."],
 ["How quickly can my EMI be approved?","Approval may be possible in around "+hirePolicy.targetApprovalMinutes+" minutes for complete applications, subject to partner verification, eligibility and availability. Approval is not guaranteed."],
 ["Is there an interest or service charge?",p.slug==="hulas-finserv"?"The 12-month plan has 0% interest, 0% service charge and no hidden purchase charges. The eligible 24-month Samsung plan has a quoted interest rate of 6.99%; confirm rate basis, repayment schedule and applicable charges before applying.":"The eligible Fatafat Sewa offer has 0% interest, 0% service charge and no hidden purchase charges. Total scheduled payments equal the product price. Confirm eligibility and any separate contractual or late-payment penalties before applying."],
 ["What documents do I need?","Applicant and guarantor citizenship and photos, plus income or bank statements if requested."],
 ["Which products are eligible?",p.detail+" Catalogue search does not guarantee financing eligibility."],
 ["How do I apply?","Select a product, calculate installments and contact Fatafat Sewa for application and verification. The financing partner decides approval."],
 ["Can I exchange my old device?","Ask Fatafat Sewa for an eligible exchange valuation and confirmation of how it can be applied."]
];}
export function calculateHire(price:number,months:number){const cents=Math.max(0,Math.round(price*100));const down=Math.round(cents*hirePolicy.downPercent/100);const financed=cents-down;const monthly=Math.min(Math.round(financed/months),Math.floor(financed/(months-1)));return {price:cents/100,down:down/100,financed:financed/100,monthly:monthly/100,last:(financed-monthly*(months-1))/100};}

export const samsungPolicy={threshold:60000,months:24,rate:6.99,specialDown:20} as const;
export type SamsungKind="other"|"samsung-mobile"|"fold-flip";
export function classifySamsung(name:string,brand:string):SamsungKind {
 const s=(name+" "+brand).toLowerCase().replace(/[^a-z0-9]+/g," ");
 if(!/\bsamsung\b|\bgalaxy\b/.test(s)||/\b(tab|tablet|watch|buds|book|charger|cover|case|protector|adapter|earbuds|monitor|tv|fridge)\b/.test(s))return "other";
 if(/\bfold\s*8\s*ultra\b|\bflip\s*8\b/.test(s))return "fold-flip";
 return /\b(phone|mobile|smartphone|fold|flip)\b|\b[asmf]\s*\d{2}\b/.test(s)?"samsung-mobile":"other";
}
export function getHirePlans(slug:string,defaultMonths:number,price:number,kind:SamsungKind){
 const plans=[{months:defaultMonths,downPercent:40,rate:0}];
 if(slug==="hulas-finserv"&&(kind==="fold-flip"||(kind==="samsung-mobile"&&price>samsungPolicy.threshold)))plans.push({months:samsungPolicy.months,downPercent:kind==="fold-flip"?samsungPolicy.specialDown:40,rate:samsungPolicy.rate});
 return plans;
}
export function calculateExtendedHire(price:number,downPercent:number,months:number,rate:number){
 if(rate===0)return {...calculateHire(price,months),interest:0,total:Math.round(price*100)/100};
 const cents=Math.max(0,Math.round(price*100)),down=Math.round(cents*downPercent/100),financed=cents-down;
 // Illustrative annual reducing-balance estimate only; lender rate basis is not confirmed.
 const r=rate/1200,raw=financed===0?0:financed*r/(1-Math.pow(1+r,-months));
 const repayment=Math.round(raw*months),monthly=Math.min(Math.round(raw),Math.floor(repayment/(months-1))),last=repayment-monthly*(months-1);
 return {price:cents/100,down:down/100,financed:financed/100,monthly:monthly/100,last:last/100,interest:(repayment-financed)/100,total:(down+repayment)/100};
}

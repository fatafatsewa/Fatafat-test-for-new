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
 ["How much is the down payment?",hirePolicy.downPercent+"% of the eligible product price."],
 ["How long is the EMI plan?",p.months+" monthly installments."],
 ["How quickly can my EMI be approved?","Approval may be possible in around "+hirePolicy.targetApprovalMinutes+" minutes for complete applications, subject to partner verification, eligibility and availability. Approval is not guaranteed."],
 ["Is there an interest or service charge?","The eligible Fatafat Sewa offer has 0% interest and 0% service charge. Confirm product eligibility and other contractual or late-payment charges before applying."],
 ["What documents do I need?","Applicant and guarantor citizenship and photos, plus income or bank statements if requested."],
 ["Which products are eligible?",p.detail+" Catalogue search does not guarantee financing eligibility."],
 ["How do I apply?","Select a product, calculate installments and contact Fatafat Sewa for application and verification. The financing partner decides approval."],
 ["Can I exchange my old device?","Ask Fatafat Sewa for an eligible exchange valuation and confirmation of how it can be applied."]
];}
export function calculateHire(price:number,months:number){const cents=Math.max(0,Math.round(price*100));const down=Math.round(cents*hirePolicy.downPercent/100);const financed=cents-down;const monthly=Math.min(Math.round(financed/months),Math.floor(financed/(months-1)));return {price:cents/100,down:down/100,financed:financed/100,monthly:monthly/100,last:(financed-monthly*(months-1))/100};}

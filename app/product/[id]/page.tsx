import type { Metadata } from "next";
import ProductDetailClient from "./ProductDetailClient";

const catalog: Record<string, { name: string; price: number; description: string; variant: string }> = {
  "nothing-3a-lite": { name: "Nothing Phone 3a Lite", price: 54999, variant: "8GB RAM, 128GB storage", description: "Explore the Nothing Phone 3a Lite listing at Fatafat Sewa Nepal. Check the demo configuration, indicative EMI estimate, exchange enquiry and delivery information. Verify official specifications and availability before purchase." },
  "nothing-4b": { name: "Nothing Phone 4b", price: 64999, variant: "8GB RAM, 128GB storage", description: "Explore the Nothing Phone 4b listing at Fatafat Sewa Nepal. Check the demo configuration, indicative EMI estimate, exchange enquiry and delivery information. Verify official specifications and availability before purchase." },
  "nothing-4a": { name: "Nothing Phone 4a", price: 69999, variant: "Multiple RAM and storage variants", description: "Explore Nothing Phone 4a price and memory configurations at Fatafat Sewa Nepal. Estimate monthly EMI, enquire about an old-phone exchange and check delivery options. Verify official specifications and availability before purchase." },
  "nothing-4a-pro": { name: "Nothing Phone 4a Pro", price: 109999, variant: "12GB RAM, 256GB storage", description: "Explore the Nothing Phone 4a Pro listing at Fatafat Sewa Nepal. Check the demo configuration, indicative EMI estimate, exchange enquiry and delivery information. Verify official specifications and availability before purchase." },
  "nothing-3": { name: "Nothing Phone 3", price: 109999, variant: "16GB RAM, 512GB storage", description: "Explore the Nothing Phone 3 listing at Fatafat Sewa Nepal. Check the demo configuration, indicative EMI estimate, exchange enquiry and delivery information. Verify official specifications and availability before purchase." }
};

type Props = { params: { id: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = catalog[decodeURIComponent(params.id)];
  const title = item ? `${item.name} Price in Nepal | EMI & Exchange | Fatafat Sewa` : "Product Details | Fatafat Sewa";
  const description = item?.description || "Explore product details, payment options, exchange enquiries and delivery information at Fatafat Sewa Nepal.";
  const canonical = `https://fatafatsewa.com/product/${encodeURIComponent(params.id)}`;
  return {
    title,
    description,
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: { title, description, type: "website", url: canonical, siteName: "Fatafat Sewa" },
    twitter: { card: "summary_large_image", title, description }
  };
}

export default function ProductDetailPage({ params }: Props) {
  const id = decodeURIComponent(params.id);
  const item = catalog[id];
  const productJsonLd = item ? {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.name,
    description: item.description,
    brand: { "@type": "Brand", name: "Nothing" },
    category: "Mobile Phones",
    sku: id,
    image: ["https://fatafatsewa.com/images/nothing-demo-phone.svg"],
    offers: {
      "@type": "Offer",
      url: `https://fatafatsewa.com/product/${encodeURIComponent(id)}`,
      priceCurrency: "NPR",
      price: item.price,
      seller: { "@type": "Organization", name: "Fatafat Sewa Private Limited" }
    }
  } : null;
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      { "@type": "Question", name: "Can I buy this Nothing phone on EMI in Nepal?", acceptedAnswer: { "@type": "Answer", text: "Use the EMI estimator for an illustration. Actual plans depend on the selected product, eligible card or finance provider, tenure and applicable fees. Confirm final terms before payment." } },
      { "@type": "Question", name: "Can I exchange my old mobile for a Nothing phone?", acceptedAnswer: { "@type": "Answer", text: "You can enquire about an exchange assessment. Final valuation depends on the old phone model, condition, functionality and ownership verification." } },
      { "@type": "Question", name: "Does Fatafat Sewa deliver Nothing phones across Nepal?", acceptedAnswer: { "@type": "Answer", text: "Delivery depends on location coverage, product availability and service conditions. Confirm delivery details before ordering." } },
      { "@type": "Question", name: "Are the specifications on this demo product page final?", acceptedAnswer: { "@type": "Answer", text: "No. This preview includes demo placeholders. Verify the exact Nepal-market variant and official specifications before purchase." } }
    ]
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://fatafatsewa.com" },
      { "@type": "ListItem", position: 2, name: "Nothing Phone Price in Nepal", item: "https://fatafatsewa.com/brand/nothing-phone-price-in-nepal" },
      { "@type": "ListItem", position: 3, name: item?.name || "Product details", item: `https://fatafatsewa.com/product/${encodeURIComponent(id)}` }
    ]
  };
  return <>
    {productJsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c") }} />}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
    <ProductDetailClient />
  </>;
}

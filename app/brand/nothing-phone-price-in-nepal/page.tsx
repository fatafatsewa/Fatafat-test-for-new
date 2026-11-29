import type { Metadata } from "next";
import NothingBrandClient from "./NothingBrandClient";
import "./brand.css";

export const metadata: Metadata = {
  title: "Nothing Phone Price in Nepal | EMI & Exchange – Fatafat Sewa",
  description:
    "Compare Nothing and CMF phone prices in Nepal. Explore models, credit-card EMI, financing enquiries, old-phone exchange and buying tips at Fatafat Sewa.",
  alternates: {
    canonical: "https://fatafatsewa.com/brand/nothing-phone-price-in-nepal",
  },
  openGraph: {
    title: "Nothing Phone Price in Nepal | EMI & Exchange – Fatafat Sewa",
    description:
      "Compare Nothing and CMF phones in Nepal, explore EMI options, exchange steps and practical buying guidance from Fatafat Sewa.",
    url: "https://fatafatsewa.com/brand/nothing-phone-price-in-nepal",
    type: "website",
  },
};

export default function NothingPhonePricePage() {
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://fatafatsewa.com" },
      { "@type": "ListItem", "position": 2, "name": "Mobile Phones", "item": "https://fatafatsewa.com/category/mobile-phones" },
      { "@type": "ListItem", "position": 3, "name": "Nothing Phone Price in Nepal", "item": "https://fatafatsewa.com/brand/nothing-phone-price-in-nepal" }
    ]
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <NothingBrandClient />
    </>
  );
}

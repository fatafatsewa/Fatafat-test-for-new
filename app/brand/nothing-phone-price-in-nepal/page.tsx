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
  const pageUrl = "https://fatafatsewa.com/brand/nothing-phone-price-in-nepal";
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://fatafatsewa.com" },
        { "@type": "ListItem", "position": 2, "name": "Mobile Phones", "item": "https://fatafatsewa.com/category/mobile-phones" },
        { "@type": "ListItem", "position": 3, "name": "Nothing Phone Price in Nepal", "item": pageUrl }
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": pageUrl + "#webpage",
      "url": pageUrl,
      "name": "Nothing Phone Price in Nepal | EMI & Exchange – Fatafat Sewa",
      "description": "Compare Nothing and CMF phone models and prices in Nepal, with EMI and exchange information.",
      "isPartOf": { "@id": "https://fatafatsewa.com/#website" },
      "about": [
        { "@type": "Brand", "name": "Nothing" },
        { "@type": "Brand", "name": "CMF" }
      ],
      "publisher": { "@id": "https://fatafatsewa.com/#organization" },
      "mainEntity": { "@id": pageUrl + "#nothing-phone-list" }
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": "https://fatafatsewa.com/#organization",
      "name": "Fatafat Sewa Private Limited",
      "url": "https://fatafatsewa.com/"
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": "https://fatafatsewa.com/#website",
      "url": "https://fatafatsewa.com/",
      "name": "Fatafat Sewa",
      "publisher": { "@id": "https://fatafatsewa.com/#organization" }
    }
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <NothingBrandClient />
    </>
  );
}

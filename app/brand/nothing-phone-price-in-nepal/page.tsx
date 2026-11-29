import type { Metadata } from "next";
import NothingBrandClient from "./NothingBrandClient";
import "./brand.css";

export const metadata: Metadata = {
  title: "Nothing Phone Price in Nepal | EMI Offers – Fatafat Sewa",
  description:
    "Explore Nothing and CMF phone prices in Nepal. Compare available models, check live prices and estimate monthly EMI at Fatafat Sewa.",
  alternates: {
    canonical: "https://fatafatsewa.com/brand/nothing-phone-price-in-nepal",
  },
  openGraph: {
    title: "Nothing Phone Price in Nepal | Fatafat Sewa",
    description:
      "Compare Nothing and CMF smartphones, view live prices and explore eligible EMI options at Fatafat Sewa.",
    url: "https://fatafatsewa.com/brand/nothing-phone-price-in-nepal",
    type: "website",
  },
};

export default function NothingPhonePricePage() {
  return <NothingBrandClient />;
}

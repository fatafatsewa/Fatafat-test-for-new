import type { Metadata } from "next";
import NothingBrandClient from "./NothingBrandClient";
import "./brand.css";

export const metadata: Metadata = {
  title: "Nothing Phone Price in Nepal | EMI Offers – Fatafat Sewa",
  description:
    "Explore Nothing Phone prices in Nepal with a model comparison, CMF guide, buying tips, sample EMI calculator and shopping information from Fatafat Sewa.",
  alternates: {
    canonical: "https://fatafatsewa.com/brand/nothing-phone-price-in-nepal",
  },
  openGraph: {
    title: "Nothing Phone Price in Nepal | Fatafat Sewa",
    description:
      "Compare Nothing and CMF phones, read the Nepal buying guide and estimate sample EMI payments with Fatafat Sewa.",
    url: "https://fatafatsewa.com/brand/nothing-phone-price-in-nepal",
    type: "website",
  },
};

export default function NothingPhonePricePage() {
  return <NothingBrandClient />;
}

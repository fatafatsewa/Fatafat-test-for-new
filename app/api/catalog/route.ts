import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const base = process.env.FATAFAT_API_BASE_URL;
  const key = process.env.FATAFAT_CONSUMER_KEY;
  const secret = process.env.FATAFAT_CONSUMER_SECRET;
  if (!base || !key || !secret) {
    return NextResponse.json({ configured: false, products: [], categories: [], message: "Add FATAFAT_API_BASE_URL, FATAFAT_CONSUMER_KEY and FATAFAT_CONSUMER_SECRET in Vercel Environment Variables to load live products." });
  }
  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "consumer-key": key,
    "consumer-secret": secret,
    "consumer-nonce": process.env.FATAFAT_CONSUMER_NONCE || "storefront",
    "consumer-device-id": process.env.FATAFAT_CONSUMER_DEVICE_ID || "web-storefront",
    "consumer-ip": process.env.FATAFAT_CONSUMER_IP || "127.0.0.1",
  };
  const endpoint = base.replace(/\/$/, "");
  try {
    const [productResponse, categoryResponse] = await Promise.all([
      fetch(endpoint + "/getallproducts", { method: "POST", headers, body: JSON.stringify({ language_id: Number(process.env.FATAFAT_LANGUAGE_ID || 1), page_number: 0, type: "new" }), cache: "no-store" }),
      fetch(endpoint + "/allcategories", { method: "POST", headers, body: JSON.stringify({ language_id: Number(process.env.FATAFAT_LANGUAGE_ID || 1) }), cache: "no-store" }),
    ]);
    if (!productResponse.ok || !categoryResponse.ok) throw new Error("Laravel API returned an unsuccessful response.");
    const [productData, categoryData] = await Promise.all([productResponse.json(), categoryResponse.json()]);
    return NextResponse.json({
      configured: true,
      products: productData?.data || productData?.products || [],
      categories: categoryData?.data || [],
      productMessage: productData?.message || null,
    });
  } catch (error) {
    return NextResponse.json({ configured: true, products: [], categories: [], message: error instanceof Error ? error.message : "Could not connect to the Laravel API." }, { status: 502 });
  }
}

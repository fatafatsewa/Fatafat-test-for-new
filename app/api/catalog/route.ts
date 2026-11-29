import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const base = process.env.FATAFAT_API_BASE_URL;
  const key = process.env.FATAFAT_CONSUMER_KEY;
  const secret = process.env.FATAFAT_CONSUMER_SECRET;
  if (!base || !key || !secret) {
    return NextResponse.json({ configured: false, products: [], categories: [], message: "Add FATAFAT_API_BASE_URL, FATAFAT_CONSUMER_KEY and FATAFAT_CONSUMER_SECRET in Vercel Environment Variables to load the live catalog." });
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
  const endpoint = base.replace(/\\/$/, "");
  const common = { language_id: Number(process.env.FATAFAT_LANGUAGE_ID || 1), currency_code: "NPR", type: "new" };
  try {
    const categoryResponse = await fetch(endpoint + "/allcategories", {
      method: "POST", headers,
      body: JSON.stringify({ language_id: common.language_id }),
      cache: "no-store",
    });
    if (!categoryResponse.ok) throw new Error("Laravel categories API returned an unsuccessful response.");
    const categoryData = await categoryResponse.json();

    // The legacy Laravel endpoint returns ten products per page (page_number * 10).
    // Fetch pages in sequence to avoid overloading the existing production API.
    const products: unknown[] = [];
    for (let page = 0; page < 100; page++) {
      const response = await fetch(endpoint + "/getallproducts", {
        method: "POST", headers,
        body: JSON.stringify({ ...common, page_number: page }),
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Laravel products API returned an unsuccessful response.");
      const payload = await response.json();
      const batch = Array.isArray(payload?.product_data) ? payload.product_data : [];
      products.push(...batch);
      if (batch.length < 10 || payload?.success === "0") break;
    }

    return NextResponse.json({
      configured: true,
      products,
      categories: Array.isArray(categoryData?.data) ? categoryData.data : [],
      totalProductsLoaded: products.length,
      productMessage: products.length ? "Live products loaded from Fatafat Sewa." : (categoryData?.message || "No active products were returned."),
    });
  } catch (error) {
    return NextResponse.json({ configured: true, products: [], categories: [], message: error instanceof Error ? error.message : "Could not connect to the Laravel API." }, { status: 502 });
  }
}

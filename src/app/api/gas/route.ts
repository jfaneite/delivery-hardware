import { NextResponse } from 'next/server';

// Revalidate this route every 24 hours (86400 seconds)
export const revalidate = 86400;

export async function GET() {
  try {
    // ==========================================
    // TODO: Implement actual web scraping of ENAP or BNC
    // For example, you could use 'cheerio' to fetch the HTML
    // from bncchile.cl and parse the price of Diesel/93/95.
    // ==========================================
    
    // const response = await fetch('https://bncchile.cl/some-endpoint');
    // const html = await response.text();
    // const parsedPrice = ...
    
    // For now, we simulate an API that returns 1275 CLP
    const currentGasPrice = 1275; 

    return NextResponse.json({
      price: currentGasPrice,
      currency: "CLP",
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Failed to fetch gas price:", error);
    return NextResponse.json({ error: "Failed to fetch gas price" }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';

// Revalidate this route every 24 hours (86400 seconds)
export const revalidate = 86400;

export async function GET() {
  try {
    const apiUrl = 'https://api.bencinaenlinea.cl/api/estaciones/precios_combustibles/3,11/reporte_regional?cod_region%5B0%5D=13';
    
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'Content-Type': 'application/json',
        'Origin': 'https://www.bencinaenlinea.cl',
        'Referer': 'https://www.bencinaenlinea.cl/',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36'
      },
      next: { revalidate: 86400 } // Cache for 24 hours
    });

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const json = await response.json();
    
    // El usuario especificó usar 'precio_max' del reporte regional (Metropolitana ID 13)
    const regionalData = json.data?.[0];
    
    if (!regionalData || !regionalData.precio_max) {
      throw new Error("No se pudo encontrar el precio máximo en la respuesta de la API");
    }

    const currentGasPrice = parseFloat(regionalData.precio_max);

    return NextResponse.json({
      price: currentGasPrice,
      currency: "CLP",
      updatedAt: new Date().toISOString(),
      source: "bencinaenlinea.cl"
    });
  } catch (error) {
    console.error("Error al obtener el precio de la bencina:", error);
    return NextResponse.json({ error: "Error al obtener el precio de la bencina" }, { status: 500 });
  }
}


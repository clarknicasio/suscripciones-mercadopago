// /api/mp/suscripciones/[id]/route.js
import { NextResponse } from "next/server";

export async function GET(_, { params }) {
  const { id } = await params; // 👈 importante usar await
  const accessToken = process.env.MP_ACCESS_TOKEN;

  if (!accessToken) {
    return NextResponse.json({ error: "Falta MP_ACCESS_TOKEN" }, { status: 500 });
  }

  try {
    const res = await fetch(`https://api.mercadopago.com/preapproval/${id}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Error al obtener suscripción:", data);
      return NextResponse.json({ error: data?.message || "Error al obtener suscripción" }, { status: res.status });
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error("GET suscripción error:", err);
    return NextResponse.json({ error: "Error inesperado" }, { status: 500 });
  }
}

// /api/mp/suscripciones/[id]/cancelar/route.js
import { NextResponse } from "next/server";

export async function POST(_, { params }) {
  const { id } = await params; // 👈 en App Router JS hay que await a params
  const accessToken = process.env.MP_ACCESS_TOKEN;

  if (!id) {
    return NextResponse.json({ error: "Falta el ID de suscripción" }, { status: 400 });
  }
  if (!accessToken) {
    return NextResponse.json({ error: "Falta MP_ACCESS_TOKEN" }, { status: 500 });
  }

  try {
    // MP: cancelar = PUT /preapproval/{id} con { status: "cancelled" }
    const res = await fetch(`https://api.mercadopago.com/preapproval/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: "cancelled" }),
      cache: "no-store",
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("MP cancel error:", data);
      return NextResponse.json(
        { error: data?.message || "No se pudo cancelar la suscripción", details: data },
        { status: res.status }
      );
    }

    return NextResponse.json({ ok: true, id: data.id, status: data.status });
  } catch (err) {
    console.error("Cancelar suscripción error:", err);
    return NextResponse.json({ error: "Error inesperado" }, { status: 500 });
  }
}

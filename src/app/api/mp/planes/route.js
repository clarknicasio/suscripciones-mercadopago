import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    const accessToken = process.env.MP_ACCESS_TOKEN;
    if (!accessToken) {
      return NextResponse.json({ error: "Falta MP_ACCESS_TOKEN" }, { status: 500 });
    }

    const { searchParams } = new URL(req.url);
    const status = (searchParams.get("status") || "active").trim();

    // 👇  cambio 1: agregamos tu application_id real
    const applicationId = process.env.MP_APPLICATION_ID; // ponelo en .env.local

    const url = new URL("https://api.mercadopago.com/preapproval_plan/search");
    if (status) url.searchParams.set("status", status);
    if (applicationId) url.searchParams.set("application_id", applicationId); // ← cambio 2

    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.message || "Error al listar planes", details: data },
        { status: res.status }
      );
    }

    return NextResponse.json(data); // incluye data.results
  } catch (err) {
    console.error("/api/mp/planes error", err);
    return NextResponse.json({ error: "Error inesperado" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";

export async function GET() {
  try {
    const token = process.env.MP_ACCESS_TOKEN || "";
    const tokenPrefix = token ? token.slice(0, 10) : "(vacío)";
    const isTest = token.startsWith("TEST-");
    const isProd = token.startsWith("APP_USR-");

    const res = await fetch("https://api.mercadopago.com/users/me", {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const data = await res.json();

    return NextResponse.json({
      token_prefix: tokenPrefix,
      token_kind: isProd ? "APP_USR (real)" : isTest ? "TEST (sandbox)" : "desconocido",
      whoami_status: res.status,
      whoami: data,
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

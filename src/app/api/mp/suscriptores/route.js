import { NextResponse } from "next/server";

const MP_BASE = "https://api.mercadopago.com";

export async function GET(req) {
  try {
    const accessToken = process.env.MP_ACCESS_TOKEN;
    if (!accessToken) {
      return NextResponse.json({ error: "Falta MP_ACCESS_TOKEN" }, { status: 500 });
    }

    const url = new URL(req.url);
    const status = url.searchParams.get("status") || undefined;
    const planId = url.searchParams.get("plan_id") || undefined;
    const q = url.searchParams.get("q") || undefined;
    const limit = url.searchParams.get("limit") || "20";
    const offset = url.searchParams.get("offset") || "0";

    const mpUrl = new URL(`${MP_BASE}/preapproval/search`);
    if (status) mpUrl.searchParams.set("status", status);
    if (planId) mpUrl.searchParams.set("preapproval_plan_id", planId);
    if (q) mpUrl.searchParams.set("q", q);
    mpUrl.searchParams.set("limit", limit);
    mpUrl.searchParams.set("offset", offset);

    const res = await fetch(mpUrl.toString(), {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json(
        { error: `Mercado Pago ${res.status}`, details: text.slice(0, 1000) },
        { status: res.status }
      );
    }

    const data = await res.json();
    const items = (data.results || []).map((s) => ({
      id: s.id,
      status: s.status,
      payer_email: s.payer_email,
      reason: s.reason,
      preapproval_plan_id: s.preapproval_plan_id || null,
      transaction_amount: s.auto_recurring?.transaction_amount ?? null,
      currency_id: s.auto_recurring?.currency_id ?? null,
      frequency: s.auto_recurring?.frequency ?? null,
      frequency_type: s.auto_recurring?.frequency_type ?? null,
      last_charged_date: s.last_charged_date || null,
      next_payment_date: s.next_payment_date || null,
      external_reference: s.external_reference || null,
    }));

    return NextResponse.json({
      items,
      paging: {
        total: data.paging?.total ?? items.length,
        limit: Number(limit),
        offset: Number(offset),
      },
    });
  } catch (e) {
    return NextResponse.json({ error: e?.message || "Error inesperado" }, { status: 500 });
  }
}

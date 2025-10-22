import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const accessToken = process.env.MP_ACCESS_TOKEN;
    if (!accessToken) {
      return NextResponse.json({ error: "Falta MP_ACCESS_TOKEN" }, { status: 500 });
    }

    const { planId, email } = await req.json();
    if (!planId || !email) {
      return NextResponse.json({ error: "Faltan planId o email" }, { status: 400 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const tempReturnUrl = `${baseUrl}/suscripcion/resultado`;

    // 🔹 Payload mínimo para flujo con plan + init_point (SIN status)
    const payload = {
      preapproval_plan_id: planId,
      payer_email: email,
      back_url: tempReturnUrl,
      // opcionalmente podés sumar:
      // external_reference: `user:${email}`,
      // reason: "Suscripción al plan X" // (no debería ser necesario si hay plan)
    };

    const res = await fetch("https://api.mercadopago.com/preapproval", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const data = await res.json();

    // 🔹 Log correcto según status
    if (!res.ok) {
      console.error("❌ MP /preapproval error:", { status: res.status, data });
      // Hint clave: si ves "card_token_id is required", casi seguro el planId no aplica a esa credencial o el plan no está activo.
      return NextResponse.json(
        { error: data?.message || "Error al crear la suscripción", details: data },
        { status: res.status }
      );
    }
    console.log("✅ /preapproval OK:", data);

    const initPoint = data.init_point || data.sandbox_init_point;
    if (!initPoint) {
      return NextResponse.json({ error: "MP no devolvió init_point", details: data }, { status: 502 });
    }

    // back_url “lindo” con el id recién creado
    const redirectUrl = `${baseUrl}/suscriptores/${data.id}`;

    // Intentá actualizar el back_url del preapproval (si falla, no rompas el flujo)
    try {
      await fetch(`https://api.mercadopago.com/preapproval/${data.id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ back_url: redirectUrl }),
        cache: "no-store",
      });
    } catch (e) {
      console.warn("⚠️ No se pudo actualizar back_url dinámico", e);
    }

    return NextResponse.json({
      ok: true,
      init_point: initPoint,
      id: data.id,
      redirect: redirectUrl,
    });
  } catch (err) {
    console.error("/api/mp/subscribe error", err);
    return NextResponse.json({ error: "Error inesperado" }, { status: 500 });
  }
}

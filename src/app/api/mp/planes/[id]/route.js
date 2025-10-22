import { NextResponse } from "next/server";

export async function GET(_, { params }) {
  const { id } = await params;

  try {
    const accessToken = process.env.MP_ACCESS_TOKEN;
    if (!accessToken) {
      return NextResponse.json(
        { error: "Falta MP_ACCESS_TOKEN en variables de entorno" },
        { status: 500 }
      );
    }

    const response = await fetch(`https://api.mercadopago.com/preapproval_plan/${id}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { error: "Error al obtener plan", detalle: errorData },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("Error al consultar plan:", error);
    return NextResponse.json(
      { error: "Error interno del servidor", detalle: error.message },
      { status: 500 }
    );
  }
}


async function archivePlan(id) {
  const accessToken = process.env.MP_ACCESS_TOKEN;
  const url = `https://api.mercadopago.com/preapproval_plan/${id}`;

  // Intento estándar: actualizar el plan (PUT). Algunos entornos aceptan status u otros campos.
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      // Estrategias típicas:
      // 1) Cambiar estado si el backend lo permite.
      status: "inactive",
      // 2) Opcionalmente, deshabilitar métodos de pago o setear un back_url dummy.
      // payment_methods_allowed: { installments: 1, payment_types: [] }
    }),
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok) {
    // Si no permite cambiar 'status', devolvemos error claro.
    throw new Error(data?.message || "La API no permitió desactivar el plan");
  }
  return data;
}

export async function DELETE(_req, { params }) {
  try {
    const accessToken = process.env.MP_ACCESS_TOKEN;
    if (!accessToken) {
      return NextResponse.json({ error: "Falta MP_ACCESS_TOKEN" }, { status: 500 });
    }
    const { id } = params;
    if (!id) return NextResponse.json({ error: "Falta id de plan" }, { status: 400 });

    const result = await archivePlan(id);
    return NextResponse.json({ ok: true, plan: result });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

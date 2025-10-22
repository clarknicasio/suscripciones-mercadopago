export async function GET() {
  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) return new Response("Falta MP_ACCESS_TOKEN", { status: 500 });

  const res = await fetch("https://api.mercadopago.com/preapproval/export", {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    return new Response(text, { status: res.status });
  }

  const blob = await res.blob();
  return new Response(blob, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="suscriptores.csv"`,
    },
  });
}

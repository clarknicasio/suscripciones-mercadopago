// src/app/(admin)/suscriptores/[id]/page.jsx
import CancelButton from "./CancelButton";

const fmtMoney = (n, c = "ARS") =>
  typeof n === "number"
    ? new Intl.NumberFormat("es-AR", { style: "currency", currency: c }).format(n)
    : "-";

const fmtDate = (s) => (s ? new Date(s).toLocaleString("es-AR") : "-");

async function getSuscripcion(id) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/mp/suscriptores/${id}`, { cache: "no-store" });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || "No se pudo obtener la suscripción");
  return data;
}

export default async function SuscripcionPage({ params }) {
  // ⬇⬇⬇ CORRECCIÓN: params es Promise en Next 15
  const { id } = await params;

  const data = await getSuscripcion(id);

  const {
    payer_email,
    status,
    reason,
    date_created,
    next_payment_date,
    auto_recurring = {},
  } = data || {};

  const {
    transaction_amount,
    currency_id,
    frequency,
    frequency_type,
    start_date,
    end_date,
  } = auto_recurring || {};

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">Suscripción</h1>
        <p className="text-sm text-gray-500">ID: {id}</p>
      </header>

      {/* Estado / Cancelar */}
      <section className="flex flex-wrap items-center gap-3">
        <span
          className={[
            "inline-flex items-center rounded-full px-3 py-1 text-sm font-medium",
            status === "authorized"
              ? "bg-green-100 text-green-800"
              : status === "cancelled"
              ? "bg-red-100 text-red-800"
              : "bg-gray-100 text-gray-800",
          ].join(" ")}
        >
          Estado: {status || "-"}
        </span>

        {/* Botón cliente separado */}
        <CancelButton id={id} status={status} />
      </section>

      {/* Datos principales */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card label="Email del pagador" value={payer_email || "-"} />
        <Card label="Concepto / Plan" value={reason || "-"} />
        <Card label="Creada" value={fmtDate(date_created)} />
        <Card label="Próximo cobro" value={fmtDate(next_payment_date)} />
      </section>

      {/* Recurrencia */}
      <section>
        <h2 className="text-lg font-semibold mb-3">Recurrencia</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card label="Monto" value={fmtMoney(transaction_amount, currency_id || "ARS")} />
          <Card
            label="Frecuencia"
            value={frequency && frequency_type ? `${frequency} ${frequency_type}` : "-"}
          />
          <Card label="Moneda" value={currency_id || "ARS"} />
          <Card label="Inicio" value={fmtDate(start_date)} />
          <Card label="Fin" value={fmtDate(end_date)} />
        </div>
      </section>

      <details className="mt-6">
        <summary className="cursor-pointer text-sm text-gray-600">Ver JSON completo</summary>
        <pre className="mt-2 text-xs bg-gray-50 p-3 rounded overflow-x-auto">
{JSON.stringify(data, null, 2)}
        </pre>
      </details>
    </div>
  );
}

function Card({ label, value }) {
  return (
    <div className="rounded-2xl border border-gray-200 p-4">
      <div className="text-xs uppercase tracking-wide text-gray-500">{label}</div>
      <div className="mt-1 text-base">{value}</div>
    </div>
  );
}

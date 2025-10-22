"use client";
import { useEffect, useMemo, useState } from "react";

function freqLabel(freq, type) {
  if (!freq || !type) return "";
  const t = String(type).toLowerCase();
  if (t === "months") return `cada ${freq === 1 ? "mes" : `${freq} meses`}`;
  if (t === "days") return `cada ${freq === 1 ? "día" : `${freq} días`}`;
  return `cada ${freq} ${type}`;
}

const SUBSCRIBE_ENDPOINT = "/api/mp/subscribe";

export default function SuscripcionPage() {
  const [plans, setPlans] = useState([]);
  const [loadingId, setLoadingId] = useState(null);
  const [email, setEmail] = useState(""); // ← “Usuario” del comprador sandbox

  const fallbackPlans = useMemo(() => {
    try {
      const raw = process.env.NEXT_PUBLIC_MP_PLANS;
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) {
          return arr.map((p) => ({
            id: p.planId,
            reason: p.label || "Plan",
            amount: p.amount ?? 0,
            currency: p.currency ?? "ARS",
            frequency: p.frequency ?? 1,
            frequency_type: p.frequency_type ?? "months",
            trial_period_days: 0,
          }));
        }
      }
    } catch {}
    return [];
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/mp/planes?status=active", { cache: "no-store" });
        if (!res.ok) throw new Error("No se pudieron cargar los planes");
        const data = await res.json();
        const items = (data?.results || []).map((p) => ({
          id: p.id,
          status: p.status,
          reason: p.reason ?? p.name ?? "Plan",
          amount: p.auto_recurring?.transaction_amount ?? 0,
          currency: p.auto_recurring?.currency_id ?? "ARS",
          frequency: p.auto_recurring?.frequency,
          frequency_type: p.auto_recurring?.frequency_type,
          trial_period_days:
            p.auto_recurring?.free_trial?.frequency_type === "days"
              ? Number(p.auto_recurring.free_trial.frequency) || 0
              : 0,
        }));
        setPlans(items);
      } catch {
        setPlans(fallbackPlans);
      }
    })();
  }, [fallbackPlans]);

  async function suscribirme(planId) {
    if (!planId) return alert("Falta planId");
    if (!email) return alert("Ingresá el email sandbox (el campo 'Usuario' que te dio MP)");
    setLoadingId(planId);

    try {
      const res = await fetch(SUBSCRIBE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          email, // ← obligatorio para que MP genere el init_point del checkout
          backUrl: `${window.location.origin}/suscripcion/resultado`,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        // Si MP exige card_token_id, abrimos el checkout público del plan como fallback
        const needsCardToken =
          json?.error?.toString()?.includes("card_token_id is required") ||
          json?.details?.message?.toString()?.includes("card_token_id is required");

        if (needsCardToken) {
          // Checkout público del plan: login con el usuario sandbox y seguís
          const publicCheckout = `https://www.mercadopago.com.ar/subscriptions/checkout?preapproval_plan_id=${encodeURIComponent(
            planId
          )}`;
          window.location.href = publicCheckout;
          return;
        }

        throw new Error(json?.error || "Error al crear la suscripción");
      }

      if (!json.init_point) throw new Error("No se recibió init_point de MP");
      window.location.href = json.init_point; // abre checkout MP (logueo o tarjeta ficticia)
    } catch (e) {
      alert(e.message || "Error inesperado");
      console.error(e);
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-3xl p-6 space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">Suscribite</h1>
        <p className="text-sm text-gray-500">
          Elegí un plan, ingresá el email sandbox (campo <b>Usuario</b>) y continuá en Mercado Pago.
        </p>
        <div className="flex gap-3 pt-2">
          <input
            type="email"
            placeholder="EMAIL SANDBOX (Usuario de MP)"
            className="w-full rounded-lg border px-3 py-2 outline-none"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {plans.length === 0 && (
          <div className="col-span-2 text-center text-gray-500">
            No hay planes activos disponibles.
          </div>
        )}

        {plans.map((p) => (
          <div key={p.id} className="rounded-2xl border p-4 shadow-sm">
            <div className="mb-2 text-lg font-medium">{p.reason || "Plan"}</div>
            <div className="text-3xl font-semibold">
              {p.currency}{" "}
              {Number(p.amount).toLocaleString("es-AR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>
            <div className="text-sm text-gray-500">
              {freqLabel(p.frequency, p.frequency_type)}
              {p.trial_period_days ? ` • ${p.trial_period_days} días de prueba` : ""}
            </div>
            <button
              disabled={loadingId === p.id}
              onClick={() => suscribirme(p.id)}
              className="mt-4 w-full rounded-xl bg-black text-white py-2 hover:opacity-90 disabled:opacity-50"
            >
              {loadingId === p.id ? "Generando..." : "Suscribirme"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

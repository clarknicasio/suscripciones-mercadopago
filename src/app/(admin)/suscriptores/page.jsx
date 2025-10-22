"use client";
import { useEffect, useMemo, useState } from "react";

export default function SuscriptoresPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [planId, setPlanId] = useState("");
  const [page, setPage] = useState(0);
  const perPage = 20;
  const [total, setTotal] = useState(0);
  const offset = page * perPage;

  const params = useMemo(() => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (status) p.set("status", status);
    if (planId) p.set("plan_id", planId);
    p.set("limit", String(perPage));
    p.set("offset", String(offset));
    return p.toString();
  }, [q, status, planId, perPage, offset]);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/mp/suscriptores?${params}`, { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error(await r.text());
        return r.json();
      })
      .then((data) => {
        setItems(data.items || []);
        setTotal(data.paging?.total || 0);
      })
      .catch((e) => {
        console.error(e);
        alert("Error cargando suscriptores");
      })
      .finally(() => setLoading(false));
  }, [params]);

  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Suscriptores</h1>

      <div className="flex flex-wrap gap-2 items-end">
        <div className="flex flex-col">
          <label className="text-sm">Buscar (email / motivo)</label>
          <input
            className="border rounded px-2 py-1"
            placeholder="usuario@mail.com, 'Plan Premium'..."
            value={q}
            onChange={(e) => { setPage(0); setQ(e.target.value); }}
          />
        </div>

        <div className="flex flex-col">
          <label className="text-sm">Estado</label>
          <select
            className="border rounded px-2 py-1"
            value={status}
            onChange={(e) => { setPage(0); setStatus(e.target.value); }}
          >
            <option value="">Todos</option>
            <option value="authorized">Autorizado</option>
            <option value="paused">Pausado</option>
            <option value="cancelled">Cancelado</option>
            <option value="pending">Pendiente</option>
          </select>
        </div>

        <div className="flex flex-col">
          <label className="text-sm">Plan (preapproval_plan_id)</label>
          <input
            className="border rounded px-2 py-1"
            placeholder="plan_123..."
            value={planId}
            onChange={(e) => { setPage(0); setPlanId(e.target.value); }}
          />
        </div>

        <a className="ml-auto border rounded px-3 py-2 hover:bg-gray-50" href="/api/mp/suscriptores/export">
          Exportar CSV
        </a>
      </div>

      <div className="border rounded overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-3 py-2">Email</th>
              <th className="text-left px-3 py-2">Estado</th>
              <th className="text-left px-3 py-2">Plan</th>
              <th className="text-left px-3 py-2">Motivo</th>
              <th className="text-right px-3 py-2">Monto</th>
              <th className="text-left px-3 py-2">Frecuencia</th>
              <th className="text-left px-3 py-2">Próx. cobro</th>
              <th className="text-left px-3 py-2">Últ. cobro</th>
              <th className="text-left px-3 py-2">ID</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-3 py-4" colSpan={9}>Cargando...</td></tr>
            ) : items.length === 0 ? (
              <tr><td className="px-3 py-4" colSpan={9}>Sin resultados</td></tr>
            ) : (
              items.map((s) => (
                <tr key={s.id} className="border-t">
                  <td className="px-3 py-2">{s.payer_email || "-"}</td>
                  <td className="px-3 py-2">{s.status}</td>
                  <td className="px-3 py-2">{s.preapproval_plan_id || "-"}</td>
                  <td className="px-3 py-2">{s.reason || "-"}</td>
                  <td className="px-3 py-2 text-right">
                    {s.transaction_amount != null ? `${s.transaction_amount} ${s.currency_id ?? ""}` : "-"}
                  </td>
                  <td className="px-3 py-2">
                    {s.frequency && s.frequency_type ? `${s.frequency} ${s.frequency_type}` : "-"}
                  </td>
                  <td className="px-3 py-2">{s.next_payment_date ? new Date(s.next_payment_date).toLocaleString() : "-"}</td>
                  <td className="px-3 py-2">{s.last_charged_date ? new Date(s.last_charged_date).toLocaleString() : "-"}</td>
                  <td className="px-3 py-2">{s.id}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm">
          {total} resultados • Página {page + 1} / {totalPages}
        </span>
        <div className="flex gap-2">
          <button
            className="border rounded px-3 py-2 disabled:opacity-50"
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            Anterior
          </button>
          <button
            className="border rounded px-3 py-2 disabled:opacity-50"
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  );
}

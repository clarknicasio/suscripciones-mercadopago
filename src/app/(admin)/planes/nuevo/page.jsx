"use client";
import { useState } from "react";

export default function PlanNuevoPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [form, setForm] = useState({
    reason: "Plan Mensual",
    description: "Acceso premium mensual",
    amount: 10000,
    frequencyType: "months",
    frequency: 1,
    freeTrialDays: 0,
    backUrl: "https://backurlsandbox.com/ok",
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/mp/planes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: form.reason,
          description: form.description || undefined,
          amount: Number(form.amount),
          frequencyType: form.frequencyType,
          frequency: Number(form.frequency),
          freeTrialDays: Number(form.freeTrialDays) || 0,
          backUrl: form.backUrl || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Error creando plan");
      setResult(data.plan);
    } catch (err) {
      setResult({ error: err.message });
    } finally {
      setLoading(false);
    }
  }

  function update(k, v) {
    setForm((s) => ({ ...s, [k]: v }));
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Crear plan de suscripción</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Nombre del plan</label>
          <input
            className="w-full border rounded-md px-3 py-2"
            value={form.reason}
            onChange={(e) => update("reason", e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Descripción</label>
          <input
            className="w-full border rounded-md px-3 py-2"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Monto (ARS)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              className="w-full border rounded-md px-3 py-2"
              value={form.amount}
              onChange={(e) => update("amount", e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Frecuencia</label>
            <input
              type="number"
              min="1"
              className="w-full border rounded-md px-3 py-2"
              value={form.frequency}
              onChange={(e) => update("frequency", e.target.value)}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Tipo de frecuencia</label>
            <select
              className="w-full border rounded-md px-3 py-2"
              value={form.frequencyType}
              onChange={(e) => update("frequencyType", e.target.value)}
            >
              <option value="months">Meses</option>
              <option value="days">Días</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Días de prueba gratis</label>
            <input
              type="number"
              min="0"
              className="w-full border rounded-md px-3 py-2"
              value={form.freeTrialDays}
              onChange={(e) => update("freeTrialDays", e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Back URL (opcional)</label>
          <input
            className="w-full border rounded-md px-3 py-2"
            placeholder="https://tuapp.com/planes/ok"
            value={form.backUrl}
            onChange={(e) => update("backUrl", e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-black text-white disabled:opacity-50"
        >
          {loading ? "Creando..." : "Crear plan"}
        </button>
      </form>

      {result && (
        <div className="mt-6 border rounded-md p-4 bg-gray-50">
          {result?.error ? (
            <p className="text-red-600">{result.error}</p>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Plan creado correctamente</p>
              <div className="text-sm">
                <span className="font-medium">plan.id:</span> {result.id}
              </div>
              <div className="text-sm break-all">
                <span className="font-medium">init_point:</span>{" "}
                {result.init_point ? (
                  <a
                    className="text-blue-600 underline"
                    href={result.init_point}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {result.init_point}
                  </a>
                ) : (
                  <span>No provisto</span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

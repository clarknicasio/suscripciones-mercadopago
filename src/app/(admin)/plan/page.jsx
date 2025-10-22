"use client";

import { useState } from "react";

export default function PlanPage() {
  const [planId, setPlanId] = useState("");
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const buscarPlan = async () => {
    if (!planId) {
      alert("Ingresá un Plan ID");
      return;
    }

    setLoading(true);
    setError(null);
    setPlan(null);

    try {
      const res = await fetch(`/api/mp/planes/${planId}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Error desconocido");
        return;
      }

      setPlan(data);
    } catch (err) {
      setError("Error al conectar con el servidor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h1 style={{ fontSize: "1.8rem", marginBottom: "1rem" }}>
        Buscar Plan de Mercado Pago
      </h1>

      <div style={{ marginBottom: "1rem" }}>
        <input
          type="text"
          value={planId}
          onChange={(e) => setPlanId(e.target.value)}
          placeholder="Ingresá el Plan ID"
          style={{
            padding: "0.5rem",
            fontSize: "1rem",
            width: "300px",
            marginRight: "0.5rem",
          }}
        />
        <button
          onClick={buscarPlan}
          disabled={loading}
          style={{
            padding: "0.5rem 1rem",
            fontSize: "1rem",
            cursor: "pointer",
            backgroundColor: "#009ee3",
            color: "white",
            border: "none",
            borderRadius: "4px",
          }}
        >
          {loading ? "Buscando..." : "Buscar"}
        </button>
      </div>

      {error && (
        <div style={{ color: "red", marginTop: "1rem" }}>
          ❌ {error}
        </div>
      )}

      {plan && (
        <div
          style={{
            marginTop: "2rem",
            padding: "1rem",
            border: "1px solid #ccc",
            borderRadius: "8px",
            maxWidth: "700px",
          }}
        >
          <h2>Datos del plan</h2>
          <p><strong>ID:</strong> {plan.id}</p>
          <p><strong>Motivo:</strong> {plan.reason}</p>
          <p><strong>Estado:</strong> {plan.status}</p>

          {plan.auto_recurring && (
            <>
              <p><strong>Monto:</strong> {plan.auto_recurring.transaction_amount} {plan.auto_recurring.currency_id}</p>
              <p><strong>Frecuencia:</strong> cada {plan.auto_recurring.frequency} {plan.auto_recurring.frequency_type}</p>
              <p><strong>Inicio:</strong> {plan.auto_recurring.start_date}</p>
              <p><strong>Fin:</strong> {plan.auto_recurring.end_date}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// src/app/(admin)/suscriptores/[id]/CancelButton.jsx
"use client";

export default function CancelButton({ id, status }) {
  if (status === "cancelled") {
    return <span className="text-sm text-gray-500">La suscripción ya está cancelada.</span>;
  }

  const onClick = async (e) => {
    if (!confirm("¿Cancelar la suscripción? Esta acción es permanente.")) return;

    const btn = e.currentTarget;
    btn.disabled = true;
    const original = btn.textContent;
    btn.textContent = "Cancelando...";

    try {
      const res = await fetch(`/api/mp/suscriptores/${id}/cancelar`, { method: "POST" });
      const j = await res.json();
      if (!res.ok) {
        alert(j?.error || "No se pudo cancelar.");
        btn.disabled = false;
        btn.textContent = original;
        return;
      }
      alert("Suscripción cancelada.");
      location.reload();
    } catch {
      alert("Error inesperado al cancelar.");
      btn.disabled = false;
      btn.textContent = original;
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium border transition bg-red-600 text-white border-red-700 hover:bg-red-700"
    >
      Cancelar
    </button>
  );
}

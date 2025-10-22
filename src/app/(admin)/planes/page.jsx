"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function PlanesAdminPage() {
  const [loading, setLoading] = useState(false);
  const [planes, setPlanes] = useState([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("active"); // "active" | "inactive" | ""(todos)

  async function fetchPlanes(s = status) {
    setLoading(true);
    setError("");
    try {
      const qs = s ? `?status=${encodeURIComponent(s)}` : "";
      const res = await fetch(`/api/mp/planes${qs}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al obtener planes");
      setPlanes(data.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchPlanes(); }, []);

  useEffect(() => { fetchPlanes(status); /* refetch al cambiar filtro */ }, [status]);

  async function archivarPlan(id) {
    if (!id) return;
    if (!confirm("¿Archivar/desactivar este plan?")) return;
    try {
      const res = await fetch(`/api/mp/planes/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo archivar el plan");
      await fetchPlanes();
      alert("Plan archivado/desactivado.");
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Planes creados en Mercado Pago</h1>
        <div className="flex items-center gap-3">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="border rounded px-3 py-2 text-sm"
            title="Filtro por estado"
          >
            <option value="active">Activos</option>
            <option value="">Todos</option>
            <option value="inactive">Inactivos</option>
          </select>
          <Link href="/planes/nuevo" className="px-4 py-2 rounded bg-emerald-600 text-white hover:opacity-90">
            + Crear plan
          </Link>
        </div>
      </div>

      {loading && <p className="text-gray-500">Cargando planes...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        planes.length === 0 ? (
          <p className="text-gray-500">No hay planes para el filtro seleccionado.</p>
        ) : (
          <div className="border rounded-md overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="p-2">Nombre</th>
                  <th className="p-2">Monto</th>
                  <th className="p-2">Frecuencia</th>
                  <th className="p-2">Estado</th>
                  <th className="p-2 w-40">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {planes.map((p) => (
                  <tr key={p.id} className="border-t hover:bg-gray-50">
                    <td className="p-2">{p.reason}</td>
                    <td className="p-2">
                      ${p.auto_recurring?.transaction_amount?.toLocaleString("es-AR")}
                    </td>
                    <td className="p-2">
                      {p.auto_recurring?.frequency}{" "}
                      {p.auto_recurring?.frequency_type === "months" ? "mes(es)" : "día(s)"}
                    </td>
                    <td className="p-2">{p.status}</td>
                    <td className="p-2 space-x-3">
                      {p.init_point ? (
                        <a
                          href={p.init_point}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 underline"
                          title="Ver checkout del plan"
                        >
                          Ver
                        </a>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                      {p.status === "active" ? (
                        <button
                          onClick={() => archivarPlan(p.id)}
                          className="text-rose-600 hover:underline"
                          title="Archivar / desactivar por API"
                        >
                          Archivar
                        </button>
                      ) : (
                        <span className="text-gray-400">Archivado</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-xs text-gray-500 p-2">
              Tip: si ves planes “inactivos” en el listado, es porque el filtro está en <em>Todos</em>. Cambiá a “Activos”.
            </p>
          </div>
        )
      )}
    </div>
  );
}

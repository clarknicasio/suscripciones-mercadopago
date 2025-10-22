"use client";
import { useEffect, useState } from "react";

export default function WhoamiPage() {
  const [info, setInfo] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/mp/whoami", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Error desconocido");
        setInfo(data);
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  return (
    <div className="mx-auto max-w-2xl p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Ver credenciales activas (whoami)</h1>
      <p className="text-sm text-gray-500">
        Muestra qué usuario de Mercado Pago está asociado al <b>MP_ACCESS_TOKEN</b> actual.
      </p>

      {error && (
        <div className="rounded-md bg-red-50 p-4 text-red-600">
          Error: {error}
        </div>
      )}

      {!error && !info && <p className="text-gray-500">Cargando...</p>}

      {info && (
        <div className="rounded-lg border p-4 space-y-2">
          <div><b>Tipo de token:</b> {info.token_kind}</div>
          <div><b>Token (inicio):</b> {info.token_prefix}</div>
          <div><b>Status:</b> {info.whoami_status}</div>

          {info.whoami && (
            <>
              <div><b>Usuario ID:</b> {info.whoami.id}</div>
              <div><b>Nickname:</b> {info.whoami.nickname}</div>
              <div><b>Email:</b> {info.whoami.email}</div>
              <div><b>Sitio:</b> {info.whoami.site_id}</div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

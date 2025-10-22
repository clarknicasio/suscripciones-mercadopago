export default function Resultado() {
  // Podés leer query params que MP adjunta (status, id, etc.)
  return (
    <div className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-semibold mb-2">¡Gracias!</h1>
      <p className="text-gray-600">
        Si el pago está pendiente, te vamos a avisar cuando se apruebe.
      </p>
    </div>
  );
}

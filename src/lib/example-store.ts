/**
 * Datos genéricos de la muestra. Los reales se escriben en `store`, en `src/lib/data.ts`.
 * Ninguno puede llegar a una persona real: en España ningún teléfono empieza por 0
 * y los dominios .example están reservados y no se pueden registrar.
 */
export const EXAMPLE_STORE = {
  whatsapp: "+34 000 000 000",
  phone: "+34 000 000 000",
  email: "hola@lareserva.example",
  legalName: "Empresa de ejemplo, S. L.",
  taxId: "NIF de ejemplo",
  address: "Calle de Ejemplo, s/n, 00000 Ciudad de ejemplo",
  hours: "Horario de ejemplo: de lunes a sábado, de 10:00 a 20:00",
};

const LABELS: Record<keyof typeof EXAMPLE_STORE, string> = {
  whatsapp: "WhatsApp", phone: "teléfono", email: "correo", legalName: "razón social", taxId: "NIF", address: "dirección", hours: "horario",
};

const plain = (s: string) => s.replace(/\s/g, "").toLowerCase();

/** Nombres de los datos que siguen siendo genéricos. Mientras quede alguno, la web se anuncia como muestra y no enlaza a WhatsApp. */
export const examplesLeft = (store: Partial<Record<keyof typeof EXAMPLE_STORE, string>>) =>
  (Object.keys(LABELS) as (keyof typeof EXAMPLE_STORE)[])
    .filter((k) => plain(store[k] ?? "") === plain(EXAMPLE_STORE[k]))
    .map((k) => LABELS[k]);

import { useId } from "react";

type Props = React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; error?: string; hint?: string };

export function Field({ label, error, hint, className = "", ...input }: Props) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id}>{label}</label>
      <input id={id} className="campo mt-1" aria-invalid={!!error} aria-describedby={error || hint ? `${id}-d` : undefined} {...input} />
      {(error || hint) && <p id={`${id}-d`} className={`mt-1 text-sm ${error ? "text-alerta" : "text-gris"}`}>{error ?? hint}</p>}
    </div>
  );
}

export function BirthDate({ error, values = {} }: { error?: string; values?: Record<string, string> }) {
  const part = (name: string, label: string, max: number, ph: string, auto: string) => (
    <label className="block">
      <span className="text-sm">{label}</span>
      <input name={name} inputMode="numeric" pattern="[0-9]*" maxLength={max} placeholder={ph} required autoComplete={auto} defaultValue={values[name]} aria-invalid={!!error} aria-describedby="fecha-error" className="campo text-center text-lg text-negro" />
    </label>
  );
  return (
    <fieldset>
      <legend>Fecha de nacimiento</legend>
      <div className="mt-1 grid grid-cols-[1fr_1fr_1.4fr] gap-3">
        {part("day", "Día", 2, "7", "bday-day")}{part("month", "Mes", 2, "4", "bday-month")}{part("year", "Año", 4, "1990", "bday-year")}
      </div>
      <p id="fecha-error" className="mt-1 text-sm text-alerta">{error}</p>
    </fieldset>
  );
}

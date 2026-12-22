import { formatPrice } from "@/lib/format";

type Totals = { subtotalCents: number; promotionCents: number; couponCents: number; shippingCents: number; totalCents: number };

export function Summary({ t, coupon }: { t: Totals; coupon?: string | null }) {
  const row = "flex justify-between gap-4 py-2";
  return (
    <dl className="tabular-nums">
      <div className={row}><dt>Subtotal</dt><dd>{formatPrice(t.subtotalCents)}</dd></div>
      {t.promotionCents > 0 && <div className={row}><dt>Promociones</dt><dd>−{formatPrice(t.promotionCents)}</dd></div>}
      {t.couponCents > 0 && <div className={row}><dt>Cupón {coupon}</dt><dd>−{formatPrice(t.couponCents)}</dd></div>}
      <div className={row}><dt>Envío</dt><dd>{t.shippingCents ? formatPrice(t.shippingCents) : "Gratis"}</dd></div>
      <div className="mt-2 flex justify-between gap-4 border-t border-negro/40 pt-4 text-2xl font-medium"><dt>Total</dt><dd>{formatPrice(t.totalCents)}</dd></div>
      <p className="text-sm text-gris">IVA incluido</p>
    </dl>
  );
}

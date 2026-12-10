"use client";

import Script from "next/script";
import { useActionState } from "react";
import { reportPrice, type ActionState } from "@/app/actions";
import { FUEL_LABEL } from "@/lib/fuels";
import type { Fuel } from "@/lib/types";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function ReportForm({ stationId, fuels }: { stationId: string; fuels: Fuel[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(reportPrice, { ok: false, message: "" });
  return (
    <form action={action} className="space-y-3 rounded-xl border border-line bg-white p-5">
      <h2 className="text-lg font-semibold">Raporto çmimin</h2>
      <p className="text-sm text-muted">Ishe në këtë stacion? Shkruaj çmimin që pe në tabelë. Nuk duhet llogari.</p>
      <input type="hidden" name="stationId" value={stationId} />
      <div className="flex flex-wrap gap-3">
        <label className="flex flex-col text-sm">
          Karburanti
          <select name="fuel" className="mt-1 rounded-md border border-line px-3 py-2" defaultValue={fuels[0]}>
            {fuels.map((f) => (
              <option key={f} value={f}>
                {FUEL_LABEL[f]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-sm">
          Çmimi (lekë/litër)
          <input
            name="price"
            inputMode="decimal"
            required
            pattern="[0-9]+([.,][0-9]{1,2})?"
            placeholder="p.sh. 185"
            className="mt-1 w-36 rounded-md border border-line px-3 py-2"
          />
        </label>
      </div>
      {TURNSTILE_SITE_KEY && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
          <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} />
        </>
      )}
      <button disabled={pending} className="rounded-md bg-brand px-4 py-2 font-medium text-white hover:bg-brand-dark disabled:opacity-60">
        {pending ? "Duke dërguar…" : "Dërgo"}
      </button>
      {state.message && (
        <p role="status" className={`text-sm ${state.ok ? "text-cheap" : "text-pricey"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}

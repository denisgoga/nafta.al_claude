"use client";

import { CheckCircle2, Send, XCircle } from "lucide-react";
import Script from "next/script";
import { useActionState } from "react";
import { reportClosed, reportPrice, type ActionState } from "@/app/actions";
import { FUEL_LABEL } from "@/lib/fuels";
import type { Fuel } from "@/lib/types";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const EMPTY: ActionState = { ok: false, message: "" };

function Status({ state }: { state: ActionState }) {
  if (!state.message) return null;
  const Icon = state.ok ? CheckCircle2 : XCircle;
  return (
    <p role="status" className={`flex items-start gap-2 text-sm ${state.ok ? "text-cheap" : "text-pricey"}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      {state.message}
    </p>
  );
}

export function ReportForm({ stationId, fuels }: { stationId: string; fuels: Fuel[] }) {
  const [state, action, pending] = useActionState(reportPrice, EMPTY);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="stationId" value={stationId} />
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Karburanti</legend>
        <div className="grid grid-cols-3 gap-2">
          {fuels.map((f, i) => (
            <label key={f} className="cursor-pointer">
              <input type="radio" name="fuel" value={f} defaultChecked={i === 0} className="peer sr-only" />
              <span className="block rounded-xl border border-line px-3 py-2.5 text-center text-sm font-semibold text-muted transition peer-checked:border-brand peer-checked:bg-brand-soft peer-checked:text-brand-dark">
                {FUEL_LABEL[f]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="mb-2 block text-sm font-medium">Çmimi në tabelë</span>
        <span className="relative block">
          <input
            name="price"
            inputMode="decimal"
            required
            pattern="[0-9]+([.,][0-9]{1,2})?"
            placeholder="185"
            className="tabular h-14 w-full rounded-xl border border-line bg-paper pl-4 pr-20 font-display text-2xl font-bold outline-none ring-brand/30 focus:border-brand focus:bg-white focus:ring-4"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-muted">lekë/l</span>
        </span>
      </label>
      {TURNSTILE_SITE_KEY && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
          <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} />
        </>
      )}
      <button
        disabled={pending}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand font-semibold text-white transition hover:bg-brand-dark disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {pending ? "Duke dërguar…" : "Dërgo çmimin"}
      </button>
      <Status state={state} />
    </form>
  );
}

export function ClosedForm({ stationId }: { stationId: string }) {
  const [state, action, pending] = useActionState(reportClosed, EMPTY);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="stationId" value={stationId} />
      <button disabled={pending} className="text-sm font-medium text-muted underline decoration-dotted underline-offset-4 hover:text-pricey disabled:opacity-60">
        {pending ? "Duke dërguar…" : "Ky stacion nuk ekziston më"}
      </button>
      <Status state={state} />
    </form>
  );
}

"use client";

import { createClient, type Session } from "@supabase/supabase-js";
import { useEffect, useMemo, useState } from "react";
import { CITY_BY_SLUG } from "@/lib/cities";
import { FUEL_LABEL } from "@/lib/fuels";
import { FUELS, type Fuel } from "@/lib/types";
import { loadPanel, saveCompanyPrices, type PanelCompany } from "./actions";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

type FuelInputs = Partial<Record<Fuel, string>>;

export function Panel() {
  const supabase = useMemo(() => (URL && ANON ? createClient(URL, ANON) : null), []);
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [companies, setCompanies] = useState<PanelCompany[] | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    if (!session) return;
    loadPanel(session.access_token).then((res) => {
      if ("error" in res) setMessage(res.error);
      else setCompanies(res.companies);
    });
  }, [session]);

  if (!supabase) return <p className="text-muted">Paneli nuk është aktiv ende në këtë server.</p>;

  if (!session) {
    return (
      <form
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          const { error } = await supabase.auth.signInWithOtp({
            email,
            options: { emailRedirectTo: `${window.location.origin}/panel`, shouldCreateUser: false },
          });
          if (error) setMessage("Nuk u dërgua. Kontrolloni adresën ose na shkruani.");
          else setSent(true);
        }}
      >
        <label className="flex flex-col text-sm">
          Email-i i kompanisë
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 rounded-xl border border-line bg-paper px-3 py-2.5 outline-none focus:border-brand focus:bg-white" />
        </label>
        <button className="rounded-xl bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark">Më dërgo lidhjen e hyrjes</button>
        {sent && <p className="text-sm text-cheap">Kontrolloni email-in dhe hapni lidhjen.</p>}
        {message && <p className="text-sm text-pricey">{message}</p>}
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted">{session.user.email}</span>
        <button className="underline" onClick={() => supabase.auth.signOut()}>
          Dil
        </button>
      </div>
      {message && <p className="text-sm text-pricey">{message}</p>}
      {companies?.length === 0 && <p>Llogaria juaj nuk është lidhur ende me një kompani. Na shkruani te info@nafta.al.</p>}
      {companies?.map((c) => (
        <CompanyForm key={c.slug} company={c} token={session.access_token} />
      ))}
    </div>
  );
}

function CompanyForm({ company, token }: { company: PanelCompany; token: string }) {
  const [all, setAll] = useState<FuelInputs>({});
  const [stations, setStations] = useState<Record<string, FuelInputs>>({});
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [saving, setSaving] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true);
        setStatus(await saveCompanyPrices({ token, companySlug: company.slug, all: all as Record<Fuel, string>, stations: stations as Record<string, Record<Fuel, string>> }));
        setSaving(false);
      }}
    >
      <h2 className="text-lg font-semibold">
        {company.name} <span className="text-sm font-normal text-muted">({company.stations.length} stacione)</span>
      </h2>
      <fieldset className="flex flex-wrap gap-3">
        <legend className="mb-2 text-sm text-muted">Çmimi për të gjitha stacionet (lekë/litër). Lëreni bosh për ta mos ndryshuar.</legend>
        {FUELS.map((f) => (
          <label key={f} className="flex flex-col text-sm">
            {FUEL_LABEL[f]}
            <input
              inputMode="decimal"
              value={all[f] ?? ""}
              onChange={(e) => setAll({ ...all, [f]: e.target.value })}
              className="mt-1 w-28 rounded-xl border border-line bg-paper px-3 py-2.5 outline-none focus:border-brand focus:bg-white"
            />
          </label>
        ))}
      </fieldset>
      <details>
        <summary className="cursor-pointer text-sm text-brand">Çmim të ndryshëm për stacione të veçanta</summary>
        <table className="mt-3 w-full text-sm">
          <thead className="text-left text-muted">
            <tr>
              <th className="py-1 font-medium">Stacioni</th>
              {FUELS.map((f) => (
                <th key={f} className="py-1 font-medium">
                  {FUEL_LABEL[f]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {company.stations.map((s) => (
              <tr key={s.id} className="border-t border-line">
                <td className="py-1 pr-2">
                  {s.name}
                  <span className="block text-xs text-muted">{CITY_BY_SLUG.get(s.city)?.name}</span>
                </td>
                {FUELS.map((f) => (
                  <td key={f} className="py-1 pr-2">
                    <input
                      inputMode="decimal"
                      placeholder={s.prices[f] ? String(s.prices[f].price) : ""}
                      value={stations[s.id]?.[f] ?? ""}
                      onChange={(e) => setStations({ ...stations, [s.id]: { ...stations[s.id], [f]: e.target.value } })}
                      className="w-20 rounded-md border border-line px-2 py-1"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <button disabled={saving} className="rounded-xl bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
        {saving ? "Duke ruajtur…" : "Ruaj çmimet"}
      </button>
      {status && <p className={`text-sm ${status.ok ? "text-cheap" : "text-pricey"}`}>{status.message}</p>}
    </form>
  );
}

import type { Metadata } from "next";
import { Panel } from "./Panel";

export const metadata: Metadata = { title: "Paneli për kompanitë", robots: { index: false } };

export default function PanelPage() {
  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Paneli për kompanitë</h1>
      <p className="text-muted">
        Vendosni çmimet e stacioneve tuaja falas. Shoferët i shohin menjëherë, dhe stacionet me çmime të sakta dalin të parat kur janë më të
        lirat. Për llogari të re, na shkruani te <a className="underline" href="mailto:info@nafta.al">info@nafta.al</a>.
      </p>
      <Panel />
    </div>
  );
}

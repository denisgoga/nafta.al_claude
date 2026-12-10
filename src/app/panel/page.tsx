import type { Metadata } from "next";
import { Card, Container, PageHeader } from "@/components/ui";
import { Panel } from "./Panel";

export const metadata: Metadata = { title: "Paneli për kompanitë", robots: { index: false } };

export default function PanelPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Paneli" }]}
        title="Paneli për kompanitë"
        subtitle={
          <>
            Vendosni çmimet e stacioneve tuaja falas. Shoferët i shohin menjëherë, dhe stacionet me çmime të sakta dalin të parat kur janë më të
            lirat. Për llogari të re, na shkruani te{" "}
            <a className="font-semibold text-brand hover:underline" href="mailto:info@nafta.al">
              info@nafta.al
            </a>
            .
          </>
        }
      />
      <Container className="mt-8 max-w-3xl">
        <Card className="p-6">
          <Panel />
        </Card>
      </Container>
    </>
  );
}

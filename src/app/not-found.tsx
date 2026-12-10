import { Fuel } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/ui";

export default function NotFound() {
  return (
    <Container className="grid place-items-center py-24 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-soft text-brand">
        <Fuel className="h-8 w-8" />
      </span>
      <h1 className="mt-6 text-3xl font-extrabold">Faqja nuk u gjet</h1>
      <p className="mt-2 max-w-md text-muted">Ndoshta stacioni është mbyllur ose lidhja është e gabuar.</p>
      <Link href="/" className="mt-6 inline-flex h-11 items-center rounded-xl bg-brand px-5 font-semibold text-white hover:bg-brand-dark">
        Kthehu në faqen kryesore
      </Link>
    </Container>
  );
}

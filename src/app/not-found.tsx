import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <h1>Pagina non trovata</h1>
      <p>La barca o la pagina richiesta non è disponibile.</p>
      <Link className="text-button" href="/">
        Torna alla ricerca
      </Link>
    </main>
  );
}

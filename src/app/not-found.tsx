import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="mt-2 text-secondary">That address is not part of this prototype.</p>
        <Link href="/overview" className="mt-4 inline-block font-medium text-primary underline">Go to Operations Overview</Link>
      </div>
    </main>
  );
}

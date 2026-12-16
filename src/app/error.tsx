"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <div className="mx-auto max-w-xl px-4 py-24 text-center">
    <p className="text-7xl font-extrabold text-red-500">500</p>
    <h1 className="mt-4 text-3xl font-extrabold text-gray-900">Something went wrong</h1>
    <p className="mt-3 text-gray-600">An unexpected error occurred. Please try again — if it keeps happening, contact support.</p>
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <button onClick={reset} className="rounded-xl bg-eco-600 px-6 py-3 font-bold text-white hover:bg-eco-700">Try Again</button>
      <Link href="/" className="rounded-xl border border-eco-600 px-6 py-3 font-bold text-eco-700 hover:bg-eco-50">Go Home</Link>
    </div></div>;
}

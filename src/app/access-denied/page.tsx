import Link from "next/link";
import PublicLayout from "@/components/PublicLayout";
export default function Page() {
  return <PublicLayout><div className="mx-auto max-w-xl px-4 py-24 text-center">
    <p className="text-7xl font-extrabold text-eco-600">403</p>
    <h1 className="mt-4 text-3xl font-extrabold text-gray-900">Access Denied</h1>
    <p className="mt-3 text-gray-600">Your account role does not have permission to view this dashboard.</p>
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <Link href="/" className="rounded-xl bg-eco-600 px-6 py-3 font-bold text-white hover:bg-eco-700">Go Home</Link>
      <Link href="/login" className="rounded-xl border border-eco-600 px-6 py-3 font-bold text-eco-700 hover:bg-eco-50">Login</Link>
    </div></div></PublicLayout>;
}

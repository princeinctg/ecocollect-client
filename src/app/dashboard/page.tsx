"use client";
import Link from "next/link";
import { ClipboardList, Clock, CalendarClock, CheckCircle2, Scale, Wallet, PlusCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { StatCard, Skeleton, Empty, ErrorBox, btn } from "@/components/ui";
import { RequestTable } from "@/components/RequestViews";
import { useFetch } from "@/lib/hooks";
import { apiTry, listFrom, objFrom } from "@/lib/api";
import { WasteRequest, itemsOf, actKg, money, STATUSES } from "@/lib/types";

const COLORS = ["#16a34a", "#22c55e", "#86efac", "#f59e0b", "#3b82f6", "#6366f1", "#06b6d4", "#ef4444", "#9ca3af"];
export default function CustomerOverview() {
  const { data, loading, error, reload } = useFetch(async () => {
    const [dash, reqs] = await Promise.allSettled([
      apiTry(["/api/customer/dashboard", "/api/dashboard/customer", "/api/dashboard"]),
      apiTry(["/api/requests/my", "/api/customer/requests", "/api/requests"]),
    ]);
    const requests: WasteRequest[] = reqs.status === "fulfilled" ? listFrom(reqs.value, ["requests"]) : [];
    const stats = dash.status === "fulfilled" ? objFrom(dash.value, ["stats", "summary"]) : {};
    if (dash.status === "rejected" && reqs.status === "rejected") throw (reqs as any).reason;
    return { requests, stats };
  });
  if (loading) return <div className="space-y-5"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-28" />)}</div><Skeleton className="h-72" /></div>;
  if (error || !data) return <ErrorBox msg={error || "Failed to load dashboard"} retry={reload} />;
  const { requests: r, stats: s } = data;
  const count = (st: string[]) => r.filter((x) => st.includes(x.status)).length;
  const totalWaste = s.totalWasteCollected ?? s.totalCollectedKg ?? r.reduce((a, x) => a + itemsOf(x).reduce((b, i) => b + actKg(i), 0), 0);
  const totalPaid = s.totalPaid ?? s.totalAmountPaid ?? r.filter((x) => x.paymentStatus === "PAID").reduce((a, x) => a + Number(x.finalFee || 0), 0);
  const cards = [
    ["Total Requests", s.totalRequests ?? r.length, <ClipboardList key="i" />],
    ["Pending Requests", s.pendingRequests ?? count(["REQUESTED", "APPROVED"]), <Clock key="i" />],
    ["Scheduled Pickups", s.scheduledPickups ?? s.scheduledRequests ?? count(["SCHEDULED"]), <CalendarClock key="i" />],
    ["Completed Collections", s.completedRequests ?? s.completedCollections ?? count(["COMPLETED"]), <CheckCircle2 key="i" />],
    ["Total Waste Collected", `${Number(totalWaste).toLocaleString()} kg`, <Scale key="i" />],
    ["Total Amount Paid", money(totalPaid), <Wallet key="i" />],
  ] as const;
  const statusData = STATUSES.map((st) => ({ name: st.replace(/_/g, " "), value: count([st]) })).filter((d) => d.value > 0);
  const recent = [...r].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()).slice(0, 5);
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-2xl font-extrabold">My Collection Overview</h2><p className="text-sm text-gray-500">Your requests, pickups and payments at a glance.</p></div>
      <Link href="/dashboard/request-pickup" className={btn}><PlusCircle className="h-4 w-4" /> Request Pickup</Link>
    </div>
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cards.map(([t, v, icon]) => <StatCard key={t} title={t} value={v} icon={icon} />)}</div>
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-2xl border border-eco-100 bg-white p-5 shadow-sm"><h3 className="mb-4 font-bold">Request Status Overview</h3>
        {statusData.length ? <ResponsiveContainer width="100%" height={260}><BarChart data={statusData}>
          <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-18} textAnchor="end" height={55} /><YAxis allowDecimals={false} /><Tooltip />
          <Bar dataKey="value" fill="#16a34a" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>
        : <Empty msg="No requests yet" sub="Your request status chart will appear after your first pickup request." />}</div>
      <div className="rounded-2xl border border-eco-100 bg-white p-5 shadow-sm"><h3 className="mb-4 font-bold">Status Distribution</h3>
        {statusData.length ? <ResponsiveContainer width="100%" height={260}><PieChart>
          <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={85} label>{statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie>
          <Tooltip /><Legend /></PieChart></ResponsiveContainer>
        : <Empty msg="Nothing to chart yet" />}</div>
    </div>
    <div><div className="mb-3 flex items-center justify-between"><h3 className="text-lg font-bold">Recent Collection Requests</h3>
      <Link href="/dashboard/requests" className="text-sm font-bold text-eco-700 hover:underline">View all</Link></div>
      {recent.length ? <RequestTable rows={recent} basePath="/dashboard/requests" /> : <Empty msg="No collection requests yet" sub="Request your first waste pickup to get started." />}</div>
  </div>;
}

"use client";
import { ClipboardList, Sparkles, CalendarClock, PackageCheck, CheckCircle2, Scale } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { StatCard, Skeleton, Empty, ErrorBox } from "@/components/ui";
import { RequestTable } from "@/components/RequestViews";
import { useFetch } from "@/lib/hooks";
import { apiTry, listFrom, objFrom } from "@/lib/api";
import { WasteRequest, itemsOf, itemName, actKg, estKg, STATUSES } from "@/lib/types";

const COLORS = ["#16a34a", "#22c55e", "#86efac", "#f59e0b", "#3b82f6", "#6366f1", "#06b6d4", "#ef4444"];
export default function OperatorOverview() {
  const { data, loading, error, reload } = useFetch(async () => {
    const [dash, reqs] = await Promise.allSettled([
      apiTry(["/api/operator/dashboard", "/api/dashboard/operator"]),
      apiTry(["/api/operator/requests", "/api/requests/assigned"]),
    ]);
    if (dash.status === "rejected" && reqs.status === "rejected") throw (reqs as any).reason;
    return { stats: dash.status === "fulfilled" ? objFrom(dash.value, ["stats", "summary"]) : {},
             requests: (reqs.status === "fulfilled" ? listFrom(reqs.value, ["requests"]) : []) as WasteRequest[] };
  });
  if (loading) return <div className="space-y-5"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-28" />)}</div><Skeleton className="h-72" /></div>;
  if (error || !data) return <ErrorBox msg={error || "Failed to load"} retry={reload} />;
  const { stats: s, requests: r } = data;
  const count = (st: string[]) => r.filter((x) => st.includes(x.status)).length;
  const totalWeight = s.totalCollectedWeight ?? s.totalWasteCollected ?? r.reduce((a, x) => a + itemsOf(x).reduce((b, i) => b + actKg(i), 0), 0);
  const cards = [
    ["Total Assigned Requests", s.totalAssigned ?? s.totalRequests ?? r.length, <ClipboardList key="i" />],
    ["New Assigned Requests", s.newAssigned ?? s.newRequests ?? count(["APPROVED"]), <Sparkles key="i" />],
    ["Scheduled Pickups", s.scheduledPickups ?? count(["SCHEDULED"]), <CalendarClock key="i" />],
    ["Collected Requests", s.collectedRequests ?? count(["COLLECTED", "AWAITING_PAYMENT", "PAID"]), <PackageCheck key="i" />],
    ["Completed Requests", s.completedRequests ?? count(["COMPLETED"]), <CheckCircle2 key="i" />],
    ["Total Collected Weight", `${Number(totalWeight).toLocaleString()} kg`, <Scale key="i" />],
  ] as const;
  const statusData = STATUSES.map((st) => ({ name: st.replace(/_/g, " "), value: count([st]) })).filter((d) => d.value > 0);
  const catMap = new Map<string, number>();
  r.forEach((x) => itemsOf(x).forEach((i) => catMap.set(itemName(i), (catMap.get(itemName(i)) || 0) + (actKg(i) || estKg(i)))));
  const catData = Array.from(catMap.entries()).map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }));
  const recent = [...r].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()).slice(0, 5);
  return <div className="space-y-6">
    <div><h2 className="text-2xl font-extrabold">Collection Overview</h2><p className="text-sm text-gray-500">Requests assigned to you and your collection statistics.</p></div>
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cards.map(([t, v, icon]) => <StatCard key={t} title={t} value={v} icon={icon} />)}</div>
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-2xl border border-eco-100 bg-white p-5 shadow-sm"><h3 className="mb-4 font-bold">Collection Statistics (by status)</h3>
        {statusData.length ? <ResponsiveContainer width="100%" height={260}><BarChart data={statusData}>
          <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-18} textAnchor="end" height={55} /><YAxis allowDecimals={false} /><Tooltip />
          <Bar dataKey="value" fill="#16a34a" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer> : <Empty msg="No assigned requests yet" />}</div>
      <div className="rounded-2xl border border-eco-100 bg-white p-5 shadow-sm"><h3 className="mb-4 font-bold">Waste Category Distribution (kg)</h3>
        {catData.length ? <ResponsiveContainer width="100%" height={260}><PieChart>
          <Pie data={catData} dataKey="value" nameKey="name" outerRadius={85} label>{catData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie>
          <Tooltip /><Legend /></PieChart></ResponsiveContainer> : <Empty msg="No waste recorded yet" />}</div>
    </div>
    <div><h3 className="mb-3 text-lg font-bold">Recent Assigned Requests</h3>
      {recent.length ? <RequestTable rows={recent} basePath="/operator/requests" showCustomer /> : <Empty msg="No requests assigned to you yet" sub="New assignments from the admin will appear here." />}</div>
  </div>;
}

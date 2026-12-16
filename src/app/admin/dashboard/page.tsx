"use client";
import { Users, Truck, ClipboardList, Clock, CalendarClock, CheckCircle2, Scale, Recycle, Wallet } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, CartesianGrid } from "recharts";
import { StatCard, Skeleton, Empty, ErrorBox } from "@/components/ui";
import { useFetch } from "@/lib/hooks";
import { apiTry, objFrom, listFrom } from "@/lib/api";
import { WasteRequest, itemsOf, itemName, actKg, money, STATUSES } from "@/lib/types";

const COLORS = ["#16a34a", "#22c55e", "#86efac", "#f59e0b", "#3b82f6", "#6366f1", "#06b6d4", "#ef4444", "#9ca3af"];
const ChartCard = ({ title, children, empty }: any) => (
  <div className="rounded-3xl border border-eco-100 bg-white p-5 shadow-sm transition hover:shadow-md"><h3 className="mb-4 font-bold">{title}</h3>
    {empty ? <Empty msg="No data yet" sub="This chart fills in from real collection records." /> : children}</div>);
const monthKey = (d?: string) => d ? new Date(d).toLocaleDateString("en-GB", { month: "short", year: "2-digit" }) : "";

export default function AdminOverview() {
  const { data, loading, error, reload } = useFetch(async () => {
    const [dash, reqs] = await Promise.allSettled([
      apiTry(["/api/admin/dashboard", "/api/dashboard/admin", "/api/admin/stats"]),
      apiTry(["/api/admin/requests", "/api/requests"]),
    ]);
    if (dash.status === "rejected" && reqs.status === "rejected") throw (dash as any).reason;
    const stats = dash.status === "fulfilled" ? objFrom(dash.value, ["stats", "summary", "overview"]) : {};
    const charts = dash.status === "fulfilled" ? (objFrom(dash.value, ["charts"])?.charts || stats.charts || {}) : {};
    return { stats, charts, requests: (reqs.status === "fulfilled" ? listFrom(reqs.value, ["requests"]) : []) as WasteRequest[] };
  });
  if (loading) return <div className="space-y-5"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({length:9}).map((_,i) => <Skeleton key={i} className="h-28" />)}</div><Skeleton className="h-72" /></div>;
  if (error || !data) return <ErrorBox msg={error || "Failed to load"} retry={reload} />;
  const { stats: s, charts: ch, requests: r } = data;
  const count = (st: string[]) => r.filter((x) => st.includes(x.status)).length;
  const waste = s.totalWasteCollected ?? s.totalCollectedKg ?? r.reduce((a, x) => a + itemsOf(x).reduce((b, i) => b + actKg(i), 0), 0);
  const recycled = s.totalRecycledWaste ?? s.totalRecycled ?? s.totalRecycledKg ??
    r.reduce((a, x) => a + itemsOf(x).reduce((b, i) => b + Number(i.recyclableWeight || 0), 0), 0);
  const nonRecycled = s.totalNonRecycled ?? Math.max(0, Number(waste) - Number(recycled));
  const revenue = s.totalRevenue ?? r.filter((x) => x.paymentStatus === "PAID").reduce((a, x) => a + Number(x.finalFee || 0), 0);
  const cards = [
    ["Total Customers", s.totalCustomers ?? "—", <Users key="i" />], ["Total Operators", s.totalOperators ?? "—", <Truck key="i" />],
    ["Total Collection Requests", s.totalRequests ?? s.totalCollectionRequests ?? r.length, <ClipboardList key="i" />],
    ["Pending Requests", s.pendingRequests ?? count(["REQUESTED"]), <Clock key="i" />],
    ["Scheduled Pickups", s.scheduledPickups ?? count(["SCHEDULED"]), <CalendarClock key="i" />],
    ["Completed Requests", s.completedRequests ?? count(["COMPLETED"]), <CheckCircle2 key="i" />],
    ["Total Waste Collected", `${Number(waste).toLocaleString()} kg`, <Scale key="i" />],
    ["Total Recycled Waste", `${Number(recycled).toLocaleString()} kg`, <Recycle key="i" />],
    ["Total Revenue", money(revenue), <Wallet key="i" />],
  ] as const;

  // Monthly series: prefer backend aggregation, else derive from request records
  const deriveMonthly = (val: (x: WasteRequest) => number) => {
    const m = new Map<string, number>();
    [...r].sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime())
      .forEach((x) => { const k = monthKey(x.createdAt); if (k) m.set(k, (m.get(k) || 0) + val(x)); });
    return Array.from(m.entries()).map(([name, value]) => ({ name, value }));
  };
  const norm = (arr: any, valKey: string) => Array.isArray(arr) ? arr.map((x: any) => ({
    name: x.name || x.month || x._id || x.label, value: Number(x.value ?? x[valKey] ?? x.count ?? x.total ?? 0) })) : null;
  const monthlyReq = norm(ch.monthlyRequests || s.monthlyRequests, "requests") || deriveMonthly(() => 1);
  const monthlyRev = norm(ch.monthlyRevenue || s.monthlyRevenue, "revenue") || deriveMonthly((x) => x.paymentStatus === "PAID" ? Number(x.finalFee || 0) : 0);
  const catMap = new Map<string, number>();
  r.forEach((x) => itemsOf(x).forEach((i) => catMap.set(itemName(i), (catMap.get(itemName(i)) || 0) + actKg(i))));
  const catData = norm(ch.categoryDistribution || s.categoryDistribution, "weight") || Array.from(catMap.entries()).map(([name, value]) => ({ name, value })).filter((d) => d.value > 0);
  const statusData = norm(ch.statusDistribution || s.statusDistribution, "count") ||
    STATUSES.map((st) => ({ name: st.replace(/_/g, " "), value: count([st]) })).filter((d) => d.value > 0);
  const recycleData = [{ name: "Recycled", value: Number(recycled) }, { name: "Non-recycled", value: Number(nonRecycled) }].filter((d) => d.value > 0);
  const pie = (d: any[]) => <ResponsiveContainer width="100%" height={260}><PieChart>
    <Pie data={d} dataKey="value" nameKey="name" outerRadius={85} label>{d.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer>;

  return <div className="space-y-6">
    <div><h2 className="text-2xl font-extrabold">Platform Overview</h2><p className="text-sm text-gray-500">Customers, operators, collections and revenue across EcoCollect.</p></div>
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cards.map(([t, v, icon]) => <StatCard key={t} title={t} value={v} icon={icon} />)}</div>
    <div className="grid gap-5 lg:grid-cols-2">
      <ChartCard title="Monthly Collection Requests" empty={!monthlyReq.length}>
        <ResponsiveContainer width="100%" height={260}><BarChart data={monthlyReq}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="value" name="Requests" fill="#16a34a" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></ChartCard>
      <ChartCard title="Monthly Revenue (৳)" empty={!monthlyRev.some((d: any) => d.value > 0)}>
        <ResponsiveContainer width="100%" height={260}><LineChart data={monthlyRev}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis /><Tooltip /><Line type="monotone" dataKey="value" name="Revenue" stroke="#15803d" strokeWidth={3} dot={{ r: 4 }} /></LineChart></ResponsiveContainer></ChartCard>
      <ChartCard title="Waste Category Distribution (kg)" empty={!catData.length}>{pie(catData)}</ChartCard>
      <ChartCard title="Recycled vs Non-Recycled Waste (kg)" empty={!recycleData.length}>{pie(recycleData)}</ChartCard>
      <ChartCard title="Collection Request Status Distribution" empty={!statusData.length}>{pie(statusData)}</ChartCard>
    </div>
  </div>;
}

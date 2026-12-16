"use client";
import { ReactNode } from "react";
import { LayoutDashboard, Tags, Truck, MapPin, ClipboardList } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
export default function Layout({ children }: { children: ReactNode }) {
  return <DashboardShell role="admin" title="Admin Dashboard" nav={[
    { href: "/admin/dashboard", label: "Overview", icon: <LayoutDashboard /> },
    { href: "/admin/categories", label: "Waste Categories", icon: <Tags /> },
    { href: "/admin/operators", label: "Operators", icon: <Truck /> },
    { href: "/admin/areas", label: "Service Areas", icon: <MapPin /> },
    { href: "/admin/requests", label: "Collection Requests", icon: <ClipboardList /> },
  ]}>{children}</DashboardShell>;
}

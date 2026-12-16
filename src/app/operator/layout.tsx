"use client";
import { ReactNode } from "react";
import { LayoutDashboard, ClipboardList, Recycle } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
export default function Layout({ children }: { children: ReactNode }) {
  return <DashboardShell role="operator" title="Operator Dashboard" nav={[
    { href: "/operator/dashboard", label: "Overview", icon: <LayoutDashboard /> },
    { href: "/operator/requests", label: "Assigned Requests", icon: <ClipboardList /> },
    { href: "/operator/recycling", label: "Recycling", icon: <Recycle /> },
  ]}>{children}</DashboardShell>;
}

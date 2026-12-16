"use client";
import { ReactNode } from "react";
import { LayoutDashboard, PlusCircle, ClipboardList, CreditCard, User } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
export default function Layout({ children }: { children: ReactNode }) {
  return <DashboardShell role="customer" title="Customer Dashboard" nav={[
    { href: "/dashboard", label: "Overview", icon: <LayoutDashboard /> },
    { href: "/dashboard/request-pickup", label: "Request Pickup", icon: <PlusCircle /> },
    { href: "/dashboard/requests", label: "My Requests", icon: <ClipboardList /> },
    { href: "/dashboard/payments", label: "Payments", icon: <CreditCard /> },
    { href: "/dashboard/profile", label: "Profile", icon: <User /> },
  ]}>{children}</DashboardShell>;
}

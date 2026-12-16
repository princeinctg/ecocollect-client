import type { Metadata } from "next";
import { ReactNode } from "react";
import { Toaster } from "sonner";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Chatbot from "@/components/Chatbot";
import { MotionConfig } from "framer-motion";
import { CursorGlow } from "@/components/motion";

export const metadata: Metadata = {
  title: "EcoCollect — Smart Waste Collection & Recycling",
  description: "Request waste pickup, pay online, and recycle responsibly with EcoCollect.",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en"><body>
      <MotionConfig reducedMotion="user"><AuthProvider><CursorGlow />{children}<Chatbot /></AuthProvider></MotionConfig>
      <Toaster richColors position="top-center" />
    </body></html>
  );
}

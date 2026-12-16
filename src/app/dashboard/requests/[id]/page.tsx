"use client";
import Link from "next/link";
import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, CreditCard, Loader2, XCircle } from "lucide-react";
import { Skeleton, ErrorBox, Confirm, btn, btnDanger } from "@/components/ui";
import { RequestDetailBody, reqNo } from "@/components/RequestViews";
import { useFetch } from "@/lib/hooks";
import { apiTry, objFrom, patch } from "@/lib/api";
import { WasteRequest, money } from "@/lib/types";

export default function RequestDetails() {
  const { id } = useParams<{ id: string }>();
  const [confirm, setConfirm] = useState(false); const [busy, setBusy] = useState(false); const [payBusy, setPayBusy] = useState(false);
  const { data: r, loading, error, reload } = useFetch(async () =>
    objFrom(await apiTry([`/api/requests/${id}`, `/api/customer/requests/${id}`]), ["request"]) as WasteRequest, [id]);
  const cancel = async () => {
    setBusy(true);
    try { await apiTry([`/api/requests/${id}/cancel`, `/api/customer/requests/${id}/cancel`], { method: "PATCH", body: "{}" });
      toast.success("Request cancelled."); setConfirm(false); reload();
    } catch (e: any) { toast.error(e.message || "Could not cancel request."); } finally { setBusy(false); }
  };
  const pay = async () => {
    setPayBusy(true);
    try {
      const data: any = await apiTry(["/api/payments/checkout", `/api/payments/checkout/${id}`, `/api/requests/${id}/checkout`],
        { method: "POST", body: JSON.stringify({ requestId: id }) });
      const url = data?.url || data?.data?.url || data?.checkoutUrl || data?.data?.checkoutUrl || data?.redirectUrl || data?.GatewayPageURL;
      if (!url) throw new Error("Payment gateway did not return a checkout URL.");
      window.location.href = url;
    } catch (e: any) { toast.error(e.message || "Could not start payment."); setPayBusy(false); }
  };
  if (loading) return <div className="space-y-5"><Skeleton className="h-10 w-72" /><Skeleton className="h-40" /><Skeleton className="h-72" /></div>;
  if (error || !r) return <ErrorBox msg={error || "Request not found"} retry={reload} />;
  const cancellable = ["REQUESTED", "APPROVED", "SCHEDULED"].includes(r.status);
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><Link href="/dashboard/requests" className="inline-flex items-center gap-1.5 text-sm font-semibold text-eco-700 hover:underline"><ArrowLeft className="h-4 w-4" /> My Requests</Link>
        <h2 className="mt-1 text-2xl font-extrabold">Request {reqNo(r)}</h2></div>
      <div className="flex flex-wrap gap-3">
        {r.status === "AWAITING_PAYMENT" && <button onClick={pay} disabled={payBusy} className={btn}>
          {payBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />} Pay Now {r.finalFee ? `· ${money(r.finalFee)}` : ""}</button>}
        {cancellable && <button onClick={() => setConfirm(true)} className={btnDanger}><XCircle className="h-4 w-4" /> Cancel Request</button>}
      </div></div>
    {r.status === "AWAITING_PAYMENT" && <div className="rounded-2xl border border-orange-200 bg-orange-50 px-5 py-4 text-sm text-orange-900">
      Your waste has been collected. Final fee <b>{money(r.finalFee)}</b> is ready — pay securely online to complete this step. Payment is confirmed only after gateway verification.</div>}
    <RequestDetailBody r={r} />
    <Confirm open={confirm} danger busy={busy} title="Cancel this request?" confirmLabel="Yes, cancel"
      msg="This collection request will be cancelled and the operator (if assigned) will be notified. This cannot be undone."
      onCancel={() => setConfirm(false)} onConfirm={cancel} />
  </div>;
}

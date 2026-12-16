export type Role = "customer" | "operator" | "admin";
export interface User { id?: string; _id?: string; name: string; email: string; role: Role; phone?: string; image?: string; isActive?: boolean; active?: boolean; createdAt?: string; }
export interface Category { id?: string; _id?: string; name: string; description?: string; image?: string; imageUrl?: string; pricePerKg?: number; price?: number; examples?: string[] | string; acceptedExamples?: string[] | string; isActive?: boolean; active?: boolean; }
export interface Area { id?: string; _id?: string; name: string; city?: string; district?: string; description?: string; isActive?: boolean; active?: boolean; }
export interface RequestItem { category?: any; categoryId?: string; categoryName?: string; name?: string; estimatedWeight?: number; estimatedKg?: number; actualWeight?: number; actualKg?: number; pricePerKg?: number; unitPrice?: number; description?: string; image?: string; imageUrl?: string; recyclableWeight?: number; nonRecyclableWeight?: number; }
export interface WasteRequest {
  id?: string; _id?: string; requestNumber?: string; status: string; paymentStatus?: string;
  customer?: any; customerName?: string; customerEmail?: string; customerPhone?: string;
  operator?: any; assignedOperator?: any; operatorName?: string;
  items?: RequestItem[]; categories?: RequestItem[]; wasteItems?: RequestItem[];
  pickupAddress?: string; address?: string; area?: any; city?: string;
  preferredDate?: string; preferredTimeSlot?: string; timeSlot?: string;
  scheduledDate?: string; scheduledTimeSlot?: string; instructions?: string;
  estimatedFee?: number; finalFee?: number; totalAmount?: number; collectionNotes?: string;
  rejectionReason?: string; proofImage?: string; createdAt?: string; updatedAt?: string;
  recycling?: any; recyclingSummary?: any; processingStatus?: string;
}
export interface Payment { id?: string; _id?: string; requestNumber?: string; request?: any; transactionId?: string; amount?: number; method?: string; paymentMethod?: string; status?: string; createdAt?: string; paidAt?: string; }
export interface NotificationItem { id?: string; _id?: string; title?: string; message?: string; isRead?: boolean; read?: boolean; createdAt?: string; link?: string; }
export const idOf = (x: any): string => String(x?._id ?? x?.id ?? "");
export const priceOf = (c: Category) => Number(c.pricePerKg ?? c.price ?? 0);
export const imageOf = (c: any) => c?.image || c?.imageUrl || "";
export const isActive = (x: any) => x?.isActive !== false && x?.active !== false && x?.status !== "inactive";
export const itemsOf = (r: WasteRequest): RequestItem[] => r.items || r.categories || r.wasteItems || [];
export const itemName = (i: RequestItem) => i.categoryName || i.name || i.category?.name || "Waste";
export const estKg = (i: RequestItem) => Number(i.estimatedWeight ?? i.estimatedKg ?? 0);
export const actKg = (i: RequestItem) => Number(i.actualWeight ?? i.actualKg ?? 0);
export const unitPrice = (i: RequestItem) => Number(i.pricePerKg ?? i.unitPrice ?? i.category?.pricePerKg ?? 0);
export const fmtDate = (d?: string) => d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";
export const money = (n?: number) => `৳${Number(n ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
export const STATUSES = ["REQUESTED","APPROVED","SCHEDULED","COLLECTED","AWAITING_PAYMENT","PAID","COMPLETED","REJECTED","CANCELLED"];
export const TIME_SLOTS = ["08:00–10:00","10:00–12:00","12:00–14:00","14:00–16:00","16:00–18:00"];
export const dashboardFor = (role?: string) => role === "admin" ? "/admin/dashboard" : role === "operator" ? "/operator/dashboard" : "/dashboard";

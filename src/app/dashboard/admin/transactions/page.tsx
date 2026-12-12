import { ShieldCheck } from "lucide-react";

import { getTransactionInfoOnAdminDashboard } from "@/api/apiCall";

// This page reads request-time data before it can render, so it is allowed to
// block navigation instead of being prerendered.
export const instant = false;

type PaymentTransaction = {
  _id?: string;
  id?: string;
  sessionId?: string;
  status?: string;
  customer_email?: string;
  customerEmail?: string;
  payment_status?: string;
  paymentStatus?: string;
  payment_date?: string;
  paymentDate?: string;
  createdAt?: string;
  userId?: string;
  vendorId?: string;
  plan?: string;
  planName?: string;
  subscriptionPlan?: string;
  vendor?: {
    name?: string;
    email?: string;
  };
  vendorName?: string;
  vendorEmail?: string;
  user?: {
    name?: string;
    email?: string;
  };
  payment_intent?: {
    amount?: number;
    amount_received?: number;
    currency?: string;
    status?: string;
    metadata?: Record<string, string>;
  };
  amount?: number;
  currency?: string;
  metadata?: Record<string, string>;
};

const getTransactionId = (transaction: PaymentTransaction) =>
  transaction._id ?? transaction.id ?? transaction.sessionId ?? "—";

const getVendorName = (transaction: PaymentTransaction) =>
  transaction.vendor?.name ||
  transaction.vendorName ||
  transaction.user?.name ||
  "";

const getVendorEmail = (transaction: PaymentTransaction) =>
  transaction.customer_email ||
  transaction.customerEmail ||
  transaction.vendor?.email ||
  transaction.vendorEmail ||
  transaction.user?.email ||
  "";

const getVendorInfo = (transaction: PaymentTransaction) => {
  const name = getVendorName(transaction);
  const email = getVendorEmail(transaction);
  const vendorId = transaction.vendorId ?? transaction.userId ?? "";

  return { name, email, vendorId };
};

const getPlanName = (transaction: PaymentTransaction) => {
  const plan =
    transaction.plan ||
    transaction.planName ||
    transaction.subscriptionPlan ||
    transaction.payment_intent?.metadata?.plan ||
    transaction.payment_intent?.metadata?.planName ||
    transaction.metadata?.plan ||
    transaction.metadata?.planName;

  if (typeof plan === "string" && plan.trim()) {
    const normalized = plan.trim().toLowerCase();
    if (normalized === "premium") return "Premium";
    if (normalized === "free") return "Free";
    return plan.trim();
  }

  // Paid vendor subscriptions in this app are premium upgrades.
  const paymentStatus = (
    transaction.payment_status ??
    transaction.paymentStatus ??
    ""
  ).toLowerCase();
  if (paymentStatus === "paid") return "Premium";

  return "—";
};

const getAmount = (transaction: PaymentTransaction) => {
  const amount =
    transaction.payment_intent?.amount_received ??
    transaction.payment_intent?.amount ??
    transaction.amount;

  if (typeof amount !== "number" || Number.isNaN(amount)) return null;

  const currency = (
    transaction.payment_intent?.currency ??
    transaction.currency ??
    "usd"
  ).toUpperCase();

  return { amount, currency };
};

const formatAmount = (transaction: PaymentTransaction) => {
  const value = getAmount(transaction);
  if (!value) return "—";

  // Stripe amounts are in the smallest currency unit (e.g. cents).
  const majorAmount = value.amount / 100;

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: value.currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(majorAmount);
  } catch {
    return `${majorAmount.toFixed(2)} ${value.currency}`;
  }
};

const getPaymentStatus = (transaction: PaymentTransaction) =>
  transaction.payment_status ?? transaction.paymentStatus ?? "—";

const formatStatusLabel = (status: string) => {
  if (!status || status === "—") return "Unknown";
  return status
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getStatusStyles = (status: string) => {
  const key = status.toLowerCase();

  if (key === "paid" || key === "succeeded" || key === "complete") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }

  if (key === "unpaid" || key === "failed" || key === "canceled") {
    return "border-red-200 bg-red-50 text-red-700";
  }

  if (key === "pending" || key === "processing" || key === "open") {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }

  return "border-[#E5E2D5] bg-[#F8F7F0] text-[#777A6D]";
};

const formatDate = (value?: string) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getTransactionDate = (transaction: PaymentTransaction) =>
  transaction.payment_date ?? transaction.paymentDate ?? transaction.createdAt;

const toTransactionList = (data: unknown): PaymentTransaction[] | null => {
  if (Array.isArray(data)) return data as PaymentTransaction[];

  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;

    if (Array.isArray(record.transactions)) {
      return record.transactions as PaymentTransaction[];
    }

    if (Array.isArray(record.data)) {
      return record.data as PaymentTransaction[];
    }
  }

  return null;
};

const TransactionPage = async () => {
  let transactions: PaymentTransaction[] = [];
  let loadError = "";

  try {
    const data = await getTransactionInfoOnAdminDashboard();
    const list = toTransactionList(data);

    if (list) {
      transactions = list;
    } else {
      loadError =
        "We could not load the transaction records right now. Please try again in a moment.";
    }
  } catch {
    loadError =
      "We could not reach the transaction server. Please make sure it is running and try again.";
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#344B3D]">
            Transactions
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#777A6D]">
            Review vendor subscription payments and their status. Payment records
            are read-only and cannot be changed manually.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E5E2D5] bg-white px-3 py-1.5 text-xs font-medium text-[#777A6D]">
          <ShieldCheck className="size-3.5 text-[#526B5A]" />
          Read-only records
        </span>
      </div>

      {loadError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {loadError}
        </div>
      ) : transactions.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E2D5] bg-white p-10 text-center shadow-sm">
          <p className="text-base font-medium text-[#344B3D]">
            No transactions found
          </p>
          <p className="mt-1 text-sm text-[#777A6D]">
            Vendor payment records will appear here once payments are made.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E5E2D5] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#ECEAE1]">
              <thead className="bg-[#F8F7F0]">
                <tr>
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[1.2px] text-[#8A8D82]">
                    Vendor Information
                  </th>
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[1.2px] text-[#8A8D82]">
                    Subscription Plan
                  </th>
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[1.2px] text-[#8A8D82]">
                    Payment Amount
                  </th>
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[1.2px] text-[#8A8D82]">
                    Payment Status
                  </th>
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[1.2px] text-[#8A8D82]">
                    Transaction Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EEE6]">
                {transactions.map((transaction, index) => {
                  const vendor = getVendorInfo(transaction);
                  const paymentStatus = getPaymentStatus(transaction);
                  const transactionDate = getTransactionDate(transaction);

                  return (
                    <tr
                      key={getTransactionId(transaction) || `transaction-${index}`}
                      className="align-top transition-colors hover:bg-[#FBFAF6]"
                    >
                      <td className="px-5 py-4">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#344B3D]">
                            {vendor.name || vendor.email || "Unknown vendor"}
                          </p>
                          {vendor.name && vendor.email ? (
                            <p className="mt-0.5 break-all text-xs text-[#777A6D]">
                              {vendor.email}
                            </p>
                          ) : null}
                          {vendor.vendorId ? (
                            <p className="mt-1 break-all text-[11px] text-[#9A9C92]">
                              ID: {vendor.vendorId}
                            </p>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center rounded-full border border-[#DCE6DD] bg-[#F3F7F3] px-2.5 py-1 text-xs font-medium text-[#526B5A]">
                          {getPlanName(transaction)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm font-medium text-[#344B3D]">
                        {formatAmount(transaction)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${getStatusStyles(
                            paymentStatus,
                          )}`}
                        >
                          <span className="size-1.5 rounded-full bg-current" />
                          {formatStatusLabel(paymentStatus)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-[#5F6E63]">
                        {formatDate(transactionDate)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-[#ECEAE1] bg-[#FCFCF9] px-5 py-3 text-xs text-[#777A6D]">
            Showing {transactions.length} transaction
            {transactions.length === 1 ? "" : "s"}.
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionPage;
import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth/auth-provider";
import { useEffect, useState, useCallback } from "react";
import {
  listInvestments,
  createInvestment,
  updateInvestment,
  approveInvestment,
  rejectInvestment,
  getInvestmentDetail,
} from "@/routes/api/investments";
import { uploadPaymentProof } from "@/routes/api/upload";
import { getRewardShares, saveRewardShares } from "@/routes/api/commissions";
import type { Investment } from "@/lib/supabase/types";
import { searchUsers } from "@/routes/api/admin";
import { Landmark, Plus, X, Check, Ban, Eye, Pencil } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/investments")({
  component: InvestmentsPage,
});

function InvestmentsPage() {
  const { profile, realProfile, isSuperAdmin, isAdmin } = useAuth();
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showDetail, setShowDetail] = useState<Investment | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [detailData, setDetailData] = useState<any>(null);

  const fetch = useCallback(() => {
    if (!profile?.id) return;
    listInvestments({ data: { callerId: profile.id } })
      .then(setInvestments)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [profile?.id]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const openDetail = async (inv: Investment) => {
    setShowDetail(inv);
    try {
      const d = await getInvestmentDetail({ data: { investmentId: inv.id } });
      setDetailData(d);
    } catch {
      setDetailData(inv);
    }
  };

  const pendingAdmin = investments.filter((i) => i.status === "pending_admin");
  const pendingSuper = investments.filter((i) => i.status === "pending_super");
  const active = investments.filter((i) => i.status === "active");

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold mb-1">Investments</h2>
          <p className="text-sm text-muted-foreground">
            {active.length} active · {pendingAdmin.length + pendingSuper.length}{" "}
            pending
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold shadow-glow"
        >
          <Plus className="w-4 h-4" />
          Add Investment
        </button>
      </div>

      {/* Pending admin approval */}
      {(isAdmin || isSuperAdmin) && pendingAdmin.length > 0 && (
        <Section
          title="Pending admin review"
          color="border-yellow-500/30 bg-yellow-500/5"
        >
          {pendingAdmin.map((inv) => (
            <InvRow
              key={inv.id}
              inv={inv}
              onView={() => openDetail(inv)}
              onApprove={undefined}
              onReject={undefined}
              onEdit={undefined}
              canEdit={inv.admin_id === profile?.id || isSuperAdmin}
              onRefresh={fetch}
            />
          ))}
        </Section>
      )}

      {/* Pending super admin */}
      {isSuperAdmin && pendingSuper.length > 0 && (
        <Section
          title="Pending super admin approval"
          color="border-orange-500/30 bg-orange-500/5"
        >
          {pendingSuper.map((inv) => (
            <InvRow
              key={inv.id}
              inv={inv}
              onView={() => openDetail(inv)}
              onApprove={() =>
                approveInvestment({
                  data: {
                    callerId: realProfile?.id ?? profile!.id,
                    investmentId: inv.id,
                  },
                }).then(() => {
                  toast.success("Approved!");
                  fetch();
                })
              }
              onReject={() =>
                rejectInvestment({
                  data: {
                    callerId: realProfile?.id ?? profile!.id,
                    investmentId: inv.id,
                  },
                }).then(() => {
                  toast.success("Rejected.");
                  fetch();
                })
              }
              onEdit={undefined}
              canEdit={true}
              onRefresh={fetch}
            />
          ))}
        </Section>
      )}

      {/* Active */}
      <Section title="Active investments" color="">
        {active.length === 0 && !loading && (
          <p className="text-sm text-muted-foreground py-4">
            No active investments.
          </p>
        )}
        {active.map((inv) => (
          <InvRow
            key={inv.id}
            inv={inv}
            onView={() => openDetail(inv)}
            onApprove={undefined}
            onReject={undefined}
            onEdit={undefined}
            canEdit={false}
            onRefresh={fetch}
          />
        ))}
      </Section>

      {/* All other statuses */}
      <Section title="All investments" color="">
        {loading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            Loading...
          </div>
        )}
        {!loading &&
          investments
            .filter(
              (i) =>
                i.status !== "active" &&
                !pendingAdmin.includes(i) &&
                !pendingSuper.includes(i),
            )
            .map((inv) => (
              <InvRow
                key={inv.id}
                inv={inv}
                onView={() => openDetail(inv)}
                onApprove={undefined}
                onReject={undefined}
                onEdit={undefined}
                canEdit={false}
                onRefresh={fetch}
              />
            ))}
      </Section>

      {/* Create modal */}
      {showCreate && (
        <CreateModal onClose={() => setShowCreate(false)} onDone={fetch} />
      )}

      {/* Detail modal */}
      {showDetail && detailData && (
        <DetailModal
          inv={detailData}
          isSuperAdmin={isSuperAdmin!}
          isAdmin={isAdmin!}
          canEdit={showDetail.admin_id === profile?.id || isSuperAdmin}
          onClose={() => {
            setShowDetail(null);
            setDetailData(null);
          }}
          onRefresh={fetch}
        />
      )}
    </div>
  );
}

// ============================================================
function Section({
  title,
  color,
  children,
}: {
  title: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`rounded-2xl border p-6 mb-6 ${color || "border-border bg-card"}`}
    >
      <h3 className="font-bold mb-4">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function InvRow({
  inv,
  onView,
  onApprove,
  onReject,
  onEdit,
  canEdit,
  onRefresh,
}: {
  inv: Investment;
  onView: () => void;
  onApprove?: (() => void) | undefined;
  onReject?: (() => void) | undefined;
  onEdit?: (() => void) | undefined;
  canEdit: boolean;
  onRefresh: () => void;
}) {
  const statusColors: Record<string, string> = {
    pending_admin: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
    pending_super: "bg-orange-500/10 text-orange-400 border-orange-500/30",
    active: "bg-green-500/10 text-green-400 border-green-500/30",
    completed: "bg-blue-500/10 text-blue-400 border-blue-500/30",
    rejected: "bg-destructive/10 text-destructive border-destructive/30",
  };

  return (
    <div className="flex flex-wrap items-center gap-4 p-4 rounded-xl bg-muted/30 border border-border hover:border-primary/30 transition-colors">
      <div className="flex-1 min-w-0">
        <div className="font-semibold">{inv.name}</div>
        <div className="flex items-center gap-3 text-xs mt-1">
          <span className="font-mono text-primary">
            ₹{inv.amount.toLocaleString()}
          </span>
          <span className="text-muted-foreground">
            {inv.monthly_return_pct}%/mo
          </span>
          <span
            className={`inline-block text-[10px] uppercase tracking-widest font-mono px-2 py-0.5 rounded-full border ${statusColors[inv.status]}`}
          >
            {inv.status.replace("_", " ")}
          </span>
          <span className="text-accent text-xs">
            Reward: {inv.reward_pct != null ? `${inv.reward_pct}%` : "—"}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onView}
          className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
          title="View details"
        >
          <Eye className="w-4 h-4" />
        </button>
        {onApprove && (
          <button
            onClick={onApprove}
            className="p-2 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20"
            title="Approve"
          >
            <Check className="w-4 h-4" />
          </button>
        )}
        {onReject && (
          <button
            onClick={onReject}
            className="p-2 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20"
            title="Reject"
          >
            <Ban className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================
function CreateModal({
  onClose,
  onDone,
}: {
  onClose: () => void;
  onDone: () => void;
}) {
  const { profile, isSuperAdmin } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pan, setPan] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [amount, setAmount] = useState("");
  const [returnPct, setReturnPct] = useState("");
  const [investorTrdId, setInvestorTrdId] = useState("");
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null);
  const [paymentProofPreview, setPaymentProofPreview] = useState<string | null>(
    null,
  );
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id) return;
    setSubmitting(true);
    try {
      const investment = await createInvestment({
        data: {
          callerId: profile.id,
          name,
          email,
          phone,
          pan,
          bankAccount,
          ifsc,
          amount: parseFloat(amount),
          monthlyReturnPct: parseFloat(returnPct),
          investorTrdId: investorTrdId.trim() || undefined,
        },
      });

      // Upload payment proof if provided
      if (paymentProofFile && investment?.id) {
        setUploading(true);
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            await uploadPaymentProof({
              data: {
                callerId: profile.id,
                investmentId: investment.id,
                fileBase64: reader.result as string,
                fileName: paymentProofFile.name,
                fileType: paymentProofFile.type,
              },
            });
          } catch (uploadErr) {
            console.error("Payment proof upload failed:", uploadErr);
            toast.warning(
              "Investment created, but payment proof upload failed.",
            );
          } finally {
            setUploading(false);
          }
        };
        reader.readAsDataURL(paymentProofFile);
      }

      toast.success(
        isSuperAdmin
          ? "Investment created! You can approve it now."
          : "Investment created! Pending admin review.",
      );
      onDone();
      onClose();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card rounded-2xl border border-border p-6 sm:p-8 w-full max-w-lg shadow-magenta max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">New Investment</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-muted">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handle} className="space-y-4">
          <Field label="Full name" value={name} onChange={setName} required />
          <Field label="Email" type="email" value={email} onChange={setEmail} />
          <Field label="Phone" value={phone} onChange={setPhone} />
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="PAN"
              value={pan}
              onChange={(v) => setPan(v.toUpperCase())}
            />
            <Field
              label="IFSC"
              value={ifsc}
              onChange={(v) => setIfsc(v.toUpperCase())}
            />
          </div>
          <Field
            label="Bank A/C No"
            value={bankAccount}
            onChange={setBankAccount}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Amount (₹)"
              type="number"
              value={amount}
              onChange={setAmount}
              required
            />
            <Field
              label="Monthly Return %"
              type="number"
              value={returnPct}
              onChange={setReturnPct}
              required
              placeholder="10"
            />
          </div>
          <Field
            label="Investor TRD ID (optional)"
            value={investorTrdId}
            onChange={(v) => setInvestorTrdId(v.toUpperCase())}
            placeholder="Leave blank for external person"
          />
          <div>
            <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1 block">
              Payment Screenshot
            </label>
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setPaymentProofFile(file);
                    const reader = new FileReader();
                    reader.onload = () =>
                      setPaymentProofPreview(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }}
                className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
              />
            </div>
            {paymentProofPreview && (
              <div className="mt-2">
                <img
                  src={paymentProofPreview}
                  alt="Payment proof preview"
                  className="w-full max-h-40 object-contain rounded-lg border border-border"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPaymentProofFile(null);
                    setPaymentProofPreview(null);
                  }}
                  className="text-xs text-destructive mt-1 hover:underline"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
          <button
            type="submit"
            disabled={submitting || uploading}
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-glow disabled:opacity-50"
          >
            {uploading
              ? "Uploading proof..."
              : submitting
                ? "Creating..."
                : isSuperAdmin
                  ? "Create & Approve"
                  : "Submit for review"}
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  ...props
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <div>
      <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1 block">
        {label}
      </label>
      <input
        {...props}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm"
      />
    </div>
  );
}

// ============================================================
function DetailModal({
  inv,
  isSuperAdmin,
  isAdmin,
  canEdit,
  onClose,
  onRefresh,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  inv: any;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  canEdit: boolean;
  onClose: () => void;
  onRefresh: () => void;
}) {
  const { profile, realProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: inv.name || "",
    email: inv.email || "",
    phone: inv.phone || "",
    pan: inv.pan || "",
    bankAccount: inv.bank_account || "",
    ifsc: inv.ifsc || "",
    amount: String(inv.amount || ""),
    returnPct: String(inv.monthly_return_pct || ""),
    rewardPct: String(inv.reward_pct || ""),
  });
  const [saving, setSaving] = useState(false);
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null);
  const [paymentProofPreview, setPaymentProofPreview] = useState<string | null>(
    null,
  );
  const [rewardShares, setRewardShares] = useState<
    { id?: string; user_id?: string | null; name: string; percentage: number }[]
  >([]);
  const [newShareName, setNewShareName] = useState("");
  const [newSharePct, setNewSharePct] = useState("");
  const [newShareUserId, setNewShareUserId] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<
    {
      id: string;
      display_name: string | null;
      user_id: string;
      email: string;
      role: string;
    }[]
  >([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Load reward shares when opening edit
  useEffect(() => {
    if (editing) {
      getRewardShares({ data: { investmentId: inv.id } }).then(setRewardShares);
    }
  }, [editing, inv.id]);

  // Debounced user search for commission distribution
  useEffect(() => {
    if (!editing || !newShareName.trim() || newShareName.trim().length < 2) {
      setSearchResults([]);
      setShowSuggestions(false);
      return;
    }
    const timer = setTimeout(() => {
      searchUsers({
        data: {
          callerId: realProfile?.id ?? profile!.id,
          query: newShareName.trim(),
        },
      })
        .then((results) => {
          setSearchResults(results);
          setShowSuggestions(results.length > 0);
        })
        .catch(() => {
          setSearchResults([]);
          setShowSuggestions(false);
        });
    }, 300);
    return () => clearTimeout(timer);
  }, [newShareName, editing, profile, realProfile]);

  const handleSave = async () => {
    setSaving(true);
    try {
      // Upload payment proof first if a new file is selected
      if (paymentProofFile) {
        const reader = new FileReader();
        const proofUrl = await new Promise<string>((resolve, reject) => {
          reader.onload = async () => {
            try {
              const result = await uploadPaymentProof({
                data: {
                  callerId: profile!.id,
                  investmentId: inv.id,
                  fileBase64: reader.result as string,
                  fileName: paymentProofFile.name,
                  fileType: paymentProofFile.type,
                },
              });
              resolve(result.url);
            } catch (err) {
              reject(err);
            }
          };
          reader.onerror = () => reject(new Error("Failed to read file"));
          reader.readAsDataURL(paymentProofFile);
        });
        // Update investment with the new payment proof URL
        await updateInvestment({
          data: {
            callerId: profile!.id,
            investmentId: inv.id,
            updates: {
              paymentProofUrl: proofUrl,
            },
          },
        });
      }

      await updateInvestment({
        data: {
          callerId: profile!.id,
          investmentId: inv.id,
          updates: {
            name: form.name,
            email: form.email,
            phone: form.phone,
            pan: form.pan,
            bankAccount: form.bankAccount,
            ifsc: form.ifsc,
            amount: parseFloat(form.amount),
            monthlyReturnPct: parseFloat(form.returnPct),
            rewardPct: form.rewardPct ? parseFloat(form.rewardPct) : undefined,
            submitToSuper: isAdmin && !isSuperAdmin ? true : undefined,
          },
        },
      });
      toast.success("Updated!");
      // Save reward shares
      if (rewardShares.length > 0) {
        await saveRewardShares({
          data: {
            callerId: profile!.id,
            investmentId: inv.id,
            shares: rewardShares,
          },
        });
      }
      setEditing(false);
      setPaymentProofFile(null);
      setPaymentProofPreview(null);
      onRefresh();
      // reopen detail
      const d = await getInvestmentDetail({ data: { investmentId: inv.id } });
      setForm({
        name: d.name || "",
        email: d.email || "",
        phone: d.phone || "",
        pan: d.pan || "",
        bankAccount: d.bank_account || "",
        ifsc: d.ifsc || "",
        amount: String(d.amount || ""),
        returnPct: String(d.monthly_return_pct || ""),
        rewardPct: String(d.reward_pct || ""),
      });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card rounded-2xl border border-border p-6 sm:p-8 w-full max-w-lg shadow-magenta max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">
            {editing ? "Edit Investment" : "Investment Details"}
          </h3>
          <div className="flex items-center gap-2">
            {canEdit && !editing && (
              <button
                onClick={() => setEditing(true)}
                className="p-2 rounded-lg hover:bg-muted"
              >
                <Pencil className="w-4 h-4" />
              </button>
            )}
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-muted">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {editing ? (
          <div className="space-y-4">
            <Field
              label="Name"
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
            />
            <Field
              label="Email"
              value={form.email}
              onChange={(v) => setForm({ ...form, email: v })}
            />
            <Field
              label="Phone"
              value={form.phone}
              onChange={(v) => setForm({ ...form, phone: v })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="PAN"
                value={form.pan}
                onChange={(v) => setForm({ ...form, pan: v.toUpperCase() })}
              />
              <Field
                label="IFSC"
                value={form.ifsc}
                onChange={(v) => setForm({ ...form, ifsc: v.toUpperCase() })}
              />
            </div>
            <Field
              label="Bank A/C"
              value={form.bankAccount}
              onChange={(v) => setForm({ ...form, bankAccount: v })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Amount (₹)"
                type="number"
                value={form.amount}
                onChange={(v) => setForm({ ...form, amount: v })}
              />
              <Field
                label="Return %/mo"
                type="number"
                value={form.returnPct}
                onChange={(v) => setForm({ ...form, returnPct: v })}
              />
            </div>
            {isAdmin && (
              <>
                <Field
                  label="Reward % (admin)"
                  type="number"
                  value={form.rewardPct}
                  onChange={(v) => setForm({ ...form, rewardPct: v })}
                  placeholder="Set reward percentage"
                />

                {/* Reward Shares */}
                <div className="border-t border-border pt-4">
                  <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2 block">
                    Commission Distribution
                  </label>

                  {rewardShares.map((rs, i) => (
                    <div key={i} className="flex items-center gap-2 mb-2">
                      <span className="text-sm flex-1 truncate">{rs.name}</span>
                      <span className="text-xs text-primary font-mono w-12 text-right">
                        {rs.percentage}%
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setRewardShares(
                            rewardShares.filter((_, j) => j !== i),
                          )
                        }
                        className="p-1 text-muted-foreground hover:text-destructive"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  <div className="flex gap-2 mt-3 relative">
                    <div className="flex-1 relative">
                      <input
                        type="text"
                        placeholder="Name or TRD ID"
                        value={newShareName}
                        onChange={(e) => {
                          setNewShareName(e.target.value);
                          setNewShareUserId(null);
                          setShowSuggestions(true);
                        }}
                        onFocus={() =>
                          searchResults.length > 0 && setShowSuggestions(true)
                        }
                        className="w-full px-3 py-2 rounded-lg bg-muted border border-border focus:border-primary focus:outline-none text-xs"
                      />
                      {showSuggestions && searchResults.length > 0 && (
                        <div className="absolute z-10 left-0 right-0 mt-1 max-h-40 overflow-y-auto rounded-lg border border-border bg-card shadow-lg">
                          {searchResults.map((u) => (
                            <button
                              key={u.id}
                              type="button"
                              onClick={() => {
                                setNewShareName(u.display_name || u.user_id);
                                setNewShareUserId(u.user_id);
                                setShowSuggestions(false);
                              }}
                              className="w-full text-left px-3 py-2 text-xs hover:bg-muted flex items-center justify-between"
                            >
                              <span className="truncate">
                                {u.display_name || "Unnamed"}
                              </span>
                              <span className="font-mono text-[10px] text-primary ml-2 shrink-0">
                                {u.user_id}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <input
                      type="number"
                      placeholder="%"
                      value={newSharePct}
                      onChange={(e) => setNewSharePct(e.target.value)}
                      className="w-16 px-2 py-2 rounded-lg bg-muted border border-border focus:border-primary focus:outline-none text-xs text-right"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newShareName || !newSharePct) return;
                        const resolvedUserId =
                          newShareUserId ??
                          (newShareName.startsWith("TRD")
                            ? newShareName.toUpperCase()
                            : null);
                        setRewardShares([
                          ...rewardShares,
                          {
                            user_id: resolvedUserId,
                            name: newShareName,
                            percentage: parseFloat(newSharePct),
                          },
                        ]);
                        setNewShareName("");
                        setNewSharePct("");
                        setNewShareUserId(null);
                        setShowSuggestions(false);
                      }}
                      className="px-3 py-2 rounded-lg bg-primary/10 text-primary text-xs font-semibold hover:bg-primary/20"
                    >
                      Add
                    </button>
                  </div>
                  {rewardShares.length > 0 && (
                    <p className="text-[10px] text-muted-foreground mt-2">
                      Total distributed:{" "}
                      {rewardShares.reduce((s, rs) => s + rs.percentage, 0)}%
                    </p>
                  )}
                </div>
              </>
            )}
            <div className="border-t border-border pt-4">
              <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2 block">
                Payment Screenshot
              </label>
              {inv.payment_proof_url && !paymentProofFile && (
                <div className="mb-2">
                  <img
                    src={inv.payment_proof_url}
                    alt="Current payment proof"
                    className="w-full max-h-40 object-contain rounded-lg border border-border"
                  />
                  <p className="text-[10px] text-muted-foreground">
                    Current proof
                  </p>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setPaymentProofFile(file);
                    const reader = new FileReader();
                    reader.onload = () =>
                      setPaymentProofPreview(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }}
                className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
              />
              {paymentProofPreview && (
                <div className="mt-2">
                  <img
                    src={paymentProofPreview}
                    alt="New payment proof preview"
                    className="w-full max-h-40 object-contain rounded-lg border border-border"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentProofFile(null);
                      setPaymentProofPreview(null);
                    }}
                    className="text-xs text-destructive mt-1 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : isAdmin && !isSuperAdmin
                  ? "Save & Submit to Super Admin"
                  : "Save changes"}
            </button>
          </div>
        ) : (
          <div className="space-y-3 text-sm">
            <Row label="Name" value={inv.name} />
            <Row label="Email" value={inv.email} />
            <Row label="Phone" value={inv.phone} />
            <Row label="PAN" value={inv.pan} />
            <Row label="Bank A/C" value={inv.bank_account} />
            <Row label="IFSC" value={inv.ifsc} />
            <Row
              label="Amount"
              value={`₹${(inv.amount || 0).toLocaleString()}`}
            />
            <Row label="Monthly Return" value={`${inv.monthly_return_pct}%`} />
            <Row
              label="Reward %"
              value={inv.reward_pct != null ? `${inv.reward_pct}%` : "—"}
            />
            <Row label="Status" value={inv.status?.replace("_", " ")} />
            <Row label="Start date" value={inv.start_date || "—"} />
            <Row label="End date" value={inv.end_date || "—"} />

            {inv.payment_proof_url && (
              <>
                <hr className="border-border my-3" />
                <p className="font-bold text-primary">Payment Screenshot</p>
                <a
                  href={inv.payment_proof_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <img
                    src={inv.payment_proof_url}
                    alt="Payment proof"
                    className="w-full max-h-60 object-contain rounded-lg border border-border hover:border-primary/50 transition-colors"
                  />
                </a>
                <p className="text-[10px] text-muted-foreground">
                  Click image to open full size
                </p>
              </>
            )}

            {inv.status === "active" && inv.dailyIncome != null && (
              <>
                <hr className="border-border my-3" />
                <p className="font-bold text-primary">Payout Tracker</p>
                <Row
                  label="Daily income"
                  value={`₹${inv.dailyIncome?.toLocaleString()}`}
                />
                <Row
                  label="Days remaining"
                  value={String(inv.remainingDays || 0)}
                />
                <Row
                  label="Remaining amount"
                  value={`₹${(inv.remaining || 0).toLocaleString()}`}
                />
                <Row
                  label="Earned so far"
                  value={`₹${(inv.totalEarnedSoFar || 0).toLocaleString()}`}
                />
                <Row
                  label="Months paid"
                  value={`${inv.months_paid || 0} / 15`}
                />
                <div className="mt-4 p-4 rounded-xl bg-muted/50 border border-border">
                  <p className="text-xs text-muted-foreground">
                    Total 15-month return:{" "}
                    <span className="text-primary font-bold">
                      ₹
                      {(
                        (inv.amount || 0) *
                        (inv.monthly_return_pct / 100) *
                        15
                      ).toLocaleString()}
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Monthly: ₹
                    {(
                      (inv.amount || 0) *
                      (inv.monthly_return_pct / 100)
                    ).toLocaleString()}{" "}
                    × 15 months
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value || "—"}</span>
    </div>
  );
}

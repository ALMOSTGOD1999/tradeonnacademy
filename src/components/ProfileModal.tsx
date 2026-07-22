import { useState } from "react";
import { useAuth } from "@/lib/auth/auth-provider";
import { createClient } from "@/lib/supabase/client";

export function ProfileModal({ onClose }: { onClose: () => void }) {
  const { profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.display_name || "");
  const [email, setEmail] = useState(profile?.email || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [pan, setPan] = useState(profile?.pan || "");
  const [bank, setBank] = useState(profile?.bank_account || "");
  const [ifsc, setIfsc] = useState(profile?.ifsc || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const supabase = createClient();
      await supabase
        .from("profiles")
        .update({
          display_name: name,
          email,
          phone,
          pan,
          bank_account: bank,
          ifsc,
        })
        .eq("id", profile!.id);
      await refreshProfile();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card rounded-2xl border border-border p-6 sm:p-8 w-full max-w-md shadow-magenta">
        <h3 className="text-xl font-bold mb-6">Edit Profile</h3>
        <div className="space-y-4">
          <F label="Name" value={name} onChange={setName} />
          <F label="Email" value={email} onChange={setEmail} />
          <F label="Phone" value={phone} onChange={setPhone} />
          <F
            label="PAN"
            value={pan}
            onChange={(v) => setPan(v.toUpperCase())}
          />
          <F label="Bank A/C" value={bank} onChange={setBank} />
          <F
            label="IFSC"
            value={ifsc}
            onChange={(v) => setIfsc(v.toUpperCase())}
          />
          <div className="flex gap-3 pt-2">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-muted"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function F({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1 block">
        {label}
      </label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm"
      />
    </div>
  );
}

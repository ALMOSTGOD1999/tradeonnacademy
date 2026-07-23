import { createServerFn } from "@tanstack/react-start";
import { createServerSupabase } from "@/lib/supabase/server";

/* eslint-disable @typescript-eslint/no-explicit-any */
type SupabaseClient = any;
/* eslint-enable @typescript-eslint/no-explicit-any */

// ============================================================
// uploadPaymentProof — uploads a payment screenshot/proof
// ============================================================

export const uploadPaymentProof = createServerFn({ method: "POST" })
  .validator(
    (d: {
      callerId: string;
      investmentId: string;
      fileBase64: string; // base64-encoded file data
      fileName: string; // original file name
      fileType: string; // MIME type (e.g. image/png)
    }) => d,
  )
  .handler(async ({ data }) => {
    const { callerId, investmentId, fileBase64, fileName, fileType } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    // Verify the caller has access to this investment
    const { data: inv } = await supabase
      .from("investments")
      .select("id, investor_id, admin_id, created_by")
      .eq("id", investmentId)
      .single();

    if (!inv) throw new Error("Investment not found.");

    const hasAccess =
      inv.investor_id === callerId ||
      inv.admin_id === callerId ||
      inv.created_by === callerId;

    if (!hasAccess) {
      throw new Error("You don't have access to this investment.");
    }

    // Generate unique file path
    const ext = fileName.split(".").pop() || "png";
    const timestamp = Date.now();
    const filePath = `payment-proofs/${investmentId}/${timestamp}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    // Convert base64 to Buffer
    const base64Data = fileBase64.replace(/^data:[^;]+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from("payment-proofs")
      .upload(filePath, buffer, {
        contentType: fileType,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Upload failed: ${uploadError.message}`);
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from("payment-proofs").getPublicUrl(filePath);

    // Update investment with payment proof URL
    const { error: updateError } = await supabase
      .from("investments")
      .update({
        payment_proof_url: publicUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", investmentId);

    if (updateError) {
      throw new Error(`Failed to update investment: ${updateError.message}`);
    }

    return { url: publicUrl };
  });

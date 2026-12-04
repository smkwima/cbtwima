// =========================================================
// EDGE FUNCTION: login-sso  (project Supabase UJIANWIMA)
// Masuk otomatis GURU & STAF dari PDP ke aplikasi Asesmen, tanpa login ulang.
//
// Alur:
//   1. PDP mengirim access token sesi PDP (lewat bagian # URL, bukan ke server).
//   2. Fungsi ini memverifikasi token itu ke project PDP/RAPOR.
//   3. Memastikan akun PDP tsb berperan guru/staf, lalu mencari akun ujianwima
//      dengan EMAIL yang sama (akun dibuat oleh tab "Sinkron Rapor").
//   4. Mengembalikan token_hash sekali-pakai; halaman menukarnya jadi sesi lewat
//      sb.auth.verifyOtp({ token_hash, type: 'magiclink' }). Tidak ada email terkirim.
//
// KEAMANAN: hanya akun ujianwima ber-role "guru" yang bisa dibuat sesinya.
//           Panitia, admin, dan siswa TIDAK PERNAH bisa lewat jalur ini (harus login).
//
// Secret (Edge Functions > Secrets) — sama dengan sync-rapor, tidak perlu tambahan:
//   RAPOR_URL          = https://iejpwxmcqwecejsrezry.supabase.co
//   RAPOR_SERVICE_KEY  = service_role key project PDP/RAPOR
//
// DEPLOY: matikan "Verify JWT" (--no-verify-jwt). Fungsi ini memverifikasi
//         token PDP sendiri; pemanggilnya belum punya sesi ujianwima.
// =========================================================
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RAPOR_URL = Deno.env.get("RAPOR_URL") ?? "";
const RAPOR_SERVICE_KEY = Deno.env.get("RAPOR_SERVICE_KEY") ?? "";

// Role di PDP yang boleh masuk otomatis (guru + staf).
const PDP_ROLES_BOLEH = ["guru", "staf", "staff"];

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

const lower = (v: unknown) => String(v ?? "").trim().toLowerCase();

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!RAPOR_URL || !RAPOR_SERVICE_KEY) return json({ error: "Server belum dikonfigurasi (RAPOR_URL / RAPOR_SERVICE_KEY)." }, 500);

  let token = "";
  try {
    const body = await req.json();
    token = String(body?.token ?? "").trim();
  } catch (_) { /* body kosong */ }
  if (!token) return json({ error: "Token PDP tidak dikirim." }, 400);

  // 1) verifikasi token ke project PDP/RAPOR
  const rapor = createClient(RAPOR_URL, RAPOR_SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: u, error: uErr } = await rapor.auth.getUser(token);
  if (uErr || !u?.user) return json({ error: "Sesi PDP tidak valid atau sudah berakhir. Masuk lagi ke PDP." }, 401);

  // 2) pastikan perannya guru/staf di PDP
  const { data: pr } = await rapor.from("profiles").select("role,email").eq("id", u.user.id).maybeSingle();
  if (!pr || !PDP_ROLES_BOLEH.includes(lower(pr.role))) {
    return json({ error: "Masuk otomatis hanya untuk guru dan staf. Pilih Panitia atau Admin lalu login." }, 403);
  }

  // 3) cari akun ujianwima dengan email yang sama (profiles.email rapor, cadangan email login)
  const emailCandidates = Array.from(new Set([lower(pr.email), lower(u.user.email)].filter(Boolean)));
  if (!emailCandidates.length) return json({ error: "Akun PDP tidak punya email." }, 422);

  const ujian = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: profs, error: pErr } = await ujian
    .from("profiles").select("id,role,email,nama").in("email", emailCandidates);
  if (pErr) return json({ error: "Gagal membaca akun ujian." }, 500);

  // Hanya role guru. Admin/panitia/siswa dengan email sama diabaikan.
  const guru = (profs ?? []).find((p: any) => p.role === "guru");
  if (!guru) {
    return json({
      error: "Akun Anda belum ada di aplikasi Asesmen. Minta admin menjalankan Sinkron Rapor (tab Sinkron Rapor, bagian Guru).",
    }, 404);
  }

  // 4) buat token_hash sekali-pakai untuk ditukar jadi sesi
  const { data: link, error: lErr } = await ujian.auth.admin.generateLink({ type: "magiclink", email: guru.email });
  const tokenHash = link?.properties?.hashed_token;
  if (lErr || !tokenHash) return json({ error: "Gagal membuat sesi masuk." }, 500);

  return json({ token_hash: tokenHash, nama: guru.nama ?? "" });
});

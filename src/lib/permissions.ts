/**
 * Permission-Based Access Control (PBAC) — Konstanta Permission
 *
 * File ini adalah satu-satunya tempat di frontend yang mendefinisikan
 * string permission. Gunakan konstanta ini di mana pun Anda perlu
 * memeriksa izin (routes, sidebar, tombol, dsb.) — JANGAN hard-code
 * string permission secara langsung.
 *
 * Saat role baru ditambahkan di backend (config/permissions.php),
 * frontend otomatis beradaptasi karena ia hanya bergantung pada
 * array `permissions` yang dikembalikan oleh /auth/me.
 */

// ── General ────────────────────────────────────────────────────────────
export const VIEW_DASHBOARD       = 'view_dashboard';
export const MANAGE_OWN_ACCOUNT   = 'manage_own_account';

// ── Konten ──────────────────────────────────────────────────────────────
export const MANAGE_PROFILE       = 'manage_profile';
export const MANAGE_JUMBOTRON     = 'manage_jumbotron';
export const MANAGE_ORGANISASI    = 'manage_organisasi';
export const MANAGE_BERITA        = 'manage_berita';
export const MANAGE_LAYANAN       = 'manage_layanan';

// ── Kontak ──────────────────────────────────────────────────────────────
export const VIEW_KONTAK          = 'view_kontak';
export const MANAGE_KONTAK        = 'manage_kontak';

// ── Tamu Loby ────────────────────────────────────────────────────────────
export const VIEW_TAMU            = 'view_tamu';
export const MANAGE_TAMU          = 'manage_tamu';

// ── Surat Masuk ──────────────────────────────────────────────────────────
export const VIEW_SURAT_MASUK     = 'view_surat_masuk';
export const MANAGE_SURAT_MASUK   = 'manage_surat_masuk';

// ── Disposisi ────────────────────────────────────────────────────────────
export const VIEW_DISPOSISI       = 'view_disposisi';
export const MANAGE_DISPOSISI     = 'manage_disposisi';
export const REPLY_DISPOSISI      = 'reply_disposisi';

// ── Surat Keluar ─────────────────────────────────────────────────────────
export const VIEW_SURAT_KELUAR    = 'view_surat_keluar';
export const MANAGE_SURAT_KELUAR  = 'manage_surat_keluar';
export const APPROVE_SURAT_KELUAR = 'approve_surat_keluar';

// ── Master Data ────────────────────────────────────────────────────────────
export const VIEW_MASTER_DATA     = 'view_master_data';
export const MANAGE_BIDANG        = 'manage_bidang';
export const MANAGE_PROGRAM       = 'manage_program';
export const MANAGE_KEGIATAN      = 'manage_kegiatan';
export const MANAGE_SUBKEGIATAN   = 'manage_subkegiatan';
export const MANAGE_INDIKATOR     = 'manage_indikator';
export const MANAGE_SATUAN        = 'manage_satuan';

// ── Tahapan Anggaran ───────────────────────────────────────────────────────
export const VIEW_TAHAPAN_ANGGARAN    = 'view_tahapan_anggaran';
export const MANAGE_TAHAPAN_ANGGARAN  = 'manage_tahapan_anggaran';

// ── Kerangka Kinerja ───────────────────────────────────────────────────────
export const VIEW_KERANGKA_KINERJA    = 'view_kerangka_kinerja';
export const CREATE_KERANGKA_KINERJA  = 'create_kerangka_kinerja';
export const EDIT_KERANGKA_KINERJA    = 'edit_kerangka_kinerja';
export const DELETE_KERANGKA_KINERJA  = 'delete_kerangka_kinerja';

// ── Realisasi Kinerja ──────────────────────────────────────────────────────
export const VIEW_REALISASI_KINERJA    = 'view_realisasi_kinerja';
export const CREATE_REALISASI_KINERJA  = 'create_realisasi_kinerja';
export const EDIT_REALISASI_KINERJA    = 'edit_realisasi_kinerja';
export const DELETE_REALISASI_KINERJA  = 'delete_realisasi_kinerja';

// ── Laporan Realisasi ──────────────────────────────────────────────────────
export const VIEW_LAPORAN_REALISASI    = 'view_laporan_realisasi';
export const EXPORT_LAPORAN_REALISASI  = 'export_laporan_realisasi';

// ── Dashboard Analytics ────────────────────────────────────────────────────
export const VIEW_DASHBOARD_ANALYTICS  = 'view_dashboard_analytics';

// ── Admin Management ───────────────────────────────────────────────────────
export const MANAGE_ADMIN_USERS   = 'manage_admin_users';

/**
 * Semua permission dikelompokkan sebagai object untuk referensi mudah.
 * Berguna untuk autocomplete dan dokumentasi.
 */
export const Permissions = {
  VIEW_DASHBOARD,
  MANAGE_OWN_ACCOUNT,
  MANAGE_PROFILE,
  MANAGE_JUMBOTRON,
  MANAGE_ORGANISASI,
  MANAGE_BERITA,
  MANAGE_LAYANAN,
  VIEW_KONTAK,
  MANAGE_KONTAK,
  VIEW_TAMU,
  MANAGE_TAMU,
  VIEW_SURAT_MASUK,
  MANAGE_SURAT_MASUK,
  VIEW_DISPOSISI,
  MANAGE_DISPOSISI,
  REPLY_DISPOSISI,
  VIEW_SURAT_KELUAR,
  MANAGE_SURAT_KELUAR,
  APPROVE_SURAT_KELUAR,
  VIEW_MASTER_DATA,
  MANAGE_BIDANG,
  MANAGE_PROGRAM,
  MANAGE_KEGIATAN,
  MANAGE_SUBKEGIATAN,
  MANAGE_INDIKATOR,
  MANAGE_SATUAN,
  VIEW_TAHAPAN_ANGGARAN,
  MANAGE_TAHAPAN_ANGGARAN,
  VIEW_KERANGKA_KINERJA,
  CREATE_KERANGKA_KINERJA,
  EDIT_KERANGKA_KINERJA,
  DELETE_KERANGKA_KINERJA,
  VIEW_REALISASI_KINERJA,
  CREATE_REALISASI_KINERJA,
  EDIT_REALISASI_KINERJA,
  DELETE_REALISASI_KINERJA,
  VIEW_LAPORAN_REALISASI,
  EXPORT_LAPORAN_REALISASI,
  VIEW_DASHBOARD_ANALYTICS,
  MANAGE_ADMIN_USERS,
} as const;

export type Permission = typeof Permissions[keyof typeof Permissions];

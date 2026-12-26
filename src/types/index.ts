// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface Permission {
  id: number;
  name: string;
  display_name?: string; // Some generic PBAC might have display_name. The backend model currently has name, description. Let's just use description if needed. Or just name.
  description?: string;
}

export interface Role {
  id: number;
  name: string;
  display_name: string;
  description?: string;
  admins_count?: number;
  permissions?: Permission[];
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  roles: Role[];
  /**
   * Daftar permission PBAC yang dimiliki user ini.
   * Dikembalikan oleh backend via /auth/me dan /auth/login.
   * Gunakan ini (bukan roles) untuk keputusan UI di frontend.
   */
  permissions: string[];
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  roles: Role[];
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

// Pagination Types
export interface Pagination<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

// Profile Types
export interface Profile {
  id: number;
  nama_instansi: string;
  visi?: string;
  misi?: string;
  sejarah?: string;
  alamat?: string;
  telepon?: string;
  email?: string;
  website?: string;
  logo?: string;
  struktur_organisasi?: string;
}

// Jumbotron Types
export interface Jumbotron {
  id: number;
  judul?: string;
  deskripsi?: string;
  gambar?: string;
  urutan: number;
  is_active: boolean;
}

// Organisasi Types
export interface Organisasi {
  id: number;
  bidang: string;
  deskripsi?: string;
  jabatans: Jabatan[];
}

export interface Jabatan {
  id: number;
  organisasi_id: number;
  nama_jabatan: string;
  nama_pejabat: string;
  nip?: string;
  foto?: string;
  tugas_fungsi?: string[];
}

// Berita Types
export interface Berita {
  id: number;
  judul: string;
  slug: string;
  isi: string;
  gambar?: string;
  kategori?: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface BeritaPagination {
  data: Berita[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

// Layanan Types
export interface Layanan {
  id: number;
  tipe: string;
  judul: string;
  deskripsi?: string;
  tahun_apbd: number;
  file_dokumen?: string;
}

// Kontak Types
export interface Kontak {
  id: number;
  nama: string;
  email: string;
  no_telepon?: string;
  subjek: string;
  pesan: string;
  status: 'belum_dibaca' | 'sudah_dibaca' | 'diproses';
  created_at: string;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success?: boolean;
}

// Tamu Types
export interface Tamu {
  id: number;
  nama: string;
  instansi_asal?: string;
  no_identitas?: string;
  jenis_identitas?: 'ktp' | 'sim' | 'paspor' | 'lainnya';
  keperluan: string;
  nama_yang_dituju: string;
  jabatan_yang_dituju?: string;
  foto?: string;
  foto_url?: string;
  nomor_antrian: string;
  tanggal_kunjungan: string;
  waktu_masuk: string;
  waktu_keluar?: string;
  status: 'menunggu' | 'diterima' | 'ditolak' | 'selesai';
  catatan?: string;
}

// Surat Masuk Types
export interface SuratMasuk {
  id: number;
  no_agenda: string;
  nomor_surat?: string;
  pengirim: string;
  instansi_pengirim: string;
  perihal: string;
  tanggal_surat: string;
  tanggal_terima: string;
  file_surat?: string;
  file_url?: string;
  status: 'baru' | 'diproses' | 'selesai' | 'arsip';
  catatan?: string;
  diterima_oleh?: number;
  diterimaOleh?: { id: number; name: string };
  disposisis?: Disposisi[];
}

export interface Disposisi {
  id: number;
  surat_masuk_id: number;
  dari_admin_id: number;
  kepada_admin_id: number;
  instruksi: string;
  catatan_balasan?: string;
  status: 'belum_diproses' | 'sedang_diproses' | 'selesai';
  tanggal_disposisi: string;
  tanggal_selesai?: string;
  dariAdmin?: { id: number; name: string };
  kepadaAdmin?: { id: number; name: string };
}

// Surat Keluar Types
export interface SuratKeluar {
  id: number;
  no_agenda: string;
  nomor_surat?: string;
  perihal: string;
  tujuan: string;
  instansi_tujuan: string;
  tanggal_surat?: string;
  tanggal_kirim?: string;
  file_surat?: string;
  file_url?: string;
  status: 'draft' | 'menunggu_persetujuan' | 'disetujui' | 'ditolak' | 'dikirim' | 'terkirim' | 'arsip';
  catatan?: string;
  dibuat_oleh: number;
  dibuatOleh?: { id: number; name: string };
  disetujui_oleh?: number;
  disetujuiOleh?: { id: number; name: string };
    alasan_penolakan?: string;
    tanggal_surat_keluar?: string;
    keterangan?: string;
    created_at?: string;
}

// Change Password
export interface ChangePasswordData {
  current_password: string;
  new_password: string;
  new_password_confirmation: string;
}

// Master Data Types
export interface Program {
  id: number;
  kode: string;
  nama: string;
  bidangs: Bidang[];
  kegiatans?: Kegiatan[];
  indikators?: Indikator[];
  created_at: string;
  updated_at: string;
}

export interface Bidang {
  id: number;
  nama: string;
  pivot?: {
    created_at: string;
    updated_at: string;
  };
  created_at?: string;
  updated_at?: string;
  programs?: Program[];
}

export interface Kegiatan {
  id: number;
  program_id: number;
  kode: string;
  nama: string;
  created_at: string;
  updated_at: string;
  program?: Program;
  subkegiatans?: SubKegiatan[];
  indikators?: Indikator[];
}

export interface SubKegiatan {
  id: number;
  kegiatan_id: number;
  kode: string;
  nama: string;
  created_at: string;
  updated_at: string;
  kegiatan?: Kegiatan;
  indikators?: Indikator[];
}

export interface Indikator {
  id: number;
  nama: string;
  created_at: string;
  updated_at: string;
  programs?: Program[];
  kegiatans?: Kegiatan[];
  subkegiatans?: SubKegiatan[];
}

export interface Satuan {
  id: number;
  nama: string;
  created_at: string;
  updated_at: string;
}

export interface ApiListResponse<T> {
  success: boolean;
  data: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
    data: T[];
    next_page_url: string | null;
    prev_page_url: string | null;
    links: Array<{
      url: string | null;
      label: string;
      active: boolean;
    }>;
  };
}

export interface ApiDetailResponse<T> {
  success: boolean;
  data: T;
}

export interface ApiCreateResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Kerangka Kinerja Types
export interface TahapanAnggaran {
  id: number;
  tahun_anggaran: number;
  nama_tahapan: string;
  urutan: number;
  berlaku_mulai_triwulan: number;
  is_active: boolean;
  kerangka_kinerjas_count?: number;
  riwayat_pagu_kinerjas_count?: number;
  created_at: string;
  updated_at: string;
}

export interface RiwayatPaguKinerja {
  id: number;
  kerangka_kinerja_id: number;
  tahapan_anggaran_id: number;
  tahapan_nama: string;
  target_capaian: string;
  pagu_anggaran: string;
  dasar_perubahan?: string;
  created_at: string;
}

export interface RealisasiKinerja {
  id: number;
  kerangka_kinerja_id: number;
  triwulan: number;
  realisasi_capaian: string;
  realisasi_anggaran: string;
  keterangan?: string;
  persentase_capaian?: string;
  persentase_serapan?: string;
  kerangka_kinerja?: {
    id: number;
    tahun_anggaran?: number;
    bidang_id?: number;
    program_id?: number;
    kegiatan_id?: number;
    sub_kegiatan_id?: number;
    indikator_id?: number;
    target_capaian: string;
    pagu_indikatif: string;
    pagu_akhir?: string;
    satuan: string;
    sifat_indikator: 'kumulatif' | 'non_kumulatif';
    program_nama?: string;
    kegiatan_nama?: string;
    sub_kegiatan_nama?: string;
    indikator_nama?: string;
    bidang?: {
      id: number;
      nama: string;
    };
  };
  created_at: string;
  updated_at: string;
  created_by_id?: number;
  creator?: { id: number; name: string };
  deleted_at?: string;
}

export interface KerangkaKinerja {
  id: number;
  tahun_anggaran: number;
  bidang_id: number;
  program_id: number;
  kegiatan_id?: number;
  sub_kegiatan_id?: number;
  jenis_level: 'program' | 'kegiatan' | 'sub_kegiatan';
  indikator_id?: number;
  sifat_indikator: 'kumulatif' | 'non_kumulatif';
  target_capaian: string;
  satuan: string;
  pagu_indikatif: string;
  pagu_akhir?: string;
  pagu_murni?: string;
  sub_kegiatan_nama?: string;
  program_nama?: string;
  kegiatan_nama?: string;
  bidang_nama?: string;
  indikator_nama?: string;
  bidang?: Bidang;
  program?: Program;
  kegiatan?: Kegiatan;
  sub_kegiatan?: SubKegiatan;
  indikator?: Indikator;
  riwayat_pagu_kinerjas?: RiwayatPaguKinerja[];
  realisasi_kinerjas?: RealisasiKinerja[];
  created_at: string;
  updated_at: string;
}

export interface CreateKerangkaKinerjaPayload {
  tahun_anggaran: number;
  bidang_id: number;
  program_id: number;
  kegiatan_id?: number;
  sub_kegiatan_id?: number;
  jenis_level: 'program' | 'kegiatan' | 'sub_kegiatan';
  indikator_id?: number;
  sifat_indikator: 'kumulatif' | 'non_kumulatif';
  target_capaian: number;
  satuan: string;
  pagu_indikatif: number;
}

export interface UpdateKerangkaKinerjaPayload {
  tahun_anggaran?: number;
  bidang_id?: number;
  program_id?: number;
  kegiatan_id?: number | null;
  sub_kegiatan_id?: number | null;
  jenis_level?: 'program' | 'kegiatan' | 'sub_kegiatan';
  indikator_id?: number | null;
  sifat_indikator?: 'kumulatif' | 'non_kumulatif';
  target_capaian?: number;
  satuan?: string | null;
  pagu_indikatif?: number;
  dasar_perubahan?: string | null;
}

export interface CreateTahapanAnggaranPayload {
  tahun_anggaran: number;
  nama_tahapan: string;
  urutan: number;
  berlaku_mulai_triwulan: number;
  is_active?: boolean;
}

export interface UpdateTahapanAnggaranPayload {
  tahun_anggaran?: number;
  nama_tahapan?: string;
  urutan?: number;
  berlaku_mulai_triwulan?: number;
  is_active?: boolean;
}

export interface LaporanRealisasiItem {
  id: number;
  tahun_anggaran: number;
  jenis_level: 'program' | 'kegiatan' | 'sub_kegiatan';
  kode: string;
  nama: string;
  indikator: string;
  bidang_nama?: string;
  program_kode?: string;
  program_nama?: string;
  kegiatan_kode?: string;
  kegiatan_nama?: string;
  sub_kegiatan_kode?: string;
  sub_kegiatan_nama?: string;
  indikator_nama?: string;
  satuan: string;
  sifat_indikator: 'kumulatif' | 'non_kumulatif';
  target_capaian: string;
  pagu_murni: string;
  pagu_akhir: string;
  realisasi_tw1_kinerja: string;
  realisasi_tw1_anggaran: string;
  realisasi_tw2_kinerja: string;
  realisasi_tw2_anggaran: string;
  realisasi_tw3_kinerja: string;
  realisasi_tw3_anggaran: string;
  realisasi_tw4_kinerja: string;
  realisasi_tw4_anggaran: string;
  total_realisasi_kinerja: string;
  total_realisasi_anggaran: string;
  persentase_capaian_kinerja: string;
  persentase_serapan_anggaran: string;
}

export interface LaporanRealisasiSummary {
  tahun_anggaran: number;
  bidang_nama: string;
  total_pagu_murni: string;
  total_pagu_akhir: string;
  total_realisasi_anggaran: string;
  persentase_serapan_total: string;
  data_completeness: {
    total_kerangka: number;
    kerangka_dengan_realisasi: number;
    persentase_input: string;
  };
}

export interface LaporanRealisasiResponse {
  success: boolean;
  message?: string;
  data: LaporanRealisasiItem[];
  summary?: LaporanRealisasiSummary;
  pagination: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface CreateRealisasiKinerjaPayload {
  kerangka_kinerja_id: number;
  triwulan: number;
  realisasi_capaian: number;
  realisasi_anggaran: number;
  keterangan?: string;
}

export interface UpdateRealisasiKinerjaPayload {
  realisasi_capaian?: number;
  realisasi_anggaran?: number;
  keterangan?: string;
}

export interface RealisasiKinerjaListResponse {
  success: boolean;
  data: RealisasiKinerja[];
  pagination: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

// User Bidang Types (Bidang Assignment untuk User)
export interface UserBidang {
  id: number;
  user_id: number;
  bidang_id: number;
  is_primary: boolean;
  bidang?: Bidang;
  created_at: string;
  updated_at: string;
}

export interface AssignBidangPayload {
  bidang_id: number;
  is_primary?: boolean;
}

export interface UpdateUserBidangPayload {
  bidang_id?: number;
  is_primary?: boolean;
}

// Kerangka Kinerja Filter Response Types
// These are specialized responses for the form filter dropdowns
export interface KerangkaKinerjaBidangResponse {
  id: number;
  name: string; // Note: Backend returns 'name', not 'nama'
  is_primary: boolean;
  can_select: boolean;
}

export interface KerangkaKinerjaOptionResponse {
  value: number;
  label: string;
}

// Dashboard & Forecasting Types
export interface DashboardKpiCard {
  label: string;
  value: string | number;
  formatted?: string;
  format?: string;
  color?: string;
  icon?: string;
  status?: string;
}

export interface TrendTriwulan {
  triwulan: number;
  target_kinerja_total: number | string;
  realisasi_kinerja_total: number | string;
  persentase_capaian: number | string;
  target_anggaran_total: number | string;
  realisasi_anggaran_total: number | string;
  persentase_serapan: number | string;
  count_realisasi: number;
}

export interface PerbandinganBidang {
  bidang_id: number;
  bidang_nama: string;
  total_pagu: string;
  total_realisasi_anggaran: string;
  persentase_serapan_anggaran: string;
  persentase_capaian_kinerja: string;
}

export interface ForecastData {
  kerangka_id?: number;
  kerangka_nama?: string;
  sifat_indikator: 'kumulatif' | 'non_kumulatif';
  target_capaian: string;
  pagu_akhir: string;
  
  // Kinerja Forecast
  realisasi_kinerja_hingga_tw2: string;
  avg_capaian_per_tw?: string;
  proyeksi_capaian_tw3?: string;
  proyeksi_capaian_tw4: string;
  capaian_projected_pct?: string;
  
  // Anggaran Forecast
  realisasi_anggaran_hingga_tw2: string;
  burn_rate?: string;
  proyeksi_anggaran_tw3?: string;
  proyeksi_anggaran_tw4: string;
  serapan_projected_pct?: string;
  
  // Risk Status
  risk_status: 'On Track' | 'Perlu Perhatian' | 'Berisiko Tidak Tercapai';
  risk_color?: string;
  
  // Metadata
  tahun_anggaran?: number;
  status?: string;
  catatan?: string;
}

export interface RingkasanKinerjaResponse {
  tahun_anggaran?: number;
  bidang_id?: number | null;
  kpi_cards: DashboardKpiCard[];
  trend_per_triwulan: TrendTriwulan[];
  perbandingan_bidang: PerbandinganBidang[];
  realisasi_menunggu_verifikasi: RealisasiKinerja[];
  generated_at?: string;
}

export interface ForecastReportResponse {
  tahun_anggaran: number;
  bidang_id?: number;
  data: ForecastData[];
  summary?: {
    total_kerangka: number;
    on_track_count: number;
    perlu_perhatian_count: number;
    berisiko_count: number;
  };
}

export interface DashboardCompleteResponse {
  ringkasan: RingkasanKinerjaResponse;
  forecast: ForecastReportResponse;
}

// Forecast Pagination Types
export type SifatIndikator = 'kumulatif' | 'non_kumulatif';

export type RiskStatus =
  | 'On Track'
  | 'Perlu Perhatian'
  | 'Berisiko Tidak Tercapai';

export interface ForecastItem {
  kerangka_id: number;
  kerangka_nama: string;
  sifat_indikator: SifatIndikator;
  target_capaian: string;
  pagu_akhir: string;

  // Kinerja Forecast
  realisasi_kinerja_hingga_tw2: string;
  avg_capaian_per_tw: string;
  proyeksi_capaian_tw3: string;
  proyeksi_capaian_tw4: string;
  /** Sudah termasuk karakter '%', contoh: "40%" */
  capaian_projected_pct: string;

  // Anggaran Forecast
  realisasi_anggaran_hingga_tw2: string;
  burn_rate: string;
  proyeksi_anggaran_tw3: string;
  proyeksi_anggaran_tw4: string;
  /** Sudah termasuk karakter '%', contoh: "60%" */
  serapan_projected_pct: string;

  // Risk Status
  risk_status: RiskStatus;
  risk_color: string;

  // Metadata
  tahun_anggaran: number;
}

export interface ForecastSummary {
  total_kerangka: number;
  on_track_count: number;
  on_track_percentage: number;
  perlu_perhatian_count: number;
  berisiko_count: number;
  avg_kinerja_projection: number | null;
  avg_anggaran_projection_percentage: number | null;
}

export interface ForecastPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number | null;
  to: number | null;
  has_more_pages: boolean;
}

/** Bentuk mentah response API (summary bisa [] saat data kosong) */
export interface ForecastPaginatedPayload {
  success: boolean;
  data: ForecastItem[];
  pagination: ForecastPagination;
  summary: ForecastSummary | [];
  tahun_anggaran: number;
  bidang_id: number | null;
}

export interface ForecastQueryParams {
  tahun: number;
  bidang_id?: number;
  page?: number;
  per_page?: number;
  search?: string;
  sifat_indikator?: SifatIndikator;
}

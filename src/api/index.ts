import api from '../lib/axios';
import type {
  AuthResponse,
  LoginCredentials,
  AuthUser,
  ChangePasswordData,
  Bidang,
  Program,
  Kegiatan,
  SubKegiatan,
  Indikator,
  Satuan,
  ApiListResponse,
  ApiDetailResponse,
  ApiCreateResponse,
  TahapanAnggaran,
  KerangkaKinerja,
  RiwayatPaguKinerja,
  CreateTahapanAnggaranPayload,
  UpdateTahapanAnggaranPayload,
  CreateKerangkaKinerjaPayload,
  UpdateKerangkaKinerjaPayload,
  UserBidang,
  AssignBidangPayload,
  UpdateUserBidangPayload,
  CreateRealisasiKinerjaPayload,
  UpdateRealisasiKinerjaPayload,
  RealisasiKinerjaListResponse,
  ForecastPaginatedPayload,
  ForecastQueryParams,
  RingkasanKinerjaResponse,
} from '../types';

export const authApi = {
  login: (credentials: LoginCredentials) =>
    api.post<AuthResponse>('/auth/login', credentials),

  logout: () => api.post('/auth/logout'),

  me: () => api.get<AuthUser>('/auth/me'),

  changePassword: (data: ChangePasswordData) =>
    api.post('/auth/change-password', data),
};

export const profileApi = {
  get: () => api.get('/profile'),
  update: (data: FormData) =>
    api.post('/admin/profile', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const jumbotronApi = {
  getAll: () => api.get('/jumbotron'),
  create: (data: FormData) =>
    api.post('/admin/jumbotron', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id: number, data: FormData) =>
    api.post(`/admin/jumbotron/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  delete: (id: number) => api.delete(`/admin/jumbotron/${id}`),
  toggle: (id: number) => api.patch(`/admin/jumbotron/${id}/toggle`),
};

export const organisasiApi = {
  getAll: () => api.get('/organisasi'),
  getByBidang: (bidang: string) => api.get(`/organisasi/bidang/${bidang}`),
  getJabatan: (id: number) => api.get(`/organisasi/${id}/jabatan`),
  updateBidang: (bidang: string, data: { deskripsi?: string }) =>
    api.put(`/admin/organisasi/bidang/${bidang}`, data),
  addJabatan: (bidangId: number, data: FormData) =>
    api.post(`/admin/organisasi/${bidangId}/jabatan`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updateJabatan: (bidangId: number, jabId: number, data: FormData) =>
    api.post(`/admin/organisasi/${bidangId}/jabatan/${jabId}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteJabatan: (bidangId: number, jabId: number) =>
    api.delete(`/admin/organisasi/${bidangId}/jabatan/${jabId}`),
};

export const beritaApi = {
  getAll: (page = 1) => api.get(`/berita?page=${page}`),
  getById: (id: number) => api.get(`/berita/${id}`),
  create: (data: FormData) =>
    api.post('/admin/berita', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id: number, data: FormData) =>
    api.post(`/admin/berita/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  delete: (id: number) => api.delete(`/admin/berita/${id}`),
};

export const layananApi = {
  getAll: () => api.get('/layanan'),
  getById: (id: number) => api.get(`/layanan/${id}`),
  create: (data: FormData) =>
    api.post('/admin/layanan', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id: number, data: FormData) =>
    api.post(`/admin/layanan/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  delete: (id: number) => api.delete(`/admin/layanan/${id}`),
};

export const kontakApi = {
  getAll: () => api.get('/admin/kontak'),
  getById: (id: number) => api.get(`/admin/kontak/${id}`),
  updateStatus: (id: number, status: string) =>
    api.patch(`/admin/kontak/${id}/status`, { status }),
  delete: (id: number) => api.delete(`/admin/kontak/${id}`),
};

export const tamuApi = {
  register: (data: FormData) =>
    api.post('/tamu', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAll: (params?: { tanggal?: string; status?: string; search?: string; per_page?: number; page?: number }) =>
    api.get('/admin/tamu', { params }),
  getById: (id: number) => api.get(`/admin/tamu/${id}`),
  updateStatus: (id: number, data: { status: string; catatan?: string }) =>
    api.patch(`/admin/tamu/${id}/status`, data),
  checkout: (id: number) => api.patch(`/admin/tamu/${id}/checkout`),
  delete: (id: number) => api.delete(`/admin/tamu/${id}`),
};

export const suratMasukApi = {
  getAll: (params?: { status?: string; tahun?: number; search?: string; per_page?: number; page?: number }) =>
    api.get('/admin/surat-masuk', { params }),
  create: (data: FormData) =>
    api.post('/admin/surat-masuk', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getById: (id: number) => api.get(`/admin/surat-masuk/${id}`),
  update: (id: number, data: FormData) =>
    api.post(`/admin/surat-masuk/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateStatus: (id: number, data: { status: string; catatan?: string }) =>
    api.patch(`/admin/surat-masuk/${id}/status`, data),
  delete: (id: number) => api.delete(`/admin/surat-masuk/${id}`),
};

export const disposisiApi = {
  getAll: (suratMasukId: number) =>
    api.get(`/admin/surat-masuk/${suratMasukId}/disposisi`),
  create: (suratMasukId: number, data: { kepada_admin_id: number; instruksi: string; tanggal_disposisi?: string }) =>
    api.post(`/admin/surat-masuk/${suratMasukId}/disposisi`, data),
  getById: (suratMasukId: number, id: number) =>
    api.get(`/admin/surat-masuk/${suratMasukId}/disposisi/${id}`),
  updateStatus: (suratMasukId: number, id: number, data: { status: string }) =>
    api.patch(`/admin/surat-masuk/${suratMasukId}/disposisi/${id}/status`, data),
  balas: (suratMasukId: number, id: number, data: { catatan_balasan: string }) =>
    api.patch(`/admin/surat-masuk/${suratMasukId}/disposisi/${id}/balas`, data),
  delete: (suratMasukId: number, id: number) =>
    api.delete(`/admin/surat-masuk/${suratMasukId}/disposisi/${id}`),
};

export const suratKeluarApi = {
  getAll: (params?: { status?: string; tahun?: number; search?: string; per_page?: number; page?: number }) =>
    api.get('/admin/surat-keluar', { params }),
  create: (data: FormData) =>
    api.post('/admin/surat-keluar', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getById: (id: number) => api.get(`/admin/surat-keluar/${id}`),
  update: (id: number, data: FormData) =>
    api.post(`/admin/surat-keluar/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  ajukan: (id: number) => api.patch(`/admin/surat-keluar/${id}/ajukan`),
  setujui: (id: number, data: { nomor_surat: string; tanggal_surat: string; catatan?: string }) =>
    api.patch(`/admin/surat-keluar/${id}/setujui`, data),
  kirim: (id: number) => api.patch(`/admin/surat-keluar/${id}/kirim`),
  arsip: (id: number) => api.patch(`/admin/surat-keluar/${id}/arsip`),
  updateStatus: (id: number, data: { status: string; catatan?: string; alasan_penolakan?: string }) =>
    api.patch(`/admin/surat-keluar/${id}/status`, data),
  delete: (id: number) => api.delete(`/admin/surat-keluar/${id}`),
};

export const roleManagementApi = {
  getPermissions: () => api.get('/admin/permissions'),
  getAll: () => api.get('/admin/roles'),
  create: (data: { name: string; display_name: string; description?: string; permissions?: number[] }) =>
    api.post('/admin/roles', data),
  getById: (id: number) => api.get(`/admin/roles/${id}`),
  update: (id: number, data: { display_name?: string; description?: string; permissions?: number[] }) =>
    api.put(`/admin/roles/${id}`, data),
  delete: (id: number) => api.delete(`/admin/roles/${id}`),
};

export const adminManagementApi = {
  getAll: (params?: { search?: string; role?: string; per_page?: number; page?: number }) =>
    api.get('/admin/admins', { params }),
  create: (data: { name: string; email: string; password: string; roles: number[] }) =>
    api.post('/admin/admins', data),
  getById: (id: number) => api.get(`/admin/admins/${id}`),
  update: (id: number, data: { name?: string; email?: string; password?: string }) =>
    api.post(`/admin/admins/${id}`, data),
  syncRoles: (id: number, data: { roles: number[] }) =>
    api.put(`/admin/admins/${id}/roles`, data),
  delete: (id: number) => api.delete(`/admin/admins/${id}`),
};

// Master Data APIs
export const bidangApi = {
  getAll: (page = 1, perPage = 10, search?: string) =>
    api.get<ApiListResponse<Bidang>>('/bidang', { params: { page, per_page: perPage, ...(search && { search }) } }),
  getById: (id: number) =>
    api.get<ApiDetailResponse<Bidang>>(`/bidang/${id}`),
  create: (data: { nama: string }) =>
    api.post<ApiCreateResponse<Bidang>>('/bidang', data),
  update: (id: number, data: { nama: string }) =>
    api.put<ApiDetailResponse<Bidang>>(`/bidang/${id}`, data),
  delete: (id: number) =>
    api.delete(`/bidang/${id}`),
};

export const programApi = {
  getAll: (bidangId?: number, page = 1, perPage = 10, search?: string) =>
    api.get<ApiListResponse<Program>>('/program', {
      params: { ...(bidangId && { bidang_id: bidangId }), page, per_page: perPage, ...(search && { search }) },
    }),
  getById: (id: number) =>
    api.get<ApiDetailResponse<Program>>(`/program/${id}`),
  create: (data: { kode: string; nama: string }) =>
    api.post<ApiCreateResponse<Program>>('/program', data),
  update: (id: number, data: { kode: string; nama: string }) =>
    api.put<ApiDetailResponse<Program>>(`/program/${id}`, data),
  attachBidang: (id: number, bidangId: number) =>
    api.post(`/program/${id}/attach-bidang`, { bidang_id: bidangId }),
  detachBidang: (id: number, bidangId: number) =>
    api.post(`/program/${id}/detach-bidang`, { bidang_id: bidangId }),
  delete: (id: number) =>
    api.delete(`/program/${id}`),
};

export const kegiatanApi = {
  getAll: (programId?: number, page = 1, perPage = 10, search?: string) =>
    api.get<ApiListResponse<Kegiatan>>('/kegiatan', {
      params: { ...(programId && { program_id: programId }), page, per_page: perPage, ...(search && { search }) },
    }),
  getById: (id: number) =>
    api.get<ApiDetailResponse<Kegiatan>>(`/kegiatan/${id}`),
  create: (data: { program_id: number; kode: string; nama: string }) =>
    api.post<ApiCreateResponse<Kegiatan>>('/kegiatan', data),
  update: (id: number, data: { program_id: number; kode: string; nama: string }) =>
    api.put<ApiDetailResponse<Kegiatan>>(`/kegiatan/${id}`, data),
  delete: (id: number) =>
    api.delete(`/kegiatan/${id}`),
};

export const subKegiatanApi = {
  getAll: (kegiatanId?: number, page = 1, perPage = 10, search?: string) =>
    api.get<ApiListResponse<SubKegiatan>>('/subkegiatan', {
      params: { ...(kegiatanId && { kegiatan_id: kegiatanId }), page, per_page: perPage, ...(search && { search }) },
    }),
  getById: (id: number) =>
    api.get<ApiDetailResponse<SubKegiatan>>(`/subkegiatan/${id}`),
  create: (data: { kegiatan_id: number; kode: string; nama: string }) =>
    api.post<ApiCreateResponse<SubKegiatan>>('/subkegiatan', data),
  update: (id: number, data: { kegiatan_id: number; kode: string; nama: string }) =>
    api.put<ApiDetailResponse<SubKegiatan>>(`/subkegiatan/${id}`, data),
  delete: (id: number) =>
    api.delete(`/subkegiatan/${id}`),
};

export const indikatorApi = {
  getAll: (page = 1, perPage = 50, search?: string) =>
    api.get<ApiListResponse<Indikator>>('/indikator', { params: { page, per_page: perPage, ...(search && { search }) } }),
  getById: (id: number) =>
    api.get<ApiDetailResponse<Indikator>>(`/indikator/${id}`),
  create: (data: { nama: string }) =>
    api.post<ApiCreateResponse<Indikator>>('/indikator', data),
  update: (id: number, data: { nama: string }) =>
    api.put<ApiDetailResponse<Indikator>>(`/indikator/${id}`, data),
  delete: (id: number) =>
    api.delete(`/indikator/${id}`),
};

export const satuanApi = {
  getAll: (page = 1, perPage = 50, search?: string) =>
    api.get<ApiListResponse<Satuan>>('/satuan', { params: { page, per_page: perPage, ...(search && { search }) } }),
  getById: (id: number) =>
    api.get<ApiDetailResponse<Satuan>>(`/satuan/${id}`),
  create: (data: { nama: string }) =>
    api.post<ApiCreateResponse<Satuan>>('/satuan', data),
  update: (id: number, data: { nama: string }) =>
    api.put<ApiDetailResponse<Satuan>>(`/satuan/${id}`, data),
  delete: (id: number) =>
    api.delete(`/satuan/${id}`),
};

// Kerangka Kinerja & Tahapan Anggaran APIs
export const tahapanAnggaranApi = {
  getAll: (tahun?: number, page = 1, perPage = 10) =>
    api.get<ApiListResponse<TahapanAnggaran>>('/tahapan-anggaran', {
      params: { ...(tahun && { tahun }), page, per_page: perPage },
    }),
  getById: (id: number) =>
    api.get<ApiDetailResponse<TahapanAnggaran>>(`/tahapan-anggaran/${id}`),
  create: (data: CreateTahapanAnggaranPayload) =>
    api.post<ApiCreateResponse<TahapanAnggaran>>('/tahapan-anggaran', data),
  update: (id: number, data: UpdateTahapanAnggaranPayload) =>
    api.put<ApiCreateResponse<TahapanAnggaran>>(`/tahapan-anggaran/${id}`, data),
  cloneFrom: (targetId: number, sourceId: number) =>
    api.post<ApiCreateResponse<{ cloned_records: number; source_tahapan_id: number; target_tahapan_id: number }>>(
      `/tahapan-anggaran/${targetId}/clone-from/${sourceId}`
    ),
  delete: (id: number) =>
    api.delete(`/tahapan-anggaran/${id}`),
};

export const kerangkaKinerjaApi = {
  getAll: (
    tahun?: number,
    bidangId?: number,
    page = 1,
    perPage = 50,
    search?: string
  ) =>
    api.get<ApiListResponse<KerangkaKinerja>>('/kerangka-kinerja', {
      params: {
        ...(tahun && { tahun }),
        ...(bidangId && { bidang_id: bidangId }),
        ...(search?.trim() && { search: search.trim() }),
        page,
        per_page: perPage,
      },
    }),
  getById: (id: number) =>
    api.get<ApiDetailResponse<KerangkaKinerja>>(`/kerangka-kinerja/${id}`),
  create: (data: CreateKerangkaKinerjaPayload) =>
    api.post<ApiCreateResponse<KerangkaKinerja>>('/kerangka-kinerja', data),
  update: (id: number, data: UpdateKerangkaKinerjaPayload) =>
    api.put<ApiCreateResponse<KerangkaKinerja>>(`/kerangka-kinerja/${id}`, data),
  getRiwayatPagu: (id: number) =>
    api.get<ApiListResponse<RiwayatPaguKinerja>>(`/kerangka-kinerja/${id}/riwayat`),
  delete: (id: number) =>
    api.delete(`/kerangka-kinerja/${id}`),

  // Filter endpoints for form dropdowns (authorized endpoints)
  getBidangs: () =>
    api.get('/kerangka-kinerja/bidangs'),
  getPrograms: (bidangId: number, search?: string) =>
    api.get('/kerangka-kinerja/programs', { params: { bidang_id: bidangId, ...(search && { search }) } }),
  getKegiatan: (programId: number, search?: string) =>
    api.get('/kerangka-kinerja/kegiatan', { params: { program_id: programId, ...(search && { search }) } }),
  getSubKegiatan: (kegiatanId: number, search?: string) =>
    api.get('/kerangka-kinerja/subkegiatan', { params: { kegiatan_id: kegiatanId, ...(search && { search }) } }),
  getIndikator: (search?: string) =>
    api.get('/kerangka-kinerja/indikator', { params: { ...(search && { search }) } }),
};

// User Bidang APIs
export const userBidangApi = {
  getByUserId: (userId: number, page = 1, perPage = 10) =>
    api.get<ApiListResponse<UserBidang>>(`/users/${userId}/bidangs`, {
      params: { page, per_page: perPage },
    }),
  getById: (userId: number, id: number) =>
    api.get<ApiDetailResponse<UserBidang>>(`/users/${userId}/bidangs/${id}`),
  assign: (userId: number, data: AssignBidangPayload) =>
    api.post<ApiCreateResponse<UserBidang>>(`/users/${userId}/bidangs`, data),
  update: (userId: number, bidangId: number, data: UpdateUserBidangPayload) =>
    api.put<ApiCreateResponse<UserBidang>>(`/users/${userId}/bidangs/${bidangId}`, data),
  setPrimary: (userId: number, bidangId: number) =>
    api.patch<ApiCreateResponse<UserBidang>>(`/users/${userId}/bidangs/${bidangId}/set-primary`),
  revoke: (userId: number, bidangId: number) =>
    api.delete(`/users/${userId}/bidangs/${bidangId}`),
};

export const realisasiKinerjaApi = {
  getByKerangka: (kerangkaKinerjaId: number, page = 1, perPage = 50) =>
    api.get('/realisasi-kinerja', {
      params: { kerangka_kinerja_id: kerangkaKinerjaId, page, per_page: perPage },
    }),
  getByMyBidang: (
    tahunAnggaran?: number,
    page = 1,
    perPage = 10,
    bidangId?: number
  ) =>
    api.get<RealisasiKinerjaListResponse>('/realisasi-kinerja/my-bidang', {
      params: {
        ...(tahunAnggaran && { tahun_anggaran: tahunAnggaran }),
        ...(bidangId && { bidang_id: bidangId }),
        page,
        per_page: perPage,
      },
    }),
  getById: (id: number) =>
    api.get(`/realisasi-kinerja/${id}`),
  create: (data: CreateRealisasiKinerjaPayload) =>
    api.post('/realisasi-kinerja', data),
  update: (id: number, data: UpdateRealisasiKinerjaPayload) =>
    api.put(`/realisasi-kinerja/${id}`, data),
  delete: (id: number) =>
    api.delete(`/realisasi-kinerja/${id}`),
};

// Laporan Realisasi APIs
export const laporanRealisasiApi = {
  getTahunan: (tahun: number, bidangId?: number, page = 1, perPage = 50) =>
    api.get('/laporan-realisasi-tahunan', {
      params: { tahun, ...(bidangId && { bidang_id: bidangId }), page, per_page: perPage },
    }),
  exportExcel: (tahun: number, bidangId?: number) =>
    api.get('/laporan-realisasi-tahunan/export-excel', {
      params: { tahun, ...(bidangId && { bidang_id: bidangId }) },
      responseType: 'blob',
    }),
};

// Dashboard APIs
export const dashboardApi = {
  getRingkasanKinerja: (tahun: number, bidangId?: number) =>
    api.get<{ success: boolean; data: RingkasanKinerjaResponse }>(
      '/dashboard/ringkasan-kinerja',
      {
        params: { tahun, ...(bidangId && { bidang_id: bidangId }) },
      }
    ),
  getForecast: (tahun: number, bidangId?: number) =>
    api.get('/dashboard/forecast', {
      params: { tahun, ...(bidangId && { bidang_id: bidangId }) },
    }),
  getForecastSingle: (kerangkaKinerjaId: number) =>
    api.get(`/dashboard/forecast/${kerangkaKinerjaId}`),
  getComplete: (tahun: number, bidangId?: number) =>
    api.get('/dashboard/complete', {
      params: { tahun, ...(bidangId && { bidang_id: bidangId }) },
    }),
  getForecastPaginated: (params: ForecastQueryParams) => {
    const queryParams: Record<string, string | number> = {
      tahun: params.tahun,
      page: params.page ?? 1,
      per_page: params.per_page ?? 10,
    };

    if (params.bidang_id) {
      queryParams.bidang_id = params.bidang_id;
    }

    const search = params.search?.trim();
    if (search) {
      queryParams.search = search;
    }

    if (params.sifat_indikator) {
      queryParams.sifat_indikator = params.sifat_indikator;
    }

    return api.get<ForecastPaginatedPayload>('/dashboard/forecast-paginated', {
      params: queryParams,
    });
  },
};


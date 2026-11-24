import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useCurrentUserBidangs } from '../../hooks/useUserBidang';
import { usePrograms, useKegiatans, useSubKegiatans } from '../../hooks/useMasterData';
import { kerangkaKinerjaApi } from '../../api';
import type { UserBidang } from '../../types';

interface CreateKerangkaFormData {
  tahun_anggaran: number;
  bidang_id: number | null;
  program_id: number | null;
  kegiatan_id: number | null;
  sub_kegiatan_id: number | null;
  jenis_level: 'program' | 'kegiatan' | 'sub_kegiatan';
  indikator_id: number | null;
  sifat_indikator: 'kumulatif' | 'non_kumulatif';
  target_capaian: number;
  satuan: string;
  pagu_anggaran: number;
  dasar_perubahan: string;
}

interface CreateKerangkaFormProps {
  onSuccess?: () => void;
}

const CreateKerangkaForm: React.FC<CreateKerangkaFormProps> = ({ onSuccess }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<CreateKerangkaFormData>({
    tahun_anggaran: new Date().getFullYear(),
    bidang_id: null,
    program_id: null,
    kegiatan_id: null,
    sub_kegiatan_id: null,
    jenis_level: 'sub_kegiatan',
    indikator_id: null,
    sifat_indikator: 'kumulatif',
    target_capaian: 0,
    satuan: '',
    pagu_anggaran: 0,
    dasar_perubahan: '',
  });

  // ========== Queries ==========

  // 1. Get user's bidangs
  const { data: userBidangsData, isLoading: userBidangsLoading } = useCurrentUserBidangs();
  
  const userBidangs: UserBidang[] = Array.isArray(userBidangsData) ? userBidangsData : [];
  const primaryBidang = userBidangs.find((ub: UserBidang) => ub.is_primary);

  // Set default bidang_id to primary on mount
  useEffect(() => {
    if (primaryBidang && !formData.bidang_id) {
      setFormData(prev => ({
        ...prev,
        bidang_id: primaryBidang.bidang_id,
      }));
    }
  }, [primaryBidang?.bidang_id]);

  // 2. Get programs for selected bidang
  const { data: programsResponse, isLoading: programsLoading } = usePrograms(
    formData.bidang_id || undefined,
    1,
    1000
  );
  const programs = programsResponse?.data || [];

  // 3. Get kegiatans for selected program
  const { data: kegiatansResponse, isLoading: kegiatansLoading } = useKegiatans(
    formData.program_id || undefined,
    1,
    1000
  );
  const kegiatans = kegiatansResponse?.data || [];

  // 4. Get sub kegiatans for selected kegiatan
  const { data: subkegiatansResponse, isLoading: subkegiatansLoading } = useSubKegiatans(
    formData.kegiatan_id || undefined,
    1,
    1000
  );
  const subkegiatans = subkegiatansResponse?.data || [];

  // ========== Mutations ==========

  const createMutation = useMutation({
    mutationFn: (data: any) => kerangkaKinerjaApi.create(data),
    onSuccess: () => {
      toast.success('Kerangka kinerja berhasil dibuat!');
      queryClient.invalidateQueries({ queryKey: ['kerangka-kinerjas'] });
      
      // Reset form
      setFormData({
        tahun_anggaran: new Date().getFullYear(),
        bidang_id: primaryBidang?.bidang_id || null,
        program_id: null,
        kegiatan_id: null,
        sub_kegiatan_id: null,
        jenis_level: 'sub_kegiatan',
        indikator_id: null,
        sifat_indikator: 'kumulatif',
        target_capaian: 0,
        satuan: '',
        pagu_anggaran: 0,
        dasar_perubahan: '',
      });

      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess();
      } else {
        // Navigate back after 2 seconds
        setTimeout(() => {
          navigate('/kerangka-kinerja');
        }, 2000);
      }
    },
    onError: (error: any) => {
      // Handle 403 Forbidden
      if (error.response?.status === 403) {
        toast.error(
          '❌ Anda tidak memiliki akses ke bidang ini. ' +
          'Silakan hubungi super admin untuk mendapatkan akses.'
        );
        navigate('/kerangka-kinerja');
        return;
      }

      // Handle 422 Unprocessable Entity (Validation errors)
      if (error.response?.status === 422) {
        const errors = error.response.data.errors || {};
        Object.keys(errors).forEach(key => {
          const errorMsg = Array.isArray(errors[key]) ? errors[key][0] : errors[key];
          toast.error(`${key}: ${errorMsg}`);
        });
        return;
      }

      toast.error(
        error.response?.data?.message || error.message || 'Gagal membuat kerangka kinerja'
      );
    },
  });

  // ========== Handlers ==========

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: 
        // Handle numeric fields
        name === 'bidang_id' || 
        name === 'program_id' || 
        name === 'kegiatan_id' || 
        name === 'sub_kegiatan_id' || 
        name === 'indikator_id' || 
        name === 'tahun_anggaran'
          ? (value === '' ? null : Number(value))
          : name === 'target_capaian' || name === 'pagu_anggaran'
          ? Number(value)
          : value,
    }));
  };

  const handleProgramChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const programId = e.target.value === '' ? null : Number(e.target.value);
    setFormData(prev => ({
      ...prev,
      program_id: programId,
      kegiatan_id: null, // Reset kegiatan
      sub_kegiatan_id: null, // Reset sub kegiatan
    }));
  };

  const handleKegiatanChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const kegiatanId = e.target.value === '' ? null : Number(e.target.value);
    setFormData(prev => ({
      ...prev,
      kegiatan_id: kegiatanId,
      sub_kegiatan_id: null, // Reset sub kegiatan
    }));
  };

  const handleJenisLevelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      jenis_level: e.target.value as 'program' | 'kegiatan' | 'sub_kegiatan',
      kegiatan_id: null,
      sub_kegiatan_id: null,
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Validation
    if (!formData.bidang_id || !formData.program_id) {
      toast.error('Bidang dan Program harus dipilih');
      return;
    }

    if (formData.jenis_level === 'kegiatan' && !formData.kegiatan_id) {
      toast.error('Kegiatan harus dipilih');
      return;
    }

    if (formData.jenis_level === 'sub_kegiatan' && !formData.sub_kegiatan_id) {
      toast.error('Sub Kegiatan harus dipilih');
      return;
    }

    if (!formData.satuan.trim()) {
      toast.error('Satuan harus diisi');
      return;
    }

    createMutation.mutate({
      tahun_anggaran: formData.tahun_anggaran,
      bidang_id: formData.bidang_id,
      program_id: formData.program_id,
      kegiatan_id: formData.kegiatan_id || null,
      sub_kegiatan_id: formData.sub_kegiatan_id || null,
      jenis_level: formData.jenis_level,
      indikator_id: formData.indikator_id || null,
      sifat_indikator: formData.sifat_indikator,
      target_capaian: formData.target_capaian,
      satuan: formData.satuan,
      pagu_anggaran: formData.pagu_anggaran,
      dasar_perubahan: formData.dasar_perubahan || null,
    });
  };

  const handleCancel = () => {
    navigate('/kerangka-kinerja');
  };

  // ========== Render ==========

  if (userBidangsLoading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-10 bg-gray-200 rounded"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (userBidangs.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center py-8">
          <p className="text-gray-500 mb-4">
            Anda belum memiliki akses ke bidang manapun.
          </p>
          <p className="text-sm text-gray-400">
            Silakan hubungi super admin untuk mendapatkan akses.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6 bg-white rounded-lg shadow">
      
      {/* Row 1: Tahun Anggaran & Bidang */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Tahun Anggaran */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Tahun Anggaran <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            name="tahun_anggaran"
            value={formData.tahun_anggaran}
            onChange={handleInputChange}
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            min={2020}
            max={2050}
            required
          />
        </div>

        {/* Bidang - LOCKED */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Bidang <span className="text-red-500">*</span>
            <span className="text-xs text-gray-500 ml-1">🔒 Terkunci</span>
          </label>
          <input
            type="text"
            value={
              userBidangs.find((ub: UserBidang) => ub.bidang_id === formData.bidang_id)?.bidang?.nama || 
              (primaryBidang?.bidang?.nama) || 'Pilih Bidang'
            }
            disabled
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-700 cursor-not-allowed"
          />
          <p className="text-xs text-gray-500 mt-1">
            ℹ️ Bidang sudah ter-set ke bidang utama Anda
          </p>
        </div>
      </div>

      {/* Row 2: Program & Jenis Level */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Program */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Program <span className="text-red-500">*</span>
          </label>
          <select
            name="program_id"
            value={formData.program_id || ''}
            onChange={handleProgramChange}
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={!formData.bidang_id || programsLoading}
            required
          >
            <option value="">
              {programsLoading ? 'Memuat...' : '─ Pilih Program ─'}
            </option>
            {programs.map(prog => (
              <option key={prog.id} value={prog.id}>
                {prog.nama}
              </option>
            ))}
          </select>
        </div>

        {/* Jenis Level */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Jenis Level <span className="text-red-500">*</span>
          </label>
          <select
            name="jenis_level"
            value={formData.jenis_level}
            onChange={handleJenisLevelChange}
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="program">Program</option>
            <option value="kegiatan">Kegiatan</option>
            <option value="sub_kegiatan">Sub Kegiatan</option>
          </select>
        </div>
      </div>

      {/* Row 3: Kegiatan (conditional) */}
      {(formData.jenis_level === 'kegiatan' || formData.jenis_level === 'sub_kegiatan') && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Kegiatan <span className="text-red-500">*</span>
            </label>
            <select
              name="kegiatan_id"
              value={formData.kegiatan_id || ''}
              onChange={handleKegiatanChange}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={!formData.program_id || kegiatansLoading}
              required={formData.jenis_level === 'kegiatan' || formData.jenis_level === 'sub_kegiatan'}
            >
              <option value="">
                {!formData.program_id 
                  ? '─ Pilih Program terlebih dahulu ─' 
                  : kegiatansLoading 
                  ? 'Memuat...'
                  : '─ Pilih Kegiatan ─'}
              </option>
              {kegiatans.map(kat => (
                <option key={kat.id} value={kat.id}>
                  {kat.nama}
                </option>
              ))}
            </select>
          </div>

          {/* Sub Kegiatan (muncul jika jenis_level = sub_kegiatan) */}
          {formData.jenis_level === 'sub_kegiatan' && (
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Sub Kegiatan <span className="text-red-500">*</span>
              </label>
              <select
                name="sub_kegiatan_id"
                value={formData.sub_kegiatan_id || ''}
                onChange={handleInputChange}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={!formData.kegiatan_id || subkegiatansLoading}
                required={formData.jenis_level === 'sub_kegiatan'}
              >
                <option value="">
                  {!formData.kegiatan_id 
                    ? '─ Pilih Kegiatan terlebih dahulu ─' 
                    : subkegiatansLoading 
                    ? 'Memuat...'
                    : '─ Pilih Sub Kegiatan ─'}
                </option>
                {subkegiatans.map(skat => (
                  <option key={skat.id} value={skat.id}>
                    {skat.nama}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* Row 4: Target Capaian & Satuan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Target Capaian */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Target Capaian <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            name="target_capaian"
            value={formData.target_capaian}
            onChange={handleInputChange}
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            step="0.01"
            min="0"
            required
          />
        </div>

        {/* Satuan */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Satuan <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="satuan"
            value={formData.satuan}
            onChange={handleInputChange}
            placeholder="e.g., orang, dokumen, %"
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
      </div>

      {/* Row 5: Pagu Anggaran & Sifat Indikator */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Pagu Anggaran */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Pagu Anggaran (Rp) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            name="pagu_anggaran"
            value={formData.pagu_anggaran}
            onChange={handleInputChange}
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            step="1000"
            min="0"
            required
          />
        </div>

        {/* Sifat Indikator */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Sifat Indikator
          </label>
          <select
            name="sifat_indikator"
            value={formData.sifat_indikator}
            onChange={handleInputChange}
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="kumulatif">Kumulatif</option>
            <option value="non_kumulatif">Non-Kumulatif</option>
          </select>
        </div>
      </div>

      {/* Dasar Perubahan */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Dasar Perubahan
        </label>
        <textarea
          name="dasar_perubahan"
          value={formData.dasar_perubahan}
          onChange={handleInputChange}
          rows={3}
          className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Isi jika ada revisi/perubahan pagu"
        />
      </div>

      {/* Buttons */}
      <div className="flex gap-3 justify-end pt-4 border-t">
        <button
          type="button"
          onClick={handleCancel}
          className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors font-medium"
        >
          BATAL
        </button>
        <button
          type="submit"
          disabled={createMutation.isPending}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
        >
          {createMutation.isPending ? 'Menyimpan...' : 'SIMPAN ✓'}
        </button>
      </div>
    </form>
  );
};

export default CreateKerangkaForm;

import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle, FileText, Send, Archive, Edit } from 'lucide-react';
import { toast } from 'sonner';

import { suratKeluarApi } from '../../api';
import type { SuratKeluar } from '../../types';
import { useAuthStore } from '../../stores/authStore';
import { cn } from '../../utils/cn';
import { MANAGE_SURAT_KELUAR, APPROVE_SURAT_KELUAR } from '../../lib/permissions';

import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Textarea from '../../components/ui/Textarea';
import Input from '../../components/ui/Input';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const statusConfig: Record<string, { label: string; bg: string; text: string }> = {
  draft: { label: 'Draft', bg: 'bg-gray-100', text: 'text-gray-800' },
  menunggu_persetujuan: { label: 'Menunggu Persetujuan', bg: 'bg-yellow-100', text: 'text-yellow-800' },
  disetujui: { label: 'Disetujui', bg: 'bg-green-100', text: 'text-green-800' },
  ditolak: { label: 'Ditolak', bg: 'bg-red-100', text: 'text-red-800' },
  dikirim: { label: 'Dikirim', bg: 'bg-blue-100', text: 'text-blue-800' },
  terkirim: { label: 'Dikirim/Terkirim', bg: 'bg-blue-100', text: 'text-blue-800' },
  arsip: { label: 'Arsip', bg: 'bg-gray-100', text: 'text-gray-800' },
};

const SuratKeluarDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const suratId = Number(id);
  // Removed unused navigate
  const queryClient = useQueryClient();
  const { hasPermission, hasRole } = useAuthStore();
  
  const isPimpinan = hasPermission(APPROVE_SURAT_KELUAR) || hasRole('pimpinan') || hasRole('super_admin');
  const isAdminAtauAdminSurat = hasPermission(MANAGE_SURAT_KELUAR) || hasRole('admin') || hasRole('super_admin');

  const [setujuiModalOpen, setSetujuiModalOpen] = useState(false);
  const [nomorSurat, setNomorSurat] = useState('');
  const [tanggalSurat, setTanggalSurat] = useState(new Date().toISOString().split('T')[0]);
  const [catatan, setCatatan] = useState('');

  const [arsipModalOpen, setArsipModalOpen] = useState(false);

  // Fetch Data
  const { data: suratData, isLoading } = useQuery({
    queryKey: ['surat-keluar', suratId],
    queryFn: () => suratKeluarApi.getById(suratId).then(res => res.data.data as SuratKeluar),
  });

  const invalidateAndToast = (msg: string) => {
    queryClient.invalidateQueries({ queryKey: ['surat-keluar'] });
    toast.success(msg);
  };

  // Mutations
  const ajukanMutation = useMutation({
    mutationFn: () => suratKeluarApi.ajukan(suratId),
    onSuccess: () => {
      invalidateAndToast('Surat berhasil diajukan ke pimpinan');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Gagal mengajukan surat');
    }
  });

  const setujuiMutation = useMutation({
    mutationFn: (payload: { nomor_surat: string; tanggal_surat: string; catatan?: string }) => 
      suratKeluarApi.setujui(suratId, payload),
    onSuccess: () => {
      setSetujuiModalOpen(false);
      invalidateAndToast('Surat keluar berhasil disetujui');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Gagal menyetujui surat');
    }
  });

  const kirimMutation = useMutation({
    mutationFn: () => suratKeluarApi.kirim(suratId),
    onSuccess: () => {
      invalidateAndToast('Surat keluar ditandai terkirim');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Gagal menandai surat terkirim');
    }
  });

  const arsipMutation = useMutation({
    mutationFn: () => suratKeluarApi.arsip(suratId),
    onSuccess: () => {
      setArsipModalOpen(false);
      invalidateAndToast('Surat keluar berhasil diarsipkan');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Gagal mengarsipkan surat');
    }
  });

  if (isLoading) return <div className="flex justify-center p-12"><LoadingSpinner size="lg" /></div>;
  if (!suratData) return <div className="p-6 text-center text-gray-500">Surat tidak ditemukan</div>;

  const statConf = statusConfig[suratData.status] || statusConfig.draft;

  const handleSetujui = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomorSurat.trim()) {
      toast.error('Nomor surat wajib diisi');
      return;
    }
    if (!tanggalSurat) {
      toast.error('Tanggal surat wajib diisi');
      return;
    }
    setujuiMutation.mutate({
      nomor_surat: nomorSurat,
      tanggal_surat: tanggalSurat,
      catatan: catatan || undefined,
    });
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <Link to="/surat-keluar" className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 mb-2">
            <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Daftar
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            Detail Surat Keluar
            <span className={cn('px-3 py-1 text-sm font-medium rounded-full', statConf.bg, statConf.text)}>
              {statConf.label}
            </span>
          </h1>
        </div>
        
        {/* ACTION BUTTONS */}
        <div className="flex flex-wrap gap-2">
          {(suratData.status === 'draft' || suratData.status === 'menunggu_persetujuan') && isAdminAtauAdminSurat && (
            <Link to={`/surat-keluar/${suratData.id}/edit`}>
              <Button variant="outline" className="flex items-center gap-2">
                <Edit className="w-4 h-4" /> Edit Surat
              </Button>
            </Link>
          )}

          {suratData.status === 'draft' && isAdminAtauAdminSurat && (
            <Button 
              className="bg-blue-600 flex items-center gap-2"
              onClick={() => ajukanMutation.mutate()}
              isLoading={ajukanMutation.isPending}
            >
              Ajukan ke Pimpinan
            </Button>
          )}

          {suratData.status === 'menunggu_persetujuan' && isPimpinan && (
            <Button 
              className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
              onClick={() => setSetujuiModalOpen(true)}
              isLoading={setujuiMutation.isPending}
            >
              <CheckCircle className="w-4 h-4" /> Setujui & Isi Nomor Surat
            </Button>
          )}

          {suratData.status === 'disetujui' && isAdminAtauAdminSurat && (
            <>
              <Button 
                variant="outline"
                className="border-blue-200 text-blue-600 hover:bg-blue-50 flex items-center gap-2"
                onClick={() => kirimMutation.mutate()}
                isLoading={kirimMutation.isPending}
              >
                <Send className="w-4 h-4" /> Tandai Terkirim
              </Button>
              <Button 
                className="bg-gray-800 hover:bg-gray-900 flex items-center gap-2"
                onClick={() => setArsipModalOpen(true)}
              >
                <Archive className="w-4 h-4" /> Finalisasi & Arsipkan
              </Button>
            </>
          )}

          {(suratData.status === 'dikirim' || suratData.status === 'terkirim') && isAdminAtauAdminSurat && (
            <Button 
              className="bg-gray-800 hover:bg-gray-900 flex items-center gap-2"
              onClick={() => setArsipModalOpen(true)}
            >
              <Archive className="w-4 h-4" /> Finalisasi & Arsipkan
            </Button>
          )}
        </div>
      </div>

      {suratData.status === 'disetujui' && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-r-lg">
          <h3 className="text-green-800 font-bold flex items-center gap-2"><CheckCircle className="w-5 h-5"/> Telah Disetujui Pimpinan</h3>
          <p className="text-green-700 mt-1">Silakan unduh dokumen, ambil nomor surat yang valid, mintakan tanda tangan pimpinan, kemudian arsipkan hasil scan final pada sistem.</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b">Detail Surat Keluar</h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Perihal / Ringkasan</label>
                <p className="mt-1 text-base text-gray-900 font-medium">{suratData.perihal}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Tujuan</label>
                  <p className="font-medium text-gray-900">{suratData.tujuan}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Instansi Tujuan</label>
                  <p className="font-medium text-gray-900">{suratData.instansi_tujuan}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Nomor Surat Asli</label>
                  <p className="font-mono text-blue-600 font-medium">{suratData.nomor_surat || '(Belum Diterbitkan)'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Tanggal Surat</label>
                  <p className="font-medium text-gray-900">
                    {suratData.tanggal_surat ? new Date(suratData.tanggal_surat).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '(Draft)'}
                  </p>
                </div>
              </div>

              {suratData.keterangan && (
                <div className="pt-4 mt-2 border-t">
                  <label className="text-sm font-medium text-gray-500">Keterangan Tambahan Pembuat</label>
                  <p className="mt-1 text-sm text-gray-700 whitespace-pre-wrap">{suratData.keterangan}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b">File Dokumen</h2>
            
            {suratData.file_url ? (
              <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-blue-200 rounded-lg bg-blue-50">
                <FileText className="w-12 h-12 text-blue-400 mb-3" />
                <p className="text-sm font-medium text-blue-900 text-center mb-4 truncate w-full px-2" title={suratData.file_url.split('/').pop()}>
                  Voume Dokumen Final
                </p>
                <a href={suratData.file_url} target="_blank" rel="noreferrer" className="w-full">
                  <Button variant="primary" className="w-full justify-center gap-2">
                    Unduh / Lihat Limit
                  </Button>
                </a>
              </div>
            ) : (
              <div className="p-6 text-center text-gray-500 border border-gray-200 rounded-lg bg-gray-50">
                Belum ada file dokumen lampiran
              </div>
            )}
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h2 className="text-sm text-gray-500 mb-2">Dibuat Oleh</h2>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-full flex justify-center items-center font-bold text-gray-600">
                {suratData.dibuatOleh?.name ? suratData.dibuatOleh.name.substring(0, 2).toUpperCase() : 'AD'}
              </div>
              <div>
                <p className="font-medium text-gray-900">{suratData.dibuatOleh?.name || 'Administrator'}</p>
                <p className="text-xs text-gray-500">{new Date(suratData.created_at || new Date()).toLocaleString('id-ID')}</p>
              </div>
            </div>

            {suratData.disetujuiOleh && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <h2 className="text-sm text-gray-500 mb-2 line-clamp-1">Diperiksa/Disetujui Oleh</h2>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex justify-center items-center font-bold text-green-700">
                    {suratData.disetujuiOleh.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{suratData.disetujuiOleh.name}</p>
                    <p className="text-xs text-green-600 font-medium">Validasi Sistem ✔</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Setujui */}
      <Modal isOpen={setujuiModalOpen} onClose={() => setSetujuiModalOpen(false)} title="Setujui Surat Keluar">
        <form onSubmit={handleSetujui} className="space-y-4">
          <p className="text-sm text-gray-600">
            Silakan masukkan nomor surat resmi dan tanggal terbit surat untuk menyetujui pengajuan ini.
          </p>

          <Input
            label="Nomor Surat Resmi"
            required
            value={nomorSurat}
            onChange={(e) => setNomorSurat(e.target.value)}
            placeholder="Contoh: 045.2/123/BPKAD/2026"
          />

          <Input
            label="Tanggal Surat"
            type="date"
            required
            value={tanggalSurat}
            onChange={(e) => setTanggalSurat(e.target.value)}
          />

          <Textarea
            label="Catatan (Opsional)"
            rows={3}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Tambahkan catatan jika diperlukan..."
          />

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => setSetujuiModalOpen(false)}>Batal</Button>
            <Button type="submit" className="bg-green-600 hover:bg-green-700" isLoading={setujuiMutation.isPending}>Setujui Surat</Button>
          </div>
        </form>
      </Modal>

      {/* Modal Finalisasi / Arsip */}
      <Modal isOpen={arsipModalOpen} onClose={() => setArsipModalOpen(false)} title="Finalisasi & Arsipkan Surat">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Apakah Anda yakin ingin menyelesaikan dan mengarsipkan surat keluar ini? 
            Pastikan fisik surat telah ditandatangani dan dibubuhi stempel instansi secara sah.
          </p>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => setArsipModalOpen(false)}>Batal</Button>
            <Button 
              type="button" 
              className="bg-gray-800 hover:bg-gray-900" 
              onClick={() => {
                arsipMutation.mutate();
              }}
              isLoading={arsipMutation.isPending}
            >
              Ya, Arsipkan
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SuratKeluarDetailPage;

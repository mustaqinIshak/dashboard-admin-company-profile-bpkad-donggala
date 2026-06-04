import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, Upload, FileText } from 'lucide-react';
import { toast } from 'sonner';

import { suratKeluarApi } from '../../api';
import type { SuratKeluar } from '../../types';

// UI Components
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const SuratKeluarFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    nomor_surat: '',
    perihal: '',
    tujuan: '',
    instansi_tujuan: '',
    tanggal_surat: new Date().toISOString().split('T')[0], // Default today
    catatan: '',
  });

  const [file, setFile] = useState<File | null>(null);
  const [existingFileUrl, setExistingFileUrl] = useState<string | null>(null);

  // Fetch data if edit mode
  const { data: qData, isLoading: isFetching } = useQuery<{ data: SuratKeluar }>({
    queryKey: ['surat-keluar', id],
    queryFn: () => suratKeluarApi.getById(Number(id)).then(res => res.data),
    enabled: isEditMode,
  });

  useEffect(() => {
    if (isEditMode && qData) {
      const surat = qData.data;
      if (surat) {
        setFormData({
          nomor_surat: surat.nomor_surat || '',
          perihal: surat.perihal || '',
          tujuan: surat.tujuan || '',
          instansi_tujuan: surat.instansi_tujuan || '',
          tanggal_surat: surat.tanggal_surat || '',
          catatan: surat.catatan || '',
        });
        if (surat.file_url) setExistingFileUrl(surat.file_url);
      }
    }
  }, [isEditMode, qData]);

  const mutation = useMutation({
    mutationFn: (data: FormData) => {
      if (isEditMode) {
        return suratKeluarApi.update(Number(id), data);
      }
      return suratKeluarApi.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surat-keluar'] });
      toast.success(isEditMode ? 'Surat Keluar berhasil diperbarui' : 'Surat Keluar berhasil ditambahkan');
      navigate('/surat-keluar');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Gagal menyimpan surat keluar');
    },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      // Size check (10MB)
      if (selectedFile.size > 10 * 1024 * 1024) {
        toast.error('Ukuran file maksimal adalah 10MB');
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isEditMode && !file) {
      toast.error('Mohon unggah file surat');
      return;
    }

    const payload = new FormData();
    Object.keys(formData).forEach((key) => {
      payload.append(key, formData[key as keyof typeof formData]);
    });

    if (file) {
      payload.append('file_surat', file);
    }

    mutation.mutate(payload);
  };

  if (isFetching) {
    return (
      <div className="flex justify-center p-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <Link to="/surat-keluar" className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 mb-2">
            <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Daftar
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditMode ? 'Edit Surat Keluar' : 'Tambah Surat Keluar'}
          </h1>
          <p className="text-gray-500">
            {isEditMode ? 'Perbarui informasi draft surat keluar' : 'Buat draft surat keluar baru ke dalam sistem'}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-1 md:col-span-2">
              <Input
                label="Perihal / Ringkasan Surat"
                name="perihal"
                value={formData.perihal}
                onChange={handleInputChange}
                required
                placeholder="Contoh: Undangan Koordinasi BPKAD..."
              />
            </div>

            <Input
              label="Nomor Surat (Opsional)"
              name="nomor_surat"
              value={formData.nomor_surat}
              onChange={handleInputChange}
              placeholder="Akan diisi otomatis atau manual setelah disetujui"
            />

            <Input
              label="Tanggal Surat"
              name="tanggal_surat"
              type="date"
              value={formData.tanggal_surat}
              onChange={handleInputChange}
            />

            <Input
              label="Tujuan Penerima (Nama/Jabatan)"
              name="tujuan"
              value={formData.tujuan}
              onChange={handleInputChange}
              required
              placeholder="Kepala Bidang / Kepala Seksi..."
            />

            <Input
              label="Instansi Tujuan"
              name="instansi_tujuan"
              value={formData.instansi_tujuan}
              onChange={handleInputChange}
              required
              placeholder="Dinas Pendapatan Daerah / Kantor Camat..."
            />
          </div>

          <div className="border-t border-gray-100 pt-6">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                File Draft Surat (PDF/DOC/DOCX, Maks 10MB) {isEditMode ? '' : <span className="text-red-500">*</span>}
              </label>
              
              {!file && existingFileUrl && (
                <div className="mb-3 p-3 bg-blue-50 border border-blue-100 rounded-md flex items-center justify-between">
                  <div className="flex items-center text-sm text-blue-800">
                    <FileText className="w-4 h-4 mr-2" />
                    <span>File draft saat ini telah tersimpan (Biarkan kosong jika tidak ingin mengubah)</span>
                  </div>
                  <a href={existingFileUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-sm font-medium">
                    Lihat File
                  </a>
                </div>
              )}

              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 mb-3 text-gray-400" />
                    <p className="mb-2 text-sm text-gray-500">
                      <span className="font-semibold">Pilih file</span> atau tarik dan lepas file di sini
                    </p>
                    <p className="text-xs text-gray-500">{file ? file.name : 'Belum ada file terpilih'}</p>
                  </div>
                  <input 
                    type="file" 
                    className="hidden" 
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" 
                    onChange={handleFileChange}
                  />
                </label>
              </div>
            </div>
            
            <Textarea
              label="Keterangan / Catatan Tambahan (Opsional)"
              name="catatan"
              value={formData.catatan}
              onChange={handleInputChange}
              rows={3}
              placeholder="Masukkan catatan pendukung mengenai draft surat jika diperlukan..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/surat-keluar')}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={mutation.isPending}
              icon={<Save className="w-4 h-4" />}
            >
              Simpan Surat Keluar
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SuratKeluarFormPage;


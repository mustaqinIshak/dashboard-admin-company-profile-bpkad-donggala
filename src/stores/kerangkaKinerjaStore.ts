import { create } from 'zustand';
import type {
  TahapanAnggaran,
  KerangkaKinerja,
  RiwayatPaguKinerja,
  Pagination,
} from '../types';

interface KerangkaKinerjaState {
  // State
  tahapanList: TahapanAnggaran[];
  kerangkaList: KerangkaKinerja[];
  selectedTahapan: TahapanAnggaran | null;
  selectedKerangka: KerangkaKinerja | null;
  riwayatPaguList: RiwayatPaguKinerja[];
  isLoading: boolean;
  error: string | null;
  pagination: Pagination<KerangkaKinerja> | null;

  // Actions
  setTahapanList: (list: TahapanAnggaran[]) => void;
  setKerangkaList: (list: KerangkaKinerja[]) => void;
  setSelectedTahapan: (tahapan: TahapanAnggaran | null) => void;
  setSelectedKerangka: (kerangka: KerangkaKinerja | null) => void;
  setRiwayatPaguList: (list: RiwayatPaguKinerja[]) => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setPagination: (pagination: Pagination<KerangkaKinerja> | null) => void;

  // Computed
  getActiveTahapan: () => TahapanAnggaran | undefined;
  getTahapanById: (id: number) => TahapanAnggaran | undefined;
  getKerangkaById: (id: number) => KerangkaKinerja | undefined;
  getTahapanByYear: (year: number) => TahapanAnggaran[];

  // Reset
  reset: () => void;
  resetError: () => void;
}

export const useKerangkaKinerjaStore = create<KerangkaKinerjaState>((set, get) => ({
  // Initial State
  tahapanList: [],
  kerangkaList: [],
  selectedTahapan: null,
  selectedKerangka: null,
  riwayatPaguList: [],
  isLoading: false,
  error: null,
  pagination: null,

  // Actions
  setTahapanList: (list) => set({ tahapanList: list }),
  setKerangkaList: (list) => set({ kerangkaList: list }),
  setSelectedTahapan: (tahapan) => set({ selectedTahapan: tahapan }),
  setSelectedKerangka: (kerangka) => set({ selectedKerangka: kerangka }),
  setRiwayatPaguList: (list) => set({ riwayatPaguList: list }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setPagination: (pagination) => set({ pagination }),

  // Computed
  getActiveTahapan: () => get().tahapanList.find((t) => t.is_active),
  getTahapanById: (id) => get().tahapanList.find((t) => t.id === id),
  getKerangkaById: (id) => get().kerangkaList.find((k) => k.id === id),
  getTahapanByYear: (year) => get().tahapanList.filter((t) => t.tahun_anggaran === year),

  // Reset
  reset: () =>
    set({
      tahapanList: [],
      kerangkaList: [],
      selectedTahapan: null,
      selectedKerangka: null,
      riwayatPaguList: [],
      isLoading: false,
      error: null,
      pagination: null,
    }),
  resetError: () => set({ error: null }),
}));

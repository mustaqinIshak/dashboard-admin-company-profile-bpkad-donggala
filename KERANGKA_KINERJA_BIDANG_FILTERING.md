# Dokumentasi: Kerangka Kinerja dengan Filter Bidang User

## Overview

Fitur ini memungkinkan user untuk membuat Kerangka Kinerja dengan data yang otomatis disaring berdasarkan bidang yang mereka miliki. Sistem akan menampilkan Program, Kegiatan, dan Sub Kegiatan yang hanya relevan dengan bidang user.

## Requirements

### Fungsional Requirements

1. **Auto-Select Bidang untuk Single Bidang User**
   - Jika user hanya memiliki 1 bidang → bidang field tidak ditampilkan
   - Bidang secara otomatis diisi dengan bidang user tersebut
   - Jika user memiliki multiple bidangs → tampilkan bidang dropdown

2. **Cascading Dropdown dengan Filtering**
   - **Bidang** → List bidang user
   - **Program** → Programs yang terikat dengan bidang terpilih
   - **Kegiatan** → Kegiatans yang terikat dengan program terpilih
   - **Sub Kegiatan** → Sub Kegiatans yang terikat dengan program terpilih

3. **Search Capability**
   - Semua dropdown mendukung search/filter
   - User dapat mencari berdasarkan nama

4. **Validasi & Error Handling**
   - Jangan allow submit jika data master tidak tersedia
   - Tampilkan pesan error yang jelas

## Technical Architecture

### Data Flow Diagram

```
User Login
    ↓
Get User Bidangs
    ↓
Has Single Bidang? → YES → Auto-fill bidang, hide bidang field
    ↓ NO
Show Bidang Dropdown
    ↓
User Select Bidang
    ↓
Fetch Programs by Bidang → Display in Program Dropdown
    ↓
User Select Program
    ↓
Fetch Kegiatan by Program → Display in Kegiatan Dropdown
    ↓
User Select Kegiatan (optional)
    ↓
Fetch SubKegiatan by Program → Display in SubKegiatan Dropdown
    ↓
User Select SubKegiatan
    ↓
Submit Form
```

### API Endpoints Required

```
GET /api/bidangs
  - Return: List bidang master
  - Query: Dapat filter berdasarkan status

GET /api/bidangs/{bidangId}/programs
  - Return: List programs yang terikat dengan bidang
  - Query: Can filter by status

GET /api/programs/{programId}/kegiatans
  - Return: List kegiatans yang terikat dengan program
  - Query: Can filter by status

GET /api/programs/{programId}/sub-kegiatans
  - Return: List sub-kegiatans yang terikat dengan program
  - Query: Can filter by status
```

## Implementation Details

### 1. Frontend Component Structure

**File**: `src/pages/kerangka-kinerja/components/KerangkaKinerjaForm.tsx`

```typescript
interface KerangkaKinerjaFormProps {
  initialData?: KerangkaKinerja;
  onSubmit: (data: KerangkaKinerjaPayload) => Promise<void>;
}

interface FormState {
  bidang_id: number | null;
  program_id: number | null;
  kegiatan_id: number | null | undefined;
  sub_kegiatan_id: number | null;
  tahun: number;
  // ... other fields
}
```

### 2. State Management

**Step 1: Get User's Bidangs**
```typescript
const { user } = useAuth();

// Query user's bidangs
const { data: userBidangs } = useQuery({
  queryKey: ['user-bidangs', user?.id],
  queryFn: () => userBidangApi.getByUserId(user!.id).then(res => res.data.data.data),
  enabled: !!user?.id,
});

// Auto-select if single bidang
useEffect(() => {
  if (userBidangs?.length === 1) {
    setFormData(prev => ({
      ...prev,
      bidang_id: userBidangs[0].bidang_id,
      showBidangField: false,
    }));
  } else if (userBidangs?.length > 1) {
    setFormData(prev => ({
      ...prev,
      showBidangField: true,
    }));
  }
}, [userBidangs?.length]);
```

**Step 2: Get Programs by Selected Bidang**
```typescript
const { data: programs } = useQuery({
  queryKey: ['programs-by-bidang', formData.bidang_id],
  queryFn: () => {
    if (!formData.bidang_id) return Promise.resolve([]);
    return bidangApi.getPrograms(formData.bidang_id)
      .then(res => res.data.data);
  },
  enabled: !!formData.bidang_id,
});

// Reset program & kegiatan when bidang changes
useEffect(() => {
  setFormData(prev => ({
    ...prev,
    program_id: null,
    kegiatan_id: null,
    sub_kegiatan_id: null,
  }));
}, [formData.bidang_id]);
```

**Step 3: Get Kegiatans & SubKegiatans by Selected Program**
```typescript
const { data: kegiatans } = useQuery({
  queryKey: ['kegiatans-by-program', formData.program_id],
  queryFn: () => {
    if (!formData.program_id) return Promise.resolve([]);
    return programApi.getKegiatans(formData.program_id)
      .then(res => res.data.data);
  },
  enabled: !!formData.program_id,
});

const { data: subKegiatans } = useQuery({
  queryKey: ['sub-kegiatans-by-program', formData.program_id],
  queryFn: () => {
    if (!formData.program_id) return Promise.resolve([]);
    return programApi.getSubKegiatans(formData.program_id)
      .then(res => res.data.data);
  },
  enabled: !!formData.program_id,
});

// Reset kegiatan & sub_kegiatan when program changes
useEffect(() => {
  setFormData(prev => ({
    ...prev,
    kegiatan_id: null,
    sub_kegiatan_id: null,
  }));
}, [formData.program_id]);
```

### 3. Form UI Structure

```jsx
<Form onSubmit={handleSubmit}>
  
  {/* Bidang - Conditional Render */}
  {formData.showBidangField ? (
    <FormGroup label="Bidang *" required>
      <SelectSearchComponent
        name="bidang_id"
        options={userBidangs?.map(ub => ({
          id: ub.bidang_id,
          name: ub.bidang?.nama,
        })) || []}
        value={formData.bidang_id}
        onChange={handleBidangChange}
        placeholder="Pilih Bidang..."
        isLoading={isLoadingBidangs}
        isSearchable={true}
      />
      {errors.bidang_id && <ErrorMessage>{errors.bidang_id}</ErrorMessage>}
    </FormGroup>
  ) : null}

  {/* Program - Required */}
  <FormGroup label="Program *" required>
    <SelectSearchComponent
      name="program_id"
      options={programs || []}
      value={formData.program_id}
      onChange={handleProgramChange}
      placeholder="Pilih Program..."
      isLoading={isLoadingPrograms}
      isSearchable={true}
      isDisabled={!formData.bidang_id}
    />
    {!formData.bidang_id && (
      <HelperText>Pilih bidang terlebih dahulu</HelperText>
    )}
    {errors.program_id && <ErrorMessage>{errors.program_id}</ErrorMessage>}
  </FormGroup>

  {/* Kegiatan - Optional */}
  <FormGroup label="Kegiatan" required={false}>
    <SelectSearchComponent
      name="kegiatan_id"
      options={kegiatans || []}
      value={formData.kegiatan_id}
      onChange={handleKegiatanChange}
      placeholder="Pilih Kegiatan (opsional)..."
      isLoading={isLoadingKegiatans}
      isSearchable={true}
      isDisabled={!formData.program_id}
      isClearable={true}
    />
    {!formData.program_id && (
      <HelperText>Pilih program terlebih dahulu</HelperText>
    )}
  </FormGroup>

  {/* Sub Kegiatan - Required */}
  <FormGroup label="Sub Kegiatan *" required>
    <SelectSearchComponent
      name="sub_kegiatan_id"
      options={subKegiatans || []}
      value={formData.sub_kegiatan_id}
      onChange={handleSubKegiatanChange}
      placeholder="Pilih Sub Kegiatan..."
      isLoading={isLoadingSubKegiatans}
      isSearchable={true}
      isDisabled={!formData.program_id}
    />
    {!formData.program_id && (
      <HelperText>Pilih program terlebih dahulu</HelperText>
    )}
    {errors.sub_kegiatan_id && <ErrorMessage>{errors.sub_kegiatan_id}</ErrorMessage>}
  </FormGroup>

  {/* Other fields... */}
  
  <Button type="submit" disabled={isLoading}>
    Simpan Kerangka Kinerja
  </Button>
</Form>
```

## API Modifications Required

### Update `src/api/index.ts`

```typescript
// Add to bidangApi
export const bidangApi = {
  // ... existing methods ...
  
  getPrograms: (bidangId: number, params?: any) =>
    api.get<ApiListResponse<Program>>(`/bidangs/${bidangId}/programs`, { params }),
};

// Add to programApi
export const programApi = {
  // ... existing methods ...
  
  getKegiatans: (programId: number, params?: any) =>
    api.get<ApiListResponse<Kegiatan>>(`/programs/${programId}/kegiatans`, { params }),
  
  getSubKegiatans: (programId: number, params?: any) =>
    api.get<ApiListResponse<SubKegiatan>>(`/programs/${programId}/sub-kegiatans`, { params }),
};
```

## Error Handling

### Cases to Handle

1. **User has no bidang**
   ```
   Error: "Anda tidak memiliki akses ke bidang manapun. 
           Hubungi administrator untuk assign bidang."
   ```

2. **Selected bidang has no program**
   ```
   Warning: "Bidang ini tidak memiliki program. 
             Hubungi administrator untuk setup data."
   ```

3. **Selected program has no kegiatan/sub_kegiatan**
   ```
   Warning: "Program ini tidak memiliki kegiatan/sub-kegiatan. 
             Hubungi administrator untuk setup data."
   ```

4. **API Error**
   ```
   Error: "Gagal memuat data master. Silakan coba lagi."
   ```

## Example Implementation

### File: `src/pages/kerangka-kinerja/components/KerangkaKinerjaForm.tsx`

```typescript
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '../../../hooks/useAuth';
import { 
  userBidangApi, 
  bidangApi, 
  programApi, 
  kerangkaKinerjaApi 
} from '../../../api';
import SelectSearchComponent from '../../../components/ui/SelectSearchComponent';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

interface FormState {
  bidang_id: number | null;
  program_id: number | null;
  kegiatan_id: number | null;
  sub_kegiatan_id: number | null;
  tahun: number;
}

export const KerangkaKinerjaForm: React.FC = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState<FormState>({
    bidang_id: null,
    program_id: null,
    kegiatan_id: null,
    sub_kegiatan_id: null,
    tahun: new Date().getFullYear(),
  });
  const [showBidangField, setShowBidangField] = useState(false);

  // Get user's bidangs
  const { data: userBidangs, isLoading: loadingBidangs } = useQuery({
    queryKey: ['user-bidangs', user?.id],
    queryFn: () => {
      if (!user?.id) return Promise.resolve([]);
      return userBidangApi.getByUserId(user.id, 1, 100)
        .then(res => res.data.data.data);
    },
    enabled: !!user?.id,
  });

  // Auto-select single bidang
  useEffect(() => {
    if (userBidangs?.length === 1) {
      setFormData(prev => ({
        ...prev,
        bidang_id: userBidangs[0].bidang_id,
      }));
      setShowBidangField(false);
    } else if (userBidangs?.length > 1) {
      setShowBidangField(true);
    }
  }, [userBidangs?.length]);

  // Get programs by bidang
  const { data: programs, isLoading: loadingPrograms } = useQuery({
    queryKey: ['programs-by-bidang', formData.bidang_id],
    queryFn: () => {
      if (!formData.bidang_id) return Promise.resolve([]);
      return bidangApi.getPrograms(formData.bidang_id)
        .then(res => res.data.data.data);
    },
    enabled: !!formData.bidang_id,
  });

  // Get kegiatans by program
  const { data: kegiatans, isLoading: loadingKegiatans } = useQuery({
    queryKey: ['kegiatans-by-program', formData.program_id],
    queryFn: () => {
      if (!formData.program_id) return Promise.resolve([]);
      return programApi.getKegiatans(formData.program_id)
        .then(res => res.data.data.data);
    },
    enabled: !!formData.program_id,
  });

  // Get sub-kegiatans by program
  const { data: subKegiatans, isLoading: loadingSubKegiatans } = useQuery({
    queryKey: ['sub-kegiatans-by-program', formData.program_id],
    queryFn: () => {
      if (!formData.program_id) return Promise.resolve([]);
      return programApi.getSubKegiatans(formData.program_id)
        .then(res => res.data.data.data);
    },
    enabled: !!formData.program_id,
  });

  // Reset dependents when parent changes
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      program_id: null,
      kegiatan_id: null,
      sub_kegiatan_id: null,
    }));
  }, [formData.bidang_id]);

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      kegiatan_id: null,
      sub_kegiatan_id: null,
    }));
  }, [formData.program_id]);

  const mutation = useMutation({
    mutationFn: (data: any) => kerangkaKinerjaApi.create(data),
    onSuccess: () => {
      toast.success('Kerangka Kinerja berhasil dibuat');
      // Reset form or navigate
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Gagal membuat Kerangka Kinerja');
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.bidang_id) {
      toast.error('Pilih bidang terlebih dahulu');
      return;
    }
    
    if (!formData.program_id) {
      toast.error('Pilih program terlebih dahulu');
      return;
    }
    
    if (!formData.sub_kegiatan_id) {
      toast.error('Pilih sub kegiatan terlebih dahulu');
      return;
    }

    await mutation.mutateAsync(formData);
  };

  if (loadingBidangs) {
    return <div>Loading...</div>;
  }

  if (!userBidangs || userBidangs.length === 0) {
    return (
      <div className="bg-red-50 border border-red-200 p-4 rounded">
        <p className="text-red-700">
          Anda tidak memiliki akses ke bidang manapun. 
          Hubungi administrator untuk assign bidang.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      
      {/* Bidang - Conditional */}
      {showBidangField && (
        <div>
          <label className="block text-sm font-medium mb-2">
            Bidang <span className="text-red-600">*</span>
          </label>
          <SelectSearchComponent
            name="bidang_id"
            options={userBidangs?.map(ub => ({
              id: ub.bidang_id,
              name: ub.bidang?.nama,
            })) || []}
            value={formData.bidang_id}
            onChange={(value) => setFormData(prev => ({ ...prev, bidang_id: value }))}
            placeholder="Pilih Bidang..."
            isLoading={loadingBidangs}
            isSearchable={true}
          />
        </div>
      )}

      {/* Program - Required */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Program <span className="text-red-600">*</span>
        </label>
        <SelectSearchComponent
          name="program_id"
          options={programs || []}
          value={formData.program_id}
          onChange={(value) => setFormData(prev => ({ ...prev, program_id: value }))}
          placeholder="Pilih Program..."
          isLoading={loadingPrograms}
          isSearchable={true}
          isDisabled={!formData.bidang_id}
        />
        {!formData.bidang_id && (
          <p className="text-sm text-gray-500 mt-1">Pilih bidang terlebih dahulu</p>
        )}
      </div>

      {/* Kegiatan - Optional */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Kegiatan
        </label>
        <SelectSearchComponent
          name="kegiatan_id"
          options={kegiatans || []}
          value={formData.kegiatan_id}
          onChange={(value) => setFormData(prev => ({ ...prev, kegiatan_id: value }))}
          placeholder="Pilih Kegiatan (opsional)..."
          isLoading={loadingKegiatans}
          isSearchable={true}
          isDisabled={!formData.program_id}
          isClearable={true}
        />
        {!formData.program_id && (
          <p className="text-sm text-gray-500 mt-1">Pilih program terlebih dahulu</p>
        )}
      </div>

      {/* Sub Kegiatan - Required */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Sub Kegiatan <span className="text-red-600">*</span>
        </label>
        <SelectSearchComponent
          name="sub_kegiatan_id"
          options={subKegiatans || []}
          value={formData.sub_kegiatan_id}
          onChange={(value) => setFormData(prev => ({ ...prev, sub_kegiatan_id: value }))}
          placeholder="Pilih Sub Kegiatan..."
          isLoading={loadingSubKegiatans}
          isSearchable={true}
          isDisabled={!formData.program_id}
        />
        {!formData.program_id && (
          <p className="text-sm text-gray-500 mt-1">Pilih program terlebih dahulu</p>
        )}
      </div>

      {/* Tahun */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Tahun <span className="text-red-600">*</span>
        </label>
        <Input
          type="number"
          value={formData.tahun}
          onChange={(e) => setFormData(prev => ({ ...prev, tahun: parseInt(e.target.value) }))}
          min={2020}
          max={new Date().getFullYear() + 5}
        />
      </div>

      <Button 
        type="submit" 
        disabled={mutation.isPending}
        className="w-full"
      >
        {mutation.isPending ? 'Menyimpan...' : 'Simpan Kerangka Kinerja'}
      </Button>
    </form>
  );
};
```

## Testing Checklist

- [ ] User dengan single bidang:
  - [ ] Bidang field tidak ditampilkan
  - [ ] Bidang otomatis ter-fill
  - [ ] Program dropdown menampilkan programs untuk bidang tersebut

- [ ] User dengan multiple bidangs:
  - [ ] Bidang field ditampilkan
  - [ ] Dapat memilih bidang berbeda
  - [ ] Program berubah sesuai bidang terpilih
  - [ ] Kegiatan & SubKegiatan berubah sesuai program terpilih

- [ ] Error cases:
  - [ ] No bidang: Error message ditampilkan
  - [ ] No program: Pesan warning ditampilkan
  - [ ] API Error: Error handling bekerja dengan baik

- [ ] Form submission:
  - [ ] Validasi data sebelum submit
  - [ ] Success message ditampilkan
  - [ ] Data ter-save ke database

## Notes

1. **Performance Consideration**: Gunakan React Query caching untuk menghindari query redundant
2. **Accessibility**: Tambahkan ARIA labels dan keyboard navigation support
3. **User Experience**: Tambahkan loading states dan disabled states yang jelas
4. **Backend Validation**: Backend harus validate bahwa data yang dikirim sesuai dengan bidang user

## Related Files

- `src/pages/kerangka-kinerja/components/KerangkaKinerjaForm.tsx` - Form component
- `src/api/index.ts` - API definitions
- `src/hooks/useAuth.ts` - Auth hook untuk get user data
- `src/components/ui/SelectSearchComponent.tsx` - Reusable select component

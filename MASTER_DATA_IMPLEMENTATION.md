# Master Data Implementation Guide

## Overview
Implementasi Master Data telah selesai dengan menggunakan teknologi modern:
- **Frontend Framework**: React 19
- **State Management**: TanStack React Query (untuk server state)
- **Form Management**: React Hook Form + Zod
- **UI Components**: Custom components dengan Tailwind CSS + Lucide Icons
- **Data Table**: TanStack React Table dengan pagination
- **Search Component**: Reusable SelectSearchComponent

## Architecture

### 1. Types (`src/types/index.ts`)
Mendefinisikan semua tipe data master data:
```typescript
- Bidang (Organisasi/Unit Kerja)
- Program (dalam Bidang)
- Kegiatan (dalam Program)
- SubKegiatan (dalam Kegiatan)
- Indikator (Kinerja)
- Satuan (Pengukuran)
```

### 2. API Layer (`src/api/index.ts`)
Client API untuk semua endpoint master data:
- `bidangApi` - CRUD operations untuk Bidang
- `programApi` - CRUD operations untuk Program
- `kegiatanApi` - CRUD operations untuk Kegiatan
- `subKegiatanApi` - CRUD operations untuk Sub Kegiatan
- `indikatorApi` - CRUD operations untuk Indikator
- `satuanApi` - CRUD operations untuk Satuan

**Contoh penggunaan:**
```typescript
// Fetch with pagination
bidangApi.getAll(page, perPage)

// Create new
bidangApi.create({ nama: 'Bidang Baru' })

// Update existing
bidangApi.update(id, { nama: 'Updated Name' })

// Delete
bidangApi.delete(id)
```

### 3. Custom Hooks (`src/hooks/useMasterData.ts`)
React Query hooks dengan automatic invalidation dan toast notifications:

**Queries:**
- `useBidangs()` - Fetch daftar bidang
- `useBidang(id)` - Fetch detail bidang
- `usePrograms()` - Fetch daftar program
- `useKegiatan(id)` - Fetch detail kegiatan
- dst...

**Mutations:**
- `useCreateBidang()` - Create bidang
- `useUpdateBidang()` - Update bidang
- `useDeleteBidang()` - Delete bidang
- dst...

**Contoh penggunaan:**
```typescript
const { data, isLoading } = useBidangs(page, perPage);
const createMutation = useCreateBidang();

await createMutation.mutateAsync({ nama: 'Bidang Baru' });
```

### 4. Reusable Components

#### SelectSearchComponent (`src/components/ui/SelectSearchComponent.tsx`)
Dropdown dengan search functionality yang reusable:

**Props:**
```typescript
interface SelectSearchComponentProps {
  options: SelectSearchOption[];     // Data options
  value?: string | number;            // Current value
  onChange?: (value) => void;         // Change handler
  placeholder?: string;               // Placeholder text
  searchPlaceholder?: string;         // Search input placeholder
  disabled?: boolean;                 // Disabled state
  error?: string;                     // Error message
  label?: string;                     // Field label
  isLoading?: boolean;                // Loading state
  isClearable?: boolean;              // Can be cleared
}
```

**Penggunaan:**
```typescript
<SelectSearchComponent
  label="Bidang"
  options={bidangOptions}
  value={selectedId}
  onChange={setSelectedId}
  placeholder="Pilih Bidang"
  error={errors.bidang_id?.message}
/>
```

#### DataTable (`src/components/ui/DataTable.tsx`)
Table component dengan pagination dan sorting:

**Props:**
```typescript
interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];     // Column definitions
  data: TData[];                    // Data rows
  isLoading?: boolean;              // Loading state
  pageIndex?: number;               // Current page (0-based)
  pageSize?: number;                // Items per page
  pageCount?: number;               // Total pages
  onPageChange?: (page) => void;   // Page change handler
}
```

**Penggunaan:**
```typescript
const columns: ColumnDef<Bidang>[] = [
  {
    accessorKey: 'id',
    header: 'ID',
    cell: ({ getValue }) => <span>#{getValue()}</span>,
  },
  {
    accessorKey: 'nama',
    header: 'Nama Bidang',
  },
  {
    id: 'actions',
    header: 'Aksi',
    cell: ({ row }) => (
      <button onClick={() => handleEdit(row.original.id)}>
        Edit
      </button>
    ),
  },
];

<DataTable
  columns={columns}
  data={data}
  pageIndex={currentPage - 1}
  pageCount={totalPages}
  onPageChange={(page) => setCurrentPage(page + 1)}
/>
```

### 5. Form Components

Semua form menggunakan React Hook Form + Zod untuk validation:

**BidangForm** (`src/components/master-data/bidang/BidangForm.tsx`)
- Simple form dengan field `nama`

**ProgramForm** (`src/components/master-data/program/ProgramForm.tsx`)
- SelectSearch untuk memilih Bidang
- Fields: `bidang_id`, `kode`, `nama`

**KegiatanForm** (`src/components/master-data/kegiatan/KegiatanForm.tsx`)
- SelectSearch untuk memilih Program
- Fields: `program_id`, `kode`, `nama`

**SubKegiatanForm** (`src/components/master-data/subkegiatan/SubKegiatanForm.tsx`)
- SelectSearch untuk memilih Kegiatan
- Fields: `kegiatan_id`, `kode`, `nama`

**IndikatorForm** (`src/components/master-data/indikator/IndikatorForm.tsx`)
- Textarea untuk deskripsi panjang
- Field: `nama`

**SatuanForm** (`src/components/master-data/satuan/SatuanForm.tsx`)
- Simple form dengan field `nama`

**Contoh validation schema:**
```typescript
const programFormSchema = z.object({
  bidang_id: z.number().min(1, 'Bidang harus dipilih'),
  kode: z.string().min(1, 'Kode harus diisi').max(20),
  nama: z.string().min(1, 'Nama harus diisi').min(3),
});
```

### 6. Page Components

Setiap master data entity memiliki page dengan CRUD functionality:

**BidangPage** (`src/pages/master-data/BidangPage.tsx`)
- Display tabel dengan pagination
- Modal untuk create/edit
- Delete confirmation
- Action buttons (Edit, Delete)

**Struktur yang sama untuk:**
- ProgramPage
- KegiatanPage
- SubKegiatanPage
- IndikatorPage
- SatuanPage

**Features:**
```typescript
- Real-time data fetching dengan React Query
- Automatic pagination
- Loading states
- Error handling dengan toast notifications
- Optimistic UI updates
- Form validation
- Modal dialogs untuk edit/create
```

## Routing

Master Data pages dapat diakses via:
- `/master-data/bidang` - Bidang Management
- `/master-data/program` - Program Management
- `/master-data/kegiatan` - Kegiatan Management
- `/master-data/sub-kegiatan` - Sub Kegiatan Management
- `/master-data/indikator` - Indikator Management
- `/master-data/satuan` - Satuan Management

## State Management Flow

```
User Action (Click Button)
         ↓
React Component (useState)
         ↓
React Hook Form (Form State)
         ↓
React Query Mutation (API Call)
         ↓
Server (API Endpoint)
         ↓
React Query (Cache Update)
         ↓
Component Re-render
         ↓
Toast Notification
```

## Example: Complete CRUD Flow

### 1. Display Data
```typescript
const { data: bidangsData, isLoading } = useBidangs(currentPage);

<DataTable
  columns={columns}
  data={bidangsData?.data || []}
  isLoading={isLoading}
  pageIndex={currentPage - 1}
  pageCount={bidangsData?.pagination?.last_page}
/>
```

### 2. Create New
```typescript
const createMutation = useCreateBidang();

const handleCreate = async (data) => {
  // Mutation automatically:
  // - Sends POST request to /api/bidangs
  // - Invalidates cache
  // - Shows toast notification
  await createMutation.mutateAsync(data);
  setIsModalOpen(false);
};

<BidangForm onSubmit={handleCreate} isLoading={createMutation.isPending} />
```

### 3. Update Existing
```typescript
const updateMutation = useUpdateBidang();

const handleUpdate = async (data) => {
  await updateMutation.mutateAsync({ id: selectedId, data });
  setIsModalOpen(false);
};
```

### 4. Delete
```typescript
const deleteMutation = useDeleteBidang();

const handleDelete = async (id) => {
  if (confirm('Apakah Anda yakin?')) {
    await deleteMutation.mutateAsync(id);
  }
};
```

## Clean Design Principles

### Visual Hierarchy
- **Large headings** untuk page title
- **Medium headings** untuk sections
- **Small text** untuk descriptions
- **Action buttons** prominent dan contrasting

### Color Scheme
- **Blue** untuk primary actions (Create, Edit)
- **Red** untuk destructive actions (Delete)
- **Gray** untuk secondary elements
- **Green** untuk success messages (via Toast)

### Spacing & Layout
```
Page Layout:
┌─────────────────────────────────────┐
│ Header (Title + Description)         │
├─────────────────────────────────────┤
│ Action Buttons (Right-aligned)       │
├─────────────────────────────────────┤
│ Data Table (Responsive)              │
│ - Hover effects                      │
│ - Row striping                       │
│ - Column alignment                   │
├─────────────────────────────────────┤
│ Pagination (Centered/Right)          │
└─────────────────────────────────────┘
```

### Interactive Elements
- **Buttons**: Rounded corners, shadow, hover effect
- **Input fields**: Border, focus ring, error states
- **Modals**: Overlay backdrop, smooth transitions
- **Tables**: Hover row highlighting, truncation

## Error Handling

### API Errors
```typescript
// Automatically handled by hooks
onError: (error: any) => {
  toast.error(error.response?.data?.message || 'Error default');
}
```

### Form Validation
```typescript
// Via Zod schema
if (errors.nama) {
  <p className="text-red-500">{errors.nama.message}</p>
}
```

### Loading States
```typescript
<button disabled={isLoading}>
  {isLoading ? 'Menyimpan...' : 'Simpan'}
</button>
```

## Performance Optimizations

1. **React Query Caching**
   - 5 minute stale time
   - No refetch on window focus
   - Automatic invalidation on mutations

2. **Lazy Loading**
   - Components only fetch when needed
   - Pagination reduces data per request

3. **Memoization**
   - Column definitions are stable
   - Form schemas are defined outside components

4. **Pagination**
   - Server-side pagination via API
   - Per-page configurable (default 10 or 50)

## Extending Master Data

### Add New Master Data Entity

1. **Add Type** (`src/types/index.ts`)
```typescript
export interface NewEntity {
  id: number;
  nama: string;
  created_at: string;
  updated_at: string;
}
```

2. **Add API** (`src/api/index.ts`)
```typescript
export const newEntityApi = {
  getAll: (page = 1, perPage = 10) =>
    api.get<ApiListResponse<NewEntity>>('/api/new-entities', {
      params: { page, per_page: perPage }
    }),
  // ... other methods
};
```

3. **Add Hooks** (`src/hooks/useMasterData.ts`)
```typescript
export const useNewEntities = (page = 1, perPage = 10) => {
  return useQuery({
    queryKey: ['new-entities', page, perPage],
    queryFn: () => newEntityApi.getAll(page, perPage),
    select: (data) => data.data,
  });
};
```

4. **Create Form** (`src/components/master-data/new-entity/NewEntityForm.tsx`)
```typescript
export const NewEntityForm = ({ onSubmit, initialData, isLoading }) => {
  // Form implementation
};
```

5. **Create Page** (`src/pages/master-data/NewEntityPage.tsx`)
```typescript
export const NewEntityPage = () => {
  // Page implementation following the pattern
};
```

6. **Add Routing** (`src/App.tsx`)
```typescript
<Route path="/master-data/new-entity" element={<NewEntityPage />} />
```

## Best Practices

✅ **DO:**
- Use React Query hooks for all API calls
- Validate form data with Zod
- Show loading and error states
- Use proper TypeScript types
- Keep components focused and reusable
- Use proper pagination
- Handle errors gracefully

❌ **DON'T:**
- Make direct API calls without React Query
- Skip form validation
- Ignore loading states
- Use `any` types
- Create tightly coupled components
- Fetch all data at once
- Silently fail operations

## Testing

For testing these components:

```typescript
// Example: Test BidangPage
import { render, screen } from '@testing-library/react';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';

const queryClient = new QueryClient();

test('renders bidang table', () => {
  render(
    <QueryClientProvider client={queryClient}>
      <BidangPage />
    </QueryClientProvider>
  );
  expect(screen.getByText('Master Data - Bidang')).toBeInTheDocument();
});
```

## Troubleshooting

### "Cannot find module" errors
- Ensure all imports use correct paths
- Check file exists before importing

### API requests failing
- Verify backend API is running
- Check API base URL in `lib/axios.ts`
- Inspect Network tab in DevTools

### Modal not closing after submit
- Ensure mutation.mutateAsync() completes before setIsOpen(false)
- Check for validation errors in form

### Data not updating
- Verify React Query cache invalidation is working
- Check queryKey matches between queries
- Inspect React Query DevTools (if installed)

## Resources

- [React Query Documentation](https://tanstack.com/query/latest)
- [React Hook Form Documentation](https://react-hook-form.com/)
- [Zod Validation](https://zod.dev/)
- [TanStack React Table](https://tanstack.com/table/v8)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide Icons](https://lucide.dev/)

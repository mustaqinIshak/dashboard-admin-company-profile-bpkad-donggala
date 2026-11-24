# 👥 User Bidang Implementation Guide (Option B)

## Overview
Implementasi User Bidang memungkinkan satu user untuk mengelola **multiple bidang** dengan fleksibilitas penuh. Setiap user dapat memiliki akses ke beberapa bidang dengan role yang sama, dan dapat menentukan bidang primary mereka.

**Key Features:**
- ✅ One-to-Many: 1 User → Multiple Bidang
- ✅ Primary Bidang: User dapat set bidang utama mereka
- ✅ Authorization: Filter data berdasarkan bidang user
- ✅ Scalable: Siap untuk expansion (multiple roles per bidang di masa depan)

---

## Database Schema

### Migration SQL

```sql
-- Create user_bidangs table
CREATE TABLE user_bidangs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  bidang_id INT UNSIGNED NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE COMMENT 'Bidang utama user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL COMMENT 'Soft delete',
  
  -- Foreign Keys
  CONSTRAINT fk_user_bidangs_user_id 
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_user_bidangs_bidang_id 
    FOREIGN KEY (bidang_id) REFERENCES bidangs(id) ON DELETE RESTRICT,
  
  -- Indexes
  INDEX idx_user_id (user_id),
  INDEX idx_bidang_id (bidang_id),
  INDEX idx_deleted_at (deleted_at),
  UNIQUE KEY unique_user_bidang (user_id, bidang_id, deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Ensure only one primary bidang per user
CREATE UNIQUE INDEX unique_user_primary_bidang 
  ON user_bidangs(user_id) 
  WHERE is_primary = TRUE AND deleted_at IS NULL;

-- Migration untuk existing admins (optional)
-- Jika ada admin yang sudah ada di table admins, migrasi ke user_bidangs
-- INSERT INTO user_bidangs (user_id, bidang_id, is_primary)
-- SELECT id, 1, TRUE FROM users WHERE bidang_id IS NOT NULL;
```

---

## Backend Implementation

### 1. Eloquent Model (Laravel)

```php
// app/Models/UserBidang.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class UserBidang extends Model
{
    use SoftDeletes;

    protected $table = 'user_bidangs';
    protected $fillable = ['user_id', 'bidang_id', 'is_primary'];
    protected $casts = [
        'is_primary' => 'boolean',
        'deleted_at' => 'datetime',
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function bidang()
    {
        return $this->belongsTo(Bidang::class);
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->whereNull('deleted_at');
    }

    public function scopePrimary($query)
    {
        return $query->where('is_primary', true)->active();
    }

    // Methods
    public function markAsPrimary()
    {
        // Set other bidang to non-primary
        UserBidang::where('user_id', $this->user_id)
            ->where('id', '!=', $this->id)
            ->update(['is_primary' => false]);
        
        // Set this as primary
        $this->update(['is_primary' => true]);
    }
}
```

### 2. Update User Model

```php
// app/Models/User.php
public function bidangs()
{
    return $this->hasMany(UserBidang::class)
        ->active()
        ->with('bidang');
}

public function primaryBidang()
{
    return $this->hasOne(UserBidang::class)
        ->where('is_primary', true)
        ->active()
        ->with('bidang');
}

public function getBidangIds()
{
    return $this->bidangs()->pluck('bidang_id')->toArray();
}

public function canAccessBidang($bidangId)
{
    return in_array($bidangId, $this->getBidangIds());
}
```

### 3. API Controller

```php
// app/Http/Controllers/Admin/UserBidangController.php
<?php

namespace App\Http\Controllers\Admin;

use App\Models\User;
use App\Models\UserBidang;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class UserBidangController extends Controller
{
    /**
     * GET /admin/users/{userId}/bidangs
     * List bidangs assigned to user
     */
    public function index(User $user, Request $request): JsonResponse
    {
        $perPage = $request->get('per_page', 10);
        
        $bidangs = $user->bidangs()
            ->paginate($perPage);
        
        return response()->json([
            'success' => true,
            'data' => $bidangs->items(),
            'pagination' => [
                'current_page' => $bidangs->currentPage(),
                'per_page' => $bidangs->perPage(),
                'total' => $bidangs->total(),
                'last_page' => $bidangs->lastPage(),
            ],
        ]);
    }

    /**
     * POST /admin/users/{userId}/bidangs
     * Assign bidang to user
     */
    public function store(User $user, Request $request): JsonResponse
    {
        $validated = $request->validate([
            'bidang_id' => 'required|exists:bidangs,id',
            'is_primary' => 'boolean',
        ]);

        // Check if already assigned
        $existing = UserBidang::where('user_id', $user->id)
            ->where('bidang_id', $validated['bidang_id'])
            ->withTrashed()
            ->first();

        if ($existing) {
            if ($existing->deleted_at) {
                $existing->restore();
            } else {
                return response()->json([
                    'success' => false,
                    'message' => 'Bidang sudah di-assign ke user ini',
                ], 409);
            }
        } else {
            $existing = UserBidang::create([
                'user_id' => $user->id,
                'bidang_id' => $validated['bidang_id'],
                'is_primary' => $validated['is_primary'] ?? false,
            ]);
        }

        // Set as primary if requested or if first assignment
        if ($validated['is_primary'] ?? $user->bidangs()->count() === 1) {
            $existing->markAsPrimary();
        }

        return response()->json([
            'success' => true,
            'message' => 'Bidang berhasil di-assign',
            'data' => $existing->load('bidang'),
        ], 201);
    }

    /**
     * GET /admin/users/{userId}/bidangs/{id}
     * Get specific bidang assignment
     */
    public function show(User $user, UserBidang $bidang): JsonResponse
    {
        if ($bidang->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Data tidak ditemukan',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $bidang->load('bidang'),
        ]);
    }

    /**
     * PUT /admin/users/{userId}/bidangs/{bidangId}
     * Update bidang assignment
     */
    public function update(User $user, int $bidangId, Request $request): JsonResponse
    {
        $bidang = UserBidang::where('user_id', $user->id)
            ->where('bidang_id', $bidangId)
            ->firstOrFail();

        $validated = $request->validate([
            'is_primary' => 'boolean',
        ]);

        if ($validated['is_primary'] ?? false) {
            $bidang->markAsPrimary();
        }

        return response()->json([
            'success' => true,
            'message' => 'Bidang berhasil diperbarui',
            'data' => $bidang->load('bidang'),
        ]);
    }

    /**
     * PATCH /admin/users/{userId}/bidangs/{bidangId}/set-primary
     * Set bidang as primary
     */
    public function setPrimary(User $user, int $bidangId): JsonResponse
    {
        $bidang = UserBidang::where('user_id', $user->id)
            ->where('bidang_id', $bidangId)
            ->firstOrFail();

        $bidang->markAsPrimary();

        return response()->json([
            'success' => true,
            'message' => 'Bidang primary berhasil diubah',
            'data' => $bidang->load('bidang'),
        ]);
    }

    /**
     * DELETE /admin/users/{userId}/bidangs/{bidangId}
     * Revoke bidang access from user
     */
    public function destroy(User $user, int $bidangId): JsonResponse
    {
        $bidang = UserBidang::where('user_id', $user->id)
            ->where('bidang_id', $bidangId)
            ->firstOrFail();

        // Don't delete if it's the last bidang
        if ($user->bidangs()->count() === 1) {
            return response()->json([
                'success' => false,
                'message' => 'User harus memiliki minimal 1 bidang',
            ], 422);
        }

        $bidang->delete();

        return response()->json([
            'success' => true,
            'message' => 'Akses bidang berhasil dicabut',
        ]);
    }
}
```

### 4. Authorization Middleware

```php
// app/Http/Middleware/CheckBidangAccess.php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CheckBidangAccess
{
    public function handle(Request $request, Closure $next)
    {
        $user = auth()->user();
        
        // Super admin bypass
        if ($user->hasRole('super_admin')) {
            return $next($request);
        }

        // Get bidang_id from request
        $bidangId = $request->input('bidang_id') ?? 
                   $request->route('bidang_id');

        if (!$bidangId) {
            return $next($request);
        }

        // Check if user has access to this bidang
        if (!$user->canAccessBidang($bidangId)) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki akses ke bidang ini',
            ], 403);
        }

        return $next($request);
    }
}
```

### 5. Update Kerangka Kinerja API

```php
// Modify POST /api/kerangka-kinerja
public function store(Request $request): JsonResponse
{
    $user = auth()->user();
    
    $validated = $request->validate([
        'tahun_anggaran' => 'required|integer',
        'bidang_id' => 'required|exists:bidangs,id',
        'program_id' => 'required|exists:programs,id',
        'kegiatan_id' => 'nullable|exists:kegiatans,id',
        'sub_kegiatan_id' => 'nullable|exists:sub_kegiatans,id',
        'jenis_level' => 'required|in:program,kegiatan,sub_kegiatan',
        'indikator_id' => 'nullable|exists:indikators,id',
        'sifat_indikator' => 'in:kumulatif,non_kumulatif',
        'target_capaian' => 'required|numeric',
        'satuan' => 'required|string',
        'pagu_indikatif' => 'required|numeric',
    ]);

    // ✓ Authorization check
    if (!$user->hasRole('super_admin')) {
        if (!$user->canAccessBidang($validated['bidang_id'])) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki akses ke bidang ini',
            ], 403);
        }
    }

    // Create kerangka kinerja
    $kerangka = KerangkaKinerja::create($validated);

    return response()->json([
        'success' => true,
        'message' => 'Kerangka Kinerja berhasil dibuat',
        'data' => $kerangka->load('bidang', 'program', 'kegiatan', 'sub_kegiatan', 'indikator'),
    ], 201);
}

// Modify GET /api/kerangka-kinerja (with bidang filter for non-super_admin)
public function index(Request $request): JsonResponse
{
    $user = auth()->user();
    $query = KerangkaKinerja::query();

    // Filter by tahun if provided
    if ($request->has('tahun')) {
        $query->where('tahun_anggaran', $request->get('tahun'));
    }

    // ✓ Authorization: Filter by user's bidangs if not super_admin
    if (!$user->hasRole('super_admin')) {
        $bidangIds = $user->getBidangIds();
        $query->whereIn('bidang_id', $bidangIds);
    } elseif ($request->has('bidang_id')) {
        // Super admin can filter by specific bidang
        $query->where('bidang_id', $request->get('bidang_id'));
    }

    $perPage = $request->get('per_page', 50);
    $result = $query->paginate($perPage);

    return response()->json([
        'success' => true,
        'data' => $result->items(),
        'pagination' => [
            'current_page' => $result->currentPage(),
            'per_page' => $result->perPage(),
            'total' => $result->total(),
            'last_page' => $result->lastPage(),
        ],
    ]);
}
```

---

## Frontend Implementation

### 1. Update Types (TypeScript)

✅ **Already done in Step 1** - Added UserBidang types

### 2. API Integration

✅ **Already done in Step 2** - Added userBidangApi endpoints

### 3. User Bidang Management Component

```typescript
// src/pages/admin-management/components/UserBidangTab.tsx
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Star, Loader } from 'lucide-react';
import { toast } from 'sonner';

import { userBidangApi, bidangApi } from '../../../api';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import SelectSearchComponent from '../../../components/ui/SelectSearchComponent';

interface UserBidangTabProps {
  userId: number;
}

const UserBidangTab: React.FC<UserBidangTabProps> = ({ userId }) => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBidangId, setSelectedBidangId] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  // Fetch user's bidangs
  const { data: userBidangsData, isLoading: isLoadingBidangs } = useQuery({
    queryKey: ['user-bidangs', userId],
    queryFn: () => userBidangApi.getByUserId(userId).then(res => res.data.data),
  });

  // Fetch all available bidangs
  const { data: allBidangsData } = useQuery({
    queryKey: ['bidang-list'],
    queryFn: () => bidangApi.getAll(1, 100).then(res => res.data.data),
  });

  // Filter bidangs that are not yet assigned
  const availableBidangs = allBidangsData?.filter(
    b => !userBidangsData?.some(ub => ub.bidang_id === b.id)
  ) || [];

  // Mutations
  const assignMutation = useMutation({
    mutationFn: (bidangId: number) =>
      userBidangApi.assign(userId, { bidang_id: bidangId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-bidangs', userId] });
      toast.success('Bidang berhasil di-assign');
      setIsModalOpen(false);
      setSelectedBidangId(null);
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message || 'Gagal assign bidang'),
  });

  const setPrimaryMutation = useMutation({
    mutationFn: (bidangId: number) =>
      userBidangApi.setPrimary(userId, bidangId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-bidangs', userId] });
      toast.success('Bidang primary berhasil diubah');
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message || 'Gagal update bidang primary'),
  });

  const revokeMutation = useMutation({
    mutationFn: (bidangId: number) =>
      userBidangApi.revoke(userId, bidangId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-bidangs', userId] });
      toast.success('Akses bidang berhasil dicabut');
      setConfirmDelete(null);
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message || 'Gagal cabut akses bidang'),
  });

  const handleAssign = async () => {
    if (!selectedBidangId) return;
    await assignMutation.mutateAsync(selectedBidangId);
  };

  if (isLoadingBidangs) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Bidang yang Di-assign</h3>
        <Button
          onClick={() => setIsModalOpen(true)}
          disabled={availableBidangs.length === 0}
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Assign Bidang
        </Button>
      </div>

      {/* Bidang List */}
      <div className="grid gap-4">
        {userBidangsData?.map((ub) => (
          <div
            key={ub.id}
            className="border border-gray-200 rounded-lg p-4 flex items-center justify-between hover:shadow-md transition"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h4 className="font-medium text-gray-900">
                  {ub.bidang?.nama}
                </h4>
                {ub.is_primary && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 text-sm">
                    <Star className="w-3 h-3" />
                    Primary
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500">
                Assigned on {new Date(ub.created_at).toLocaleDateString('id-ID')}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {!ub.is_primary && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPrimaryMutation.mutate(ub.bidang_id)}
                  disabled={setPrimaryMutation.isPending}
                  className="flex items-center gap-1"
                >
                  <Star className="w-4 h-4" />
                  Set Primary
                </Button>
              )}
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setConfirmDelete(ub.bidang_id)}
                disabled={revokeMutation.isPending}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}

        {!userBidangsData || userBidangsData.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            Belum ada bidang yang di-assign ke user ini
          </div>
        )}
      </div>

      {/* Modal Assign */}
      <Modal
        isOpen={isModalOpen}
        title="Assign Bidang ke User"
        onClose={() => {
          setIsModalOpen(false);
          setSelectedBidangId(null);
        }}
      >
        <div className="space-y-4">
          <SelectSearchComponent
            label="Pilih Bidang"
            options={availableBidangs.map(b => ({
              id: b.id,
              label: b.nama,
            }))}
            value={selectedBidangId}
            onChange={setSelectedBidangId}
            placeholder="Cari bidang..."
          />

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setIsModalOpen(false);
                setSelectedBidangId(null);
              }}
            >
              Batal
            </Button>
            <Button
              onClick={handleAssign}
              disabled={!selectedBidangId || assignMutation.isPending}
            >
              {assignMutation.isPending && (
                <Loader className="w-4 h-4 mr-2 animate-spin" />
              )}
              Assign
            </Button>
          </div>
        </div>
      </Modal>

      {/* Confirm Delete */}
      <ConfirmDialog
        isOpen={confirmDelete !== null}
        title="Cabut Akses Bidang"
        message="Apakah Anda yakin ingin mencabut akses bidang ini dari user?"
        onConfirm={() => {
          if (confirmDelete) {
            revokeMutation.mutate(confirmDelete);
          }
        }}
        onCancel={() => setConfirmDelete(null)}
        isLoading={revokeMutation.isPending}
      />
    </div>
  );
};

export default UserBidangTab;
```

### 4. Update AdminTab to include Bidang Tab

```typescript
// Add this in AdminTab.tsx

import UserBidangTab from './UserBidangTab';

// In edit modal, add new tab or section
<div className="mt-4 border-t pt-4">
  <h4 className="font-semibold mb-4">Kelola Bidang</h4>
  <UserBidangTab userId={selectedAdminId!} />
</div>
```

### 5. Frontend Filter untuk Kerangka Kinerja

```typescript
// src/pages/kerangka-kinerja/KerangkaKinerjaPage.tsx

export const KerangkaKinerjaPage: React.FC = () => {
  const { user } = useAuth();
  const [selectedBidang, setSelectedBidang] = useState<number | undefined>();
  
  const { data: userBidangsData } = useQuery({
    queryKey: ['user-bidangs', user?.id],
    queryFn: () => userBidangApi.getByUserId(user!.id)
      .then(res => res.data.data),
    enabled: !!user?.id && user?.role?.name !== 'super_admin',
  });

  // For super_admin: show all bidangs for filter
  // For user: only show their assigned bidangs
  const displayBidangs = user?.role?.name === 'super_admin' 
    ? allBidangs 
    : userBidangsData;

  return (
    <div>
      {/* Filter Bidang */}
      {displayBidangs && displayBidangs.length > 1 && (
        <SelectSearchComponent
          label="Filter Bidang"
          options={displayBidangs.map(b => ({
            id: b.id,
            label: b.nama,
          }))}
          value={selectedBidang}
          onChange={setSelectedBidang}
          isClearable
        />
      )}

      {/* Kerangka Kinerja List */}
      {/* ... rest of component ... */}
    </div>
  );
};
```

---

## Routes Setup (Laravel)

```php
// routes/api.php

Route::middleware(['auth:sanctum'])->prefix('admin')->group(function () {
    // User Bidang Management
    Route::prefix('users/{user}/bidangs')->group(function () {
        Route::get('/', [UserBidangController::class, 'index']);
        Route::post('/', [UserBidangController::class, 'store']);
        Route::get('{id}', [UserBidangController::class, 'show']);
        Route::put('{bidangId}', [UserBidangController::class, 'update']);
        Route::patch('{bidangId}/set-primary', [UserBidangController::class, 'setPrimary']);
        Route::delete('{bidangId}', [UserBidangController::class, 'destroy']);
    });

    // Kerangka Kinerja (dengan middleware check bidang access)
    Route::middleware('check.bidang.access')->group(function () {
        Route::apiResource('kerangka-kinerja', KerangkaKinerjaController::class);
    });
});
```

---

## Testing Checklist

- [ ] Database migration berhasil
- [ ] User dapat di-assign multiple bidang
- [ ] Bidang primary dapat di-set
- [ ] User hanya akses kerangka kinerja bidang mereka
- [ ] Super admin dapat akses semua bidang
- [ ] Revoke bidang tidak bisa jika user hanya punya 1 bidang
- [ ] Soft delete working properly
- [ ] API response sesuai format

---

## Usage Flow

### Admin Super Admin mengassign bidang ke user:
```
1. Go to Admin Management
2. Click user yang akan di-assign bidang
3. Click "Assign Bidang" tab
4. Pilih bidang yang tersedia
5. Click "Assign"
6. Set bidang sebagai primary jika diperlukan
7. User dapat akses kerangka kinerja sesuai bidang mereka
```

### User bidang membuat kerangka kinerja:
```
1. User login
2. Go to Kerangka Kinerja
3. Bidang field LOCKED ke bidang user
4. Program dropdown auto-filter sesuai bidang
5. Kegiatan dropdown auto-filter sesuai program
6. Sub kegiatan dropdown auto-filter sesuai kegiatan
7. Submit form → auto-save ke user's bidang
```

---

## Security Considerations

✅ **Authorization Checks:**
- User tidak bisa akses bidang yang bukan miliknya
- POST kerangka kinerja validate bidang ownership
- GET kerangka kinerja auto-filter sesuai bidang user

✅ **Data Protection:**
- Soft delete untuk user_bidangs
- Cascading delete dari users ke user_bidangs
- Restrict delete dari bidangs jika ada user_bidangs

✅ **Validation:**
- Unique constraint: 1 user tidak bisa punya 2x bidang yang sama
- Unique constraint: 1 user hanya bisa punya 1 primary bidang
- Required minimum 1 bidang per user

---

## Future Enhancements

📌 **Phase 2:**
- [ ] Multiple roles per bidang (user bisa punya role different di setiap bidang)
- [ ] Bidang-specific permissions
- [ ] Bidang hierarchy (parent-child bidang)
- [ ] Delegation (user assign bidang ke user lain)

---

## Support

Untuk pertanyaan atau issue terkait implementasi, silakan hubungi tim dev.

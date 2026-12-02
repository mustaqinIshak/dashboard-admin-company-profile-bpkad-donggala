#!/bin/bash
# Manual Deployment Steps untuk Frontend Dashboard BPKAD

set -e

echo "================================"
echo "Frontend Deployment for Production"
echo "================================"
echo ""

# STEP 1: Pull Latest Code
echo "STEP 1: Pull Latest Code"
echo "------------------------"
echo "CD ke repository folder:"
echo "$ cd /path/to/dashboard-admin-company-profile-bpkad-donggala"
echo ""
echo "Pull latest code:"
echo "$ git fetch origin"
echo "$ git pull origin main"
echo ""

# STEP 2: Install Dependencies
echo "STEP 2: Install Dependencies"
echo "----------------------------"
echo "$ npm install --legacy-peer-deps"
echo ""

# STEP 3: Build Production Assets
echo "STEP 3: Build Production Assets"
echo "-------------------------------"
echo "$ npm run build"
echo ""
echo "⚠️  Tunggu sampai selesai. Jika berhasil, folder 'dist/' akan dibuat/diupdate"
echo ""

# STEP 4: Deploy to Web Server
echo "STEP 4: Deploy to Web Server"
echo "----------------------------"
echo "Copy dist/ folder ke folder production web server:"
echo ""
echo "Opsi A - Jika web server di mesin yang sama:"
echo "$ sudo cp -r dist/* /var/www/bpkad-dashboard/"
echo ""
echo "Opsi B - Jika web server di mesin berbeda (via SFTP/SCP):"
echo "$ scp -r dist/* user@server-ip:/path/to/web/root/"
echo ""

# STEP 5: Set Permissions
echo "STEP 5: Set Permissions (jika needed)"
echo "--------------------------------------"
echo "$ sudo chown -R www-data:www-data /var/www/bpkad-dashboard/"
echo "$ sudo chmod -R 755 /var/www/bpkad-dashboard/"
echo ""

# STEP 6: Verify
echo "STEP 6: Verify Deployment"
echo "-------------------------"
echo "✅ Buka browser dan akses URL production frontend"
echo "✅ Coba navigate ke dashboard"
echo "✅ Buka DevTools > Network > cek apakah dashboard/complete endpoint berhasil (200/404/500, bukan 401)"
echo ""

echo "✅ Deployment Complete!"
echo ""
echo "Catatan:"
echo "- Pastikan .env di production sudah dikonfigurasi dengan FRONTEND_URLS dan SANCTUM_STATEFUL_DOMAINS yang benar"
echo "- Pastikan API backend sudah running dan accessible dari frontend domain"
echo "- Jika masih error 401, cek cookies di Network tab DevTools"

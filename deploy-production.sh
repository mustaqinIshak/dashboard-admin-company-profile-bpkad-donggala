#!/bin/bash
set -e

echo "🚀 Starting Frontend Deployment..."

# Variables
REPO_PATH="/opt/bpkad-dashboard"  # Sesuaikan dengan path repo production
BUILD_DIR="$REPO_PATH/dist"
DEPLOY_PATH="/var/www/bpkad-dashboard"  # Sesuaikan dengan path deployment production

echo "📍 Repository Path: $REPO_PATH"
echo "📍 Deploy Path: $DEPLOY_PATH"

# Step 1: Pull latest code
echo ""
echo "📥 Pulling latest code from repository..."
cd "$REPO_PATH"
git fetch origin
git pull origin main

# Step 2: Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install --legacy-peer-deps

# Step 3: Build
echo ""
echo "🔨 Building production assets..."
npm run build

# Step 4: Backup current deployment
if [ -d "$DEPLOY_PATH" ]; then
    echo ""
    echo "💾 Backing up current deployment..."
    BACKUP_DATE=$(date +%Y%m%d_%H%M%S)
    BACKUP_PATH="/var/www/bpkad-dashboard-backup-$BACKUP_DATE"
    mv "$DEPLOY_PATH" "$BACKUP_PATH"
    echo "✅ Backup created at: $BACKUP_PATH"
fi

# Step 5: Deploy new build
echo ""
echo "📤 Deploying new build..."
mkdir -p "$DEPLOY_PATH"
cp -r "$BUILD_DIR"/* "$DEPLOY_PATH/"
cp "$BUILD_DIR/../index.html" "$DEPLOY_PATH/"

# Step 6: Set permissions
echo ""
echo "🔐 Setting permissions..."
chown -R www-data:www-data "$DEPLOY_PATH"
chmod -R 755 "$DEPLOY_PATH"

echo ""
echo "✅ Deployment completed successfully!"
echo "🌐 Dashboard is now available at the configured frontend URL"
echo ""
echo "If you need to rollback, use:"
echo "   mv $BACKUP_PATH $DEPLOY_PATH"

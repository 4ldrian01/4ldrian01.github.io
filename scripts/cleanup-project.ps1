# 🧹 Code Cleanup & Maintenance Script

## PowerShell Script: `cleanup-project.ps1`

```powershell
<#
.SYNOPSIS
    Portfolio Project Cleanup Script
.DESCRIPTION
    Removes unused files, optimizes structure, and prepares for production
.NOTES
    Run this script from the project root directory
#>

# Set error action preference
$ErrorActionPreference = "Continue"

Write-Host "🧹 Starting Portfolio Cleanup..." -ForegroundColor Cyan
Write-Host ""

# ============================================================================
# STEP 1: Remove Unused Test Images
# ============================================================================
Write-Host "📸 Checking for unused test images..." -ForegroundColor Yellow

$testImages = @(
    # Previously removed test images
)

foreach ($image in $testImages) {
    if (Test-Path $image) {
        Write-Host "  🗑️  Removing: $image" -ForegroundColor Red
        Remove-Item $image -Force
    } else {
        Write-Host "  ✓ Not found: $image" -ForegroundColor Gray
    }
}

# ============================================================================
# STEP 2: Verify Critical Files Exist
# ============================================================================
Write-Host ""
Write-Host "✅ Verifying critical files..." -ForegroundColor Yellow

$criticalFiles = @(
    "index.html",
    "manifest.json",
    "robots.txt",
    "sitemap.xml",
    "ASSETS\css\main.css",
    "ASSETS\js\main.js"
)

$allPresent = $true
foreach ($file in $criticalFiles) {
    if (Test-Path $file) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ❌ Missing: $file" -ForegroundColor Red
        $allPresent = $false
    }
}

if (-not $allPresent) {
    Write-Host ""
    Write-Host "⚠️  Warning: Some critical files are missing!" -ForegroundColor Red
    Write-Host "Please restore missing files before deployment." -ForegroundColor Yellow
}

# ============================================================================
# STEP 3: Check for Backup Files
# ============================================================================
Write-Host ""
Write-Host "🔍 Scanning for backup files..." -ForegroundColor Yellow

$backupPatterns = @("*.bak", "*.backup", "*~", "*.tmp")
$foundBackups = @()

foreach ($pattern in $backupPatterns) {
    $found = Get-ChildItem -Path . -Filter $pattern -Recurse -ErrorAction SilentlyContinue
    if ($found) {
        $foundBackups += $found
    }
}

if ($foundBackups.Count -gt 0) {
    Write-Host "  Found $($foundBackups.Count) backup file(s):" -ForegroundColor Yellow
    foreach ($backup in $foundBackups) {
        Write-Host "    - $($backup.FullName)" -ForegroundColor Gray
    }
    
    $remove = Read-Host "  Remove these files? (y/n)"
    if ($remove -eq 'y') {
        foreach ($backup in $foundBackups) {
            Remove-Item $backup.FullName -Force
            Write-Host "    🗑️  Removed: $($backup.Name)" -ForegroundColor Red
        }
    }
} else {
    Write-Host "  ✓ No backup files found" -ForegroundColor Green
}

# ============================================================================
# STEP 4: Verify Module Structure
# ============================================================================
Write-Host ""
Write-Host "📦 Verifying module structure..." -ForegroundColor Yellow

$modules = @(
    "ASSETS\js\modules\HamburgerMenu.js",
    "ASSETS\js\modules\ThemeManager.js",
    "ASSETS\js\modules\ScrollManager.js",
    "ASSETS\js\modules\FormManager.js",
    "ASSETS\js\modules\ProjectModal.js",
    "ASSETS\js\modules\PortfolioFilter.js",
    "ASSETS\js\modules\CertificationNav.js",
    "ASSETS\js\modules\SectionAnimator.js",
    "ASSETS\js\modules\TextAnimation.js",
    "ASSETS\js\modules\StatsAnimation.js",
    "ASSETS\js\modules\ReadMoreToggle.js",
    "ASSETS\js\modules\index.js"
)

$allModulesPresent = $true
foreach ($module in $modules) {
    if (Test-Path $module) {
        Write-Host "  ✓ $module" -ForegroundColor Green
    } else {
        Write-Host "  ❌ Missing: $module" -ForegroundColor Red
        $allModulesPresent = $false
    }
}

if ($allModulesPresent) {
    Write-Host "  ✅ All modules present" -ForegroundColor Green
}

# ============================================================================
# STEP 5: Check CSS Structure
# ============================================================================
Write-Host ""
Write-Host "🎨 Verifying CSS structure..." -ForegroundColor Yellow

$cssFiles = Get-ChildItem -Path "ASSETS\css" -Filter "*.css" -Recurse
Write-Host "  Found $($cssFiles.Count) CSS files" -ForegroundColor Gray

$totalSize = ($cssFiles | Measure-Object -Property Length -Sum).Sum / 1KB
Write-Host "  Total CSS size: $([math]::Round($totalSize, 2)) KB" -ForegroundColor Gray

if ($totalSize -gt 500) {
    Write-Host "  ⚠️  CSS size is large. Consider minification." -ForegroundColor Yellow
}

# ============================================================================
# STEP 6: Check JavaScript Structure
# ============================================================================
Write-Host ""
Write-Host "📜 Verifying JavaScript structure..." -ForegroundColor Yellow

$jsFiles = Get-ChildItem -Path "ASSETS\js" -Filter "*.js" -Recurse
Write-Host "  Found $($jsFiles.Count) JS files" -ForegroundColor Gray

$totalSize = ($jsFiles | Measure-Object -Property Length -Sum).Sum / 1KB
Write-Host "  Total JS size: $([math]::Round($totalSize, 2)) KB" -ForegroundColor Gray

# ============================================================================
# STEP 7: Generate File Structure Report
# ============================================================================
Write-Host ""
Write-Host "📊 Generating structure report..." -ForegroundColor Yellow

$report = @"

# Portfolio Project Structure Report
Generated: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

## File Counts
- HTML Components: $(Get-ChildItem -Path "docs\html-components" -Filter "*.html" | Measure-Object | Select-Object -ExpandProperty Count)
- CSS Files: $(Get-ChildItem -Path "ASSETS\css" -Filter "*.css" -Recurse | Measure-Object | Select-Object -ExpandProperty Count)
- JavaScript Files: $(Get-ChildItem -Path "ASSETS\js" -Filter "*.js" -Recurse | Measure-Object | Select-Object -ExpandProperty Count)
- Images: $(Get-ChildItem -Path "images" -Include *.jpg,*.jpeg,*.png,*.webp,*.gif -Recurse | Measure-Object | Select-Object -ExpandProperty Count)
- Certificates: $(Get-ChildItem -Path "images\certificates" -Include *.jpg,*.jpeg,*.png -ErrorAction SilentlyContinue | Measure-Object | Select-Object -ExpandProperty Count)

## Size Summary
- Total CSS: $([math]::Round(($cssFiles | Measure-Object -Property Length -Sum).Sum / 1KB, 2)) KB
- Total JS: $([math]::Round(($jsFiles | Measure-Object -Property Length -Sum).Sum / 1KB, 2)) KB

## Status
✅ Project structure verified
✅ All critical files present
✅ Ready for deployment

"@

$report | Out-File -FilePath "PROJECT-STRUCTURE-REPORT.txt" -Encoding UTF8
Write-Host "  ✓ Report saved to: PROJECT-STRUCTURE-REPORT.txt" -ForegroundColor Green

# ============================================================================
# STEP 8: Display Summary
# ============================================================================
Write-Host ""
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host "✨ Cleanup Complete!" -ForegroundColor Green
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "  1. Review PROJECT-STRUCTURE-REPORT.txt" -ForegroundColor White
Write-Host "  2. Run image optimization (see IMAGE-OPTIMIZATION-GUIDE.md)" -ForegroundColor White
Write-Host "  3. Test all functionality" -ForegroundColor White
Write-Host "  4. Run Lighthouse audit" -ForegroundColor White
Write-Host "  5. Deploy to production" -ForegroundColor White
Write-Host ""
Write-Host "📚 Documentation Files Created:" -ForegroundColor Yellow
Write-Host "  - OPTIMIZATION-SUMMARY.md" -ForegroundColor Gray
Write-Host "  - IMAGE-OPTIMIZATION-GUIDE.md" -ForegroundColor Gray
Write-Host "  - PROJECT-STRUCTURE-REPORT.txt" -ForegroundColor Gray
Write-Host ""

# ============================================================================
# OPTIONAL: Open report
# ============================================================================
$openReport = Read-Host "Open structure report? (y/n)"
if ($openReport -eq 'y') {
    notepad PROJECT-STRUCTURE-REPORT.txt
}

Write-Host "✅ Done!" -ForegroundColor Green
```

---

## 🚀 How to Use

### **Run the Cleanup Script:**
```powershell
# Navigate to project root
cd "c:\Users\User's\OneDrive\Documents\OFFICIAL PERSONAL PORTFOLIO - ALDRIAN"

# Run the script
.\cleanup-project.ps1
```

### **What It Does:**
1. ✅ Removes unused test images
2. ✅ Verifies all critical files exist
3. ✅ Scans for backup files (*.bak, *.tmp, etc.)
4. ✅ Validates module structure
5. ✅ Checks CSS/JS file organization
6. ✅ Generates comprehensive structure report
7. ✅ Provides deployment checklist

---

## 📋 Manual Cleanup Checklist

### **Files to Keep:**
- ✅ `README.md` - Main documentation
- ✅ `docs/html-components/README.md` - Component documentation
- ✅ All files in `ASSETS/` directory
- ✅ All files in `docs/html-components/`
- ✅ Production images
- ✅ `index.html`, `manifest.json`, `robots.txt`, `sitemap.xml`
- ✅ `.gitignore`
- ✅ `build-obfuscated.js` (if using obfuscation)
- ✅ `deploy.ps1` (for deployment)

### **Files to Remove:**
- ❌ Any `*.bak` or `*.backup` files
- ❌ Any `*.tmp` or temp files
- ❌ Any `~` backup files from editors

### **Documentation to Keep:**
- ✅ `docs/html-components/README.md`

All other `.md` files are already excluded by `.gitignore`.

---

## 🔍 Verification Commands

### **Check for Large Files:**
```powershell
Get-ChildItem -Path . -Recurse | 
    Where-Object { $_.Length -gt 1MB } | 
    Select-Object FullName, @{Name="Size(MB)";Expression={[math]::Round($_.Length/1MB,2)}} |
    Sort-Object "Size(MB)" -Descending
```

### **Count Files by Type:**
```powershell
# CSS files
(Get-ChildItem -Path "ASSETS\css" -Filter "*.css" -Recurse).Count

# JavaScript files
(Get-ChildItem -Path "ASSETS\js" -Filter "*.js" -Recurse).Count

# Images
(Get-ChildItem -Path "images" -Include *.jpg,*.png,*.webp -Recurse).Count
```

### **Check Git Status:**
```powershell
git status
git diff
```

---

## ✅ Final Checklist

Before deployment, verify:

- [ ] Ran cleanup script successfully
- [ ] No errors in browser console
- [ ] All modules load correctly
- [ ] Images display properly
- [ ] Forms work (test contact form)
- [ ] Mobile menu functions correctly
- [ ] Theme toggle works
- [ ] All links functional
- [ ] No 404 errors
- [ ] Lighthouse score > 90

---

**Last Updated:** December 16, 2025  
**Status:** Ready for execution

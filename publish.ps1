# 发布：同步笔记 → 提交 → 推送到 GitHub（GitHub 会自动构建并更新网站）
Set-Location $PSScriptRoot
node scripts/sync-notes.mjs
if ($LASTEXITCODE -ne 0) { exit 1 }
if (-not (git remote | Select-String -SimpleMatch "origin")) {
  Write-Host "还没有连接到你的 GitHub 仓库，请先按「网站发布指南」第 2 步设置 origin。" -ForegroundColor Yellow
  exit 1
}
node quartz/bootstrap-cli.mjs sync --no-pull -m "更新笔记 $(Get-Date -Format 'yyyy-MM-dd HH:mm')"

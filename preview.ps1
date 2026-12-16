# 本地预览：同步笔记 → 构建网站 → 打开 http://localhost:8090
Set-Location $PSScriptRoot
node scripts/sync-notes.mjs
if ($LASTEXITCODE -ne 0) { exit 1 }
Start-Process "http://localhost:8090"
node quartz/bootstrap-cli.mjs build --serve --port 8090

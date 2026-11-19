# Personal Dashboard - PC inventory (read-only: it only checks, it changes nothing)
# Run: right-click this file > "Run with PowerShell"
# Result is saved next to this script as inventory.txt

$out = Join-Path $PSScriptRoot "inventory.txt"
function Ver($name, $cmd) {
  try { $v = (& $cmd 2>$null | Select-Object -First 1); if ($v) { "$name : $v" } else { "$name : NOT FOUND" } }
  catch { "$name : NOT FOUND" }
}
$lines = @()
$lines += "=== Personal Dashboard PC inventory ($(Get-Date -Format 'yyyy-MM-dd HH:mm')) ==="
$os = Get-CimInstance Win32_OperatingSystem
$lines += "Windows : $($os.Caption) $($os.Version) build $($os.BuildNumber)"
$lines += "RAM GB : $([math]::Round($os.TotalVisibleMemorySize/1MB,1))"
$lines += "CPU : $((Get-CimInstance Win32_Processor | Select-Object -First 1).Name)"
$lines += "GPU : $((Get-CimInstance Win32_VideoController | ForEach-Object Name) -join ', ')"
$lines += "Monitors : $((Get-CimInstance -Namespace root\wmi -ClassName WmiMonitorBasicDisplayParams -ErrorAction SilentlyContinue | Measure-Object).Count)"
$lines += ""
$lines += "--- Tools ---"
$lines += Ver "node" { node -v }
$lines += Ver "npm" { npm -v }
$lines += Ver "git" { git --version }
$lines += Ver "rustc" { rustc --version }
$lines += Ver "cargo" { cargo --version }
$lines += Ver "rustup" { rustup --version }
$lines += Ver "python" { python --version }
$lines += Ver "winget" { winget --version }
$lines += Ver "VS Code" { code --version }
$lines += Ver "ssh" { ssh -V 2>&1 }
$vswhere = "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe"
if (Test-Path $vswhere) { $lines += "C++ Build Tools : " + ((& $vswhere -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property displayName) -join ', ') }
else { $lines += "C++ Build Tools : NOT FOUND" }
$wv = Get-ItemProperty "HKLM:\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" -ErrorAction SilentlyContinue
$lines += "WebView2 : $(if ($wv) { $wv.pv } else { 'NOT FOUND (or per-user install)' })"
$lines += ""
$lines += "--- Apps ---"
$apps = Get-ItemProperty HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*, HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*, HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\* -ErrorAction SilentlyContinue
foreach ($n in "Obsidian","Syncthing","Visual Studio Code","Claude","Steam","Git") {
  $hit = $apps | Where-Object { $_.DisplayName -like "*$n*" } | Select-Object -First 1
  $lines += "$n : $(if ($hit) { "$($hit.DisplayName) $($hit.DisplayVersion)" } else { 'not found' })"
}
$lines | Out-File -FilePath $out -Encoding utf8
$lines | ForEach-Object { Write-Host $_ }
Write-Host ""
Write-Host "Saved to $out . You can close this window."
Read-Host "Press Enter to close"

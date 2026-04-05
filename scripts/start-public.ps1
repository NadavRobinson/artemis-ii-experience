Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$dockerBin = "C:\Program Files\Docker\Docker\resources\bin"
$dockerExe = Join-Path $dockerBin "docker.exe"
$cloudflaredLog = Join-Path $repoRoot "cloudflared.log"
$cloudflaredPidFile = Join-Path $repoRoot ".cloudflared.pid"
$lastPublicUrlFile = Join-Path $repoRoot "last-public-url.txt"
$publicContainerName = "artemis-public"
$publicPort = 8788
$containerPort = 8787

if (Test-Path $dockerBin) {
  $env:PATH = "$dockerBin;$env:PATH"
}

function Get-CloudflaredPath {
  $candidatePaths = @(
    "C:\Program Files (x86)\cloudflared\cloudflared.exe",
    "C:\Program Files\cloudflared\cloudflared.exe"
  )

  foreach ($path in $candidatePaths) {
    if (Test-Path $path) {
      return $path
    }
  }

  try {
    return (Get-Command cloudflared -ErrorAction Stop).Source
  } catch {
    throw "cloudflared.exe was not found. Install Cloudflare Tunnel first."
  }
}

function Ensure-Tool {
  param(
    [Parameter(Mandatory = $true)]
    [string]$Path,
    [Parameter(Mandatory = $true)]
    [string]$Name
  )

  if (-not (Test-Path $Path)) {
    throw "$Name was not found at '$Path'."
  }
}

function Stop-PreviousTunnel {
  if (-not (Test-Path $cloudflaredPidFile)) {
    return
  }

  $pidText = (Get-Content -LiteralPath $cloudflaredPidFile -Raw).Trim()
  if (-not $pidText) {
    Remove-Item -LiteralPath $cloudflaredPidFile -Force
    return
  }

  $existingPid = [int]$pidText
  $existingProcess = Get-Process -Id $existingPid -ErrorAction SilentlyContinue
  if ($existingProcess -and $existingProcess.ProcessName -eq "cloudflared") {
    Stop-Process -Id $existingPid -Force
  }

  Remove-Item -LiteralPath $cloudflaredPidFile -Force -ErrorAction SilentlyContinue
}

function Wait-ForQuickTunnelUrl {
  param(
    [Parameter(Mandatory = $true)]
    [string]$LogPath,
    [int]$TimeoutSeconds = 60
  )

  $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
  $pattern = 'https://[-a-z0-9]+\.trycloudflare\.com'

  while ((Get-Date) -lt $deadline) {
    if (Test-Path $LogPath) {
      $match = Select-String -Path $LogPath -Pattern $pattern -AllMatches | Select-Object -First 1
      if ($match -and $match.Matches.Count -gt 0) {
        return $match.Matches[0].Value
      }
    }

    Start-Sleep -Seconds 1
  }

  throw "Timed out waiting for a Quick Tunnel URL. Check '$LogPath' for details."
}

function Wait-ForHttpOk {
  param(
    [Parameter(Mandatory = $true)]
    [string]$Url,
    [int]$TimeoutSeconds = 30
  )

  $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
  while ((Get-Date) -lt $deadline) {
    try {
      $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 5
      if ($response.StatusCode -eq 200) {
        return
      }
    } catch {
      Start-Sleep -Seconds 1
    }
  }

  throw "Timed out waiting for '$Url' to become healthy."
}

$cloudflaredExe = Get-CloudflaredPath
Ensure-Tool -Path $dockerExe -Name "docker.exe"
Ensure-Tool -Path $cloudflaredExe -Name "cloudflared.exe"

if (-not $env:GROQ_API_KEY) {
  throw "GROQ_API_KEY is not set in the current shell. Set it before running this script."
}

Write-Host "Building Docker image..."
& $dockerExe compose build

Write-Host "Recreating public container '$publicContainerName' on port $publicPort..."
$existingContainer = (& $dockerExe ps -a --filter "name=^${publicContainerName}$" --format "{{.Names}}").Trim()
if ($existingContainer -eq $publicContainerName) {
  & $dockerExe rm -f $publicContainerName | Out-Null
}

$dockerRunArgs = @(
  "run",
  "-d",
  "--name",
  $publicContainerName,
  "-p",
  "${publicPort}:${containerPort}",
  "-e",
  "GROQ_API_KEY=$env:GROQ_API_KEY"
)

if ($env:GROQ_MODEL) {
  $dockerRunArgs += @("-e", "GROQ_MODEL=$env:GROQ_MODEL")
}

if ($env:AI_TIMEOUT_MS) {
  $dockerRunArgs += @("-e", "AI_TIMEOUT_MS=$env:AI_TIMEOUT_MS")
}

$dockerRunArgs += "artemis-app"

& $dockerExe @dockerRunArgs | Out-Null

Write-Host "Waiting for local app health..."
Wait-ForHttpOk -Url "http://127.0.0.1:${publicPort}/api/health"

Write-Host "Starting Cloudflare Quick Tunnel..."
Stop-PreviousTunnel
if (Test-Path $cloudflaredLog) {
  Remove-Item -LiteralPath $cloudflaredLog -Force
}

$tunnelProcess = Start-Process -FilePath $cloudflaredExe -ArgumentList @(
  "tunnel",
  "--url",
  "http://127.0.0.1:${publicPort}",
  "--no-autoupdate",
  "--logfile",
  $cloudflaredLog
) -PassThru

Set-Content -LiteralPath $cloudflaredPidFile -Value $tunnelProcess.Id
$publicUrl = Wait-ForQuickTunnelUrl -LogPath $cloudflaredLog
Set-Content -LiteralPath $lastPublicUrlFile -Value $publicUrl

Write-Host ""
Write-Host "Public URL:"
Write-Host $publicUrl
Write-Host ""
Write-Host "Saved to:"
Write-Host $lastPublicUrlFile
Write-Host ""
Write-Host "Local URL:"
Write-Host "http://localhost:${publicPort}"

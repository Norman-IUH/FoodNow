$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

$node = (Get-Command node.exe).Source
$version = [version](& $node -p 'process.versions.node')
if ($version -lt [version]'22.13') { throw 'FoodNow requires Node.js 22.13 or newer.' }
if (!(Test-Path -LiteralPath 'node_modules/expo/bin/cli')) {
    throw 'Dependencies are missing. Run npm ci in FoodNow first.'
}

$api = 'http://127.0.0.1:3001/api'
$web = 'http://127.0.0.1:8081'
$logDir = Join-Path $env:TEMP ('foodnow-' + [guid]::NewGuid().ToString('N'))
$launcher = [System.Threading.Mutex]::new($false, 'Local\FoodNowDemoLauncher')
$started = @()
$locked = $false
$ready = $false
$originalEnv = @{}

function Wait-ForService($process, $url, $accept) {
    $deadline = [DateTime]::UtcNow.AddSeconds(120)
    do {
        if ($process.HasExited) { throw "Process exited while starting $url." }
        $response = $null
        try { $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 5 }
        catch { Write-Verbose $_.Exception.Message }
        if ($response -and (& $accept $response)) { return }
        Start-Sleep -Milliseconds 500
    } while ([DateTime]::UtcNow -lt $deadline)
    throw "Timed out waiting for $url."
}

try {
    try { $locked = $launcher.WaitOne(0) } catch [System.Threading.AbandonedMutexException] { $locked = $true }
    if (!$locked) { throw 'FoodNow is already starting in another terminal.' }
    foreach ($port in 3001, 8081) {
        $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $port)
        try { $listener.Start() }
        catch [System.Net.Sockets.SocketException] {
            throw "Port $port is in use. Check $web or stop the process using that port before retrying."
        } finally { $listener.Stop() }
    }

    New-Item -ItemType Directory -Path $logDir | Out-Null
    foreach ($name in 'HOST', 'PORT', 'EXPO_PUBLIC_API_URL', 'EXPO_NO_DOTENV', 'FOODNOW_DEMO', 'CI') {
        $originalEnv[$name] = [Environment]::GetEnvironmentVariable($name)
    }
    $env:HOST = '127.0.0.1'
    $env:PORT = '3001'
    $env:FOODNOW_DEMO = '1'
    $env:EXPO_PUBLIC_API_URL = $api
    $env:EXPO_NO_DOTENV = '1'
    $env:CI = '1'
    $backend = Start-Process $node -ArgumentList 'backend/index.mjs' -WindowStyle Hidden -PassThru `
        -RedirectStandardOutput (Join-Path $logDir 'api.log') -RedirectStandardError (Join-Path $logDir 'api-error.log')
    $started += $backend
    Wait-ForService $backend "$api/foods" { param($response) @($response.Content | ConvertFrom-Json).Count -gt 0 }

    $frontend = Start-Process $node -ArgumentList 'node_modules/expo/bin/cli start --web --localhost --port 8081' -WindowStyle Hidden -PassThru `
        -RedirectStandardOutput (Join-Path $logDir 'web.log') -RedirectStandardError (Join-Path $logDir 'web-error.log')
    $started += $frontend
    Wait-ForService $frontend "$web/status" {
        param($response)
        $body = $response.Content
        if ($body -is [byte[]]) { $body = [Text.Encoding]::UTF8.GetString($body) }
        $body -eq 'packager-status:running'
    }
    $ready = $true
    Write-Host "FoodNow: $web"
    Write-Host "API: $api"
    Write-Host "Logs: $logDir"
    Write-Host "To stop: Stop-Process -Id $($backend.Id),$($frontend.Id)"
} catch {
    if (Test-Path -LiteralPath $logDir) { Write-Host "Logs: $logDir" }
    throw
} finally {
    foreach ($name in $originalEnv.Keys) {
        [Environment]::SetEnvironmentVariable($name, $originalEnv[$name])
    }
    if (!$ready) {
        foreach ($process in $started) {
            if (!$process.HasExited) { $process.Kill() }
        }
    }
    if ($locked) { $launcher.ReleaseMutex() }
    $launcher.Dispose()
}

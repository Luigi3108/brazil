# Zero-dependency, pure-PowerShell HTTP Web Server
# Serves the local directory at http://localhost:8001/

$port = 8001
$workspace = if ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")

try {
    $listener.Start()
    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host "  Brazil 3D Server running at http://localhost:$port/" -ForegroundColor Green
    Write-Host "  Press Ctrl+C in terminal to stop the server" -ForegroundColor Green
    Write-Host "==========================================================" -ForegroundColor Green
} catch {
    Write-Error "Failed to start listener on port $port. Check if port is already in use."
    exit
}

# Main loop to serve requests
while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        
        $path = $request.Url.LocalPath
        if ($path -eq "/") {
            $path = "/index.html"
        }

        if ($path -eq "/favicon.ico") {
            $response.StatusCode = 204
            $response.ContentLength64 = 0
            continue
        }
        
        # Build absolute file path and verify it is safe (inside workspace)
        $filePath = [System.IO.Path]::GetFullPath((Join-Path $workspace $path.Substring(1)))
        
        if ($filePath.StartsWith($workspace, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path $filePath -PathType Leaf)) {
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            
            # Set appropriate content type
            switch ($ext) {
                ".html" { $response.ContentType = "text/html; charset=utf-8" }
                ".css"  { $response.ContentType = "text/css" }
                ".js"   { $response.ContentType = "application/javascript" }
                ".jpg"  { $response.ContentType = "image/jpeg" }
                ".jpeg" { $response.ContentType = "image/jpeg" }
                ".png"  { $response.ContentType = "image/png" }
                ".svg"  { $response.ContentType = "image/svg+xml" }
                ".webp" { $response.ContentType = "image/webp" }
                ".glb"  { $response.ContentType = "model/gltf-binary" }
                default { $response.ContentType = "application/octet-stream" }
            }
            
            # Add selective caching: cache static assets (.glb, images) to speed up reloads, keep code (.html, .css, .js) fresh
            if ($ext -eq ".glb" -or $ext -eq ".png" -or $ext -eq ".jpg" -or $ext -eq ".jpeg" -or $ext -eq ".svg" -or $ext -eq ".webp" -or $ext -eq ".gz") {
                $response.Headers.Add("Cache-Control", "public, max-age=86400") # Cache for 1 day
            } else {
                $response.Headers.Add("Cache-Control", "no-cache, no-store, must-revalidate")
                $response.Headers.Add("Pragma", "no-cache")
                $response.Headers.Add("Expires", "0")
            }

            # Stream the file content to prevent memory issues with large files
            $fileInfo = Get-Item $filePath
            $response.ContentLength64 = $fileInfo.Length
            $fileStream = [System.IO.File]::OpenRead($filePath)
            try {
                $fileStream.CopyTo($response.OutputStream)
            } finally {
                $fileStream.Close()
            }
        } else {
            Write-Host "404 Not Found: $path" -ForegroundColor Yellow
            $response.StatusCode = 404
            $errBytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
            $response.ContentLength64 = $errBytes.Length
            $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
        }
    } catch {
        Write-Host "Server request error: $($_.Exception.Message)" -ForegroundColor Red
    } finally {
        if ($response) {
            try { $response.Close() } catch {}
        }
    }
}

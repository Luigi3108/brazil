Add-Type -AssemblyName System.Drawing
$img1 = [System.Drawing.Image]::FromFile("c:\Users\nigro\OneDrive\Desktop\Brazil\1-pend-1-cropstart-x-16-y-14-x2-385.25-y2-225-w-369.25-h-211-cropend.jpg")
$img2 = [System.Drawing.Image]::FromFile("c:\Users\nigro\OneDrive\Desktop\Brazil\Senza titolo-1.png")
Write-Output "Img1 size: $($img1.Width)x$($img1.Height)"
Write-Output "Img2 size: $($img2.Width)x$($img2.Height)"
$img1.Dispose()
$img2.Dispose()

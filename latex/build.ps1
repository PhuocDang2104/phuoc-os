param(
    [string]$OutputName = 'DangNhuPhuoc_FresherAIEngineer_FPTSoftware.pdf'
)

$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    & latexmk -pdf -interaction=nonstopmode -halt-on-error -file-line-error -outdir=build cv.tex
    if ($LASTEXITCODE -ne 0) { throw 'LaTeX compilation failed. See build/cv.log.' }
    $pdfInfo = & pdfinfo (Join-Path $PSScriptRoot 'build/cv.pdf')
    if ($LASTEXITCODE -ne 0) { throw 'Could not inspect the compiled PDF.' }
    $pageCount = [regex]::Match(($pdfInfo -join "`n"), '(?m)^Pages:\s+(\d+)')
    if (-not $pageCount.Success -or $pageCount.Groups[1].Value -ne '2') {
        throw 'The CV must fit exactly two pages. Adjust cv.tex before exporting.'
    }
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'build/cv.pdf') `
        -Destination (Join-Path $PSScriptRoot $OutputName) -Force
    Write-Host "Created latex/$OutputName"
} finally {
    Pop-Location
}

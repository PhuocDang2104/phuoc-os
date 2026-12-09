$ErrorActionPreference = 'Stop'

$documents = @(
    @{ Source = 'cv'; Output = 'DangNhuPhuoc_MoMo_MLE_CV.pdf'; Pages = 2 }
    @{ Source = 'cover-letter'; Output = 'DangNhuPhuoc_MoMo_Cover_Letter.pdf'; Pages = 1 }
)

Push-Location $PSScriptRoot
try {
    foreach ($document in $documents) {
        & latexmk -pdf -interaction=nonstopmode -halt-on-error -file-line-error -outdir=build "$($document.Source).tex"
        if ($LASTEXITCODE -ne 0) {
            throw "Compilation failed. See build/$($document.Source).log."
        }

        $compiledPdf = Join-Path $PSScriptRoot "build/$($document.Source).pdf"
        $pdfInfo = & pdfinfo $compiledPdf
        if ($LASTEXITCODE -ne 0) { throw "Could not inspect $compiledPdf." }

        $pages = [regex]::Match(($pdfInfo -join [Environment]::NewLine), '(?m)^Pages:\s+(\d+)')
        if (-not $pages.Success -or [int]$pages.Groups[1].Value -ne $document.Pages) {
            throw "$($document.Source).tex must fit $($document.Pages) page(s)."
        }
    }

    foreach ($document in $documents) {
        Copy-Item -LiteralPath "build/$($document.Source).pdf" -Destination $document.Output -Force
        Write-Host "Created latex/momo/$($document.Output)"
    }
} finally {
    Pop-Location
}

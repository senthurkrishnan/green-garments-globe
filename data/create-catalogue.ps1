$ErrorActionPreference = "Stop"

$root = Split-Path $PSScriptRoot -Parent
$productsRoot = Join-Path $root "assets\products"
$output = Join-Path $PSScriptRoot "catalogue.json"
$backup = Join-Path $PSScriptRoot "catalogue-before-regeneration.json"

if (!(Test-Path $productsRoot)) {
    throw "Product image folder not found: $productsRoot"
}

if (Test-Path $output) {
    Copy-Item $output $backup -Force
}

$categories = @(
    @{ Folder = "hangers"; Label = "Hangers" },
    @{ Folder = "infants"; Label = "Infants" },
    @{ Folder = "kids"; Label = "Kids" },
    @{ Folder = "mens"; Label = "Men" },
    @{ Folder = "womens"; Label = "Women & Ladies" }
)

$products = @()

foreach ($category in $categories) {
    $folder = Join-Path $productsRoot $category.Folder

    if (!(Test-Path $folder)) {
        throw "Missing category folder: $folder"
    }

    $files = @(Get-ChildItem -Path $folder -File |
        Where-Object { $_.Extension -match '^\.(jpg|jpeg|png|webp)$' } |
        Sort-Object Name)

    $number = 1

    foreach ($file in $files) {
        $name = [System.IO.Path]::GetFileNameWithoutExtension($file.Name)
        $relativeImage = "assets/products/$($category.Folder)/$($file.Name)"

        $products += [ordered]@{
            id = ("{0}-{1:D3}" -f $category.Folder, $number)
            name = $name
            category = $category.Label
            image = $relativeImage
            description = "$($category.Label) apparel sample from the Green Garments Globe product collection."
            featured = $false
        }

        $number++
    }
}

if ($products.Count -ne 208) {
    throw "Expected 208 images, but found $($products.Count). Catalogue was not replaced."
}

$json = @{ products = $products } | ConvertTo-Json -Depth 5
$json | Set-Content -Path $output -Encoding UTF8

Write-Host "SUCCESS: Catalogue created with $($products.Count) products."
# Publica os instaladores mais recentes como uma versão (release) no GitHub do OwnPadApp.
# O site baixa sempre de releases/latest/download/<nome fixo>, então não precisa mudar a página.
#
# Uso (nesta pasta):  powershell -ExecutionPolicy Bypass -File .\publicar-versao.ps1
#   -Notas "texto"   notas da versão (opcional)
#   -NotasApp "texto" notas do app Android (opcional)
#   -Rascunho        cria como rascunho, sem publicar

param([string]$Notas = "", [string]$NotasApp = "", [switch]$Rascunho)
$ErrorActionPreference = "Stop"

$repo   = "CastanCarvalho/OwnPadApp"
$fonte  = Join-Path $PSScriptRoot "..\OwnPad"
$apkDir = Join-Path $fonte "android\app\build\outputs\apk\release"
$exeDir = Join-Path $fonte "desktop\target\release\bundle\nsis"

# Versões
$meta   = Get-Content (Join-Path $apkDir "output-metadata.json") -Raw | ConvertFrom-Json
$verApp = $meta.elements[0].versionName
$exe    = Get-ChildItem $exeDir -Filter "OwnPad_*_x64-setup.exe" | Sort-Object LastWriteTime | Select-Object -Last 1
$verPc  = $exe.Name -replace '^OwnPad_(.+)_x64-setup\.exe$', '$1'

# Nomes fixos que o site usa
$tmp = Join-Path $env:TEMP "ownpad-release"
New-Item -ItemType Directory -Force $tmp | Out-Null
Copy-Item $exe.FullName (Join-Path $tmp "OwnPad-Setup-x64.exe") -Force
Copy-Item (Join-Path $apkDir "app-release.apk") (Join-Path $tmp "OwnPad.apk") -Force

$tag    = "pc-$verPc-android-$verApp"

# latest.json: o que o app do PC lê para saber que há versão nova
$setup  = Join-Path $tmp "OwnPad-Setup-x64.exe"
$env:OWNPAD_NOTAS = $Notas
$env:OWNPAD_NOTAS_APP = $NotasApp
& node (Join-Path $fonte "tools\atualizacao\gerar.mjs") --exe $setup --versao $verPc `
  --url "https://github.com/$repo/releases/download/$tag/OwnPad-Setup-x64.exe" --saida $tmp --app $verApp
if ($LASTEXITCODE) { throw "latest.json nao foi gerado" }

$titulo = "PC $verPc - Android $verApp"
$corpo  = "PC: $verPc`nAndroid: $verApp`n`n$Notas"
if ($NotasApp) { $corpo += "`n`nApp Android:`n$NotasApp" }

Write-Host "Publicando $titulo (tag $tag)"
$ghArgs = @("release", "create", $tag,
  (Join-Path $tmp "OwnPad-Setup-x64.exe"), (Join-Path $tmp "OwnPad.apk"), (Join-Path $tmp "latest.json"),
  "-R", $repo, "--title", $titulo, "--notes", $corpo, "--latest")
if ($Rascunho) { $ghArgs += "--draft" }
& gh @ghArgs

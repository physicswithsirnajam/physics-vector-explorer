#requires -Version 7.4
[CmdletBinding(DefaultParameterSetName='Sign')]
param(
    [Parameter(Mandatory,ParameterSetName='Initialize')][switch]$Initialize,
    [Parameter(Mandatory)][string]$KeyPath,
    [Parameter(Mandatory)][string]$PublicKeyPath,
    [Parameter(Mandatory,ParameterSetName='Sign')][string]$Manifest,
    [Parameter(Mandatory,ParameterSetName='Sign')][ValidatePattern('^[0-9a-f]{64}$')][string]$ManifestSha256,
    [Parameter(Mandatory,ParameterSetName='Sign')][ValidatePattern('^[0-9a-f]{64}$')][string]$TrustedPublicKeySha256,
    [Parameter(Mandatory,ParameterSetName='Sign')][string]$Signature,
    [string]$OpenSsl
)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
if (-not $OpenSsl) {
    $command = Get-Command openssl -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($command) { $OpenSsl = $command.Source }
    elseif ($IsWindows) { $OpenSsl = Join-Path $env:ProgramFiles 'Git\usr\bin\openssl.exe' }
    else { throw 'OpenSSL with Ed25519 support is required.' }
}
function Invoke-Signer {
    & $OpenSsl @args
    if ($LASTEXITCODE -ne 0) { throw 'OpenSSL failed. Review only local status. Do not share keys or passphrases.' }
}
function Confirm-Digest([string]$Path, [string]$Expected) {
    if ((Get-FileHash -Algorithm SHA256 -LiteralPath $Path).Hash.ToLowerInvariant() -cne $Expected) {
        throw 'The exact independently reviewed fingerprint does not match.'
    }
}
if ($Initialize) {
    if ((Test-Path -LiteralPath $KeyPath) -or (Test-Path -LiteralPath $PublicKeyPath)) {
        throw 'Use new key and public-key paths.'
    }
    # OpenSSL prompts directly for encryption. PowerShell never handles the passphrase.
    Invoke-Signer genpkey -algorithm ED25519 -aes-256-cbc -out $KeyPath
    Invoke-Signer pkey -in $KeyPath -pubout -out $PublicKeyPath
    Write-Output "Public key SHA-256: $((Get-FileHash -Algorithm SHA256 -LiteralPath $PublicKeyPath).Hash.ToLowerInvariant())"
    return
}
Confirm-Digest $Manifest $ManifestSha256
Confirm-Digest $PublicKeyPath $TrustedPublicKeySha256
if (Test-Path -LiteralPath $Signature) { throw 'Use a new signature output path.' }
$temp = [IO.Path]::GetTempFileName()
try {
    Invoke-Signer pkeyutl -sign -rawin -inkey $KeyPath -in $Manifest -out $temp
    if ((Get-Item -LiteralPath $temp).Length -ne 64) { throw 'Expected a 64-byte Ed25519 signature.' }
    Confirm-Digest $Manifest $ManifestSha256
    Confirm-Digest $PublicKeyPath $TrustedPublicKeySha256
    Invoke-Signer pkeyutl -verify -pubin -inkey $PublicKeyPath -rawin -in $Manifest -sigfile $temp
    [IO.File]::Copy($temp, [IO.Path]::GetFullPath($Signature), $false)
} finally {
    Remove-Item -LiteralPath $temp -ErrorAction SilentlyContinue
}

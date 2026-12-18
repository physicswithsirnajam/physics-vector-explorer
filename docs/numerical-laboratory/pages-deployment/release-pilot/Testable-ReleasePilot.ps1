#requires -Version 7.4
<#
.SYNOPSIS
Disposable-only rehearsal for Issue #577. This script cannot publish.
.DESCRIPTION
Verifies independently pinned fixture files, saved checkpoint, detached
signatures, exact returned copies, verifier receipt and mocked stage proof.
No network, real signing, encryption/decryption, credential access or GitHub
actions. Fixture copies cannot demonstrate independent storage custody.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$FixtureDirectory,
    [Parameter(Mandatory)][ValidatePattern('^[a-f0-9]{64}$', Options='None')][string]$PlanSha256,
    [ValidateSet('Check','MockDispatch','MockSuccess','MockFailure','MockCancelled')][string]$Action = 'Check',
    [string]$MockRun
)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
Set-StrictMode -Version Latest
$transport = @('unit1.json','unit5.json','expansion.json','release.json','release.sig')
$rootFiles = @('owner-approval.pem','owner-decision.bin','owner-decision.sig','transport.pem',
    'backup.zip.gpg','handoff.zip','evidence.json','inventory.json','artifact.tar')
$roles = $rootFiles + @($transport | ForEach-Object { "release/$_" })
$terminal = @('success','failure','cancelled')
function Demand([bool]$Ok, [string]$Reason) { if (-not $Ok) { throw $Reason } }
function Get-Leaf([string]$Name, [switch]$Optional) {
    $p = $root
    $parts = $Name.Split('/')
    for ($i = 0; $i -lt $parts.Count; $i++) {
        $p = Join-Path $p $parts[$i]
        $item = Get-Item -LiteralPath $p -Force -ErrorAction SilentlyContinue
        if ($null -eq $item) {
            if ($Optional) { return $null }
            throw "Missing $Name."
        }
        Demand (-not ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) "Refuse link in $Name."
        Demand ($item.PSIsContainer -eq ($i -lt $parts.Count - 1)) "Unexpected file type in $Name."
    }
    return $p
}
function Confirm-Pin([string]$Name, [string]$Hash, [switch]$Optional) {
    $p = Get-Leaf $Name -Optional:$Optional
    if ($p) {
        $actual = (Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash.ToLowerInvariant()
        Demand ($actual -ceq $Hash) "Fingerprint mismatch: $Name."
    }
    return $p
}
function Read-Json([string]$Path) { return Get-Content -LiteralPath $Path -Raw | ConvertFrom-Json -AsHashtable -Depth 10 }
function Check-Fields($Map, [string[]]$Keys, [string]$Reason) {
    Demand ($Map -is [System.Collections.IDictionary]) $Reason
    Demand (($Map.Count -eq $Keys.Count) -and (@($Map.Keys | Where-Object { $_ -cnotin $Keys }).Count -eq 0)) $Reason
}
function Check-Match($Map, $Expected, [string]$Reason) {
    Check-Fields $Map @($Expected.Keys) $Reason
    foreach ($k in $Expected.Keys) { Demand (($Map[$k] -is [string]) -and ($Map[$k] -ceq $Expected[$k])) $Reason }
}
function Verify-Signature([string]$Key, [string]$Payload, [string]$Signature) {
    Demand ((Get-Item -LiteralPath $Signature).Length -eq 64) 'Expected 64-byte detached signature.'
    & $openssl pkeyutl -verify -pubin -keyform PEM -inkey $Key -rawin -in $Payload -sigfile $Signature *> $null
    Demand ($LASTEXITCODE -eq 0) 'Detached signature verification failed.'
}
function Save-State($State) {
    $target = Join-Path $root 'pilot-state.json'
    $temp = Join-Path $root ('.checkpoint-' + [guid]::NewGuid().ToString('N'))
    try {
        $stream = [IO.File]::Open($temp, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write)
        try {
            $data = [Text.Encoding]::UTF8.GetBytes(($State | ConvertTo-Json -Compress))
            $stream.Write($data)
            $stream.Flush($true)
        } finally { $stream.Dispose() }
        [IO.File]::Move($temp, $target, $true)
    } finally { [IO.File]::Delete($temp) }
}
function Verify-Preflight($Plan, $State) {
    $pins = $Plan.sha256
    $paths = @{}
    foreach ($name in $roles) { $paths[$name] = Confirm-Pin $name $pins[$name] }
    $actual = @(Get-ChildItem -LiteralPath (Join-Path $root 'release') -Force | Select-Object -ExpandProperty Name)
    Demand (($actual.Count -eq $transport.Count) -and (@($actual | Where-Object { $_ -cnotin $transport }).Count -eq 0)) 'Unexpected transport files.'
    $manifest = Read-Json $paths['release/release.json']
    Check-Fields $manifest @('schema','source_revision','inventory_sha256','inputs') 'Transport manifest fields mismatch.'
    Demand ($manifest.schema -is [string] -and $manifest.source_revision -is [string] -and $manifest.inventory_sha256 -is [string] -and
        $manifest.schema -ceq 'psn-pages-cumulative-v1' -and $manifest.source_revision -ceq $Plan.source -and
        $manifest.inventory_sha256 -ceq $pins['inventory.json']) 'Transport manifest pins mismatch.'
    $manifestPins = @{}
    foreach ($name in $transport[0..2]) { $manifestPins[$name] = $pins["release/$name"] }
    Check-Match $manifest.inputs $manifestPins 'Transport input pins mismatch.'
    $identity = foreach ($name in @('owner-approval.pem','transport.pem')) {
        $canonical = & $openssl pkey -pubin -in $paths[$name] -pubout 2>$null
        Demand ($LASTEXITCODE -eq 0 -and [bool]$canonical) 'Public identity cannot be canonicalized.'
        $canonical -join "`n"
    }
    Demand ($identity[0] -cne $identity[1]) 'Owner and transport identities must be distinct.'
    Verify-Signature $paths['owner-approval.pem'] $paths['owner-decision.bin'] $paths['owner-decision.sig']
    Verify-Signature $paths['transport.pem'] $paths['release/release.json'] $paths['release/release.sig']
    if (-not (Confirm-Pin 'retrieved/backup.zip.gpg' $pins['backup.zip.gpg'] -Optional)) {
        Demand ($State.phase -ceq 'preflight') 'Previously checked fresh download is missing.'
        return 'WAIT: place the fresh download at retrieved/backup.zip.gpg. Stop before restore verification.'
    }
    foreach ($name in $transport) {
        $null = Confirm-Pin "retrieved/bundle/release/$name" $pins["release/$name"]
    }
    foreach ($name in @('inventory.json','artifact.tar')) {
        $null = Confirm-Pin "retrieved/bundle/$name" $pins[$name]
    }
    $receipt = Get-Leaf 'cloud-receipt.json' -Optional
    if (-not $receipt) {
        Demand ($State.phase -cin @('preflight','restored')) 'Previously checked receipt is missing.'
        $State.phase = 'restored'
        return 'WAIT: obtain the disposable verifier receipt; do not dispatch.'
    }
    Check-Match (Read-Json $receipt) @{
        schema='psn-575-cloud-restage-v1'; source_revision=$Plan.source; content_commit=$Plan.content_commit
        handoff_sha256=$pins['handoff.zip']; evidence_sha256=$pins['evidence.json']
        signature_sha256=$pins['release/release.sig']; inventory_sha256=$pins['inventory.json']
        archive_sha256=$pins['artifact.tar']
    } 'Verifier receipt or exact inputs do not match.'
    if ($State.phase -cin @('preflight','restored')) { $State.phase = 'ready' }
    return $null
}
$lock = $null
try {
    $rootItem = Get-Item -LiteralPath $FixtureDirectory -Force
    Demand ($rootItem.PSIsContainer -and -not ($rootItem.Attributes -band [IO.FileAttributes]::ReparsePoint)) 'Use an ordinary disposable fixture folder.'
    $root = $rootItem.FullName
    Demand ($rootItem.PSDrive.Free -gt 1MB) 'Fixture disk space is too low for atomic checkpoint writes.'
    $opensslCommand = Get-Command openssl -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    $openssl = if ($opensslCommand) { $opensslCommand.Source } elseif ($IsWindows) { Join-Path $env:ProgramFiles 'Git/usr/bin/openssl.exe' }
    Demand ([bool]$openssl -and [IO.File]::Exists($openssl)) 'Existing OpenSSL with Ed25519 support is required.'
    $null = Get-Leaf '.pilot.lock' -Optional
    $lock = [IO.File]::Open((Join-Path $root '.pilot.lock'), [IO.FileMode]::OpenOrCreate, [IO.FileAccess]::ReadWrite, [IO.FileShare]::None)
    $plan = Read-Json (Confirm-Pin 'pilot-plan.json' $PlanSha256)
    Check-Fields $plan @('schema','source','content_commit','sha256') 'Unexpected plan fields.'
    Demand ($plan.schema -ceq 'psn-disposable-release-pilot-v1') 'Only disposable fixture plans are admitted.'
    Demand ($plan.source -is [string] -and $plan.content_commit -is [string] -and
        $plan.source -cmatch '^[0-9a-f]{40}$' -and $plan.content_commit -cmatch '^[0-9a-f]{40}$') 'Invalid exact-revision pin format.'
    Check-Fields $plan.sha256 $roles 'Unexpected or incomplete plan inputs.'
    foreach ($pin in $plan.sha256.Values) { Demand ($pin -is [string] -and $pin -cmatch '^[0-9a-f]{64}$') 'Invalid fingerprint format.' }
    Demand ($plan.sha256['owner-approval.pem'] -cne $plan.sha256['transport.pem']) 'Use distinct public identities.'
    Demand ($plan.source -ceq (Get-Content -LiteralPath (Get-Leaf 'fixture-main.txt') -Raw).Trim()) 'Current fixture main does not match.'
    $checkpoint = Get-Leaf 'pilot-state.json' -Optional
    $state = if ($checkpoint) { Read-Json $checkpoint } else { @{plan=$PlanSha256; phase='preflight'; run=$null; enabled=$false; result=$null} }
    Check-Fields $state @('plan','phase','run','enabled','result') 'Malformed checkpoint.'
    $run = 'fixture-' + $PlanSha256.Substring(0,20)
    Demand ($state.plan -ceq $PlanSha256 -and $state.phase -cin @('preflight','restored','ready','active','closed')) 'Checkpoint has a different plan or invalid phase.'
    Demand (($state.enabled -is [bool]) -and ($state.enabled -eq ($state.phase -ceq 'active'))) 'Mock switch mismatch.'
    Demand ($(if ($state.phase -cin @('active','closed')) { $state.run -ceq $run } else { $null -eq $state.run })) 'Mock run mismatch.'
    Demand ($(if ($state.phase -ceq 'closed') { $state.result -cin $terminal } else { $null -eq $state.result })) 'Mock outcome mismatch.'
    $wait = Verify-Preflight $plan $state
    if ($Action -eq 'Check') {
        Save-State $state
        if ($wait) { Write-Output $wait } else { Write-Output "PASS: disposable preflight; phase=$($state.phase); no publication." }
        return
    }
    Demand (-not $wait) $wait
    if ($Action -eq 'MockDispatch') {
        Demand ($state.phase -ceq 'ready') 'Dispatch already recorded or checkpoint is not ready.'
        $state.phase = 'active'; $state.run = $run; $state.enabled = $true
        Save-State $state
        Write-Output "MOCK ONLY: recorded one run $run."
        return
    }
    Demand ($state.phase -ceq 'active' -and $MockRun -ceq $run) 'Wrong or inactive mock run; leave the switch untouched.'
    if ($Action -eq 'MockSuccess') {
        Check-Match (Read-Json (Get-Leaf 'mock-stage-proof.json')) @{
            source=$plan.source; content_commit=$plan.content_commit; inventory_sha256=$plan.sha256['inventory.json']
            archive_sha256=$plan.sha256['artifact.tar']; manifest_sha256=$plan.sha256['release/release.json']
        } 'Staging proof mismatch; leave the switch untouched.'
    }
    $state.phase = 'closed'; $state.enabled = $false; $state.result = $Action.Substring(4).ToLowerInvariant()
    Save-State $state
    Write-Output "MOCK ONLY: $($state.result); temporary mock switch off."
} catch {
    [Console]::Error.WriteLine("STOP: $($_.Exception.Message)")
    exit 2
} finally { if ($lock) { $lock.Dispose() } }

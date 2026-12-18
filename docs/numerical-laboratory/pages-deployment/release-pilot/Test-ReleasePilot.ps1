#requires -Version 7.4
# Independent disposable Ed25519 fixture; no real keys or network.
[CmdletBinding()]param()
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
$native = (Get-Command pwsh -CommandType Application | Select-Object -First 1).Source
$opensslCommand = Get-Command openssl -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
$openssl = if ($opensslCommand) { $opensslCommand.Source } elseif ($IsWindows) { Join-Path $env:ProgramFiles 'Git/usr/bin/openssl.exe' }
if (-not $openssl -or -not [IO.File]::Exists($openssl)) { throw 'Existing OpenSSL is required.' }
$helper = Join-Path $PSScriptRoot 'Testable-ReleasePilot.ps1'
$base = Join-Path ([IO.Path]::GetTempPath()) ('PSN 577 disposable-' + [guid]::NewGuid().ToString('N'))
[IO.Directory]::CreateDirectory($base) > $null
$source = 'a' * 40
$commit = 'b' * 40
$transport = @('unit1.json','unit5.json','expansion.json','release.json','release.sig')
$pinFiles = @('owner-approval.pem','owner-decision.bin','owner-decision.sig','transport.pem',
    'backup.zip.gpg','handoff.zip','evidence.json','inventory.json','artifact.tar') +
    @($transport | ForEach-Object { "release/$_" })
function Put($Dir,[string]$Name,[string]$Text) {
    $p = Join-Path $Dir $Name
    [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($p)) > $null
    [IO.File]::WriteAllText($p,$Text)
}
function Put-Json($Dir,$Name,$Data) { Put $Dir $Name ($Data | ConvertTo-Json -Depth 8 -Compress) }
function Pin($Dir,$Name) { (Get-FileHash -LiteralPath (Join-Path $Dir $Name) -Algorithm SHA256).Hash.ToLowerInvariant() }
function Crypto {
    & $openssl @args *> $null
    if ($LASTEXITCODE -ne 0) { throw 'Fixture-only OpenSSL operation failed.' }
}
function Set-Plan($Dir) {
    $pins = @{}
    foreach ($f in $pinFiles) { $pins[$f] = Pin $Dir $f }
    Put-Json $Dir 'pilot-plan.json' @{
        schema='psn-disposable-release-pilot-v1'; source=$source; content_commit=$commit; sha256=$pins
    }
    return Pin $Dir 'pilot-plan.json'
}
function Match-Receipt($Dir) {
    Put-Json $Dir 'cloud-receipt.json' @{
        schema='psn-575-cloud-restage-v1'; source_revision=$source; content_commit=$commit
        handoff_sha256=Pin $Dir 'handoff.zip'; evidence_sha256=Pin $Dir 'evidence.json'
        signature_sha256=Pin $Dir 'release/release.sig'; inventory_sha256=Pin $Dir 'inventory.json'
        archive_sha256=Pin $Dir 'artifact.tar'
    }
}
function Match-Stage($Dir) {
    Put-Json $Dir 'mock-stage-proof.json' @{
        source=$source; content_commit=$commit; inventory_sha256=Pin $Dir 'inventory.json'
        archive_sha256=Pin $Dir 'artifact.tar'; manifest_sha256=Pin $Dir 'release/release.json'
    }
}
function Restore-Mock($Dir) {
    $target = Join-Path $Dir 'retrieved/bundle/release'
    [IO.Directory]::CreateDirectory($target) > $null
    [IO.File]::Copy((Join-Path $Dir 'backup.zip.gpg'),(Join-Path $Dir 'retrieved/backup.zip.gpg'),$true)
    foreach ($name in $transport) {
        [IO.File]::Copy((Join-Path $Dir "release/$name"),(Join-Path $target $name),$true)
    }
    foreach ($name in @('inventory.json','artifact.tar')) {
        [IO.File]::Copy((Join-Path $Dir $name),(Join-Path $Dir "retrieved/bundle/$name"),$true)
    }
}
function Pilot($Dir,[string]$Plan,[string]$Action='Check',[string]$Run) {
    $arguments = @('-NoProfile','-File',$helper,'-FixtureDirectory',$Dir,'-PlanSha256',$Plan,'-Action',$Action)
    if ($Run) { $arguments += @('-MockRun',$Run) }
    $output = & $native @arguments 2>&1
    return @{code=$LASTEXITCODE; text=($output | Out-String).Trim()}
}
$script:assertions = 0
function Asserts($Result,[int]$Code,[string]$Text) {
    if ($Result.code -ne $Code -or -not $Result.text.Contains($Text)) {
        throw "Expected exit=$Code, detail=$Text. Found exit=$($Result.code), detail=$($Result.text)"
    }
    $script:assertions++
    Write-Output "PASS: $Text"
}
function Checkpoint($Dir) { Get-Content -LiteralPath (Join-Path $Dir 'pilot-state.json') -Raw | ConvertFrom-Json }
try {
    $fixture = Join-Path $base 'gold'
    Put $fixture 'fixture-main.txt' $source
    foreach ($file in @('owner-decision.bin','backup.zip.gpg','handoff.zip','evidence.json','inventory.json',
        'artifact.tar','release/unit1.json','release/unit5.json','release/expansion.json')) {
        Put $fixture $file "DISPOSABLE:$file"
    }
    $owner = Join-Path $base 'disposable-owner.pem'
    $separate = Join-Path $base 'disposable-transport.pem'
    Crypto genpkey -algorithm ED25519 -out $owner
    Crypto genpkey -algorithm ED25519 -out $separate
    Crypto pkey -in $owner -pubout -out (Join-Path $fixture 'owner-approval.pem')
    Crypto pkey -in $separate -pubout -out (Join-Path $fixture 'transport.pem')
    Crypto pkeyutl -sign -inkey $owner -rawin -in (Join-Path $fixture 'owner-decision.bin') -out (Join-Path $fixture 'owner-decision.sig')
    $inputs = @{}
    foreach ($name in $transport[0..2]) { $inputs[$name] = Pin $fixture "release/$name" }
    Put-Json $fixture 'release/release.json' @{
        schema='psn-pages-cumulative-v1'; source_revision=$source
        inventory_sha256=Pin $fixture 'inventory.json'; inputs=$inputs
    }
    Crypto pkeyutl -sign -inkey $separate -rawin -in (Join-Path $fixture 'release/release.json') -out (Join-Path $fixture 'release/release.sig')
    $plan = Set-Plan $fixture
    function Clone-Fixture([string]$DescriptiveName) {
        $to = Join-Path $base $DescriptiveName
        Copy-Item -LiteralPath $fixture -Destination $to -Recurse
        return $to
    }
    $case = Clone-Fixture 'wrong source'
    Put $case 'fixture-main.txt' ('c' * 40)
    Asserts (Pilot $case $plan) 2 'Current fixture main does not match'
    Asserts (Pilot $fixture ('f'*64)) 2 'Fingerprint mismatch: pilot-plan.json'
    $case = Clone-Fixture 'wrong public key'
    [IO.File]::Copy((Join-Path $case 'transport.pem'),(Join-Path $case 'owner-approval.pem'),$true)
    Asserts (Pilot $case $plan) 2 'Fingerprint mismatch: owner-approval.pem'
    $case = Clone-Fixture 'same public identity with different bytes'
    $same = (Get-Content -LiteralPath (Join-Path $case 'transport.pem')) -join "`r`n"
    Put $case 'owner-approval.pem' ($same + "`r`n")
    if ((Pin $case 'owner-approval.pem') -eq (Pin $case 'transport.pem')) {
        [IO.File]::AppendAllText((Join-Path $case 'owner-approval.pem'), [Environment]::NewLine)
    }
    Asserts (Pilot $case (Set-Plan $case)) 2 'Owner and transport identities must be distinct'
    $case = Clone-Fixture 'unexpected transport file'
    Put $case 'release/extra-private-fixture.txt' 'DISPOSABLE extra'
    Asserts (Pilot $case $plan) 2 'Unexpected transport files'
    $case = Clone-Fixture 'wrong signature with updated test plan'
    Crypto pkeyutl -sign -inkey $separate -rawin -in (Join-Path $case 'owner-decision.bin') -out (Join-Path $case 'owner-decision.sig')
    Asserts (Pilot $case (Set-Plan $case)) 2 'Detached signature verification failed'
    $case = Clone-Fixture 'missing prepared input'
    [IO.File]::Delete((Join-Path $case 'release/unit1.json'))
    Asserts (Pilot $case $plan) 2 'Missing release/unit1.json'
    $case = Clone-Fixture 'resume after interruption'
    $run = 'fixture-' + $plan.Substring(0,20)
    Asserts (Pilot $case $plan) 0 'fresh download'
    if ((Checkpoint $case).phase -ne 'preflight') { throw 'Unexpected preflight state.' }
    Asserts (Pilot $case $plan 'MockDispatch') 2 'fresh download'
    Put $case 'retrieved/backup.zip.gpg' 'tampered'
    Asserts (Pilot $case $plan) 2 'Fingerprint mismatch: retrieved/backup.zip.gpg'
    Restore-Mock $case
    [IO.File]::Delete((Join-Path $case 'retrieved/bundle/release/expansion.json'))
    Asserts (Pilot $case $plan) 2 'Missing retrieved/bundle/release/expansion.json'
    Restore-Mock $case
    Asserts (Pilot $case $plan) 0 'obtain the disposable verifier receipt'
    if ((Checkpoint $case).phase -ne 'restored') { throw 'Unexpected restored state.' }
    Put-Json $case 'cloud-receipt.json' @{schema='wrong'}
    Asserts (Pilot $case $plan) 2 'Verifier receipt or exact inputs do not match'
    Match-Receipt $case
    Asserts (Pilot $case $plan) 0 'phase=ready'
    Asserts (Pilot $case $plan 'MockDispatch') 0 'recorded one run'
    Asserts (Pilot $case $plan 'mockdispatch') 2 'Dispatch already recorded'
    Asserts (Pilot $case $plan 'MockFailure' 'fixture-other') 2 'Wrong or inactive mock run'
    if (-not (Checkpoint $case).enabled) { throw 'A mismatching run reset the switch.' }
    Put-Json $case 'mock-stage-proof.json' @{ source=('c'*40) }
    Asserts (Pilot $case $plan 'MockSuccess' $run) 2 'Staging proof mismatch'
    if (-not (Checkpoint $case).enabled) { throw 'A mismatching stage reset the switch.' }
    Match-Stage $case
    Asserts (Pilot $case $plan 'MockSuccess' $run) 0 'success; temporary mock switch off'
    if ((Checkpoint $case).enabled) { throw 'A successful terminal run did not reset.' }
    Asserts (Pilot $case $plan 'MockDispatch') 2 'Dispatch already recorded'
    foreach ($result in @('Failure','Cancelled')) {
        $case = Clone-Fixture ("terminal $result")
        Restore-Mock $case
        Match-Receipt $case
        Asserts (Pilot $case $plan 'MockDispatch') 0 'recorded one run'
        Asserts (Pilot $case $plan "Mock$result" $run) 0 ($result.ToLowerInvariant() + '; temporary mock switch off')
        if ((Checkpoint $case).enabled) { throw 'A terminal run failed to reset.' }
    }
    Write-Output "PASS: $script:assertions native entry-point assertions; process-per-action resume; no real signing or publication."
} finally {
    [IO.File]::Delete((Join-Path $base 'disposable-owner.pem'))
    [IO.File]::Delete((Join-Path $base 'disposable-transport.pem'))
    $resolved = [IO.Path]::GetFullPath($base)
    $expectedParent = [IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\','/')
    if (([IO.Path]::GetDirectoryName($resolved).TrimEnd('\','/') -eq $expectedParent) -and
        ([IO.Path]::GetFileName($resolved) -match '^PSN 577 disposable-[0-9a-f]{32}$')) {
        Remove-Item -LiteralPath $resolved -Recurse -Force
    }
}

# From PowerShell with Node, Playwright and Chrome available.
# One test suite at a time. Reuse matching P3 runs, always recheck the UI.
param([switch]$Plus)
$ErrorActionPreference = 'Stop'
function Invoke-RogueCheck {
    & node @args
    if ($LASTEXITCODE -ne 0) { throw "QA failed: $args" }
}
$process = [System.Diagnostics.Process]::GetCurrentProcess()
$oldPriority = $process.PriorityClass
$oldVerify = $env:ROGUE_VERIFY_UI
$oldSoak = $env:ROGUE_SOAK
Push-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
try {
    $process.PriorityClass = 'BelowNormal'
    Invoke-RogueCheck qa/rogue-bots.mjs --full
    Invoke-RogueCheck qa/gambonanza-stall.mjs
    Invoke-RogueCheck qa/rogue-transitions.mjs
    Invoke-RogueCheck qa/rogue-midrun.mjs
    Invoke-RogueCheck qa/rogue-p4.cjs --novice
    Invoke-RogueCheck qa/rogue-eight-local.cjs --with-balatro
    Invoke-RogueCheck qa/rogue-p4.cjs
    $env:ROGUE_SOAK = '1'
    Invoke-RogueCheck qa/rogue-nine.cjs
    $env:ROGUE_SOAK = '0'
    Invoke-RogueCheck qa/rogue-nine.cjs --bundles
    Invoke-RogueCheck qa/rogue-presentation.cjs
    Invoke-RogueCheck qa/rogue-stage-audio.cjs
    Invoke-RogueCheck qa/rogue-reviews.cjs
    $env:ROGUE_VERIFY_UI = '1'
    Invoke-RogueCheck qa/rogue-bots.mjs --full --report
    Invoke-RogueCheck qa/rogue-verify.mjs
    if ($Plus) {
        Invoke-RogueCheck qa/rogue-plus.mjs
        Invoke-RogueCheck qa/rogue-plus-report.mjs
    }
} finally {
    $env:ROGUE_VERIFY_UI = $oldVerify
    $env:ROGUE_SOAK = $oldSoak
    $process.PriorityClass = $oldPriority
    Pop-Location
}

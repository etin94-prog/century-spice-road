# Forward all arguments, including --compare, to the portable Node runner.
$ErrorActionPreference = 'Stop'
$bundled = Join-Path $HOME '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'
$oldNodePath = $env:NODE_PATH
try {
  if (Test-Path -LiteralPath (Join-Path $bundled 'playwright')) {
    $env:NODE_PATH = (@($oldNodePath, $bundled) | Where-Object { $_ }) -join [IO.Path]::PathSeparator
  }
  & node (Join-Path $PSScriptRoot 'balatro-audit.mjs') @args
  $code = $LASTEXITCODE
} finally {
  $env:NODE_PATH = $oldNodePath
}
exit $code

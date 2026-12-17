# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `e62fbf9`

## Files changed by this task so far

```
 projects/practice/product/convert.ps1 |  32 ++++++++++++++++++++
 projects/practice/product/test.ps1    | 122 ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 154 insertions(+)
```

## Exact changes in this round

````diff
diff --git a/projects/practice/product/convert.ps1 b/projects/practice/product/convert.ps1
new file mode 100644
index 0000000..53ba45a
--- /dev/null
+++ b/projects/practice/product/convert.ps1
@@ -0,0 +1,32 @@
+[CmdletBinding()]
+param(
+    [Parameter(Mandatory = $true)]
+    [double]$Value,
+
+    [Parameter(Mandatory = $true)]
+    [ValidateSet('C', 'F')]
+    [string]$To
+)
+
+if ($To -eq 'F') {
+    if ($Value -lt -273.15) {
+        Write-Error "Temperature $Value C is below absolute zero (-273.15 C)."
+        exit 1
+    }
+    $result = $Value * 9 / 5 + 32
+}
+else {
+    if ($Value -lt -459.67) {
+        Write-Error "Temperature $Value F is below absolute zero (-459.67 F)."
+        exit 1
+    }
+    $result = ($Value - 32) * 5 / 9
+}
+
+$rounded = [Math]::Round($result, 2, [System.MidpointRounding]::AwayFromZero)
+if ($rounded -eq 0) {
+    $rounded = 0.0
+}
+
+Write-Output $rounded.ToString([System.Globalization.CultureInfo]::InvariantCulture)
+exit 0
diff --git a/projects/practice/product/test.ps1 b/projects/practice/product/test.ps1
new file mode 100644
index 0000000..17954d7
--- /dev/null
+++ b/projects/practice/product/test.ps1
@@ -0,0 +1,122 @@
+$ErrorActionPreference = 'Stop'
+
+$scriptPath = Join-Path $PSScriptRoot 'convert.ps1'
+$psExe = Join-Path $PSHOME 'powershell.exe'
+if (-not (Test-Path $psExe)) {
+    $psExe = 'powershell.exe'
+}
+
+function Invoke-Convert {
+    param(
+        [string]$Value,
+        [string]$To
+    )
+
+    $psi = New-Object System.Diagnostics.ProcessStartInfo
+    $psi.FileName = $psExe
+    $psi.Arguments = "-NoProfile -NonInteractive -ExecutionPolicy Bypass -File `"$scriptPath`" -Value $Value -To $To"
+    $psi.UseShellExecute = $false
+    $psi.RedirectStandardOutput = $true
+    $psi.RedirectStandardError = $true
+    $psi.CreateNoWindow = $true
+
+    $proc = New-Object System.Diagnostics.Process
+    $proc.StartInfo = $psi
+    [void]$proc.Start()
+
+    $stdoutTask = $proc.StandardOutput.ReadToEndAsync()
+    $stderrTask = $proc.StandardError.ReadToEndAsync()
+    $proc.WaitForExit()
+
+    $stdout = $stdoutTask.Result.Trim()
+    $stderr = $stderrTask.Result.Trim()
+    $exitCode = $proc.ExitCode
+    $proc.Dispose()
+
+    return [pscustomobject]@{
+        ExitCode = $exitCode
+        StdOut   = $stdout
+        StdErr   = $stderr
+    }
+}
+
+$cases = @(
+    @{ Name = '0 C to F';                   Value = '0';       To = 'F'; ExpectExit = 0; ExactExit = $true;  ExpectOut = '32';      ExpectErrMatch = '' }
+    @{ Name = '100 C to F';                 Value = '100';     To = 'F'; ExpectExit = 0; ExactExit = $true;  ExpectOut = '212';     ExpectErrMatch = '' }
+    @{ Name = '-40 C to F';                 Value = '-40';     To = 'F'; ExpectExit = 0; ExactExit = $true;  ExpectOut = '-40';     ExpectErrMatch = '' }
+    @{ Name = '-40 F to C';                 Value = '-40';     To = 'C'; ExpectExit = 0; ExactExit = $true;  ExpectOut = '-40';     ExpectErrMatch = '' }
+    @{ Name = '98.6 F to C';                Value = '98.6';    To = 'C'; ExpectExit = 0; ExactExit = $true;  ExpectOut = '37';      ExpectErrMatch = '' }
+    @{ Name = '36.6 C to F';                Value = '36.6';    To = 'F'; ExpectExit = 0; ExactExit = $true;  ExpectOut = '97.88';   ExpectErrMatch = '' }
+    @{ Name = 'Absolute zero C to F';       Value = '-273.15'; To = 'F'; ExpectExit = 0; ExactExit = $true;  ExpectOut = '-459.67'; ExpectErrMatch = '' }
+    @{ Name = 'Absolute zero F to C';       Value = '-459.67'; To = 'C'; ExpectExit = 0; ExactExit = $true;  ExpectOut = '-273.15'; ExpectErrMatch = '' }
+    @{ Name = 'Below absolute zero C to F'; Value = '-273.16'; To = 'F'; ExpectExit = 1; ExactExit = $true;  ExpectOut = '';        ExpectErrMatch = 'absolutezero' }
+    @{ Name = 'Below absolute zero F to C'; Value = '-459.68'; To = 'C'; ExpectExit = 1; ExactExit = $true;  ExpectOut = '';        ExpectErrMatch = 'absolutezero' }
+    @{ Name = 'Invalid -To value (K)';      Value = '0';       To = 'K'; ExpectExit = 1; ExactExit = $false; ExpectOut = '';        ExpectErrMatch = '' }
+)
+
+$failures = 0
+
+foreach ($case in $cases) {
+    $res = Invoke-Convert -Value $case.Value -To $case.To
+    $ok = $true
+    $reasons = @()
+    $errPreview = ($res.StdErr -replace '\r?\n', ' ').Trim()
+
+    if ($case.ExpectExit -eq 0) {
+        if ($res.ExitCode -ne 0) {
+            $ok = $false
+            $reasons += "expected exit 0, got $($res.ExitCode)"
+        }
+        if ($res.StdOut -cne $case.ExpectOut) {
+            $ok = $false
+            $reasons += "expected stdout '$($case.ExpectOut)', got '$($res.StdOut)'"
+        }
+        if ($res.StdErr -ne '') {
+            $ok = $false
+            $reasons += "expected empty stderr, got '$errPreview'"
+        }
+    }
+    else {
+        if ($case.ExactExit) {
+            if ($res.ExitCode -ne $case.ExpectExit) {
+                $ok = $false
+                $reasons += "expected exit $($case.ExpectExit), got $($res.ExitCode)"
+            }
+        }
+        else {
+            if ($res.ExitCode -eq 0) {
+                $ok = $false
+                $reasons += 'expected non-zero exit, got 0'
+            }
+        }
+        if ($res.StdOut -ne '') {
+            $ok = $false
+            $reasons += "expected empty stdout, got '$($res.StdOut)'"
+        }
+        if ($res.StdErr -eq '') {
+            $ok = $false
+            $reasons += 'expected error message on stderr, got empty'
+        }
+        elseif ($case.ExpectErrMatch -ne '') {
+            $stderrCompact = $res.StdErr -replace '\s+', ''
+            if ($stderrCompact -notmatch $case.ExpectErrMatch) {
+                $ok = $false
+                $reasons += "stderr did not match '$($case.ExpectErrMatch)': '$errPreview'"
+            }
+        }
+    }
+
+    if ($ok) {
+        Write-Output "PASS: $($case.Name)"
+    }
+    else {
+        $failures++
+        $detail = $reasons -join '; '
+        Write-Output "FAIL: $($case.Name) ($detail)"
+    }
+}
+
+if ($failures -gt 0) {
+    exit 1
+}
+exit 0
````

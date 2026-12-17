[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [double]$Value,

    [Parameter(Mandatory = $true)]
    [ValidateSet('C', 'F')]
    [string]$To
)

if ($To -eq 'F') {
    if ($Value -lt -273.15) {
        Write-Error "Temperature $Value C is below absolute zero (-273.15 C)."
        exit 1
    }
    $result = $Value * 9 / 5 + 32
}
else {
    if ($Value -lt -459.67) {
        Write-Error "Temperature $Value F is below absolute zero (-459.67 F)."
        exit 1
    }
    $result = ($Value - 32) * 5 / 9
}

$rounded = [Math]::Round($result, 2, [System.MidpointRounding]::AwayFromZero)
if ($rounded -eq 0) {
    $rounded = 0.0
}

Write-Output $rounded.ToString([System.Globalization.CultureInfo]::InvariantCulture)
exit 0

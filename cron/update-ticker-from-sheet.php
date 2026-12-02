<?php
// update-ticker-from-sheet.php
//
// Pulls the LAST row of the most recent "AG Daily Data Tracker" file in the
// "AG data tracker" Google Drive folder, and writes selected values into
// BOTH index1.html and outlook.html. Authenticates as a Google Service
// Account (JWT bearer flow, no external libraries required).

// ---------------------------------------------------------------------
// CONFIG — confirm these paths/IDs before running
// ---------------------------------------------------------------------
$credentialsPath = "/home/u2311-1fpz09duexex/www/argentinagateway.org/Cron/credentials/service-account.json";
$logFile          = __DIR__ . "/ticker-update.log";
$trackerFolderId  = "1SCjae16Mk00ibtRXx4JygCgclDKIeRB7"; // "AG data tracker" folder in Drive
$trackerNameMatch = "AG Daily Data Tracker"; // file name filter within that folder

// All files that get the same placeholder treatment on every run
$targetFiles = [
    "/home/u2311-1fpz09duexex/www/argentinagateway.org/public_html/index1.html",
    "/home/u2311-1fpz09duexex/www/argentinagateway.org/public_html/outlook.html",
];

// Column indices (0-based) in the tracker's header row -> ticker placeholder id
$cellMap = [
    'ag-fx-rate'    => 1,   // TC Mayorista A3500
    'ag-inflacion'  => 3,   // Inflación i.a. (%)
    'ag-reservas'   => 5,   // Reservas BCRA (USD M)
    'ag-ipc'        => 6,   // IPC INDEC mensual (%)
    'ag-embi'       => 7,   // Riesgo País EMBI (pb)
    'ag-pbi'        => 8,   // PBI real proyectado FMI (%)
    'ag-rigi-total' => 10,  // RIGI Total Inversión (USD M)
    'ag-sp-rating'  => 15,  // S&P TE 2026 (the gob.ar column is frequently empty)
    'ag-aiem'       => 17,  // AIEM Score
];

// ---------------------------------------------------------------------
function ticker_log($msg) {
    global $logFile;
    file_put_contents($logFile, "[" . date("Y-m-d H:i:s") . "] $msg\n", FILE_APPEND);
}

// Fatal — used only for steps that ALL target files depend on (auth, find
// file, export CSV, parse row). If any of these fail, nothing can proceed.
function fail($msg) {
    ticker_log("FAILED: $msg");
    exit(1);
}

// ---------------------------------------------------------------------
// 1. Authenticate as the Service Account (JWT bearer -> access token)
// ---------------------------------------------------------------------
function getGoogleAccessToken($credentialsPath) {
    if (!is_readable($credentialsPath)) {
        fail("credentials file not readable at $credentialsPath");
    }
    $creds = json_decode(file_get_contents($credentialsPath), true);
    if (!$creds || empty($creds['private_key']) || empty($creds['client_email'])) {
        fail("credentials file is not valid Service Account JSON");
    }

    $now = time();
    $header = ['alg' => 'RS256', 'typ' => 'JWT'];
    $claim = [
        'iss'   => $creds['client_email'],
        'scope' => 'https://www.googleapis.com/auth/drive.readonly',
        'aud'   => 'https://oauth2.googleapis.com/token',
        'exp'   => $now + 3600,
        'iat'   => $now,
    ];

    $b64 = fn($data) => rtrim(strtr(base64_encode(is_string($data) ? $data : json_encode($data)), '+/', '-_'), '=');
    $signInput = $b64($header) . '.' . $b64($claim);

    $signature = '';
    $ok = openssl_sign($signInput, $signature, $creds['private_key'], 'SHA256');
    if (!$ok) fail("could not sign JWT with Service Account private key");

    $jwt = $signInput . '.' . $b64($signature);

    $ch = curl_init('https://oauth2.googleapis.com/token');
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);
    curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query([
        'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        'assertion'  => $jwt,
    ]));
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    $data = json_decode($response, true);
    if ($httpCode !== 200 || empty($data['access_token'])) {
        fail("token exchange failed (HTTP $httpCode): " . substr($response, 0, 300));
    }
    return $data['access_token'];
}

// ---------------------------------------------------------------------
// 2. Find the most recently created matching file in the tracker folder
// ---------------------------------------------------------------------
function findLatestTrackerFile($accessToken, $folderId, $nameMatch) {
    $q = "'$folderId' in parents and name contains '" . addslashes($nameMatch) . "' "
       . "and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false";
    $url = "https://www.googleapis.com/drive/v3/files?"
         . http_build_query([
               'q'        => $q,
               'orderBy'  => 'createdTime desc',
               'pageSize' => 1,
               'fields'   => 'files(id,name,createdTime)',
           ]);

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ["Authorization: Bearer $accessToken"]);
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($httpCode !== 200) {
        fail("Drive files.list failed (HTTP $httpCode): " . substr($response, 0, 300));
    }
    $data = json_decode($response, true);
    if (empty($data['files'][0]['id'])) {
        fail("no file matching '$nameMatch' found in folder $folderId");
    }
    ticker_log("using tracker file: " . $data['files'][0]['name'] . " (" . $data['files'][0]['id'] . ")");
    return $data['files'][0]['id'];
}

// ---------------------------------------------------------------------
// 3. Export that file as CSV
// ---------------------------------------------------------------------
function exportFileAsCsv($accessToken, $fileId) {
    $url = "https://www.googleapis.com/drive/v3/files/$fileId/export?"
         . http_build_query(['mimeType' => 'text/csv']);

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ["Authorization: Bearer $accessToken"]);
    $csvData = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($httpCode !== 200 || $csvData === false) {
        fail("Drive export failed (HTTP $httpCode): " . substr((string)$csvData, 0, 300));
    }
    return $csvData;
}

// ---------------------------------------------------------------------
// 4. Parse CSV properly (stream-based, handles quoted commas/newlines
//    correctly — unlike a naive explode("\n") + str_getcsv approach)
//    and return the last non-empty row.
// ---------------------------------------------------------------------
function getLastCsvRow($csvData) {
    $tmp = fopen('php://temp', 'r+');
    fwrite($tmp, $csvData);
    rewind($tmp);

    $lastRow = null;
    $rowCount = 0;
    while (($row = fgetcsv($tmp)) !== false) {
        $rowCount++;
        if ($rowCount === 1) continue; // skip header row
        if (count(array_filter($row, fn($v) => $v !== null && $v !== '')) > 0) {
            $lastRow = $row;
        }
    }
    fclose($tmp);

    if ($lastRow === null) fail("CSV had no data rows after the header");
    return $lastRow;
}

// ---------------------------------------------------------------------
// 5. Apply the placeholder replacements to ONE target file.
//    Non-fatal: logs and returns false on failure so other target files
//    still get attempted this run.
// ---------------------------------------------------------------------
function updateTickerInFile($filePath, array $lastRow, array $cellMap) {
    if (!is_file($filePath) || !is_readable($filePath)) {
        ticker_log("FILE SKIPPED ($filePath): not found or not readable");
        return false;
    }
    $html = file_get_contents($filePath);
    if ($html === false) {
        ticker_log("FILE SKIPPED ($filePath): could not read");
        return false;
    }

    foreach ($cellMap as $id => $col) {
        if (!isset($lastRow[$col])) {
            ticker_log("WARNING ($filePath): column $col for '$id' not found in last row");
            continue;
        }
        $value = trim($lastRow[$col]);
        $valueEscaped = htmlspecialchars($value, ENT_QUOTES);
        $pattern = '/(<span id="' . preg_quote($id, '/') . '">)(.*?)(<\/span>)/s';
        $html = preg_replace($pattern, '${1}' . $valueEscaped . '${3}', $html);
    }

    if (!is_writable($filePath)) {
        ticker_log("FILE SKIPPED ($filePath): not writable by cron user");
        return false;
    }
    if (file_put_contents($filePath, $html) === false) {
        ticker_log("FILE FAILED ($filePath): could not write");
        return false;
    }

    ticker_log("FILE OK ($filePath): updated from row: " . implode(' | ', array_slice($lastRow, 0, 2)));
    return true;
}

// ---------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------
$accessToken = getGoogleAccessToken($credentialsPath);
$fileId      = findLatestTrackerFile($accessToken, $trackerFolderId, $trackerNameMatch);
$csvData     = exportFileAsCsv($accessToken, $fileId);
$lastRow     = getLastCsvRow($csvData);

$allOk = true;
foreach ($targetFiles as $targetFile) {
    $ok = updateTickerInFile($targetFile, $lastRow, $cellMap);
    $allOk = $allOk && $ok;
}

if (!$allOk) {
    ticker_log("FINISHED WITH ERRORS: see FILE SKIPPED/FAILED lines above");
    echo "Ticker finished with errors — check ticker-update.log\n";
    exit(1);
}

ticker_log("SUCCESS: all target files updated");
echo "Ticker updated successfully at " . date("Y-m-d H:i:s") . "\n";
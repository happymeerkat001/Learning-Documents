// Annotated Unified Texas Liens Scraper
// ICS labels (Connect, Memory, Listen, Run > Plan/Execute, Render) applied per
// "ICS Code Annotation and Understanding Guide" to help you learn the script.

// Connect > Import — bring in Node FS stream utilities and CSV helpers
import { createReadStream } from 'fs';
import { createObjectCsvWriter } from 'csv-writer';
import csv from 'csv-parser';
import { setTimeout } from 'timers/promises';
import { PublicSearchDriver } from './drivers/publicsearch.js';
import { TylerDriver } from './drivers/tyler.js';
import { OdysseyDriver } from './drivers/odyssey.js';
import { KofileDriver } from './drivers/kofile.js';
import { detectSystem } from './utils/systemDetector.js';

// Memory — Pre-compiled regex patterns for parseName (performance + clarity)
const RE_VS_SPLIT = /\s+(?:VS|V\.? )\s+/i;
const RE_ET_AL = /,?\s*ET AL.*$/i;
const RE_NOISE_LEGAL = /\b(DECEASED|ESTATE OF|EXECUTOR OF|EXECUTRIX|HEIR|HEIRS OF)\b/gi;
const RE_NOISE_ENTITIES = /\b(INDEPENDENT SCHOOL DISTRICT|SCHOOL DISTRICT|ISD|COUNTY SHERIFF|SHERIFF'?S DEED)\b/gi;
const RE_ALIAS = /,?\s*(AKA|DBA|FKA|A\/K\/A|D\/B\/A|F\/K\/A).*$/i;
const RE_TRUSTEE = /,?\s*AS TRUSTEE.*$/i;
const RE_BUSINESS_KEYWORDS = /\b(LLC|INC|CORP|CORPORATION|LP|LLP|LTD|CO|COMPANY|BANK|INVESTMENTS|PROPERTIES|ENTERPRISES|MINISTRIES)\b/i;
const RE_SUFFIX = /^(JR|SR|III|II|IV|V)$/i;
const RE_PARENTHETICAL = /\s*\([^)]*\)\s*/g;

// Connect > Driver registry — instantiate drivers that know how to query sites
// Memory — cache of drivers to reuse instances across rows
const drivers = {
  'publicsearch': new PublicSearchDriver(),
  'tyler': new TylerDriver(),
  'odyssey': new OdysseyDriver(),
  'kofile': new KofileDriver()
};

// Memory — convenience pre-computed entries and caches (micro-optimizations)
const DRIVER_ENTRIES = Object.entries(drivers);
const driverCache = new Map();

// Memory — global configuration constant
const RATE_LIMIT_MS = 2000;

// Memory — CSV header and mapping keys (used when writing output CSVs)
const CSV_HEADER = [ /* ... same as original header ... */
  { id: 'uid', title: 'uid' },
  { id: 'address', title: 'address' },
  { id: 'address_source', title: 'address_source' },
  { id: 'county', title: 'county' },
  { id: 'sale_date', title: 'sale_date' },
  { id: 'adjudged_value', title: 'adjudged_value' },
  { id: 'min_bid', title: 'min_bid' },
  { id: 'status', title: 'status' },
  { id: 'sale_type', title: 'sale_type' },
  { id: 'cause_number', title: 'cause_number' },
  { id: 'case_style', title: 'case_style' },
  { id: 'legal_description', title: 'legal_description' },
  { id: 'coordinates', title: 'coordinates' },
  { id: 'sale_notes', title: 'sale_notes' },
  { id: 'vacant_keyword', title: 'vacant_keyword' },
  { id: 'vacant_source', title: 'vacant_source' },
  { id: 'scrape_status', title: 'scrape_status' },
  { id: 'scrape_error', title: 'scrape_error' },
  { id: 'driver_used', title: 'driver_used' },
  { id: 'matched_variation', title: 'matched_variation' },
  { id: 'parsed_name', title: 'parsed_name' },
  { id: 'classification_status', title: 'classification_status' },
  { id: 'html_length', title: 'html_length' },
  { id: 'retry_count', title: 'retry_count' },
  { id: 'classification_indicators', title: 'classification_indicators' },
  { id: 'row1_grantor', title: 'row1_grantor' },
  { id: 'row1_grantee', title: 'row1_grantee' },
  { id: 'row1_docType', title: 'row1_docType' },
  { id: 'row1_recordedDate', title: 'row1_recordedDate' },
  { id: 'row1_docNumber', title: 'row1_docNumber' },
  { id: 'row1_bookVolumePage', title: 'row1_bookVolumePage' },
  { id: 'row1_legalDescription', title: 'row1_legalDescription' },
  { id: 'row1_references', title: 'row1_references' },
  { id: 'row2_grantor', title: 'row2_grantor' },
  { id: 'row2_grantee', title: 'row2_grantee' },
  { id: 'row2_docType', title: 'row2_docType' },
  { id: 'row2_recordedDate', title: 'row2_recordedDate' },
  { id: 'row2_docNumber', title: 'row2_docNumber' },
  { id: 'row2_bookVolumePage', title: 'row2_bookVolumePage' },
  { id: 'row2_legalDescription', title: 'row2_legalDescription' },
  { id: 'row2_references', title: 'row2_references' },
  { id: 'row3_grantor', title: 'row3_grantor' },
  { id: 'row3_grantee', title: 'row3_grantee' },
  { id: 'row3_docType', title: 'row3_docType' },
  { id: 'row3_recordedDate', title: 'row3_recordedDate' },
  { id: 'row3_docNumber', title: 'row3_docNumber' },
  { id: 'row3_bookVolumePage', title: 'row3_bookVolumePage' },
  { id: 'row3_legalDescription', title: 'row3_legalDescription' },
  { id: 'row3_references', title: 'row3_references' }
];

// Memory — pre-computed record field keys used to map driver output into CSV rows
const RECORD_FIELD_KEYS = [
  ['row1_grantor', 'row1_grantee', 'row1_docType', 'row1_recordedDate',
   'row1_docNumber', 'row1_bookVolumePage', 'row1_legalDescription', 'row1_references'],
  ['row2_grantor', 'row2_grantee', 'row2_docType', 'row2_recordedDate',
   'row2_docNumber', 'row2_bookVolumePage', 'row2_legalDescription', 'row2_references'],
  ['row3_grantor', 'row3_grantee', 'row3_docType', 'row3_recordedDate',
   'row3_docNumber', 'row3_bookVolumePage', 'row3_legalDescription', 'row3_references']
];

// Memory — source field names (maps to the driver output structure)
const RECORD_SOURCE_FIELDS = ['grantor', 'grantee', 'docType', 'recordedDate',
                               'docNumber', 'bookVolumePage', 'legalDescription', 'references'];

// === Helper Functions ===

// Run > Plan > Check — input existence; Run > Execute > Work — normalize unicode/spacing/punctuation
function normalizeCaseStyle(input) {
  if (!input) return '';
  return input
    .normalize('NFKC')                    // [Execute: Work] Unicode normalize
    .trim()                               // [Execute: Work] Trim whitespace
    .replace(/\s+/g, ' ')                 // [Execute: Work] Collapse internal whitespace
    .replace(/^[^\w"']+|[^\w"']+$/g, ''); // [Execute: Work] Remove stray punctuation
}

// Run > Plan > Check — ensure county exists; Run > Execute > Work — validate and normalize
function normalizeCounty(county) {
  if (!county) return { normalized: '', valid: false, reason: 'empty' };

  let normalized = county.trim().toUpperCase();

  // Run > Plan > Check — basic validation rules
  if (normalized.length < 5) return { normalized, valid: false, reason: 'too_short' };
  if (normalized === 'TX' || normalized === 'TEXAS') return { normalized, valid: false, reason: 'state_only' };

  // Run > Execute > Work — ensure a consistent " COUNTY" suffix for lookups
  if (!normalized.endsWith(' COUNTY')) {
    normalized = normalized + ' COUNTY';
  }

  return { normalized, valid: true, reason: null };
}

// Run > Execute > Work — driver-specific hook (identity now; extend to customize driver inputs)
function normalizeForDriver(name, driverType) {
  return name; // No driver-specific transforms yet
}

// Listen > IO — read rows from a CSV, optionally limiting number of rows for tests
async function readCSV(path, limit = null) {
  return new Promise((resolve, reject) => {
    const rows = [];
    createReadStream(path)
      .pipe(csv())
      .on('data', row => { if (!limit || rows.length < limit) rows.push(row); })
      .on('end', () => resolve(rows))
      .on('error', reject);
  });
}

// Run > Execute > Work — write results array to CSV with pre-defined header
async function writeCSV(data, path) {
  const csvWriter = createObjectCsvWriter({ path, header: CSV_HEADER });
  await csvWriter.writeRecords(data);
}

// Run > Plan > Check & Run > Execute > Work — parse court case style to extract defendant search variations
function parseName(rawCaseStyle, driverType = 'default') {
  const caseStyle = normalizeCaseStyle(rawCaseStyle);
  if (!caseStyle) return { original: rawCaseStyle || '', variations: [], reason: 'empty_input' };

  // Run > Execute > Work — split on VS to isolate the defendant portion
  const text = caseStyle;
  const parts = text.split(RE_VS_SPLIT);
  if (parts.length < 2) return { original: caseStyle, variations: [], reason: 'no_vs_separator' };

  let defendant = parts[1].trim();

  // Run > Execute > Work — strip common noise and suffixes
  defendant = defendant.replace(RE_ET_AL, '');
  defendant = defendant
    .replace(RE_NOISE_LEGAL, '')
    .replace(RE_NOISE_ENTITIES, '')
    .replace(RE_ALIAS, '')
    .replace(RE_TRUSTEE, '')
    .replace(RE_PARENTHETICAL, ' ')
    .normalize('NFKC')
    .replace(/\./g, '')
    .replace(/,/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!defendant) return { original: caseStyle, variations: [], reason: 'empty_defendant' };

  // Run > Plan > Check — if business keywords exist, treat as entity
  if (RE_BUSINESS_KEYWORDS.test(defendant)) {
    return { original: defendant, variations: [defendant] };
  }

  // Run > Execute > Work — split words and remove suffixes
  const words = defendant.split(/\s+/).filter(w => w && !RE_SUFFIX.test(w));

  if (words.length === 0) return { original: defendant, variations: [], reason: 'only_suffixes' };
  if (words.length === 1) return { original: defendant, variations: [words[0]] };

  // Run > Plan > Choose — detect special initial patterns (two initials + surname)
  if (words.length === 3 &&
      words[0].length === 1 &&
      words[1].length === 1 &&
      words[2].length > 1 &&
      /^[A-Z]+$/i.test(words[2])) {
    const lastName = words[2];
    const firstMiddle = `${words[0]} ${words[1]}`;
    const fullName = `${lastName} ${firstMiddle}`;
    return { original: defendant, variations: [fullName, lastName] };
  }

  // Run > Plan > Choose — typical case format assumed: LAST FIRST [MIDDLE]
  const lastName = words[0];
  const fullName = words.join(' ');

  const variations = [];

  switch (driverType) {
    case 'publicsearch':
    case 'kofile':
    case 'odyssey':
    default:
      // Run > Execute > Work — default try: full name then surname fallback
      variations.push(fullName);
      variations.push(lastName);
      break;
    case 'tyler':
      // Run > Execute > Work — Tyler expects LAST FIRST ordering
      const tylerLast = words[words.length - 1];
      const tylerFirst = words.slice(0, -1).join(' ');
      const tylerFormat = tylerFirst ? `${tylerLast} ${tylerFirst}` : tylerLast;
      variations.push(tylerFormat);
      if (words.length > 1) variations.push(tylerLast);
      break;
  }

  // Run > Execute > Work — allow drivers to tweak each variation
  const normalizedVariations = variations.map(v => normalizeForDriver(v, driverType));
  return { original: defendant, variations: normalizedVariations };
}

// Run > Plan > Check — find a driver for the county; Memory > Cache results
function findDriver(county) {
  if (driverCache.has(county)) return driverCache.get(county);
  for (const [name, driver] of DRIVER_ENTRIES) {
    if (driver.canHandle(county)) {
      const result = { name, driver };
      driverCache.set(county, result);
      return result;
    }
  }
  driverCache.set(county, null);
  return null;
}

// Run > Execute > Work — flatten driver search records into CSV-ready row
function enrichRow(row, records, metadata = {}) {
  const out = { ...row };

  // Add scrape metadata (Work)
  out.scrape_status = metadata.status || 'unknown';
  out.scrape_error = metadata.error || '';
  out.driver_used = metadata.driver || 'none';
  out.matched_variation = metadata.matchedVariation || '';
  out.parsed_name = metadata.parsedName || '';

  // Classification fields (Work)
  out.classification_status = metadata.classificationStatus || '';
  out.html_length = metadata.htmlLength || 0;
  out.retry_count = metadata.retryCount || 0;
  out.classification_indicators = metadata.classificationIndicators || '';

  // Flatten up to 3 records into pre-computed CSV fields (Flow + Work)
  for (let i = 0; i < 3; i++) {
    const rec = records[i] || {};
    const keys = RECORD_FIELD_KEYS[i];
    for (let j = 0; j < RECORD_SOURCE_FIELDS.length; j++) {
      out[keys[j]] = rec[RECORD_SOURCE_FIELDS[j]] || '';
    }
  }

  return out;
}

// === Main orchestrator ===
// Listen > IO — process input CSV rows and orchestrate driver searches; Render > Console — produce progress output
async function main() {
  const inputFile = process.env.INPUT_FILE || 'texas-future-sales.csv';
  const outputFile = process.env.OUTPUT_FILE || 'texas-sales-liens-unified.csv';
  const limit = parseInt(process.env.TEST_LIMIT || '0', 10) || null;

  console.log(`\n🚀 Unified Texas Liens Scraper`);
  console.log(`📂 Input: ${inputFile}`);
  console.log(`📝 Output: ${outputFile}`);
  console.log(`🔧 Drivers loaded: ${Object.keys(drivers).join(', ')}\n`);

  console.log(`Reading ${inputFile}...`);
  const rows = await readCSV(inputFile, limit);
  console.log(`Processing ${rows.length} rows\n`);

  const results = [];
  const stats = { total: 0, success: 0, noRecords: 0, failed: 0, parseFailed: 0, unsupported: 0, invalidCounty: 0, error: 0, skipped: 0, manual: 0 };
  const unsupportedCounties = new Set();
  const driverStats = {};
  const failedRows = [];
  const manualRows = [];
  const countyFailures = {};

  // Execute > Flow — iterate rows sequentially (rate-limited)
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    stats.total++;

    try {
      const rawCounty = row.county;

      // Plan > Check — validate county
      const countyInfo = normalizeCounty(rawCounty);
      if (!countyInfo.valid) {
        stats.invalidCounty++;
        const enriched = enrichRow(row, [], { status: 'invalid_county', error: `Invalid county: ${countyInfo.reason}`, driver: 'none' });
        results.push(enriched);
        failedRows.push(enriched);
        continue;
      }

      const county = countyInfo.normalized;

      // Plan > Choose — pick driver for county
      const driverInfo = findDriver(county);
      if (!driverInfo) {
        stats.unsupported++;
        unsupportedCounties.add(county);
        const enriched = enrichRow(row, [], { status: 'unsupported_no_driver', error: 'No driver for county', driver: 'none' });
        results.push(enriched);
        failedRows.push(enriched);
        continue;
      }

      const { name: driverName, driver } = driverInfo;

      // Plan > Check — route Odyssey to manual queue due to CAPTCHA
      if (driverName === 'odyssey') {
        stats.manual++;
        const nameObj = parseName(row.case_style, driverName);
        const enriched = enrichRow(row, [], {
          status: 'blocked:captcha',
          error: 'Dallas County requires manual CAPTCHA - routed to manual queue',
          driver: driverName,
          parsedName: nameObj.original || row.case_style || '',
          classificationStatus: 'blocked:captcha',
          classificationIndicators: 'captcha_required'
        });
        results.push(enriched);
        manualRows.push(enriched);
        continue;
      }

      // Plan > Check — skip counties that have repeated failures
      if (countyFailures[county] >= 3) {
        stats.skipped++;
        const enriched = enrichRow(row, [], { status: 'skipped_county', error: 'auto-skip: first 3 attempts failed', driver: driverName });
        results.push(enriched);
        failedRows.push(enriched);
        continue;
      }

      // Track driver usage (Work)
      driverStats[driverName] = (driverStats[driverName] || 0) + 1;

      const nameObj = parseName(row.case_style, driverName);

      // Plan > Check — ensure we have search variations
      if (!nameObj.variations.length) {
        stats.parseFailed++;
        const enriched = enrichRow(row, [], { status: 'parse_failed', error: `parse_failed: ${nameObj.reason}`, driver: driverName, parsedName: nameObj.original || row.case_style || '' });
        results.push(enriched);
        failedRows.push(enriched);
        continue;
      }

      // Execute > Flow — try each variation and implement retry/backoff
      let records = [];
      let searchError = null;
      let matchedVariation = '';
      let classification = null;
      let htmlLength = 0;
      let indicators = [];
      let retryCount = 0;

      for (let v = 0; v < nameObj.variations.length && records.length === 0; v++) {
        for (let attempt = 1; attempt <= 3; attempt++) {
          retryCount++;
          try {
            const result = await driver.search(county, nameObj.variations[v]);

            if (result && typeof result === 'object' && !Array.isArray(result)) {
              records = result.records || [];
              classification = result.classification || null;
              htmlLength = result.htmlLength || 0;
              indicators = result.indicators || [];
            } else {
              records = result || [];
            }

            if (records.length > 0) {
              matchedVariation = nameObj.variations[v];
              break;
            }

            if (classification === 'no_results:confirmed') break;
          } catch (e) {
            searchError = e.message;
            if (attempt < 3) await setTimeout(Math.pow(2, attempt) * 1000);
          }
        }
      }

      // Execute > Flow — fallback swapped-name attempt for two-word names
      if (records.length === 0 && !searchError && classification !== 'no_results:confirmed') {
        const nameWords = nameObj.original.split(/\s+/).filter(w => w);
        if (nameWords.length === 2) {
          const swappedName = `${nameWords[1]} ${nameWords[0]}`;
          retryCount++;
          try {
            const result = await driver.search(county, swappedName);
            if (result && typeof result === 'object' && !Array.isArray(result)) {
              records = result.records || [];
              classification = result.classification || classification;
              htmlLength = result.htmlLength || htmlLength;
              indicators = result.indicators || indicators;
            } else {
              records = result || [];
            }
            if (records.length > 0) matchedVariation = swappedName + ' (swapped)';
          } catch (e) {}
        }
      }

      // Plan > Choose — determine final row status from search outcome
      let status;
      if (records.length > 0) { status = 'success'; stats.success++; }
      else if (searchError) { status = 'failed'; stats.failed++; }
      else { status = 'no_records'; stats.noRecords++; }

      // Run > Execute > Flow — update consecutive failure counters per county
      if (status === 'success') countyFailures[county] = 0;
      else countyFailures[county] = (countyFailures[county] || 0) + 1;

      const enriched = enrichRow(row, records, { status, error: searchError || '', driver: driverName, matchedVariation, parsedName: nameObj.original, classificationStatus: classification || '', htmlLength: htmlLength || 0, retryCount, classificationIndicators: indicators.join(',') });
      results.push(enriched);
      if (status !== 'success') failedRows.push(enriched);

    } catch (e) {
      stats.error++;
      const enriched = enrichRow(row, [], { status: 'error', error: `Unhandled: ${e.message}`, driver: 'unknown' });
      results.push(enriched);
      failedRows.push(enriched);
    }

    // Flow — rate-limit between rows to avoid hammering sites
    await setTimeout(RATE_LIMIT_MS);
  }

  // Cleanup drivers (Flow)
  for (const driver of Object.values(drivers)) await driver.cleanup();

  // Output (Work + Render)
  await writeCSV(results, outputFile);
  const failedFile = outputFile.replace(/\.csv$/, '-failed.csv');
  if (failedRows.length > 0) await writeCSV(failedRows, failedFile);
  const manualFile = outputFile.replace(/\.csv$/, '-manual.csv');
  if (manualRows.length > 0) await writeCSV(manualRows, manualFile);

  // Render — summary to console
  console.log(`\n${'='.repeat(60)}`);
  console.log(`📊 RESULTS SUMMARY`);
  console.log(`${'='.repeat(60)}`);
  console.log(`\n📁 Output Files:`);
  console.log(`   Main:   ${outputFile} (${results.length} rows)`);
  if (failedRows.length > 0) console.log(`   Failed: ${failedFile} (${failedRows.length} rows)`);
  if (manualRows.length > 0) console.log(`   Manual: ${manualFile} (${manualRows.length} rows - CAPTCHA required)`);

  console.log(`\n📈 Status Breakdown:`);
  console.log(`   ✓ Success:      ${stats.success.toString().padStart(4)} (% of total)`);
  console.log(`${'='.repeat(60)}\n`);
}

// Listen > Entry — run main and ensure drivers are cleaned up on uncaught errors
main().catch(async (err) => {
  console.error(err);
  for (const driver of Object.values(drivers)) await driver.cleanup();
  process.exit(1);
});

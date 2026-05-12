// ── Prescription Text Parser ──────────────────────────────────────────────────
// Extracts medicine name, dosage, frequency, and duration from raw OCR text.

export interface ParsedMedicine {
  name: string;
  dosage: string;
  frequency: string;
  frequencyValue: string; // maps to backend enum
  duration: string;
  form: string;
  notes?: string;         // from AI OCR response
}

// ── Medicine form prefixes ────────────────────────────────────────────────────
const FORM_PREFIXES: { prefix: RegExp; form: string }[] = [
  { prefix: /\b(tab\.?|tablet)\b/i, form: 'tablet' },
  { prefix: /\b(cap\.?|capsule)\b/i, form: 'capsule' },
  { prefix: /\b(syp\.?|syr\.?|syrup)\b/i, form: 'syrup' },
  { prefix: /\b(inj\.?|injection)\b/i, form: 'injection' },
  { prefix: /\b(drops?|gtt\.?)\b/i, form: 'drops' },
];

// ── Frequency maps ────────────────────────────────────────────────────────────
const FREQUENCY_MAP: { pattern: RegExp; label: string; value: string }[] = [
  { pattern: /\b(1-?0-?1|bd|b\.d|twice\s+daily|twice\s+a\s+day|two\s+times)\b/i, label: '2× Daily', value: 'twice_daily' },
  { pattern: /\b(1-?1-?1|tds|t\.d\.s|tid|t\.i\.d|thrice\s+daily|three\s+times)\b/i, label: '3× Daily', value: 'thrice_daily' },
  { pattern: /\b(od|o\.d|qd|once\s+daily|once\s+a\s+day|1-?0-?0|0-?0-?1)\b/i, label: '1× Daily', value: 'once_daily' },
  { pattern: /\b(weekly|once\s+a\s+week|qw)\b/i, label: 'Weekly', value: 'weekly' },
  { pattern: /\b(sos|prn|as\s+needed|when\s+required)\b/i, label: 'As Needed', value: 'as_needed' },
];

// ── Dosage patterns ───────────────────────────────────────────────────────────
const DOSAGE_PATTERN = /\b(\d+(?:\.\d+)?)\s*(mg|mcg|ml|g|iu|units?|%)\b/i;

// ── Duration patterns ─────────────────────────────────────────────────────────
const DURATION_PATTERN = /\b(?:for\s+)?(\d+)\s*(days?|weeks?|months?)\b/i;

// ── Parse a single line ───────────────────────────────────────────────────────
const parseLine = (line: string): ParsedMedicine | null => {
  const trimmed = line.trim();
  if (trimmed.length < 3) return null;

  // Detect form
  let form = 'tablet';
  let formMatched = false;
  let workingLine = trimmed;
  for (const { prefix, form: f } of FORM_PREFIXES) {
    if (prefix.test(workingLine)) {
      form = f;
      formMatched = true;
      workingLine = workingLine.replace(prefix, '').trim();
      break;
    }
  }

  // Extract dosage
  const dosageMatch = workingLine.match(DOSAGE_PATTERN);
  const dosage = dosageMatch ? `${dosageMatch[1]}${dosageMatch[2].toLowerCase()}` : '';
  if (dosage) workingLine = workingLine.replace(DOSAGE_PATTERN, '').trim();

  // Extract frequency
  let frequency = 'Once Daily';
  let frequencyValue = 'once_daily';
  let freqMatched = false;
  for (const { pattern, label, value } of FREQUENCY_MAP) {
    if (pattern.test(workingLine)) {
      frequency = label;
      frequencyValue = value;
      freqMatched = true;
      workingLine = workingLine.replace(pattern, '').trim();
      break;
    }
  }

  // Extract duration
  const durationMatch = workingLine.match(DURATION_PATTERN);
  const duration = durationMatch ? `${durationMatch[1]} ${durationMatch[2]}` : '';
  if (duration) workingLine = workingLine.replace(DURATION_PATTERN, '').trim();

  // Strict check: if no medical indicators were found, this is probably just random text (e.g. "Take rest")
  if (!formMatched && !dosage && !freqMatched && !duration) {
    return null;
  }

  // Clean up name: remove punctuation, dashes, extra spaces
  const name = workingLine
    .replace(/^[-–x×*•·]+|[-–x×*•·]+$/g, '')  // leading/trailing dashes
    .replace(/\s{2,}/g, ' ')                     // multiple spaces
    .replace(/[^a-zA-Z0-9\s\-/().]/g, '')        // special chars
    .trim();

  if (name.length < 2) return null;

  return {
    name: name.charAt(0).toUpperCase() + name.slice(1),
    dosage,
    frequency,
    frequencyValue,
    duration,
    form,
  };
};

// ── Main parser: splits text into lines and parses each ──────────────────────
export const parsePrescriptionText = (rawText: string): ParsedMedicine[] => {
  const lines = rawText
    .split(/[\n\r]+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const results: ParsedMedicine[] = [];

  for (const line of lines) {
    // Skip header/footer lines (doctor name, date, clinic, etc.)
    if (/^(dr\.?|date|patient|rx|℞|name|age|sex|clinic|hospital|phone|address)/i.test(line)) {
      continue;
    }
    // Skip lines that are mostly numbers (page numbers, etc.)
    if (/^\d+$/.test(line)) continue;

    const parsed = parseLine(line);
    if (parsed) results.push(parsed);
  }

  // Deduplicate by name
  const seen = new Set<string>();
  return results.filter((m) => {
    const key = m.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

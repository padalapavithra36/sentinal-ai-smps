/**
 * Universal Dataset Parser for Sentinel Phishing & BEC Detection
 * Supports:
 * - CSV (Comma-separated values, RFC 4180 compliant with quoted strings)
 * - TSV (Tab-separated values)
 * - Semicolon & Pipe delimited datasets (.dat, .txt)
 * - JSON (Arrays of objects, nested container objects { data: [...] }, key-value maps)
 * - JSONL / NDJSON (Newline Delimited JSON, standard in Kaggle/HuggingFace)
 * - EML / MBOX / Raw RFC-822 email files
 * - Plaintext line/block datasets
 */

export interface ParsedRecord {
  id: string;
  sender: string;
  subject: string;
  text: string;
  label?: 0 | 1; // 1 = Phishing/Threat, 0 = Legitimate
  category?: string;
  metadata?: Record<string, any>;
}

export interface ParsedDatasetResult {
  success: boolean;
  records: ParsedRecord[];
  format: string;
  delimiter?: string;
  totalParsed: number;
  fileName?: string;
  warning?: string;
}

// Synonyms for standard email/dataset columns
const TEXT_KEYS = [
  'text', 'body', 'message', 'content', 'email', 'email_text', 'email_body',
  'raw_text', 'clean_text', 'payload', 'sms', 'mail', 'description',
  'sentence', 'document', 'snippet', 'data', 'prompt', 'input'
];

const SUBJECT_KEYS = [
  'subject', 'title', 'header', 'email_subject', 'topic', 'sub',
  'headline', 'summary', 'header_subject'
];

const SENDER_KEYS = [
  'sender', 'from', 'email_from', 'sender_email', 'source', 'author',
  'origin', 'user', 'from_address', 'return_path', 'sender_address', 'from_header'
];

const LABEL_KEYS = [
  'label', 'class', 'target', 'is_phishing', 'is_spam', 'spam',
  'prediction', 'ground_truth', 'category_label', 'status'
];

const CATEGORY_KEYS = [
  'category', 'type', 'phishing_type', 'attack_type', 'threat', 'classification'
];

/**
 * Robust RFC 4180 delimited text parser (CSV / TSV / Semicolon / Pipe)
 * Handles quoted cells with delimiters and newlines inside.
 */
function parseDelimited(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let insideQuote = false;

  const len = text.length;
  for (let i = 0; i < len; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (insideQuote && nextChar === '"') {
        // Escaped quote: "" -> "
        currentCell += '"';
        i++; // skip next quote
      } else {
        // Toggle quote state
        insideQuote = !insideQuote;
      }
    } else if (char === delimiter && !insideQuote) {
      currentRow.push(currentCell.trim());
      currentCell = '';
    } else if ((char === '\r' || char === '\n') && !insideQuote) {
      if (char === '\r' && nextChar === '\n') {
        i++; // skip LF after CR
      }
      currentRow.push(currentCell.trim());
      currentCell = '';

      // Ignore completely empty rows
      if (currentRow.some(cell => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
    } else {
      currentCell += char;
    }
  }

  // Push final cell/row if pending
  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some(cell => cell.length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

/**
 * Automatically inspects the first few lines to detect delimiter
 */
function detectDelimiter(text: string): { delimiter: string; label: string } {
  const sample = text.slice(0, 5000);
  const lines = sample.split(/\r?\n/).filter(l => l.trim().length > 0).slice(0, 5);
  if (lines.length === 0) return { delimiter: ',', label: 'CSV (Comma)' };

  const delimiters = [
    { delimiter: '\t', label: 'TSV (Tab-separated)' },
    { delimiter: ',', label: 'CSV (Comma-separated)' },
    { delimiter: ';', label: 'Semicolon-delimited' },
    { delimiter: '|', label: 'Pipe-delimited' }
  ];

  let bestDelim = delimiters[1]; // default comma
  let maxScore = -1;

  for (const item of delimiters) {
    const counts = lines.map(line => {
      let count = 0;
      let inQuote = false;
      for (let i = 0; i < line.length; i++) {
        if (line[i] === '"') inQuote = !inQuote;
        else if (line[i] === item.delimiter && !inQuote) count++;
      }
      return count;
    });

    const minCount = Math.min(...counts);
    const maxCount = Math.max(...counts);

    // If every row has at least 1 delimiter and variation is small
    if (minCount > 0 && (maxCount - minCount) <= 2) {
      const score = minCount * 10 - (maxCount - minCount);
      if (score > maxScore) {
        maxScore = score;
        bestDelim = item;
      }
    }
  }

  return bestDelim;
}

/**
 * Extract label value (0 = Legitimate, 1 = Phishing)
 */
function extractLabel(raw: any): 0 | 1 {
  if (raw === undefined || raw === null) return 1;
  const s = String(raw).trim().toLowerCase();
  if (s === '1' || s === 'true' || s === 'phishing' || s === 'spam' || s === 'bec' || s === 'malicious' || s === 'fraud' || s === 'yes') {
    return 1;
  }
  if (s === '0' || s === 'false' || s === 'legitimate' || s === 'ham' || s === 'benign' || s === 'safe' || s === 'no' || s === 'normal') {
    return 0;
  }
  return 1; // Default treat as target email
}

/**
 * Parses Python dataset (.py files, Python lists of dicts, or script files)
 */
function parsePythonDataset(text: string, fileName: string): ParsedRecord[] | null {
  const isPy =
    fileName.toLowerCase().endsWith('.py') ||
    text.includes('import pandas') ||
    text.includes('SENTINEL_DATASET') ||
    /(\w+)\s*=\s*\[\s*\{/m.test(text) ||
    text.includes('load_sentinel_dataframe');

  if (!isPy) return null;

  // Try extracting the Python list of dicts: [ { ... }, { ... } ]
  const listMatch = text.match(/\[\s*\{[\s\S]*\}\s*\]/);
  if (listMatch) {
    let cleanJson = listMatch[0]
      .replace(/:\s*True\b/g, ': true')
      .replace(/:\s*False\b/g, ': false')
      .replace(/:\s*None\b/g, ': null')
      .replace(/#.*$/gm, '')
      .replace(/'([a-zA-Z0-9_]+)'\s*:/g, '"$1":')
      .replace(/:\s*'((?:\\'|[^'])*)'/g, (_, val) => `: "${val.replace(/"/g, '\\"')}"`);

    try {
      const parsed = JSON.parse(cleanJson);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
          .map((item, idx) => ({
            id: item.id || `py-${idx + 1}`,
            sender: item.sender || 'python-dataset@corpus.org',
            subject: item.subject || `Python Email #${idx + 1}`,
            text: item.text || item.body || item.content || '',
            label: item.label !== undefined ? extractLabel(item.label) : 1,
            category: item.category || 'Python ML Corpus'
          }))
          .filter((r) => r.text.length > 0);
      }
    } catch {
      // Continue to regex fallback
    }
  }

  // Regex fallback for individual Python dicts
  const dictMatches = text.match(/\{[^{}]*(?:sender|subject|text|body|label)[^{}]*\}/gi);
  if (dictMatches && dictMatches.length > 0) {
    const records: ParsedRecord[] = [];
    dictMatches.forEach((dictStr, idx) => {
      const textMatch = dictStr.match(/(?:['"](?:text|body|content|message)['"]\s*:\s*['"])([\s\S]*?)(?:['"]\s*[,}])/i);
      const subjectMatch = dictStr.match(/(?:['"](?:subject|title)['"]\s*:\s*['"])([\s\S]*?)(?:['"]\s*[,}])/i);
      const senderMatch = dictStr.match(/(?:['"](?:sender|from)['"]\s*:\s*['"])([\s\S]*?)(?:['"]\s*[,}])/i);
      const labelMatch = dictStr.match(/(?:['"](?:label|target|class)['"]\s*:\s*)(\d+|['"][^'"]+['"]|True|False)/i);
      const catMatch = dictStr.match(/(?:['"](?:category|type)['"]\s*:\s*['"])([\s\S]*?)(?:['"]\s*[,}])/i);

      const bodyText = textMatch ? textMatch[1] : '';
      if (bodyText) {
        records.push({
          id: `py-parsed-${idx + 1}`,
          sender: senderMatch ? senderMatch[1] : 'python-dataset@corpus.org',
          subject: subjectMatch ? subjectMatch[1] : `Python Record #${idx + 1}`,
          text: bodyText,
          label: labelMatch ? extractLabel(labelMatch[1]) : 1,
          category: catMatch ? catMatch[1] : 'Python Dataset Entry'
        });
      }
    });
    if (records.length > 0) return records;
  }

  return null;
}

/**
 * Universal Parser Function
 */
export function parseDatasetFile(fileContent: string, fileName: string = 'dataset'): ParsedDatasetResult {
  const trimmed = fileContent.trim();
  if (!trimmed) {
    return {
      success: false,
      records: [],
      format: 'Empty File',
      totalParsed: 0,
      fileName,
      warning: 'The uploaded file is empty.'
    };
  }

  // 0. Try parsing as Python Dataset (.py script or Python list of dicts)
  const pyRecords = parsePythonDataset(trimmed, fileName);
  if (pyRecords && pyRecords.length > 0) {
    return {
      success: true,
      records: pyRecords,
      format: 'Python Dataset (.py)',
      totalParsed: pyRecords.length,
      fileName
    };
  }

  // 1. Try parsing as JSON (Array or Wrapped Object)
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsedJson = JSON.parse(trimmed);
      let itemsArray: any[] = [];

      if (Array.isArray(parsedJson)) {
        itemsArray = parsedJson;
      } else if (typeof parsedJson === 'object' && parsedJson !== null) {
        // Look for common array wrapper keys: data, emails, records, items, rows, dataset
        const arrayKey = Object.keys(parsedJson).find(k => Array.isArray(parsedJson[k]));
        if (arrayKey) {
          itemsArray = parsedJson[arrayKey];
        } else {
          // Check if it's a dictionary of records { "id1": {...}, "id2": {...} }
          const values = Object.values(parsedJson);
          if (values.length > 0 && typeof values[0] === 'object') {
            itemsArray = values;
          }
        }
      }

      if (itemsArray.length > 0) {
        const records: ParsedRecord[] = [];
        itemsArray.forEach((item, idx) => {
          if (!item) return;
          const id = item.id || `record-${idx + 1}`;

          // Find text
          let text = '';
          for (const k of TEXT_KEYS) {
            if (item[k] !== undefined && typeof item[k] === 'string' && item[k].trim().length > 0) {
              text = item[k];
              break;
            }
          }
          if (!text && typeof item === 'string') text = item;

          // Find subject
          let subject = '';
          for (const k of SUBJECT_KEYS) {
            if (item[k] !== undefined && typeof item[k] === 'string') {
              subject = item[k];
              break;
            }
          }
          if (!subject) subject = `Dataset Sample #${idx + 1}`;

          // Find sender
          let sender = '';
          for (const k of SENDER_KEYS) {
            if (item[k] !== undefined && typeof item[k] === 'string') {
              sender = item[k];
              break;
            }
          }
          if (!sender) sender = 'external-dataset@benchmark.org';

          // Find label & category
          let label: 0 | 1 | undefined;
          for (const k of LABEL_KEYS) {
            if (item[k] !== undefined) {
              label = extractLabel(item[k]);
              break;
            }
          }

          let category = '';
          for (const k of CATEGORY_KEYS) {
            if (item[k] !== undefined && typeof item[k] === 'string') {
              category = item[k];
              break;
            }
          }

          if (text) {
            records.push({
              id: String(id),
              sender,
              subject,
              text,
              label,
              category: category || (label === 1 ? 'Phishing Attack' : 'Legitimate Comm'),
              metadata: typeof item === 'object' ? item : undefined
            });
          }
        });

        if (records.length > 0) {
          return {
            success: true,
            records,
            format: 'JSON Structure',
            totalParsed: records.length,
            fileName
          };
        }
      }
    } catch {
      // Not a single valid JSON document; proceed to JSONL or delimited checks
    }
  }

  // 2. Try parsing as JSONL / NDJSON (Newline Delimited JSON)
  const lines = trimmed.split(/\r?\n/).filter(l => l.trim().length > 0);
  let jsonlCount = 0;
  const jsonlRecords: ParsedRecord[] = [];

  for (let i = 0; i < Math.min(lines.length, 30); i++) {
    const l = lines[i].trim();
    if (l.startsWith('{') && l.endsWith('}')) {
      try {
        JSON.parse(l);
        jsonlCount++;
      } catch {
        // ignore
      }
    }
  }

  // If at least 60% of test lines parsed as JSON objects, process as JSONL
  if (jsonlCount >= Math.min(lines.length, 5) * 0.6) {
    lines.forEach((line, idx) => {
      try {
        const item = JSON.parse(line.trim());
        const id = item.id || `jsonl-${idx + 1}`;

        let text = '';
        for (const k of TEXT_KEYS) {
          if (item[k] !== undefined && typeof item[k] === 'string') {
            text = item[k];
            break;
          }
        }

        let subject = '';
        for (const k of SUBJECT_KEYS) {
          if (item[k] !== undefined && typeof item[k] === 'string') {
            subject = item[k];
            break;
          }
        }
        if (!subject) subject = `JSONL Record #${idx + 1}`;

        let sender = '';
        for (const k of SENDER_KEYS) {
          if (item[k] !== undefined && typeof item[k] === 'string') {
            sender = item[k];
            break;
          }
        }
        if (!sender) sender = 'dataset-feed@threat-intel.net';

        let label: 0 | 1 | undefined;
        for (const k of LABEL_KEYS) {
          if (item[k] !== undefined) {
            label = extractLabel(item[k]);
            break;
          }
        }

        let category = '';
        for (const k of CATEGORY_KEYS) {
          if (item[k] !== undefined && typeof item[k] === 'string') {
            category = item[k];
            break;
          }
        }

        if (text) {
          jsonlRecords.push({
            id: String(id),
            sender,
            subject,
            text,
            label,
            category: category || (label === 1 ? 'Threat Feed Item' : 'Legitimate Comm'),
            metadata: item
          });
        }
      } catch {
        // skip malformed line
      }
    });

    if (jsonlRecords.length > 0) {
      return {
        success: true,
        records: jsonlRecords,
        format: 'JSONL (Newline Delimited)',
        totalParsed: jsonlRecords.length,
        fileName
      };
    }
  }

  // 3. Check for EML / RFC 822 format (e.g. From:, Subject:, Date:)
  if (
    /^(From:|Subject:|Date:|To:|Return-Path:|Message-ID:|Received:)/im.test(trimmed) ||
    fileName.toLowerCase().endsWith('.eml') ||
    fileName.toLowerCase().endsWith('.msg')
  ) {
    const emlRecords = parseEmlContent(trimmed, fileName);
    if (emlRecords.length > 0) {
      return {
        success: true,
        records: emlRecords,
        format: 'EML / RFC-822 Email',
        totalParsed: emlRecords.length,
        fileName
      };
    }
  }

  // 4. Delimited Text Parser (CSV, TSV, Semicolon, Pipe)
  const { delimiter, label: delimLabel } = detectDelimiter(trimmed);
  const tableRows = parseDelimited(trimmed, delimiter);

  if (tableRows.length > 1) {
    const rawHeaders = tableRows[0].map(h => h.toLowerCase().replace(/[^a-z0-9_]/g, ''));

    // Match column indexes
    let textIdx = rawHeaders.findIndex(h => TEXT_KEYS.includes(h));
    let subjectIdx = rawHeaders.findIndex(h => SUBJECT_KEYS.includes(h));
    let senderIdx = rawHeaders.findIndex(h => SENDER_KEYS.includes(h));
    let labelIdx = rawHeaders.findIndex(h => LABEL_KEYS.includes(h));
    let catIdx = rawHeaders.findIndex(h => CATEGORY_KEYS.includes(h));

    const isHeaderRow = textIdx !== -1 || subjectIdx !== -1 || senderIdx !== -1 || labelIdx !== -1;
    const startIndex = isHeaderRow ? 1 : 0;

    // Fallback heuristic if no header row found
    if (!isHeaderRow && tableRows[0].length > 1) {
      // Find which column has longest average length (usually email body text)
      let maxAvgLen = 0;
      let bodyCol = 0;
      for (let col = 0; col < tableRows[0].length; col++) {
        const avg = tableRows.slice(0, 10).reduce((acc, r) => acc + (r[col]?.length || 0), 0) / 10;
        if (avg > maxAvgLen) {
          maxAvgLen = avg;
          bodyCol = col;
        }
      }
      textIdx = bodyCol;

      // Find sender column (look for '@')
      senderIdx = tableRows[0].findIndex((_, col) =>
        tableRows.slice(0, 10).some(r => r[col] && r[col].includes('@'))
      );

      // Subject can be shortest non-sender column
      subjectIdx = tableRows[0].findIndex((_, col) => col !== textIdx && col !== senderIdx);
    }

    const records: ParsedRecord[] = [];
    for (let i = startIndex; i < tableRows.length; i++) {
      const row = tableRows[i];
      const text = textIdx !== -1 && row[textIdx] ? row[textIdx] : (row.length === 1 ? row[0] : row.join(' '));
      if (!text || text.trim().length === 0) continue;

      const sender = senderIdx !== -1 && row[senderIdx] ? row[senderIdx] : 'analyst-dataset@enterprise.corp';
      const subject = subjectIdx !== -1 && row[subjectIdx] ? row[subjectIdx] : `Dataset Row #${i + 1}`;
      const rawLabel = labelIdx !== -1 ? row[labelIdx] : undefined;
      const label = rawLabel !== undefined ? extractLabel(rawLabel) : undefined;
      const category = catIdx !== -1 && row[catIdx] ? row[catIdx] : (label === 1 ? 'Phishing' : 'Legitimate');

      records.push({
        id: `batch-${records.length + 1}`,
        sender,
        subject,
        text,
        label,
        category
      });
    }

    if (records.length > 0) {
      return {
        success: true,
        records,
        format: delimLabel,
        delimiter,
        totalParsed: records.length,
        fileName
      };
    }
  }

  // 5. Fallback: Plaintext line-by-line or paragraph-by-paragraph
  // Check if content has paragraphs separated by blank lines
  const paragraphs = trimmed.split(/\r?\n\s*\r?\n/).filter(p => p.trim().length > 0);
  const fallbackRecords: ParsedRecord[] = [];

  if (paragraphs.length > 1) {
    paragraphs.forEach((p, idx) => {
      fallbackRecords.push({
        id: `entry-${idx + 1}`,
        sender: 'corpus-source@archive.org',
        subject: `Message Record #${idx + 1}`,
        text: p.trim(),
        label: 1,
        category: 'Unclassified Dataset Entry'
      });
    });
  } else {
    // Single message or line feed
    lines.forEach((l, idx) => {
      if (l.trim().length > 0) {
        fallbackRecords.push({
          id: `line-${idx + 1}`,
          sender: 'feed@threat-intel.org',
          subject: `Data Entry #${idx + 1}`,
          text: l.trim(),
          label: 1,
          category: 'Dataset Text Entry'
        });
      }
    });
  }

  return {
    success: fallbackRecords.length > 0,
    records: fallbackRecords,
    format: 'Plaintext Feed',
    totalParsed: fallbackRecords.length,
    fileName,
    warning: fallbackRecords.length === 0 ? 'Could not extract valid records from file.' : undefined
  };
}

/**
 * Parses single or multi-email EML / RFC 822 format
 */
function parseEmlContent(content: string, fileName: string): ParsedRecord[] {
  // Check for MBOX-style multiple emails ("From ")
  const messages = content.split(/\n(?=From \S+)/g);
  const records: ParsedRecord[] = [];

  messages.forEach((msg, idx) => {
    const headerBodySplit = msg.split(/\r?\n\r?\n/);
    const headerSection = headerBodySplit[0] || '';
    const bodySection = headerBodySplit.slice(1).join('\n\n').trim();

    // Extract headers
    const fromMatch = headerSection.match(/^From:\s*(.+)$/im);
    const subjectMatch = headerSection.match(/^Subject:\s*(.+)$/im);

    const sender = fromMatch ? fromMatch[1].trim() : 'eml-origin@archive.net';
    const subject = subjectMatch ? subjectMatch[1].trim() : `EML Message #${idx + 1} (${fileName})`;
    const text = bodySection || headerSection;

    if (text.trim().length > 0) {
      records.push({
        id: `eml-${idx + 1}`,
        sender,
        subject,
        text,
        label: 1,
        category: 'RFC-822 Ingest'
      });
    }
  });

  return records;
}

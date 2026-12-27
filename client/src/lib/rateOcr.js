function normalizeDigits(text) {
  return String(text || "")
    .replace(/,/g, "")
    .replace(/[₹Rs.]/gi, "")
    .replace(/[Oo](?=\d)/g, "0")
    .replace(/(?<=\d)[Oo]/g, "0")
    .replace(/[Il|](?=\d)/g, "1")
    .replace(/(?<=\d)[Il|]/g, "1");
}

function extractNumbers(chunk) {
  const cleaned = normalizeDigits(chunk);
  // Match Indian bullion-sized numbers (4 to 7 digits, optional decimal)
  const matches = cleaned.match(/\b\d{4,7}(?:\.\d{1,2})?\b/g) || [];
  return matches
    .map((m) => Math.round(Number(m)))
    .filter((n) => Number.isFinite(n) && n >= 1000 && n <= 999999);
}

function extractLowHigh(chunk) {
  const cleaned = String(chunk || "").replace(/,/g, "");
  const lowMatch = cleaned.match(/\b(?:L|LOW|MIN)\s*[:\-]?\s*(\d{4,7})/i);
  const highMatch = cleaned.match(/\b(?:H|HIGH|MAX)\s*[:\-]?\s*(\d{4,7})/i);
  return {
    low: lowMatch ? lowMatch[1] : "",
    high: highMatch ? highMatch[1] : "",
  };
}

function extractPurityLabel(chunk, kind) {
  const upper = String(chunk || "").toUpperCase();
  if (kind === "gold") {
    if (/995/.test(upper)) return "Gold 995";
    if (/999|24\s*K/.test(upper)) return "Gold 24K (999)";
    if (/916|22\s*K/.test(upper)) return "Gold 22K (916)";
    if (/750|18\s*K/.test(upper)) return "Gold 18K (750)";
    return "Gold";
  }
  if (/999/.test(upper)) return "Silver 999";
  if (/925/.test(upper)) return "Silver 925";
  return "Silver";
}

export function parseRatesFromText(rawText) {
  const text = String(rawText || "");
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const fullUpper = text.toUpperCase();
  const hasGst = /GST/i.test(text);
  const hasEstimate = /ESTIMATE|@BHAV|BHAV/i.test(text);

  let goldRate = "";
  let goldLow = "";
  let goldHigh = "";
  let goldLabel = "";
  let silverRate = "";
  let silverLow = "";
  let silverHigh = "";
  let silverLabel = "";
  let rateDate = "";

  const dateMatch = text.match(
    /\b(\d{1,2}\s*(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s*\d{2,4}|\d{1,2}[/\-.]\d{1,2}[/\-.]\d{2,4})\b/i
  );
  if (dateMatch) {
    rateDate = dateMatch[1];
  }

  // Locate gold and silver line indices
  const goldIdx = lines.findIndex((l) => /\b(GOLD|SONA)\b/i.test(l) && !/DEALS\s+IN/i.test(l));
  const silverIdx = lines.findIndex(
    (l) => /\b(SILVER|CHANDI)\b/i.test(l) && !/DEALS\s+IN/i.test(l)
  );

  const parseSection = (startIdx, endIdx, kind) => {
    if (startIdx < 0) return null;
    const end = endIdx > startIdx ? Math.min(endIdx, startIdx + 5) : Math.min(lines.length, startIdx + 5);
    const slice = lines.slice(startIdx, end).join(" \n ");
    const { low, high } = extractLowHigh(slice);
    const label = extractPurityLabel(slice, kind);

    // Prefer the main price (not matching L or H, and in realistic bullion range 20k–500k)
    const nums = extractNumbers(slice);
    const candidates = nums.filter(
      (n) => String(n) !== low && String(n) !== high && n >= 20000 && n <= 500000
    );
    const fallbackCandidates = nums.filter((n) => String(n) !== low && String(n) !== high);
    const main = candidates[0] ?? fallbackCandidates[0] ?? null;

    return {
      rate: main ? String(main) : "",
      low,
      high,
      label: hasGst ? `${label} (3% GST)` : label,
    };
  };

  if (goldIdx >= 0) {
    const g = parseSection(goldIdx, silverIdx > goldIdx ? silverIdx : lines.length, "gold");
    if (g) {
      goldRate = g.rate;
      goldLow = g.low;
      goldHigh = g.high;
      goldLabel = g.label;
    }
  }

  if (silverIdx >= 0) {
    const s = parseSection(silverIdx, goldIdx > silverIdx ? goldIdx : lines.length, "silver");
    if (s) {
      silverRate = s.rate;
      silverLow = s.low;
      silverHigh = s.high;
      silverLabel = s.label;
    }
  }

  const noteParts = [];
  if (hasGst) noteParts.push("3% GST सहित ताज़ा भाव");
  else if (hasEstimate) noteParts.push("अनुमानित भाव (Making charges व GST अलग)");
  else if (fullUpper.includes("LIVE RATE")) noteParts.push("लाइव बाज़ार भाव");

  return {
    goldRate,
    goldLabel,
    goldLow,
    goldHigh,
    silverRate,
    silverLabel,
    silverLow,
    silverHigh,
    rateDate,
    note: noteParts.join(" · "),
    rawText: text,
  };
}

export async function extractRatesFromImage(fileOrUrl, onProgress) {
  const Tesseract = await import("tesseract.js");
  const result = await Tesseract.recognize(fileOrUrl, "eng", {
    logger: (m) => {
      if (m.status === "recognizing text" && typeof onProgress === "function") {
        onProgress(Math.round((m.progress || 0) * 100));
      }
    },
  });
  return parseRatesFromText(result?.data?.text || "");
}

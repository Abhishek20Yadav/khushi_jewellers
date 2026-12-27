const GOLD_LABEL_RE = /\b(G[O0DQ]LD|C[O0]LD|G[O0]L[D0]|S[O0]NA)\b/i;
const SILVER_LABEL_RE = /\b(S[I1L]LV[E3F]R|SL[I1]V[E3]R|S[I1]LVFR|CHANDI)\b/i;

function fixDigitChars(token) {
  return String(token || "")
    .replace(/,/g, "")
    .replace(/[OoDd]/g, "0")
    .replace(/[Il|]/g, "1")
    .replace(/[Ss]/g, "5")
    .replace(/[Bb]/g, "8");
}

function extractBullionNumbers(chunk) {
  // First join spaced digit groups typical of large poster OCR (e.g. "141 500" -> "141500", "18 4500" -> "184500")
  const cleaned = String(chunk || "")
    .replace(/,/g, "")
    .replace(/[₹]/g, " ")
    .replace(/\bRs\.?\s*/gi, " ")
    // Strip L: ... and H: ... pairs so we extract the main SELL rate cleanly
    .replace(/\b(?:L|LOW|MIN|H|HIGH|MAX)\s*[:\-]?\s*\d{4,7}\b/gi, " ")
    // Join pairs of digit groups separated by single space when combined length is 5–7 digits
    .replace(/\b(\d{1,3})\s+(\d{3,4})\b/g, (full, a, b) => {
      const len = a.length + b.length;
      return len >= 5 && len <= 7 ? `${a}${b}` : full;
    })
    // Repeat once for 3-part splits like "1 41 500"
    .replace(/\b(\d{1,3})\s+(\d{3,4})\b/g, (full, a, b) => {
      const len = a.length + b.length;
      return len >= 5 && len <= 7 ? `${a}${b}` : full;
    });

  const matches = cleaned.match(/\b\d{4,7}(?:\.\d{1,2})?\b/g) || [];
  return matches
    .map((m) => Math.round(Number(m)))
    .filter((n) => Number.isFinite(n) && n >= 1000 && n <= 999999);
}

function extractLowHigh(chunk) {
  const cleaned = String(chunk || "").replace(/,/g, "");
  const lowMatch = cleaned.match(/\b(?:L|LOW|MIN)\s*[:\-]?\s*([0-9OoIl|]{4,7})/i);
  const highMatch = cleaned.match(/\b(?:H|HIGH|MAX)\s*[:\-]?\s*([0-9OoIl|]{4,7})/i);
  return {
    low: lowMatch ? fixDigitChars(lowMatch[1]).replace(/\D/g, "") : "",
    high: highMatch ? fixDigitChars(highMatch[1]).replace(/\D/g, "") : "",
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
  } else {
    const posterYearMatch = text.match(/\b(\d{1,2})\s+[A-Za-z]{2,8}\s+(20\d{2})\b/);
    if (posterYearMatch) {
      rateDate = `${posterYearMatch[1]} / ${posterYearMatch[2]}`;
    }
  }

  // Locate gold and silver lines (fuzzy against OCR misreads like COLD / SliVER)
  const goldIdx = lines.findIndex(
    (l) => GOLD_LABEL_RE.test(l) && !/DEALS\s+IN|ORNAMENTS|JEWELLERS/i.test(l)
  );
  const silverIdx = lines.findIndex(
    (l) => SILVER_LABEL_RE.test(l) && !/DEALS\s+IN|ORNAMENTS|JEWELLERS/i.test(l)
  );

  const parseSection = (startIdx, endIdx, kind) => {
    if (startIdx < 0) return null;
    const end =
      endIdx > startIdx
        ? Math.min(endIdx, startIdx + 5)
        : Math.min(lines.length, startIdx + 4);
    const slice = lines.slice(startIdx, end).join(" \n ");
    const { low, high } = extractLowHigh(slice);
    const label = extractPurityLabel(slice, kind);

    const nums = extractBullionNumbers(slice);
    // Prefer realistic Indian bullion rates (₹25,000 – ₹6,00,000) not equal to L/H
    const primary = nums.filter(
      (n) => String(n) !== low && String(n) !== high && n >= 25000 && n <= 600000
    );
    const fallback = nums.filter((n) => String(n) !== low && String(n) !== high);
    const main = primary[0] ?? fallback[0] ?? null;

    return {
      rate: main ? String(main) : "",
      low,
      high,
      label: hasGst ? `${label} (3% GST)` : label,
    };
  };

  if (goldIdx >= 0) {
    const g = parseSection(
      goldIdx,
      silverIdx > goldIdx ? silverIdx : lines.length,
      "gold"
    );
    if (g) {
      goldRate = g.rate;
      goldLow = g.low;
      goldHigh = g.high;
      goldLabel = g.label;
    }
  }

  if (silverIdx >= 0) {
    const s = parseSection(
      silverIdx,
      goldIdx > silverIdx ? goldIdx : lines.length,
      "silver"
    );
    if (s) {
      silverRate = s.rate;
      silverLow = s.low;
      silverHigh = s.high;
      silverLabel = s.label;
    }
  }

  // Note line
  const noteParts = [];
  if (hasGst) noteParts.push("3% GST सहित ताज़ा भाव");
  else if (hasEstimate) noteParts.push("अनुमानित भाव (Making charges व GST अलग)");
  else if (/LIVE\s*RATE/i.test(text)) noteParts.push("लाइव बाज़ार भाव");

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

function loadHtmlImage(fileOrUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    let objectUrl = "";
    img.onload = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = (err) => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    if (typeof fileOrUrl === "string") {
      img.src = fileOrUrl;
    } else {
      objectUrl = URL.createObjectURL(fileOrUrl);
      img.src = objectUrl;
    }
  });
}

function renderInvertedContrastCanvas(img) {
  const scale = img.naturalWidth < 1300 ? 2 : 1;
  const w = Math.min(2400, img.naturalWidth * scale);
  const h = Math.round((img.naturalHeight / img.naturalWidth) * w);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const inv = 255 - lum;
    const boosted = Math.max(0, Math.min(255, (inv - 128) * 1.9 + 128));
    d[i] = boosted;
    d[i + 1] = boosted;
    d[i + 2] = boosted;
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function renderHighContrastGrayCanvas(img, cropBottomFraction = 0) {
  const startY = Math.round(img.naturalHeight * cropBottomFraction);
  const srcH = img.naturalHeight - startY;
  const scale = img.naturalWidth < 1300 ? 2 : 1;
  const w = Math.min(2400, img.naturalWidth * scale);
  const h = Math.round((srcH / img.naturalWidth) * w);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, startY, img.naturalWidth, srcH, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const boosted = Math.max(0, Math.min(255, (lum - 128) * 1.6 + 128));
    d[i] = boosted;
    d[i + 1] = boosted;
    d[i + 2] = boosted;
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function pickSaneRange(main, lowCandidate, highCandidate) {
  const m = Number(main);
  const l = Number(lowCandidate);
  const h = Number(highCandidate);
  const validL = Number.isFinite(l) && l > 0 && (!m || (l <= m * 1.05 && l >= m * 0.85));
  const validH = Number.isFinite(h) && h > 0 && (!m || (h >= m * 0.95 && h <= m * 1.15));
  return {
    low: validL ? String(l) : "",
    high: validH ? String(h) : "",
  };
}

export function mergeParsedResults(passes) {
  // Prefer raw pass for main rates, inverted pass for Low/High on dark screenshots
  const raw = passes[0] || {};
  const inv = passes[1] || {};
  const poster = passes[2] || {};

  const pickFirst = (...vals) => vals.find((v) => Boolean(v && String(v).trim())) || "";

  const goldRate = pickFirst(raw.goldRate, poster.goldRate, inv.goldRate);
  const silverRate = pickFirst(raw.silverRate, poster.silverRate, inv.silverRate);

  const gInv = pickSaneRange(goldRate, inv.goldLow, inv.goldHigh);
  const gRaw = pickSaneRange(goldRate, raw.goldLow, raw.goldHigh);
  const sInv = pickSaneRange(silverRate, inv.silverLow, inv.silverHigh);
  const sRaw = pickSaneRange(silverRate, raw.silverLow, raw.silverHigh);

  return {
    goldRate,
    goldLabel: pickFirst(raw.goldLabel, inv.goldLabel, poster.goldLabel),
    goldLow: pickFirst(gInv.low, gRaw.low),
    goldHigh: pickFirst(gInv.high, gRaw.high),
    silverRate,
    silverLabel: pickFirst(raw.silverLabel, inv.silverLabel, poster.silverLabel),
    silverLow: pickFirst(sInv.low, sRaw.low),
    silverHigh: pickFirst(sInv.high, sRaw.high),
    rateDate: pickFirst(raw.rateDate, poster.rateDate, inv.rateDate),
    note: pickFirst(raw.note, inv.note, poster.note),
    rawText: [raw.rawText, inv.rawText].filter(Boolean).join("\n---\n").trim(),
  };
}

export async function extractRatesFromImage(fileOrUrl, onProgress) {
  const { createWorker } = await import("tesseract.js");
  const report = (pct) => {
    if (typeof onProgress === "function") onProgress(Math.min(100, Math.round(pct)));
  };

  report(5);
  const worker = await createWorker("eng");

  try {
    // Pass 1: Original image (best for main SELL prices & red pills on dark tables)
    report(15);
    const rawRes = await worker.recognize(fileOrUrl);
    const rawParsed = parseRatesFromText(rawRes?.data?.text || "");
    report(45);

    let invParsed = {};
    let posterParsed = {};

    try {
      const img = await loadHtmlImage(fileOrUrl);
      // Pass 2: Upscaled inverted contrast (fixes small gold-on-black text like L:/H:)
      const invCanvas = renderInvertedContrastCanvas(img);
      const invRes = await worker.recognize(invCanvas);
      invParsed = parseRatesFromText(invRes?.data?.text || "");
      report(78);

      // Pass 3: Only if either Gold or Silver main rate is still missing, try cropped lower poster region
      if (!rawParsed.goldRate && !invParsed.goldRate || !rawParsed.silverRate && !invParsed.silverRate) {
        const cropCanvas = renderHighContrastGrayCanvas(img, 0.35);
        const cropRes = await worker.recognize(cropCanvas);
        posterParsed = parseRatesFromText(cropRes?.data?.text || "");
      }
    } catch {
      // Canvas CORS or load fallback — still return Pass 1 results
    }

    report(100);
    return mergeParsedResults([rawParsed, invParsed, posterParsed]);
  } finally {
    await worker.terminate();
  }
}

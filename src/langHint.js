// Heuristic script detector for TTS and UI styling.
// Returns short hint codes: "te" | "kn" | "ta" | "ml" | "en" | "" (if unknown)
// Also exports a mapper to BCP-47 language tags.

function hasNonAscii(text) {
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) > 0x7f) return true;
  }
  return false;
}

export function inferLangHintFromText(input = "") {
  const text = String(input || "");
  if (!text) return "";

  const nonAscii = hasNonAscii(text);

  try {
    // Prefer Unicode Script detection when available
    if (/\p{Script=Telugu}/u.test(text)) return "te";
    if (/\p{Script=Kannada}/u.test(text)) return "kn";
    if (/\p{Script=Tamil}/u.test(text)) return "ta";
    if (/\p{Script=Malayalam}/u.test(text)) return "ml";
  } catch {
    // Fallback to ranges if Unicode property escapes not supported
    if (/[\u0C00-\u0C7F]/.test(text)) return "te"; // Telugu
    if (/[\u0C80-\u0CFF]/.test(text)) return "kn"; // Kannada
    if (/[\u0B80-\u0BFF]/.test(text)) return "ta"; // Tamil
    if (/[\u0D00-\u0D7F]/.test(text)) return "ml"; // Malayalam
  }

  return nonAscii ? "" : "en";
}

// Map our short hints to best-guess BCP-47 tags.
// Browsers can still remap to the closest installed voice.
export function mapHintToBCP47(hint = "") {
  switch ((hint || "").toLowerCase()) {
    case "te": return "te-IN";
    case "kn": return "kn-IN";
    case "ta": return "ta-IN";
    case "ml": return "ml-IN";
    case "hi": return "hi-IN";
    case "en": return "en-US";
    default: return "";
  }
}

export default inferLangHintFromText;
function cleanDraftPunctuation(text) {
  return text
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b\ufeff\ufffd]/g, "")
    .replace(/。+|\.+(?=\s|$|[\u3400-\u9fff])/g, "\n")
    .replace(/^[ \t]*[，、；：”’）》]+[ \t]*$/gm, "")
    .replace(/(?:[ \t]*\r?\n[ \t]*)+/g, "\n")
    .trim();
}
globalThis.cleanDraftPunctuation = cleanDraftPunctuation;

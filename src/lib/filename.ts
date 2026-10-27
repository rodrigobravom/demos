const MAX_TITLE_CHARS = 200;

// untitled: o título para um nome que só tem a extensão, na língua de quem envia.
export function titleFromFilename(filename: string, untitled: string): string {
  const dot = filename.lastIndexOf(".");
  const base = (dot >= 0 ? filename.slice(0, dot) : filename).trim();
  if (!base) return untitled;
  return Array.from(base).slice(0, MAX_TITLE_CHARS).join("");
}

// Nome seguro para qualquer sistema: sem / \ : * ? < > | nem aspas ou controles.
function cleanFileName(title: string): string {
  const cleaned = title
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[\/\\:*?<>|]/g, "-")
    .replace(/"/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || "demo";
}

// RFC 5987: encodeURIComponent deixa ' ( ) * sem codificar.
function encodeRfc5987(value: string): string {
  return encodeURIComponent(value).replace(/['()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
}

export function contentDisposition(title: string, ext: string): string {
  const name = `${cleanFileName(title)}.${ext}`;
  const ascii = Array.from(name)
    .map((c) => (/[\x20-\x7e]/.test(c) ? c : "_"))
    .join("");
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeRfc5987(name)}`;
}

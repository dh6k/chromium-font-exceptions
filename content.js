// Chen CSS ep font ve One UI Sans cho moi trang, tru domain ngoai le.
// Family that trong file OneUISans-VF.ttf (dump dm3q) la
// "One UI Sans APP VF" -- khong phai "One UI Sans VF" hay
// "OneUISansVF", ghi sai la fallback lang. Font nay khong co
// CJK/Hangul/kana, glyph thieu roi ve sans-serif he thong
// (fontconfig tren Nyarch: Noto Sans CJK). Truoc v1.2 ep MiSans.
// Chay o document_start de han che chop font luc load trang.
//
// LUU Y (fix 07/12/2026): Project VORAPIS v3 co mot MutationObserver
// quet moi node them vao trang va XOA <style> nao khong co class "v3"
// hoac "stylus" (whitelist cua no, trong Vorapis.user.js). Style cua
// extension nay truoc day khong co class nen bi xoa ngay khi chen vao
// (chua ke luc document_start thi document.head chua co, style phai
// bam vao documentElement nen cang khong qua duoc guard
// body/head.contains cua no). Vi vay tren YouTube + VORAPIS, font roi
// ve Arial cua www-core.css, trong khi YouTube goc thi font ep van ap
// dung binh thuong. Fix: gan class "stylus" cho style (tuc la "day la
// user style, dung xoa") + tu chen lai neu bi go.

const DEFAULT_EXCEPTIONS = ["gemini.google.com"];
const STYLE_ID = "font-exceptions-oneui";

// Loai tru cac element co kha nang la icon font, de icon khoi vo
// vi bi !important de len. Khong bao het moi kieu icon, nen neu gap
// trang nao icon vo thi them domain do vao ngoai le (bam icon extension).
const ICON_EXCLUDE =
  ':not([class*="fa-"])' +
  ':not([class*="fas"]):not([class*="far"]):not([class*="fab"])' +
  ':not([class*="icon"]):not([class*="material-icons"])' +
  ':not([class*="iconfont"]):not([class*="glyph"]):not([class*="mdi"])';

const CSS =
  "html{font-family:'One UI Sans APP VF',sans-serif !important}" +
  `body${ICON_EXCLUDE},body *${ICON_EXCLUDE}{font-family:'One UI Sans APP VF',sans-serif !important}`;

function isExcepted(host, exceptions) {
  return exceptions.some((d) => host === d || host.endsWith("." + d));
}

function inject() {
  if (document.getElementById(STYLE_ID)) return false;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  // Class "stylus" nam trong whitelist cua VORAPIS v3 (xem ghi chu dau
  // file). Khong co class nay thi style se bi observer cua no xoa.
  style.className = "stylus";
  style.textContent = CSS;
  // document_start: head co the chua co, gan vao documentElement.
  (document.head || document.documentElement).appendChild(style);
  return true;
}

(async () => {
  try {
    const { exceptions } = await chrome.storage.local.get("exceptions");
    const list =
      Array.isArray(exceptions) && exceptions.length
        ? exceptions
        : DEFAULT_EXCEPTIONS;
    if (isExcepted(location.hostname, list)) return;
    inject();
    // De phong bi go (VORAPIS observer, SPA doi head...): chen lai neu mat.
    new MutationObserver(() => {
      if (!document.getElementById(STYLE_ID)) inject();
    }).observe(document.documentElement, { childList: true, subtree: true });
  } catch {
    // Trang dac biet (chrome://, extension page...) khong chen duoc, bo qua.
  }
})();

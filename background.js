// Port cua ban Firefox sang Chromium (MV3).
//
// Chromium KHONG co cong tac "bo qua font cua web" nhu Firefox
// (browserSettings.useDocumentFonts), cung khong co chrome.fontSettings
// nao chan duoc font web tu chi dinh. Nen ban nay doi co che: khong doi
// setting nua, ma chen CSS ep font-family ve One UI Sans APP VF cho
// moi trang, tru cac domain trong danh sach ngoai le.
//
// Han che co huu (da noi o ban Firefox, ben nay nang hon):
//  - Icon font de vo: CSS !important de len ca font cua icon. Ban nay
//    tru cac element co class kieu icon/fa/material-icons... nhung
//    khong bao het moi kieu icon tren doi. Neu thay icon thanh o vuong,
//    them domain do vao ngoai le bang cach bam icon extension.
//  - Code editor / trang can monospace (Google Docs, GitHub code view...)
//    se bi ep ve One UI Sans. Cung xu ly bang ngoai le.
//  - File font cua web van tai ve (chi bi ep ve mat hien thi), khong
//    chan request nhu DNR. Chan request se lam icon vo han, nen ban
//    nay co tinh KHONG chan.

const DEFAULT_EXCEPTIONS = ["gemini.google.com"];

async function getExceptions() {
  const { exceptions } = await chrome.storage.local.get("exceptions");
  if (Array.isArray(exceptions) && exceptions.length) return exceptions;
  await chrome.storage.local.set({ exceptions: DEFAULT_EXCEPTIONS });
  return DEFAULT_EXCEPTIONS;
}

function hostOf(tab) {
  try {
    if (!tab || !tab.url || !tab.url.startsWith("http")) return null;
    return new URL(tab.url).hostname;
  } catch {
    return null;
  }
}

function isExcepted(host, exceptions) {
  return exceptions.some((d) => host === d || host.endsWith("." + d));
}

// Badge "✓" = trang nay dang dung font cua web (nam trong ngoai le).
// Khong badge = dang ep One UI Sans.
async function refreshBadge(tabId) {
  try {
    const tab = await chrome.tabs.get(tabId);
    const host = hostOf(tab);
    if (!host) return;
    const exceptions = await getExceptions();
    const excepted = isExcepted(host, exceptions);
    await chrome.action.setBadgeText({ tabId, text: excepted ? "✓" : "" });
    await chrome.action.setTitle({
      tabId,
      title: excepted
        ? `Font Exceptions: ${host} dang dung font cua web (bam de ep One UI Sans)`
        : `Font Exceptions: ${host} dang ep One UI Sans (bam de cho dung font cua web)`,
    });
  } catch {
    // Tab dong truoc khi doc xong, bo qua.
  }
}

chrome.tabs.onActivated.addListener(({ tabId }) => refreshBadge(tabId));

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tab.active && changeInfo.status === "complete") refreshBadge(tabId);
});

// Bam icon: them / bo domain hien tai khoi ngoai le, roi reload tab
// de CSS moi ap dung sach.
chrome.action.onClicked.addListener(async (tab) => {
  const host = hostOf(tab);
  if (!host) return;
  let exceptions = await getExceptions();
  if (isExcepted(host, exceptions)) {
    exceptions = exceptions.filter((d) => !(host === d || host.endsWith("." + d)));
  } else {
    exceptions.push(host);
  }
  await chrome.storage.local.set({ exceptions });
  await refreshBadge(tab.id);
  await chrome.tabs.reload(tab.id);
});

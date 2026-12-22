# Font Exceptions — Chromium

Port của bản Firefox sang Chromium MV3, theo đúng câu anh hỏi sáng nay:
Enforce Browser Fonts có port được sang Chromium không.

## Cài đặt

### Từ Releases (khuyên dùng — tự cập nhật)

1. Tải `font-exceptions-<version>.crx` ở
   [Releases](https://github.com/dh6k/chromium-font-exceptions/releases/latest).
2. Mở `brave://extensions` (Brave Beta) hoặc `chrome://extensions`,
   bật **Developer mode**, kéo file `.crx` vào.
3. Extension tự cập nhật qua `update/updates.xml` trên nhánh main.
   Extension ID ổn định nhờ key ký riêng, không đổi giữa các bản.

### Load unpacked (sửa code rồi reload ngay)

```fish
git clone https://github.com/dh6k/chromium-font-exceptions.git
```

Mở `brave://extensions` → bật **Developer mode** → **Load unpacked** →
chọn thư mục vừa clone. Mở Gemini: font web được dùng như bình thường.
Sang tab khác: One UI Sans quay lại.

Bấm icon extension trên tab bất kỳ để thêm/bỏ domain đó khỏi ngoại lệ
(icon có dấu ✓ nghĩa là trang này đang dùng font của web).

### Máy chưa có One UI Sans thì sao

Extension chỉ ép `font-family: 'One UI Sans APP VF', sans-serif` — nó không
mang font theo. Máy nào chưa cài font đó thì trình duyệt không tìm thấy,
nó rơi về `sans-serif` mặc định của máy (trên Windows thường là Segoe UI /
Arial), tức là extension coi như không có tác dụng.

Lưu ý tên family: file tên `OneUISans-VF.ttf` nhưng family thật bên trong
là **`One UI Sans APP VF`** — không phải `One UI Sans VF` hay
`OneUISansVF`. Ghi sai tên là fallback lặng, trông như extension không chạy.

Muốn có tác dụng thì cài font lên máy đó trước. Trên Nyarch:
`fonts/install-oneui-sans.sh` trong `dh6k/nyarch-utilities` (tự tải từ dump
dm3q trên dumps.tadiphone.dev). Trên Windows: tải `OneUISans-VF.ttf` từ
dump đó, chuột phải → Install, rồi khởi động lại trình duyệt.

## Vì sao không port nguyên si được

Bản Firefox dựa vào API riêng của Firefox (`browserSettings.useDocumentFonts`)
để bật/tắt công tắc "dùng font của web" theo tab. Chromium không có công tắc
đó — `chrome.fontSettings` chỉ đặt font mặc định, web vẫn thắng. Nên bản này
đổi cơ chế: không đổi setting nữa, mà chèn CSS ép `font-family` về
`One UI Sans APP VF` cho mọi trang, trừ domain trong danh sách ngoại lệ —
mặc định `gemini.google.com`.

## Cài trên Helium

1. Mở `chrome://extensions` → bật **Developer mode**.
2. **Load unpacked** → chọn thư mục `chromium-font-exceptions`.
3. Mở Gemini: font web được dùng như bình thường. Sang tab khác: One UI Sans quay lại.
4. Bấm icon extension trên tab bất kỳ để thêm/bỏ domain đó khỏi ngoại lệ
   (icon có dấu ✓ nghĩa là trang này đang dùng font của web).

## Lưu ý

- Trên Chromium mặc định vốn đã dùng font của web, nên extension này chỉ có
  nghĩa khi anh muốn **ngược lại: ép One UI Sans khắp nơi trên Helium, trừ Gemini
  ra** — đúng ý anh hỏi lúc sáng. Nếu chỉ cần Gemini hết cắt chữ thì bên
  Chromium vốn không bị lỗi đó, không cần cài.
- Icon font dễ vỡ: CSS `!important` đè lên cả font của icon. Bản này đã trừ
  các element có class kiểu icon/fa/material-icons…, nhưng không bao hết.
  Gặp trang nào icon thành ô vuông thì bấm icon extension để cho trang đó
  vào ngoại lệ.
- Trang cần monospace (code editor, Google Docs…) cũng bị ép về One UI Sans —
  xử lý bằng ngoại lệ như trên.
- File font của web vẫn tải về, chỉ bị ép về mặt hiển thị. Cố tình không
  chặn request font: chặn thì icon vỡ hẳn, không cứu được bằng CSS nữa.
- Load unpacked thì không cần ký; Helium giữ nguyên sau khi khởi động lại,
  khác với temporary add-on bên Firefox.
- **v1.2 (23/12/2026):** đổi font ép từ MiSans sang
  `One UI Sans APP VF` (theo font hệ thống Nyarch). Font này không có
  CJK/Hangul/kana nên chữ CJK rơi về `sans-serif` hệ thống (Nyarch:
  Noto Sans CJK qua fontconfig) — không tofu, nhưng mặt chữ CJK khác
  hẳn Latin. Chưa chạy `install-oneui-sans.sh` trên máy thì extension
  bản mới vẫn chỉ rơi về `sans-serif` mặc định như cũ, không vỡ gì.
- **Fix 07/12/2026 (v1.1):** Project VORAPIS v3 có observer xóa mọi thẻ
  `<style>` không có class `v3`/`stylus`, nên style ép font bị xóa ngay
  trên YouTube + VORAPIS (YouTube gốc không bị). Bản này gán class
  `stylus` cho style để qua whitelist của nó, kèm tự chèn lại nếu bị gỡ.

## Build CRX

Quy trình giống `dh6k/YTSpoofingStream_v3`: CI đóng gói khi push tag,
key ký giữ trong secret để extension ID không đổi giữa các bản.

### Local (Nyarch, fish)

```fish
fish tools/pack-crx.fish
```

Dùng Brave Beta / Helium / Chromium có sẵn trên máy (`--pack-extension`).
Lần đầu chưa có `key.pem` thì trình duyệt tự sinh `dist.pem` — script đổi
tên thành `key.pem` ở root repo (file này KHÔNG commit, đã có trong
`.gitignore`). Cùng một key ⇒ cùng một extension ID ⇒ cập nhật tại chỗ được.

Xem ID hiện tại:

```fish
node tools/extid.js key.pem
```

### CI (GitHub Actions)

Push tag `vX.Y.Z` (khớp `version` trong `manifest.json`) thì workflow
`.github/workflows/package-crx.yml` sẽ:

1. Stage `manifest.json`, `background.js`, `content.js` vào `dist/`,
   bump version theo tag.
2. Khôi phục key ký từ secret `CRX_PEM_BASE64` (base64 của `key.pem`).
3. Đóng gói bằng Chromium headless, đặt tên `font-exceptions-<version>.crx`.
4. Tạo GitHub Release `vX.Y.Z` đính kèm file `.crx`.
5. Cập nhật `update/updates.xml` trên nhánh main để các bản đã cài tự update.

Thiết lập secret một lần (key đã có sẵn từ trước, KHÔNG commit lên repo):

```fish
base64 -w0 font-exceptions.pem | gh secret set CRX_PEM_BASE64 --repo dh6k/chromium-font-exceptions
```

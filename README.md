# Đánh vần — Letter Blocks

Bảng **khối chữ đánh vần tiếng Việt** (PWA).  
Lộ trình: **Phụ âm ghép → Vần → Ráp âm → Đọc trơn**.  
Không TTS — phụ huynh đọc to.

---

## Về dự án

Dự án **tự viết để dạy con** học chữ / đánh vần tại nhà.

**Provided as-is** — dùng được thì dùng. Góp ý / PR: welcome.  
Liên hệ: [phamtronglam2001@gmail.com](mailto:phamtronglam2001@gmail.com)

---

## Cách mở app (dành cho phụ huynh)

### Cách 1 — Mở link (dễ nhất, điện thoại & máy tính)

Mở trang này trên **Chrome** / **Safari**:

**https://phamtronglam2001.github.io/viet-doc/**

- Dùng luôn trên trình duyệt.
- Muốn như app: menu trình duyệt → **Cài ứng dụng** / **Thêm vào Màn hình chính**.

Không cần cài Python, Git, hay gì thêm.

### Cách 2 — Máy tính, không cần mạng (sau khi tải về)

1. Tải ZIP repo (nút Code → Download ZIP) hoặc clone.
2. **Double-click** file `Mo-Danh-Van.bat`  
   **hoặc** mở `www\index.html` (kéo thả vào Chrome cũng được).

Camera tay có thể bị trình duyệt chặn khi mở kiểu file — **chuột / cảm ứng vẫn dùng bình thường** (đủ để dạy).

---

## Cách dùng nhanh

1. Chọn **Bước 1–4** trên cùng.
2. Bấm **bài / phụ âm / vần / chữ** → khối lên bảng.
3. Chọn khối → **tô màu** → **Gom** (chữ/vần ráp một ô; từ trong câu giữ khoảng cách, kéo chung).
4. Kéo khung trống = chọn nhóm. Click khối khác = đổi lựa chọn. Click trống = bỏ chọn.
5. Chọn **font** (vd. Mali) và a / A / Aa bên phải.

### Camera (tuỳ chọn)

Chỉ cần khi muốn điều khiển bằng tay. Nên dùng **Cách 1 (link HTTPS)**.  
Ngón trỏ = bấm · 1 lòng tay = khung chọn · 2 lòng tay = kéo · chụm = Gom.

### Ảnh minh họa (tuỳ chọn, cho người rành kỹ thuật)

Copy `www/js/config.example.js` → `www/js/config.js`, điền Google CSE key. Không có key thì app vẫn chạy.

---

## Cấu trúc (cho người sửa code)

```
viet-doc/
  Mo-Danh-Van.bat      ← double-click mở app trên PC
  www/                 ← toàn bộ app (cũng là GitHub Pages)
  LICENSE
  README.md
```

Sửa bài học: `www/js/course.js`.

---

## Contribute

Issue / PR ngắn gọn là được. Ưu tiên app gọn, phụ huynh mở được không cần cài thêm phần mềm.

---

## License

**Home Education License (MIT-based, Non-Commercial)** — xem [`LICENSE`](LICENSE).

- Dùng / sửa / chia sẻ miễn phí để **dạy–học ở nhà**.
- **Không** thương mại hóa, **không** bán phần mềm.
- Provided as-is, không bảo hành.

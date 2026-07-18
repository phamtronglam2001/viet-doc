# Đánh vần — Letter Blocks

Bảng **khối chữ đánh vần tiếng Việt** dạng PWA (cài được từ trình duyệt như app).  
Lộ trình: **Phụ âm ghép → Vần → Ráp âm → Đọc trơn**.  
Không TTS — phụ huynh đọc to; trẻ nhìn khối chữ trên bảng.

---

## Về dự án / About

Đây là dự án **tự viết để tự phục vụ** việc dạy con học chữ / đánh vần tại nhà.

**Provided as-is** — dùng được thì dùng; không cam kết hỗ trợ hay bảo trì.  
Ai thấy hữu ích thì cứ dùng; muốn góp ý / sửa lỗi / thêm bài thì **welcome to contribute** (issue hoặc pull request).

Tác giả liên hệ: [phamtronglam2001@gmail.com](mailto:phamtronglam2001@gmail.com)

---

## Cài đặt (PWA)

Ứng dụng là **Progressive Web App**: mở bằng trình duyệt rồi **cài vào máy** (Android / iOS / desktop).

### 1. Chạy local (khuyến nghị — camera hoạt động ổn)

Cần phục vụ thư mục `www` qua **http://** (không mở `file://` nếu muốn camera / PWA install).

Ví dụ với Python:

```bash
cd www
python -m http.server 8765
```

Rồi mở: [http://127.0.0.1:8765/index.html](http://127.0.0.1:8765/index.html)

Hoặc bất kỳ static server nào trỏ vào `www`.

### 2. Cài lên điện thoại / máy tính

1. Mở app bằng **Chrome** (Android) hoặc **Safari** (iPhone) — nên dùng URL `http://…` hoặc site đã deploy HTTPS.
2. Menu trình duyệt → **Cài ứng dụng** / **Add to Home Screen** / **Thêm vào Màn hình chính**.
3. Icon **Đánh vần** xuất hiện như app độc lập (chế độ standalone).

**Lưu ý:** PWA cần mở qua mạng local hoặc HTTPS. `file://` thường **không** hiện nút cài và có thể chặn camera.

### 3. Clone từ GitHub

```bash
git clone https://github.com/phamtronglam2001/viet-doc.git
cd viet-doc/www
python -m http.server 8765
```

---

## Cách dùng

### Chuột / cảm ứng (chính)

1. Chọn **Bước 1–4** trên cùng (giai đoạn học).
2. Bấm **bài** / **phụ âm** / **vần** / **chữ cái** → khối lên bảng (căn giữa).
3. **Tô màu** (phụ âm / vần / thanh) sau khi chọn khối.
4. **Gom:**
   - Chữ cái / vần → ráp thành **một ô**.
   - Các **từ** trong câu → giữ từng ô, **kéo chung** (giữ khoảng cách).
5. Kéo khung trống trên bảng → chọn vùng → tự gom nhóm.
6. Click khối khác → **đổi lựa chọn** (không cộng dồn). Click chỗ trống → bỏ chọn.
7. **Tách** / **Xóa chọn** / **Xóa cả bảng** khi cần.
8. Chọn **font** (vd. Mali — viết tay có dấu Việt) và dạng chữ a / A / Aa bên phải.

### Camera tay (tuỳ chọn)

Bật **📷 camera** bên trái:

| Gesture | Việc |
|--------|------|
| Ngón trỏ (các ngón khác cụp), giữ ~0.3s | Bấm nút / chọn |
| **1** lòng tay mở | Vẽ khung chọn |
| **2** lòng tay mở | Kéo khối |
| Chụm ngón | Gom |

Chuột/cảm ứng thường chính xác hơn khi dạy; camera là phụ.

### Ảnh minh họa (tuỳ chọn)

1. Tạo [Programmable Search Engine](https://programmablesearchengine.google.com/) bật Image search.
2. Bật [Custom Search JSON API](https://developers.google.com/custom-search/v1/overview), lấy API key.
3. Copy `www/js/config.example.js` → `www/js/config.js`, điền `apiKey` + `cx`.
4. Trong `index.html`, đổi script config sang `js/config.js`.

Không có key thì app vẫn chạy bình thường; nút **Ảnh** chỉ hiện hướng dẫn.

---

## Cấu trúc

```
viet-doc/
  www/
    index.html
    manifest.webmanifest   # PWA
    sw.js                  # service worker
    icons/                 # icon cài app
    css/app.css
    js/app.js              # state + UI + bảng
    js/viet.js             # thanh + chữ hoa/thường
    js/course.js           # 4 bước + bài
    js/photos.js
    js/gestures.js         # MediaPipe Hands
    js/config.example.js
  README.md
```

Thêm / sửa bài trong `www/js/course.js`.

---

## Contribute

- Mở **issue** báo lỗi hoặc ý tưởng bài học.
- Gửi **pull request** với mô tả ngắn (vì sao cần thay đổi).
- Giữ app gọn, chạy được offline/PWA cơ bản, ưu tiên phụ huynh dạy trẻ 4–6 tuổi.

---

## License / disclaimer

**Home Education License (MIT-based, Non-Commercial)** — xem file [`LICENSE`](LICENSE).

- Kiểu MIT (dùng / sửa / chia sẻ miễn phí) **nhưng**:
  - **Chỉ** dùng dạy–học ở nhà / gia đình.
  - **Không** thương mại hóa, **không** bán phần mềm hoặc bản phái sinh.
- **Provided as-is**, không bảo hành. Tự chịu trách nhiệm khi fork hoặc triển khai.

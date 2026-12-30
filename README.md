# Đưa web lên Netlify qua GitHub

1. Giải nén file zip.
2. Vào github.com, bấm **New repository**, đặt tên (nên chọn Private), rồi **Create**.
3. Bấm **uploading an existing file**, kéo **toàn bộ nội dung trong thư mục** `web-serpapi` vào (gồm `public`, `netlify`, `netlify.toml`), rồi **Commit changes**.
4. Vào app.netlify.com, chọn **Add new project → Import an existing project → GitHub**, chọn repository vừa tạo, rồi **Deploy**.
5. Vào **Project configuration → Environment variables → Add a variable**. Key: `SERPAPI_KEY`, Value: khóa lấy ở serpapi.com.
6. Vào **Deploys → Trigger deploy → Deploy site** để khóa có hiệu lực.

## Lưu ý
- Không dán khóa vào file nào trong repository.
- Mỗi lần tìm tốn tối đa 3 lượt SerpApi. Gói miễn phí có 250 lượt mỗi tháng.
- Ai có địa chỉ web đều bấm tìm được và dùng lượt của bạn.
- Giá vé là giá từng chiều, có thể khác giá vé khứ hồi.

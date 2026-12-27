# Japan PR Guide: "Tôi nộp được chưa, khi nào?"

> Cập nhật 27/12/2026, theo hướng dẫn bản sửa 01/10/2026. Phần này thay cho các chỗ ghi khác bên dưới: quy định mới tính theo ngày nộp (từ 01/04/2027); B1 không xét với đường điểm Kodo và gia đình; giao diện theo ink theme của trang chính.

Ngày 2026-12-27. Trạng thái: chờ duyệt.

## Mục đích

Giúp người đang xin vĩnh trú qua diện điểm HSP biết, theo ngày dự định nộp, những điều kiện nào áp dụng cho mình,
cái nào đã đạt, cái nào còn thiếu và cái nào không ai kết luận trước được. Hiện nay người đủ điểm thấy "có thể nộp"
mà chưa được hỏi về các điều kiện mới.

## Mục tiêu

- Với một ngày nộp, liệt kê từng điều kiện áp dụng và trạng thái của nó.
- So sánh được "nộp trước 01/04/2027" với "nộp từ 01/04/2027".
- Mỗi điều kiện có nguồn chính thức và ngày đối chiếu.
- Kết quả xuất hiện trong bản in checklist.

## Ngoài phạm vi

Lưu dữ liệu, nhắc hạn (hướng B, làm sau). Tiếng Nhật, offline, SEO (hướng C). Kodo 1 và Kodo 2 giữ nguyên.
Không đổi cách tính điểm.

## Không được xảy ra

- Nói hoặc gợi ý rằng hồ sơ sẽ được duyệt.
- Tự đặt ngưỡng thu nhập hay lương hưu. Cơ quan xuất nhập cảnh không công bố con số.
- Đưa dự thảo hoặc tin báo chí vào kết luận.
- Khuyên nộp sớm để "được luật cũ" khi chưa xác nhận được quy định áp dụng theo ngày nộp hay ngày xét.

## Ràng buộc

- Giữ hợp đồng trong `_sources/japan-pr-guide/DESIGN.md`: không lưu trữ, ba ngôn ngữ vi/en/zh cùng bộ khóa,
  cỡ điều khiển tối thiểu 44px, không cuộn ngang từ 320px.
- React 19 và Vite như hiện tại, không thêm thư viện.
- Phát hành bằng `npm run release:pages` rồi `node scripts/sync-shell.mjs` và `npm test` ở thư mục gốc.

## Các hướng đã cân nhắc

| Hướng | Được | Mất |
| --- | --- | --- |
| **A. Đối chiếu điều kiện theo ngày nộp** (đã chọn) | Chặn được quyết định sai trước hạn 01/04/2027 | Thêm câu hỏi; một số mục chỉ cảnh báo được |
| B. Đồng hành: lưu tiến độ, lịch, nhắc hạn | Dùng lại nhiều lần | Ngược quy định không lưu |
| C. Thêm ngôn ngữ, offline, SEO | Nhiều người dùng hơn | Không sửa lỗ hổng điều kiện |

## Cách làm (đề xuất)

Với mục đích vĩnh trú, bước "Chuẩn bị" mở đầu bằng khối **Điều kiện của bạn**, thay danh sách tích chọn hiện tại.
Không thêm bước mới trong thanh điều hướng.

```
Ngày nộp dự định [2027-04-15]

✅ Đạt          Giữ đủ điểm 3 năm
⚠️ Còn thiếu    Thẻ cư trú 3 năm: chưa đủ điều kiện chuyển tiếp
❓ Tự đánh giá  Thu nhập hộ (không công bố ngưỡng) [vì sao?]
❓ Tự đánh giá  Lương hưu dự kiến
➖ Có thể miễn  Tiếng Nhật B1

So với nộp trước 01/04/2027: 2 điều kiện khác nhau [xem]
```

Bốn trạng thái: đạt, còn thiếu, tự đánh giá, có thể miễn. Chưa trả lời thì là "chưa trả lời", không phải "còn thiếu".
Không có con số tổng hay chữ "đủ điều kiện nộp".

| Điều kiện | App hỏi | Kết luận được |
| --- | --- | --- |
| Giữ điểm | dùng kết quả bước "Nhìn lại" | đạt / thiếu |
| Thuế, lương hưu, bảo hiểm đúng hạn; đã khai báo thay đổi | có / không | đạt / thiếu |
| Thu nhập hộ | số người trong hộ, gồm người phụ thuộc ở nước ngoài | tự đánh giá |
| Lương hưu dự kiến | có tài sản tài chính bù đắp không | tự đánh giá |
| Tiếng Nhật B1 | dùng câu trả lời N2/N1 sẵn có | có thể miễn; cách kiểm tra chưa công bố |
| Hiểu chế độ, quy tắc Nhật | không hỏi | tự đánh giá; cách kiểm tra chưa công bố |
| Con tuổi đi học đang đi học | có con / đang học | đạt / thiếu / không áp dụng |
| Vắng mặt dài | một lần từ 6 tháng, hoặc tổng từ 2 năm 6 tháng trong 10 năm | đạt / tự đánh giá |
| Thời hạn thẻ cư trú | thời hạn thẻ, có thẻ vào 31/03/2027, nộp lần đầu | đạt / thiếu / tự đánh giá |

Luật nằm trong một file mới `src/domain/requirements.js`: hàm thuần nhận ngày nộp và câu trả lời, trả về danh sách
`{id, trạng thái, nguồn}`. Giao diện chỉ hiển thị. Kiểm thử trước khi viết, gồm các mốc 31/03 và 01/04/2027.

Sửa kèm: nội dung tin "thu nhập xét theo cả hộ" (vi/en/zh) đang bỏ sót hồ sơ nộp từ 01/10/2026 đến 31/03/2027.

## Nguồn và điểm chưa xác nhận

Đã đọc: bản trả lời lấy ý kiến công khai (e-Gov, seqNo=0000321729).

- Yếu tố thu nhập áp dụng từ 10/2026, kể cả hồ sơ đang xét nộp từ 04/2026. Các mục khác từ 04/2027.
- Không công bố con số thu nhập, lương hưu, tài sản bù đắp.
- Người thuộc diện nhân lực chất lượng cao "có thể" được miễn tiếng Nhật.

Chưa xác nhận, vì trang Sở nhập cảnh chặn truy cập tự động:

1. Nguyên văn hướng dẫn mới.
2. Các mục ngoài thu nhập áp dụng theo ngày nộp hay ngày xét. **Cần có trước khi làm phần so sánh hai mốc.**
3. Ai chính xác được miễn B1.

## Người thực hiện tự quyết

Cách chia component, chữ trên giao diện, biểu tượng trạng thái, bố cục bản in. Thêm `docs` vào `exclude` trong
`_config.yml` trước khi commit file này, để nó không bị đăng lên site.

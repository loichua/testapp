# Giấy phép: so sánh ngắn để chủ dự án quyết định

**`LICENSE` chưa bị đổi.** Hiện nay: giữ toàn quyền. Người viết tài liệu này không phải luật sư; trước khi đổi nên hỏi người rành luật.

## Ba thứ tách riêng nhau
1. **Mã nguồn** (`src/`, công cụ, test): giấy phép trong `LICENSE` chỉ nói về phần này.
2. **Văn bản Kinh Thánh 1925**: có bản quyền/tình trạng riêng, **không thuộc giấy phép mã**. Theo `README.md`, chủ dự án xác nhận bản 1925 thuộc phạm vi công cộng và nội dung trong app là bản đã cập nhật, sửa chính tả. Người viết chưa kiểm chứng việc này. Đổi giấy phép mã **không** tự cấp quyền gì cho văn bản.
3. **Thành phần của người khác** đi kèm app: giữ giấy phép của họ dù bạn chọn gì.
   - localforage (`src/vendor/`): Apache-2.0, đầu tệp có ghi.
   - Phông Merriweather nhúng trong `src/css/fonts.css`: theo hiểu biết của người viết là SIL Open Font License, giấy này yêu cầu kèm thông báo bản quyền và giấy phép. **Dự án chưa kèm; nên kiểm tra và bổ sung.**

## Bốn lựa chọn
| | Giữ toàn quyền | MIT | Apache-2.0 | Creative Commons (cho nội dung) |
|---|---|---|---|---|
| Người khác được dùng, sửa, phát hành lại | Không, trừ khi bạn đồng ý bằng văn bản | Có | Có | Tùy loại |
| Phải ghi tên bạn | — | Có | Có, và ghi chỗ đã sửa | Loại `BY` thì có |
| Người khác được đem đi bán | Không | Được | Được | Loại `NC` thì không |
| Cho phép về bằng sáng chế | — | Không nói rõ | Có nói rõ | Không dành cho việc này |
| Độ dài, độ dễ hiểu | ngắn | rất ngắn | dài hơn | nhiều biến thể |
| Hợp với | muốn kiểm soát hoàn toàn | muốn ai cũng dùng được, đơn giản nhất | như MIT, thêm bảo vệ pháp lý | bài viết, hướng dẫn, hình; **không nên dùng cho mã** |

Một số loại Creative Commons: `CC0` (bỏ quyền), `CC BY` (ghi tên), `CC BY-SA` (bản sửa phải chia sẻ cùng giấy phép), `CC BY-NC-ND` (không bán, không sửa).

## Câu hỏi giúp bạn chọn
- Bạn có muốn hội thánh hoặc nhóm khác tự dựng app riêng từ mã này không? Có thì MIT hoặc Apache-2.0.
- Bạn có ngại người khác lấy mã làm sản phẩm bán không? Ngại thì giữ toàn quyền.
- Bạn có nhận người ngoài góp mã không? Có thì nên dùng giấy phép mở, hoặc có thỏa thuận góp mã rõ ràng.
- Tài liệu hướng dẫn, hình ảnh của bạn: có thể đặt CC riêng, ghi rõ áp dụng cho phần nào.

Lưu ý: bản đã phát hành theo giấy phép mở thì người đã nhận **vẫn giữ quyền đó**, đổi lại sau này không thu hồi được.

## Nếu quyết định đổi
Cho biết lựa chọn. Việc cần làm: thay `LICENSE`, trường `license` trong `package.json`, mục giấy phép trong `README.md` và `CONTRIBUTING.md`, thêm tệp ghi giấy phép của thành phần bên thứ ba.

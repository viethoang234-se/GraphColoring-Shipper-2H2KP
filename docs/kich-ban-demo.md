# Kịch bản demo (T25) · TV5

Thời lượng khoảng 6 phút. Mỗi bước có **thao tác**, **lời thoại** và **kết quả cần thấy**. Số liệu bên dưới đã chạy bằng code thật của repo
(`src/data/datasets.test.ts`), nên nếu màn hình khác số này thì có lỗi cần ghi vào T29.

Các bước đánh dấu **[chờ …]** cần phần mềm chưa xong ở thời điểm viết kịch bản (T18 pipeline, T21 bản đồ, T26 animation, T27 biểu đồ so sánh).
Hiện app mới có phần nạp và xuất dữ liệu (T24); tab Đồ thị xung đột và Lịch trình đang dùng dữ liệu giả.

## Chuẩn bị trước khi quay hoặc thuyết trình

- Mở app, tab **Bản đồ**, danh sách đơn đang trống.
- Có sẵn `demo-8.json`, `demo-30.json` và `test-so-sanh-15.json` (đều bấm nạp được hoặc chọn file trong `src/data/`).
- Tham số mặc định: kho Bến Thành, bán kính 5 km, tốc độ 25 km/h, 3 shipper, ca 8:00, mỗi ca 240 phút.

## Phần 1. Giới thiệu bài toán (30 giây)

**Lời thoại:** "Một cửa hàng có nhiều đơn, mỗi đơn có địa chỉ, khung giờ nhận và loại hàng. Nhóm muốn chia đơn thành ít chuyến nhất mà đơn nào cũng kịp giờ.
Ý tưởng: đơn là đỉnh, hai đơn không thể đi chung thì nối cạnh, mỗi màu là một chuyến, số chuyến ít nhất chính là sắc số χ của đồ thị."

## Phần 2. Nạp 8 đơn và giải thích bằng tay (1 phút 30 giây)

**Thao tác:** bấm **Demo 8 đơn**. Dòng "Đã nạp 8 đơn" hiện ra.
**[chờ T21]** Bản đồ hiện 8 điểm giao quanh khu Quận 1.

**Lời thoại:** "Có 5 cặp đơn không thể đi chung, tức 5 cạnh:"

| Cặp | Lý do |
|---|---|
| D01 – D02 | Cả ba: thời gian, khoảng cách, loại hàng (đông lạnh với cồng kềnh) |
| D01 – D06 | Loại hàng (đông lạnh với cồng kềnh) |
| D02 – D05 | Loại hàng |
| D05 – D06 | Loại hàng |
| D03 – D04 | Thời gian: cùng khung 9:00–9:10 mà hai điểm cách xa nhau |

**Thao tác:** chuyển sang tab **Đồ thị xung đột** **[chờ T18]**.
**Kết quả cần thấy:** 8 đỉnh, 5 cạnh; D07 và D08 không có cạnh nào.
**Lời thoại:** "Hai đơn hàng thường D07 và D08 không xung đột với ai nên đi chung được với bất kỳ chuyến nào."

## Phần 3. Chạy các thuật toán tô màu trên 8 đơn (1 phút)

**Thao tác:** chọn lần lượt Greedy, Welsh–Powell, DSatur, Quay lui. **[chờ T18, T26]** Bấm Play để xem từng bước tô.
**Kết quả cần thấy:** cả bốn thuật toán đều ra **2 màu**:
- Chuyến 1: D01, D03, D05, D07, D08
- Chuyến 2: D02, D04, D06

**Lời thoại:** "Đồ thị có cạnh nên cần ít nhất 2 màu; tô được 2 màu nên χ = 2, tức 2 chuyến là ít nhất."

## Phần 4. Khi các thuật toán cho kết quả khác nhau (1 phút 30 giây)

**Thao tác:** nạp `test-so-sanh-15.json` (15 đơn, 19 cạnh). Chạy lần lượt các thuật toán. **[chờ T18, T27]**
**Kết quả cần thấy:**

| Thuật toán | Số màu |
|---|---|
| Greedy (theo thứ tự trong file) | **4** |
| Welsh–Powell | 3 |
| DSatur | 3 |
| Quay lui (chính xác) | 3 |

**Lời thoại:** "Greedy tô theo thứ tự đơn trong file nên dùng tới 4 chuyến. Welsh–Powell và DSatur xử lý đỉnh có nhiều xung đột trước nên chỉ cần 3.
Quay lui thử hết nên chứng minh được 3 là ít nhất (chương trình còn tìm được một clique 3 đỉnh, nên không thể ít hơn 3). Vì bài toán tô màu là NP-khó nên với nhiều đơn nhóm dùng heuristic, chỉ dùng quay lui khi có tối đa 20 đơn."

## Phần 5. Lịch trình shipper và lộ trình (1 phút)

**Thao tác:** quay lại bộ `demo-8` hoặc `demo-30`, mở tab **Lịch trình** **[chờ T18]** và **Bản đồ** **[chờ T21]**.
**Kết quả cần thấy:** mỗi chuyến gắn một shipper và một ca, có thứ tự ghé các điểm, độ dài km và dấu báo kịp giờ; trên bản đồ mỗi chuyến một màu.
**Lời thoại:** "Mỗi màu thành một chuyến. Trong chuyến, nhóm sắp thứ tự ghé bằng Nearest Neighbor rồi cải thiện bằng 2-opt, quãng đường tính bằng Dijkstra trên dữ liệu OpenStreetMap.
Sau đó kiểm tra lại khung giờ; chuyến nào không kịp thì tách ra."

## Phần 6. So sánh trên 30 đơn (30 giây)

**Thao tác:** bấm **Demo 30 đơn**, mở tab **So sánh thuật toán** **[chờ T27, T28]**.
**Kết quả cần thấy:** 30 đơn, 43 cạnh; Greedy, Welsh–Powell, DSatur đều ra **4 màu** (tìm được một clique 4 đỉnh nên 4 là tối ưu); quay lui không chạy vì quá 20 đơn.
**Lời thoại:** "Với 30 đơn quay lui không còn dùng được, nhưng chương trình tìm được một clique 4 đơn đôi một xung đột, nên cần ít nhất 4 chuyến; heuristic tô được bằng 4 nên ta vẫn chắc chắn 4 chuyến là ít nhất."

## Các tình huống phụ (dùng khi cần, hoặc để T29 kiểm thử)

| Bộ dữ liệu | Thao tác | Kết quả đúng |
|---|---|---|
| `test-1-don.json` | Nạp, chạy mọi thuật toán | 1 màu, không có cạnh |
| `test-khong-xung-dot.json` | Nạp, chạy | 1 chuyến chở hết 6 đơn |
| `test-clique-5.json` | Nạp, chạy | 5 màu (K5), mỗi đơn một chuyến |
| `test-khung-gio.json` | Nạp, chạy | 4 màu; 13 cạnh nằm trong 4 nhóm cùng giờ |
| `test-lanh-cong-kenh.json` | Nạp, chạy | 2 màu; đơn thường đi được với mọi chuyến |
| `test-xa-nhau.json` | Đổi bán kính còn 3000 m **[chờ ô nhập tham số]** | 9 cạnh, lý do khoảng cách, 2 màu |

## Tình huống lỗi nên thử khi quay hoặc kiểm thử

- Nạp file JSON thiếu trường hoặc sai kiểu: phải hiện câu báo lỗi tiếng Việt và giữ nguyên danh sách đơn cũ.
- Nạp CSV có giờ sai dạng (ví dụ `25:00`): phải báo lỗi giờ.
- Chạy Quay lui khi đã nạp trên 20 đơn: phải báo "tối đa 20 đỉnh", không treo trình duyệt.

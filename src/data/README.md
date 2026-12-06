# src/data · TV4 + TV5

Bộ dữ liệu demo và dữ liệu kiểm thử (JSON/CSV).

Định dạng chung: mảng `Order` đúng kiểu trong `src/core/types.ts`, giờ tính bằng phút từ 0h (480 = 8:00).
Tọa độ nằm trong khung bản đồ của TV3 (khu trung tâm Quận 1 cũ).

## Bộ dữ liệu demo (T24)

| File | Số đơn | Dùng để |
|---|---|---|
| `demo-8.json` | 8 | Giải thích bằng tay. D01–D02 xung đột đủ 3 lý do (thời gian, khoảng cách, loại hàng); D03–D04 chỉ thời gian; D05–D06 chỉ loại hàng |
| `demo-30.json` | 30 | Chạy thử và so sánh thuật toán: khoảng 43 cạnh xung đột, có đủ 3 loại lý do |

Số cạnh ở trên đã thử bằng `buildConflictGraph` (T17) với quãng đường thật trên `graph.json` (T13).

## Bộ dữ liệu kiểm thử (T25)

Mỗi bộ có đáp án đã biết, ghi trong `test-expected.json`. `datasets.test.ts` chạy đúng chuỗi xử lý thật
(ghép đơn vào nút đường → Dijkstra → đồ thị xung đột → tô màu) và đối chiếu với đáp án đó.

Trường `omega` trong `test-expected.json` là cỡ clique mà `cliqueLowerBound` (tìm tham lam) trả về, tức một cận dưới của ω(G), không chắc bằng ω chính xác.

| File | Số đơn | Số cạnh | χ | Ý nghĩa |
|---|---|---|---|---|
| `test-1-don.json` | 1 | 0 | 1 | Trường hợp biên: chỉ một đơn |
| `test-khong-xung-dot.json` | 6 | 0 | 1 | Các đơn cách nhau trên 1 giờ: một chuyến chở hết |
| `test-clique-5.json` | 5 | 10 | 5 | Cả 5 đơn cùng giao đúng 8:00: đồ thị đầy đủ K5, mỗi đơn một chuyến |
| `test-khung-gio.json` | 12 | 13 | 4 | 4 khung giờ (4, 3, 3, 2 đơn), mỗi khung là một clique rời nhau |
| `test-lanh-cong-kenh.json` | 8 | 9 | 2 | 3 đơn đông lạnh + 3 đơn cồng kềnh + 2 đơn thường: K3,3, hai chuyến |
| `test-xa-nhau.json` | 6 | 9 | 2 | Hai cụm ở hai góc bản đồ; **đặt bán kính 3000 m** thì chỉ lý do khoảng cách (với 5000 m mặc định chỉ còn 2 cạnh) |
| `test-so-sanh-15.json` | 15 | 19 | 3 | Greedy theo thứ tự trong file dùng 4 màu, Welsh–Powell và DSatur dùng 3 màu |

Cách dựng để biết trước đáp án: đơn có khung giờ rộng đúng bằng thời gian giao (480–485) thì hai đơn như vậy luôn
xung đột về thời gian, bất kể quãng đường, nên các đơn cùng giờ tạo thành clique; các khung giờ cách nhau từ 1 giờ
thì không xung đột với nhau. Bộ `test-so-sanh-15` được tìm bằng cách thử nhiều bộ ngẫu nhiên đến khi gặp bộ mà Greedy
dùng nhiều màu hơn χ; χ do `exact` (quay lui) xác nhận.

Chạy riêng: `npx vitest run src/data/datasets.test.ts`

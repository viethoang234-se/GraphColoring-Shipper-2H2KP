# Bộ câu hỏi Q&A thử · TV5

Dùng cho T43 và T44 (Q&A thử lần 1 và 2). Phần Q&A thật sẽ hỏi sâu vào code, trả lời không được thì đề tài bị 0 điểm.

## Cách chơi

1. Người hỏi mở ngẫu nhiên một file trong `src/`, chỉ vào một đoạn code và hỏi: **"Đoạn này làm gì? Bỏ hoặc đổi nó thì sao?"**
2. Người trả lời **không phải tác giả của đoạn đó** (đúng tinh thần T31: mỗi người giải thích code của người khác).
3. Dùng bộ câu bên dưới làm gợi ý khi người hỏi không biết hỏi gì. Cột "Chỗ trong code" chỉ file để mở.
4. Ghi lại câu nào trả lời không được vào cột "Ghi chú / vướng mắc" trong sheet để cả nhóm ôn lại.

Đáp án ngắn ở đây chỉ để **đối chiếu**. Hãy đọc code rồi tự diễn đạt, đừng học thuộc. Ban giám khảo sẽ hỏi tiếp "vì sao" sau mỗi câu trả lời.

## A. Mô hình bài toán (Hoàng)

| # | Câu hỏi | Đáp án ngắn | Chỗ trong code |
|---|---|---|---|
| A1 | Vì sao dùng tô màu đồ thị? | Đơn là đỉnh, hai đơn không thể đi chung thì nối cạnh, mỗi màu là một chuyến. Số chuyến ít nhất bằng sắc số χ | `src/core/types.ts`, `src/conflict/buildConflictGraph.ts` |
| A2 | Hai đơn xung đột khi nào? | Một trong ba lý do: không kịp giờ (cả hai chiều), xa hơn bán kính, hoặc đông lạnh với cồng kềnh | `buildConflictGraph` |
| A3 | Vì sao hàng thường không xung đột về loại hàng? | Hàng thường chở chung được với mọi loại; chỉ cặp đông lạnh – cồng kềnh mới cấm | điều kiện `loai-hang` |
| A4 | Vì sao xét "không kịp" theo cả hai chiều, và dùng `distM[j][i]` cho chiều ngược? | Chỉ cần một chiều kịp là hai đơn đi chung được. Đường có thể một chiều nên `distM[i][j]` khác `distM[j][i]` | `canFollow` được gọi hai lần |
| A5 | `canFollow` tính thế nào? | Giờ bắt đầu khung của A + thời gian giao A + thời gian đi ≤ giờ cuối khung của B | `canFollow` |
| A6 | Nếu hai đơn ở cùng một nút đường thì sao? | Quãng đường 0, thời gian đi 0. Khung 480–485 thì 485 ≤ 485 nên kịp, không xung đột | `canFollow`, `test-clique-5` |
| A7 | `distM = Infinity` thì sao? | `canFollow` trả false cả hai chiều và `Infinity > radiusM`, nên xung đột cả lý do thời gian lẫn khoảng cách | test "không tới được nhau" |
| A8 | Hạn chế của mô hình? | Xung đột chỉ xét **theo cặp**. Ba đơn đôi một không xung đột vẫn có thể không đi chung được vì tổng thời gian. Vì vậy sau khi tô còn kiểm tra khung giờ trên cả lộ trình và tách chuyến (T20). Chưa xét tải trọng xe | `scheduleTrip`, `splitTrip` |
| A9 | `canFollow` giả định gì về giờ bắt đầu? | Giả định lạc quan: bắt đầu giao ngay đầu khung giờ của A | `finishA = a.window.start + a.serviceMin` |

## B. Tô màu đồ thị (Khải)

| # | Câu hỏi | Đáp án ngắn | Chỗ trong code |
|---|---|---|---|
| B1 | Chạy tay Greedy trên `demo-8` | Ra 2 màu: chuyến 1 gồm D01, D03, D05, D07, D08; chuyến 2 gồm D02, D04, D06 | `docs/kich-ban-demo.md` |
| B2 | Dòng 13–17 của `colorInOrder` làm gì? | Gom các màu đã có ở đỉnh kề vào `used`, rồi tìm màu nhỏ nhất không thuộc `used` | `greedy.ts` dòng 13–17 |
| B3 | Vì sao Greedy không vượt quá Δ+1 màu? | Một đỉnh có tối đa Δ đỉnh kề nên tối đa Δ màu bị cấm, luôn còn màu thứ Δ+1 | |
| B4 | Welsh–Powell trong code khác Greedy ở đâu? | Chỉ khác **thứ tự** đỉnh: bậc giảm dần, bằng nhau thì chỉ số nhỏ trước, rồi gọi lại `colorInOrder` | `welshPowell.ts` dòng 9–11 |
| B5 | Vì sao dùng `new Set(neighbors.filter(u !== vertex))` để tính bậc? | Bỏ khuyên và cạnh trùng để bậc đúng | `welshPowell.ts` dòng 7 |
| B6 | Độ bão hòa của DSatur là gì? | Số màu **khác nhau** đang có ở các đỉnh kề, không phải số đỉnh kề đã tô | `dsatur.ts` dòng 17, 45 |
| B7 | Vì sao DSatur thường tốt hơn Greedy? | Nó chọn đỉnh bị ràng buộc nhất trước, nên không bị kẹt như đỉnh M15 ở `test-so-sanh-15` | |
| B8 | Độ phức tạp của DSatur trong code? | Phần **chọn đỉnh** là O(n²): n vòng, mỗi vòng quét n đỉnh, không dùng hàng đợi ưu tiên. Mỗi bước còn cập nhật màu cho các đỉnh kề và sắp các màu kề để ghi mô tả từng bước, nên thời gian `ms` đo được gồm cả phần này | `dsatur.ts` dòng 19–46 |
| B9 | Dòng 49 `new Set(colors).size - ...` để làm gì? | Đếm số màu khác nhau, trừ 1 nếu còn đỉnh chưa tô (giá trị -1) | `dsatur.ts` dòng 49 |
| B10 | Quay lui chạy thế nào? | Với k từ cận dưới đến n: thử tô từng đỉnh theo thứ tự bậc giảm; bế tắc thì quay lại đỉnh trước và đổi màu; tô được hết thì k là sắc số | `exact.ts` dòng 37–42 |
| B11 | Dòng 26 `Math.min(usedColors + 1, k)` làm gì? | Phá đối xứng: các màu chưa dùng đổi tên cho nhau được, nên chỉ thử thêm **một** màu mới. Giảm số nhánh rất nhiều mà vẫn đúng | `exact.ts` dòng 25–26 |
| B12 | Vì sao bắt đầu k từ `cliqueLowerBound`? | Cần ít nhất bằng cỡ clique, nên không thử các k nhỏ hơn | `exact.ts` dòng 37 |
| B13 | Vì sao chỉ chạy tới 20 đỉnh? | Quay lui có độ phức tạp hàm mũ trong trường hợp xấu nhất; tô màu là bài toán NP-khó | `MAX_EXACT_VERTICES` |
| B14 | `cliqueLowerBound` có phải ω chính xác không? | **Không.** Nó tìm một clique bằng cách tham lam nên chỉ ≤ ω ≤ χ. Tìm clique lớn nhất cũng là bài toán khó | `validate.ts` dòng 18–38 |
| B15 | Vậy vì sao kết luận χ = 4 cho `demo-30` khi không chạy quay lui? | Cận dưới (clique tham lam) = 4 và DSatur tô được bằng 4 màu, nên 4 ≤ χ ≤ 4 | `datasets.test.ts` |
| B16 | `isValidColoring` kiểm tra gì? | Mảng màu đúng độ dài, mỗi màu là số nguyên ≥ 0, không cạnh nào nối hai đỉnh cùng màu | `validate.ts` dòng 1–16 |
| B17 | Nêu các cận của sắc số | ω(G) ≤ χ(G) ≤ Δ(G) + 1. Định lý Brooks: nếu G liên thông, không phải đồ thị đầy đủ và không phải chu trình lẻ thì χ ≤ Δ | báo cáo mục 1.1 |
| B18 | Vì sao hai đơn cùng khung 8:00–8:05 ở **hai nút đường khác nhau** thì xung đột? | Giao xong A là 8:05, cộng thời gian đi (> 0 vì khác chỗ) thì muộn hơn giờ đóng khung của B. Nếu cùng một nút đường thì thời gian đi bằng 0, 485 ≤ 485 nên vẫn kịp, không xung đột (xem A6) | `canFollow`, `test-clique-5` |

## C. Đường đi và lộ trình (Hải)

| # | Câu hỏi | Đáp án ngắn | Chỗ trong code |
|---|---|---|---|
| C1 | Dijkstra hoạt động thế nào? | Gán khoảng cách nguồn bằng 0, còn lại vô cùng; lặp: lấy đỉnh có khoảng cách nhỏ nhất, cập nhật các đỉnh kề nếu đi qua nó ngắn hơn | `dijkstra.ts` dòng 13–25 |
| C2 | Dòng 16 `if (key > dist[u]) continue` làm gì? | Bỏ qua bản cũ trong heap (lazy deletion): heap không có thao tác giảm khóa, mỗi lần cải thiện thì đẩy thêm một bản mới | `dijkstra.ts` dòng 15–16 |
| C3 | Bỏ dòng đó thì sao? | Kết quả vẫn đúng nhưng chậm hơn vì xử lý lại các bản cũ | |
| C4 | Độ phức tạp của Dijkstra trong code? | O((V + E) log V) với binary heap | |
| C5 | Vì sao Dijkstra cần trọng số không âm? | Chứng minh dựa vào việc đỉnh lấy ra khỏi hàng đợi đã có khoảng cách cuối cùng. Với trọng số âm điều này hỏng. Bản chuẩn có thể cho kết quả sai; bản trong code vì đẩy lại đỉnh khi cải thiện nên có thể vẫn ra đúng nhưng mất hiệu quả, và lặp vô hạn nếu có chu trình âm | |
| C6 | `MinHeap.push` và `pop` hoạt động thế nào? | `push` thêm vào cuối rồi nổi lên khi nhỏ hơn cha; `pop` lấy gốc, đưa phần tử cuối lên gốc rồi chìm xuống theo con nhỏ nhất | `minHeap.ts` |
| C7 | Vì sao cha của nút i là `floor((i-1)/2)`? | Heap lưu trong mảng, con của i là 2i+1 và 2i+2 | `minHeap.ts` dòng 15 |
| C8 | Haversine tính gì? | Khoảng cách chim bay trên mặt cầu giữa hai tọa độ; chỉ dùng để ghép đơn vào nút đường gần nhất, còn khoảng cách thật tính bằng Dijkstra trên đồ thị đường | `geo.ts`, `snap.ts` |
| C9 | `Math.min(1, Math.sqrt(h))` ở `geo.ts` làm gì? | Tránh sai số làm tròn đẩy giá trị vượt 1 khiến `asin` trả NaN | `geo.ts` dòng 16 |
| C10 | `nearestNode` dùng `<` hay `<=`, vì sao? | `<` nên khi hai nút bằng khoảng cách thì giữ nút có id nhỏ hơn, kết quả ổn định | `snap.ts` |
| C11 | Nearest Neighbor là gì và có tối ưu không? | Mỗi bước đi tới điểm chưa ghé gần nhất. Độ phức tạp O(n²), **không** đảm bảo tối ưu | `tsp.ts` dòng 13–45 |
| C12 | Dòng 34–37 của `nearestNeighbor` để làm gì? | Phòng trường hợp mọi điểm còn lại cách `Infinity`: vẫn chọn một điểm chưa ghé để tour đủ điểm | `tsp.ts` dòng 34–37 |
| C13 | 2-opt làm gì? | Thử đảo ngược một đoạn của lộ trình, nếu tổng ngắn đi thì giữ, lặp đến khi không cải thiện được | `tsp.ts` dòng 48–75 |
| C14 | Vì sao điều kiện là `candLen < bestLen - 1e-9`? | Tránh lặp vô hạn do sai số số thực khi hai độ dài gần bằng nhau | `tsp.ts` dòng 65 |
| C15 | Độ phức tạp một vòng của `twoOpt` trong code? | Có O(n²) ứng viên, mỗi ứng viên tạo mảng mới và gọi `routeLength` mất O(n), nên O(n³) mỗi vòng | |
| C16 | `routeLength` có tính đoạn quay về kho không? | Không. Lộ trình trong code là đường **mở**: từ kho qua các điểm theo thứ tự, không quay về | `tsp.ts` dòng 1–10 |
| C17 | `scheduleTrip` xử lý đến sớm hơn giờ mở khung thế nào? | Chờ đến giờ mở: `startService = max(arrive, window.start)` | `schedule.ts` dòng 25–27 |
| C18 | `lateIndex` là gì và `splitTrip` làm gì? | Vị trí đơn trễ **đầu tiên**. `splitTrip` giữ các đơn trước đó, chuyển từ đơn trễ trở đi sang chuyến khác | `schedule.ts` |

## D. Dữ liệu và giao diện (Phúc)

| # | Câu hỏi | Đáp án ngắn | Chỗ trong code |
|---|---|---|---|
| D1 | `parseOrdersJson` kiểm tra những gì? | Mỗi đơn có `id` không rỗng, tọa độ là số trong miền hợp lệ, giờ bắt đầu sớm hơn giờ kết thúc, thời gian giao không âm, loại hàng thuộc `thuong`, `dong-lanh`, `cong-kenh`; sai thì báo lỗi tiếng Việt kèm số thứ tự đơn | `src/ui/io.ts` |
| D2 | Vì sao cấm dấu phẩy, ngoặc kép, xuống dòng trong mã đơn? | Các ký tự đó làm lệch cột khi xuất CSV | `io.ts` (hàm `checkOrder`) |
| D3 | Khi nạp file lỗi, danh sách đơn cũ ra sao? | Giữ nguyên, chỉ hiện câu báo lỗi | `App.tsx` (`handleFile`) |
| D4 | Giờ trong dữ liệu biểu diễn thế nào? | Trong JSON là số phút tính từ 0h (480 là 8:00); trong CSV ghi dạng `HH:MM` và được đổi bằng `hhmmToMin`, xuất ra bằng `minToHhmm` | `io.ts` |

## E. Câu hỏi "đổi code thì sao" (hay bị hỏi)

| # | Nếu đổi | Điều gì xảy ra |
|---|---|---|
| E1 | `<=` thành `<` trong `canFollow` | Hai đơn cùng nút đường, khung giờ vừa khít, sẽ bị coi là xung đột (485 < 485 sai) |
| E2 | `distM[j][i]` thành `distM[i][j]` cho chiều ngược | Sai với đường một chiều vì quãng đường hai chiều khác nhau |
| E3 | Bỏ `Math.max(arrive, windows[i].start)` trong `scheduleTrip` | Đến sớm vẫn giao ngay, giờ giao có thể nằm trước giờ mở khung |
| E4 | Bỏ bước phá đối xứng (`Math.min(usedColors + 1, k)`) ở `exact` | Vẫn đúng nhưng thử nhiều nhánh trùng nhau, chậm hơn nhiều |
| E5 | Xếp Greedy theo bậc giảm dần thay vì thứ tự trong file | Chính là Welsh–Powell |
| E6 | Tăng bán kính xung đột từ 5000 lên 8000 m | Lý do khoảng cách ít cạnh hơn, đồ thị thưa hơn, thường cần ít chuyến hơn |

## F. Câu hỏi tổng hợp (khi giám khảo muốn xem cả chuỗi)

1. Từ một file đơn hàng, hãy kể thứ tự các bước đến khi có lịch trình cho shipper. (Nạp đơn, ghép nút đường, Dijkstra tạo ma trận khoảng cách, đồ thị xung đột, tô màu, sắp lộ trình mỗi chuyến, kiểm tra khung giờ và tách chuyến, phân cho shipper theo ca.)
2. Vì sao dùng nhiều thuật toán tô màu mà không chỉ quay lui? (NP-khó; quay lui chỉ dùng được tới 20 đơn.)
3. Nếu có 100 đơn, bạn dùng thuật toán nào và vì sao? (DSatur hoặc Welsh–Powell; không dùng quay lui.)
4. Kết quả "2 chuyến" của `demo-8` đúng hay sai, làm sao chứng minh? (Có cạnh nên χ ≥ 2, tô được 2 màu nên χ = 2.)

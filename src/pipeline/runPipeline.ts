import type { Coloring, ConflictGraph, Order, RoadGraph, Route } from '../core/types';
import type { PipelineOptions } from '../core/config';
import { travelMin } from '../core/config';
import { snapOrders, nearestNode } from '../map/snap';
import { dijkstra, pathTo } from '../algorithms/shortest-path/dijkstra';
import { ALGORITHMS } from '../algorithms/coloring/index';
import { buildConflictGraph } from '../conflict/buildConflictGraph';
import { nearestNeighbor, twoOpt, routeLength } from '../algorithms/routing/tsp';
import { scheduleTrip, splitTrip } from '../algorithms/routing/schedule';

export interface PipelineResult {
    orders: Order[]; //Các đơn đã có nodeId
    conflict: ConflictGraph;
    coloring: Coloring;
    routes: Route[]; //route.color = số thứ tự chuyến (0,1,2,...)
}

/** Đơn hàng + bản đồ -> các chuyến đã chia cho shipper theo ca. */
export function runPipeline(orders: Order[], road: RoadGraph, algorithm: string, opts: PipelineOptions): PipelineResult {
    // PHẦN A: Chuẩn bị dữ liệu

    // Bước 1: Gắn mỗi đơn vào nút đường gần nhất, tìm nút có đường gần kho nhất.
    const snapped = snapOrders(orders, road);
    const depotNode = nearestNode(road, opts.depot);

    // Bước 2: Danh sách điểm cần đi. Vị trí 0 là kho, vị trí i + 1 là đơn thứ i.
    const pts = [depotNode, ...snapped.map((o) => o.nodeId as number)];
    //Chạy Dijkstra từ mỗi điểm. sp[a] cho biết khoảng cách từ pts[a] tới mọi nút khác trên đường.
    const sp = pts.map((source) => dijkstra(road, source));
    // D[a][b] = số mét từ điểm a tới điểm b (a, b là vị trí trong pts)
    const D = sp.map((result) => pts.map((target) => result.dist[target]));

    // Bước 3: bỏ hàng 0 và cột 0 (bỏ kho) => Khoảng cách giữa các đơn => Đồ thị xung đột
    const orderD = D.slice(1).map((row) => row.slice(1));
    const conflict = buildConflictGraph(snapped, orderD, opts);

    // Bước 4: Lấy thuật toán theo tên rồi tô màu
    const algo = ALGORITHMS[algorithm];
    if (!algo) throw new Error(`Không có thuật toán "${algorithm}"`);
    const coloring = algo(conflict.adj);

    const routes: Route[] = [];
    // ===== PHẦN B: mỗi màu thành một nhóm đơn =====
    // Hàm phụ: đi theo thứ tự tour, xuất phát từ kho lúc startMin.
    // Trả về vị trí đơn trễ đầu tiên, -1 nếu kịp hết.
    const lateIndexOf = (tour: number[], startMin: number): number => {
        const legs: number[] = []; // số phút đi từng chặng: kho → đơn đầu → đơn thứ hai → ...
        let prev = 0; // vị trí trong pts, bắt đầu ở kho
        for (const i of tour) {
            legs.push(travelMin(D[prev][i + 1], opts.speedKmh));
            prev = i + 1;
        }
        const windows = tour.map((i) => snapped[i].window);
        const service = tour.map((i) => snapped[i].serviceMin);
        return scheduleTrip(legs, windows, service, startMin).lateIndex;
    };

    // Bước 5: groups[c] = danh sách số thứ tự các đơn được tô màu c
    const groups: number[][] = [];
    coloring.colors.forEach((c, i) => {
        if (!groups[c]) groups[c] = [];
        groups[c].push(i);
    });
    // Hàng đợi các nhóm chờ xếp thành chuyến. Nhóm bị tách sẽ được thêm vào cuối.
    const queue: number[][] = groups.filter((g) => g !== undefined);

    while (queue.length > 0) {
        const group = queue.shift() as number[]; // lấy nhóm đầu hàng đợi

        // ===== PHẦN C: xếp nhóm thành một chuyến =====
        // Bước 7: chuyến thứ tripNo → shipper nào, ca nào, xuất phát lúc mấy giờ
        const tripNo = routes.length;
        const shipper = tripNo % opts.shippers;
        const shift = Math.floor(tripNo / opts.shippers);
        const startMin = opts.startMin + shift * opts.shiftMin;

        // Bước 6: ma trận con gồm kho + các đơn trong nhóm. idx[k] = vị trí trong pts (0 là kho).
        const idx = [0, ...group.map((i) => i + 1)];
        const sub = idx.map((a) => idx.map((b) => D[a][b]));
        // Cách 1: đường ngắn nhất (NN + 2-opt của Hải), nhưng cách này không nhìn khung giờ
        const shortTour = twoOpt(sub, nearestNeighbor(sub)).map((k) => group[k - 1]);
        // Cách 2: giao theo giờ hẹn, đơn nào hết hạn sớm giao trước
        const byDeadline = [...group].sort((x, y) => snapped[x].window.end - snapped[y].window.end);
        // Đường ngắn mà vẫn kịp giờ thì dùng, nếu không thì giao theo giờ hẹn
        let tour = lateIndexOf(shortTour, startMin) === -1 ? shortTour : byDeadline;

        // ===== PHẦN D: kiểm tra giờ, tách chuyến =====
        // Bước 8: có đơn trễ thì tách. Phần bị tách quay lại cuối hàng đợi, thành chuyến sau.
        const { kept, moved } = splitTrip(tour, lateIndexOf(tour, startMin));
        let feasible = true;
        if (kept.length > 0) {
            tour = kept;
            if (moved.length > 0) queue.push(moved);
        } else {
            // Ngay đơn đầu đã trễ: tách tiếp cũng vô ích, sẽ lặp mãi.
            // Giữ riêng đơn đầu thành một chuyến, đánh dấu không kịp giờ.
            feasible = false;
            if (tour.length > 1) queue.push(tour.slice(1));
            tour = tour.slice(0, 1);
        }

        // Bước 9: ghép đường đi thật trên bản đồ, từng chặng kho → đơn → đơn
        const path: number[] = [];
        let from = 0; // vị trí trong pts, bắt đầu ở kho
        for (const i of tour) {
            const seg = pathTo(sp[from].prev, pts[from], pts[i + 1]);
            // nút đầu chặng này trùng nút cuối chặng trước nên bỏ đi
            path.push(...(path.length === 0 ? seg : seg.slice(1)));
            from = i + 1;
        }
        const localTour = tour.map((i) => idx.indexOf(i + 1));

        routes.push({
            color: tripNo,
            shipper,
            shift,
            orderIds: tour.map((i) => snapped[i].id),
            path,
            lengthM: routeLength(sub, localTour),
            feasible,
        });
    }

    return { orders: snapped, conflict, coloring, routes };

}
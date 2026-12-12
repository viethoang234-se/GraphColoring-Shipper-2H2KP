// Kiểm tra đơn nằm ngoài vùng bản đồ (lỗi KT08 của T29).
// Đơn ở xa (ví dụ tọa độ Hà Nội) vẫn được ghép vào nút đường gần nhất của bản đồ Quận 1, cách hàng trăm km,
// nên lộ trình sẽ sai mà không ai biết. Ở đây chỉ CẢNH BÁO, không chặn: đơn ở rìa khu vực vẫn có thể hợp lệ.

import type { Order, RoadGraph } from '../core/types';
import { haversineM } from '../map/geo';
import { nearestNode } from '../map/snap';

/** Cách con đường gần nhất trên bản đồ hơn chừng này mét thì coi là ngoài vùng bản đồ. */
export const OFF_MAP_M = 1000;

/** Mã các đơn cách nút đường gần nhất của bản đồ hơn maxM mét. Bản đồ rỗng thì không cảnh báo. */
export function ordersOffMap(orders: Order[], road: RoadGraph, maxM = OFF_MAP_M): string[] {
  if (road.nodes.length === 0) return [];
  return orders.filter((o) => haversineM(o.pos, road.nodes[nearestNode(road, o.pos)]) > maxM).map((o) => o.id);
}

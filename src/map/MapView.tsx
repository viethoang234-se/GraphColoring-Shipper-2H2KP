import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, CircleMarker, Polyline, Tooltip } from 'react-leaflet';
import type { LatLng, Order, RoadGraph, Route } from '../core/types';
import { minToHhmm } from '../ui/io';
import { colorOf } from '../ui/palette';

interface Props {
  road: RoadGraph;
  orders: Order[];
  routes: Route[];
  depot: LatLng;
}

export function MapView({ road, orders, routes, depot }: Props) {
  // Ánh xạ mỗi orderId sang chuyến chứa nó để lấy màu và số chuyến
  const routeByOrder = new Map<string, Route>();
  for (const route of routes) {
    for (const id of route.orderIds) {
      routeByOrder.set(id, route);
    }
  }

  return (
    <MapContainer center={[depot.lat, depot.lng]} zoom={15} style={{ height: 520, width: '100%' }}>
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />

      {/* Lộ trình từng chuyến bám theo các nút đường thật */}
      {routes.map((route) => {
        const positions: [number, number][] = route.path
          .map((id) => road.nodes[id])
          .filter((node) => node !== undefined)
          .map((node) => [node.lat, node.lng]);
        if (positions.length < 2) return null;
        return (
          <Polyline
            key={route.color}
            positions={positions}
            pathOptions={{ color: colorOf(route.color), weight: 4, opacity: 0.85 }}
          />
        );
      })}

      {/* Vị trí kho */}
      <CircleMarker
        center={[depot.lat, depot.lng]}
        radius={10}
        pathOptions={{ color: '#000000', fillColor: '#000000', fillOpacity: 0.9 }}
      >
        <Tooltip>Kho</Tooltip>
      </CircleMarker>

      {/* Các đơn hàng */}
      {orders.map((order) => {
        const route = routeByOrder.get(order.id);
        const color = colorOf(route ? route.color : -1);
        return (
          <CircleMarker
            key={order.id}
            center={[order.pos.lat, order.pos.lng]}
            radius={7}
            pathOptions={{ color, fillColor: color, fillOpacity: 0.85 }}
          >
            <Tooltip>
              <div>
                <strong>{order.id}</strong>
                <br />
                Khung giờ: {minToHhmm(order.window.start)}–{minToHhmm(order.window.end)}
                <br />
                {route ? `Chuyến ${route.color + 1}` : 'Chưa xếp chuyến'}
              </div>
            </Tooltip>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
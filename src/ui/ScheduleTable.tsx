import type { Route } from '../core/types';
import { colorOf } from './palette';
import { scheduleRows } from './schedule';

interface Props {
  routes: Route[];
}

/** Bảng lịch trình: mỗi dòng là một chuyến giao. Phần tính toán nằm trong scheduleRows (schedule.ts). */
export function ScheduleTable({ routes }: Props) {
  const rows = scheduleRows(routes);

  if (rows.length === 0) return <p className="empty-note">Chưa có chuyến nào. Nạp dữ liệu rồi bấm Chạy.</p>;

  return (
    <table className="schedule-table">
      <thead>
        <tr>
          <th>Chuyến</th>
          <th>Shipper</th>
          <th>Ca</th>
          <th>Các đơn</th>
          <th>Quãng đường (km)</th>
          <th>Trạng thái</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.trip}>
            <td>
              {/* Ô màu cùng màu với chuyến trên bản đồ: chuyến thứ trip dùng màu số trip - 1 */}
              <span className="trip-swatch" style={{ background: colorOf(r.trip - 1) }} />
              {r.trip}
            </td>
            <td>{r.shipper}</td>
            <td>{r.shift}</td>
            <td>{r.stops}</td>
            <td>{r.km}</td>
            <td>
              {r.ok ? (
                <span className="badge badge-ok">Kịp giờ</span>
              ) : (
                <span className="badge badge-late">Không kịp giờ</span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

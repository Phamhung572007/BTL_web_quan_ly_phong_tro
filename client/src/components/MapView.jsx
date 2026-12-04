import { useEffect } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './MapView.css'

const defaultCenter = [21.0285, 105.8542]
const markerIcon = L.divIcon({
  className: 'stay-map-marker',
  html: '<span></span>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
})

function getPosition(item) {
  const coordinates = item?.viTri?.coordinates || item?.dayTro?.viTri?.coordinates
    || item?.dayTroId?.viTri?.coordinates || item?.phong?.dayTroId?.viTri?.coordinates
  if (Array.isArray(coordinates) && coordinates.length === 2) {
    const [lng, lat] = coordinates.map(Number)
    if (Number.isFinite(lat) && Number.isFinite(lng)) return [lat, lng]
  }
  if (item?.toaDo?.lat == null || item?.toaDo?.lng == null || item.toaDo.lat === '' || item.toaDo.lng === '') return null
  const lat = Number(item.toaDo.lat)
  const lng = Number(item.toaDo.lng)
  return Number.isFinite(lat) && Number.isFinite(lng) ? [lat, lng] : null
}

function FitToResults({ items, selectedId }) {
  const map = useMap()
  useEffect(() => {
    const selected = items.find((item) => String(item._id) === String(selectedId))
    const position = selected ? getPosition(selected) : null
    if (position) map.flyTo(position, Math.max(map.getZoom(), 14), { duration: 0.35 })
    else {
      const positions = items.map(getPosition).filter(Boolean)
      if (positions.length > 1) map.fitBounds(positions, { padding: [28, 28], maxZoom: 14 })
      else if (positions.length === 1) map.setView(positions[0], 14)
    }
  }, [items, map, selectedId])
  return null
}

export default function MapView({ items = [], selectedId, onSelect, label = 'Kết quả trên bản đồ' }) {
  const mappable = items.map((item) => ({ item, position: getPosition(item) })).filter(({ position }) => position)
  if (!mappable.length) {
    return <div className="stay-map-empty" role="status">Chưa có tọa độ bản đồ cho kết quả này.</div>
  }
  const initialPosition = getPosition(mappable.find(({ item }) => String(item._id) === String(selectedId))?.item) || mappable[0].position

  return (
    <div className="stay-map" role="region" aria-label={label}>
      <MapContainer center={initialPosition || defaultCenter} zoom={13} scrollWheelZoom className="stay-map__canvas">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitToResults items={items} selectedId={selectedId} />
        {mappable.map(({ item, position }) => (
          <Marker
            key={item._id}
            position={position}
            icon={markerIcon}
            eventHandlers={{ click: () => onSelect?.(item) }}
          >
            <Popup>
              <strong>{item.tieuDe || item.tenDayTro || 'Địa điểm'}</strong>
              <div>{item.khuVuc || item.khuVucMongMuon || item.diaChi || ''}</div>
              {item.giaThue != null && <div>{Number(item.giaThue).toLocaleString('vi-VN')} đ / tháng</div>}
              {item.nganSachToiDa != null && <div>Ngân sách {Number(item.nganSachToiDa).toLocaleString('vi-VN')} đ / tháng</div>}
              {onSelect && <button className="stay-map__select" type="button" onClick={() => onSelect(item)}>Xem thông tin</button>}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <p className="stay-map__caption">Đang hiển thị {mappable.length} địa điểm có tọa độ.</p>
    </div>
  )
}

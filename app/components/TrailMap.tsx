'use client'

import { useEffect, useState, useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { trailPoints, trailRoutes, TrailPoint, TrailRoute, getTopTrailPoints } from '../lib/trail-data'

// 修复 Leaflet 默认图标问题
const defaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
})

// 创建热度图标
function createHeatIcon(rank: number): L.DivIcon {
    const colors: Record<number, string> = {
        1: '#FF4444',
        2: '#FF6B6B', 
        3: '#FF8888',
        4: '#FFA500',
        5: '#FFBB33',
        6: '#FFCC55',
        7: '#88C100',
        8: '#66B100',
        9: '#44A100',
        10: '#229100'
    }
    const color = colors[rank] || '#667eea'
    
    return L.divIcon({
        className: 'heat-marker',
        html: `<div style="
            width: 32px;
            height: 32px;
            background: ${color};
            border: 3px solid white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            font-weight: bold;
            color: white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        ">${rank}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16]
    })
}

// 普通徒步图标
const hikingIcon = L.divIcon({
    className: 'hiking-marker',
    html: `<div style="
        width: 28px;
        height: 28px;
        background: linear-gradient(135deg, #667eea, #764ba2);
        border: 2px solid white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        box-shadow: 0 2px 6px rgba(0,0,0,0.2);
    ">🏔️</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14]
})

// 线路起点图标
const routeStartIcon = L.divIcon({
    className: 'route-start-marker',
    html: `<div style="
        width: 24px;
        height: 24px;
        background: #34a853;
        border: 2px solid white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        color: white;
        font-weight: bold;
        box-shadow: 0 2px 6px rgba(0,0,0,0.2);
    ">▶</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
})

interface MapEventsProps {
    onZoomChange: (zoom: number) => void
    onBoundsChange: (bounds: L.LatLngBounds) => void
}

function MapEvents({ onZoomChange, onBoundsChange }: MapEventsProps) {
    const map = useMap()
    
    useEffect(() => {
        onZoomChange(map.getZoom())
        onBoundsChange(map.getBounds())
    }, [map, onZoomChange, onBoundsChange])
    
    useMapEvents({
        zoomend: () => {
            onZoomChange(map.getZoom())
            onBoundsChange(map.getBounds())
        },
        moveend: () => {
            onBoundsChange(map.getBounds())
        }
    })
    
    return null
}

interface TrailMapProps {
    onSelectRoute?: (route: TrailRoute | null) => void
}

export default function TrailMap({ onSelectRoute }: TrailMapProps) {
    const [mapType, setMapType] = useState<'vector' | 'satellite'>('vector')
    const [zoom, setZoom] = useState(4)
    const [bounds, setBounds] = useState<L.LatLngBounds | null>(null)
    const [selectedRoute, setSelectedRoute] = useState<TrailRoute | null>(null)
    const [selectedPoint, setSelectedPoint] = useState<TrailPoint | null>(null)
    
    const topPoints = useMemo(() => getTopTrailPoints(10), [])
    const otherPoints = useMemo(() => {
        const topIds = new Set(topPoints.map(p => p.id))
        return trailPoints.filter(p => !topIds.has(p.id))
    }, [topPoints])
    
    const visibleRoutes = useMemo(() => {
        if (!bounds || zoom < 6) return []
        return trailRoutes.filter(route => 
            route.points.some(p => bounds.contains([p.lat, p.lng]))
        )
    }, [bounds, zoom])
    
    const handleRouteClick = (route: TrailRoute) => {
        setSelectedRoute(route)
        onSelectRoute?.(route)
    }
    
    const handlePointClick = (point: TrailPoint) => {
        setSelectedPoint(point)
        setSelectedRoute(null)
        onSelectRoute?.(null)
    }
    
    const closeRouteDetail = () => {
        setSelectedRoute(null)
        onSelectRoute?.(null)
    }

    return (
        <div className="trail-map-container">
            {/* 地图切换按钮 */}
            <div className="map-controls">
                <button 
                    className={`map-type-btn ${mapType === 'vector' ? 'active' : ''}`}
                    onClick={() => setMapType('vector')}
                >
                    🗺️ 矢量地图
                </button>
                <button 
                    className={`map-type-btn ${mapType === 'satellite' ? 'active' : ''}`}
                    onClick={() => setMapType('satellite')}
                >
                    🛰️ 影像地图
                </button>
            </div>
            
            {/* 图例 */}
            <div className="map-legend">
                <div className="legend-title">热度排名</div>
                <div className="legend-items">
                    {[1,2,3,4,5,6,7,8,9,10].map(r => (
                        <span key={r} className="legend-item" style={{
                            background: `hsl(${120 - r * 12}, 80%, 45%)`
                        }}>{r}</span>
                    ))}
                </div>
                <div className="legend-note">🏔️ 其他徒步点</div>
            </div>
            
            {/* 地图 */}
            <MapContainer
                center={[35, 105]}
                zoom={4}
                minZoom={3}
                maxZoom={18}
                className="trail-map"
            >
                <MapEvents 
                    onZoomChange={setZoom} 
                    onBoundsChange={setBounds}
                />
                
                {mapType === 'vector' ? (
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                ) : (
                    <>
                        <TileLayer
                            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                        />
                        <TileLayer
                            url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
                        />
                    </>
                )}
                
                {/* 热门点位（缩放级别较小时显示） */}
                {zoom < 8 && topPoints.map((point, index) => (
                    <Marker
                        key={point.id}
                        position={[point.lat, point.lng]}
                        icon={createHeatIcon(index + 1)}
                        eventHandlers={{
                            click: () => handlePointClick(point)
                        }}
                    >
                        <Popup>
                            <div className="point-popup">
                                <strong>{point.name}</strong>
                                <span>热度: {point.heat}</span>
                                <span>难度: {point.difficulty}</span>
                            </div>
                        </Popup>
                    </Marker>
                ))}
                
                {/* 其他点位 */}
                {zoom < 8 && otherPoints.map(point => (
                    <Marker
                        key={point.id}
                        position={[point.lat, point.lng]}
                        icon={hikingIcon}
                        eventHandlers={{
                            click: () => handlePointClick(point)
                        }}
                    >
                        <Popup>
                            <div className="point-popup">
                                <strong>{point.name}</strong>
                                <span>热度: {point.heat}</span>
                                <span>难度: {point.difficulty}</span>
                            </div>
                        </Popup>
                    </Marker>
                ))}
                
                {/* 线路（缩放级别较大时显示） */}
                {zoom >= 6 && visibleRoutes.map(route => (
                    <div key={route.id}>
                        <Polyline
                            positions={route.points.map(p => [p.lat, p.lng])}
                            pathOptions={{
                                color: selectedRoute?.id === route.id ? '#1a73e8' : '#667eea',
                                weight: selectedRoute?.id === route.id ? 5 : 3,
                                opacity: 0.8
                            }}
                            eventHandlers={{
                                click: () => handleRouteClick(route)
                            }}
                        />
                        <Marker
                            position={[route.points[0].lat, route.points[0].lng]}
                            icon={routeStartIcon}
                            eventHandlers={{
                                click: () => handleRouteClick(route)
                            }}
                        />
                    </div>
                ))}
            </MapContainer>
            
            {/* 线路详情面板 */}
            {selectedRoute && (
                <div className="route-detail-panel">
                    <button className="close-btn" onClick={closeRouteDetail}>×</button>
                    <h3>{selectedRoute.name}</h3>
                    <p className="route-desc">{selectedRoute.description}</p>
                    
                    <div className="route-stats">
                        <div className="stat">
                            <span className="stat-value">{selectedRoute.distance}km</span>
                            <span className="stat-label">总距离</span>
                        </div>
                        <div className="stat">
                            <span className="stat-value">{selectedRoute.duration}h</span>
                            <span className="stat-label">预计时间</span>
                        </div>
                        <div className="stat">
                            <span className="stat-value">{selectedRoute.elevation}m</span>
                            <span className="stat-label">最高海拔</span>
                        </div>
                        <div className="stat">
                            <span className="stat-value">{selectedRoute.difficulty}</span>
                            <span className="stat-label">难度等级</span>
                        </div>
                    </div>
                    
                    <div className="route-info">
                        <div className="info-item">
                            <strong>🏔️ 最佳季节</strong>
                            <span>{selectedRoute.bestSeason}</span>
                        </div>
                        <div className="info-item">
                            <strong>📍 所在地区</strong>
                            <span>{selectedRoute.region}</span>
                        </div>
                    </div>
                    
                    <div className="route-section">
                        <h4>🎒 推荐装备</h4>
                        <div className="equipment-list">
                            {selectedRoute.equipments.map((eq, i) => (
                                <span key={i} className="equipment-tag">{eq}</span>
                            ))}
                        </div>
                    </div>
                    
                    <div className="route-section">
                        <h4>💡 徒步贴士</h4>
                        <ul className="tips-list">
                            {selectedRoute.tips.map((tip, i) => (
                                <li key={i}>{tip}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
            
            <style>{`
                .trail-map-container {
                    position: relative;
                    width: 100%;
                    height: 100%;
                }
                
                .trail-map {
                    width: 100%;
                    height: 100%;
                    z-index: 1;
                }
                
                .map-controls {
                    position: absolute;
                    top: 12px;
                    right: 12px;
                    z-index: 1000;
                    display: flex;
                    gap: 8px;
                }
                
                .map-type-btn {
                    padding: 8px 16px;
                    background: white;
                    border: 1px solid #dadce0;
                    border-radius: 20px;
                    font-size: 13px;
                    cursor: pointer;
                    transition: all 0.2s;
                    box-shadow: 0 2px 6px rgba(0,0,0,0.1);
                }
                
                .map-type-btn:hover {
                    background: #f8f9fa;
                }
                
                .map-type-btn.active {
                    background: #1a73e8;
                    color: white;
                    border-color: #1a73e8;
                }
                
                .map-legend {
                    position: absolute;
                    bottom: 12px;
                    left: 12px;
                    z-index: 1000;
                    background: white;
                    padding: 12px;
                    border-radius: 12px;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                    font-size: 12px;
                }
                
                .legend-title {
                    font-weight: 600;
                    margin-bottom: 8px;
                    color: #202124;
                }
                
                .legend-items {
                    display: flex;
                    gap: 4px;
                    margin-bottom: 8px;
                }
                
                .legend-item {
                    width: 20px;
                    height: 20px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 10px;
                    color: white;
                    font-weight: bold;
                }
                
                .legend-note {
                    color: #5f6368;
                    font-size: 11px;
                }
                
                .point-popup {
                    min-width: 150px;
                }
                
                .point-popup strong {
                    display: block;
                    font-size: 14px;
                    margin-bottom: 6px;
                    color: #202124;
                }
                
                .point-popup span {
                    display: block;
                    font-size: 12px;
                    color: #5f6368;
                    margin-bottom: 2px;
                }
                
                .route-detail-panel {
                    position: absolute;
                    top: 0;
                    right: 0;
                    width: 320px;
                    height: 100%;
                    background: white;
                    z-index: 1000;
                    overflow-y: auto;
                    box-shadow: -4px 0 20px rgba(0,0,0,0.1);
                    padding: 20px;
                    animation: slideIn 0.3s ease;
                }
                
                @keyframes slideIn {
                    from { transform: translateX(100%); }
                    to { transform: translateX(0); }
                }
                
                .close-btn {
                    position: absolute;
                    top: 12px;
                    right: 12px;
                    width: 32px;
                    height: 32px;
                    border: none;
                    background: #f8f9fa;
                    border-radius: 50%;
                    font-size: 20px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #5f6368;
                }
                
                .close-btn:hover {
                    background: #e8eaed;
                }
                
                .route-detail-panel h3 {
                    font-size: 18px;
                    font-weight: 600;
                    color: #202124;
                    margin: 0 0 12px 0;
                    padding-right: 30px;
                }
                
                .route-desc {
                    font-size: 13px;
                    color: #5f6368;
                    line-height: 1.6;
                    margin-bottom: 16px;
                }
                
                .route-stats {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 12px;
                    margin-bottom: 16px;
                }
                
                .route-stats .stat {
                    background: #f8f9fa;
                    padding: 12px;
                    border-radius: 12px;
                    text-align: center;
                }
                
                .stat-value {
                    display: block;
                    font-size: 18px;
                    font-weight: 600;
                    color: #1a73e8;
                }
                
                .stat-label {
                    display: block;
                    font-size: 11px;
                    color: #5f6368;
                    margin-top: 2px;
                }
                
                .route-info {
                    margin-bottom: 16px;
                }
                
                .info-item {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 8px 0;
                    border-bottom: 1px solid #f0f0f0;
                }
                
                .info-item strong {
                    color: #202124;
                    font-size: 13px;
                }
                
                .info-item span {
                    color: #5f6368;
                    font-size: 13px;
                }
                
                .route-section {
                    margin-bottom: 16px;
                }
                
                .route-section h4 {
                    font-size: 14px;
                    font-weight: 600;
                    color: #202124;
                    margin: 0 0 10px 0;
                }
                
                .equipment-list {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 6px;
                }
                
                .equipment-tag {
                    padding: 4px 10px;
                    background: #e8f0fe;
                    color: #1a73e8;
                    border-radius: 12px;
                    font-size: 12px;
                }
                
                .tips-list {
                    margin: 0;
                    padding-left: 20px;
                }
                
                .tips-list li {
                    font-size: 13px;
                    color: #5f6368;
                    line-height: 1.6;
                    margin-bottom: 6px;
                }
                
                @media (max-width: 768px) {
                    .route-detail-panel {
                        width: 100%;
                        height: 50%;
                        top: auto;
                        bottom: 0;
                        border-radius: 20px 20px 0 0;
                        box-shadow: 0 -4px 20px rgba(0,0,0,0.1);
                    }
                    
                    @keyframes slideIn {
                        from { transform: translateY(100%); }
                        to { transform: translateY(0); }
                    }
                    
                    .map-legend {
                        display: none;
                    }
                }
            `}</style>
        </div>
    )
}
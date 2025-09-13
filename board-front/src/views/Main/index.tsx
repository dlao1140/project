import React, { useState, useEffect } from 'react';
import { Map, MapMarker, MapTypeControl, Polyline, ZoomControl } from 'react-kakao-maps-sdk';
import SearchSidebar from 'components/Map/SearchSidebar';
import useKakaoSearch from 'hooks/Map/useKakaoSearch.hock';
import './style.css';
import RelatedPostsSidebar from 'components/RelatedPostsSidebar';
import { BoardListItem } from 'types/interface';
// import { getPedestrianRoute } from 'apis'; // ← 프록시 이슈 회피 위해 일단 fetch 절대경로 사용
import { ResponseDto } from 'apis/response';

// Haversine formula functions
function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // km
}
function deg2rad(deg: number) { return deg * (Math.PI / 180); }

type LatLng = { lat: number; lng: number };

export default function Main() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const { searchResults, center, searchPlaces } = useKakaoSearch();

  // ✅ 마운트 시 딱 1번만 실행
  useEffect(() => {
    searchPlaces('한밭대학교');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ===== 일직선 거리 모드 =====
  const [isDistanceMode, setIsDistanceMode] = useState<boolean>(false);
  const [distancePoints, setDistancePoints] = useState<kakao.maps.LatLng[]>([]);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);

  // ===== 경로(보행자) 모드 =====
  const [isRouteMode, setIsRouteMode] = useState<boolean>(false);
  const [routeSelectPoints, setRouteSelectPoints] = useState<kakao.maps.LatLng[]>([]);
  const [routePath, setRoutePath] = useState<LatLng[]>([]);
  const [routeInfo, setRouteInfo] = useState<{ totalDistance?: number; totalTime?: number } | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  // ===== 관련 게시물 사이드바 =====
  const [showRelatedPosts, setShowRelatedPosts] = useState<boolean>(false);
  const [relatedPosts, setRelatedPosts] = useState<BoardListItem[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<any | null>(null);

  const handleSearch = (start: string, goal: string) => {
    if (start) searchPlaces(start);
    setShowRelatedPosts(false);
  };

  const handlePlaceClick = (place: any) => {
    setSelectedIndex(searchResults.indexOf(place));
    setSelectedPlace(place);
  };

  // ============ 모드 전환/리셋 ============
  const resetDistanceState = () => {
    setDistancePoints([]);
    setDistanceKm(null);
  };
  const resetRouteState = () => {
    setRouteSelectPoints([]);
    setRoutePath([]);
    setRouteInfo(null);
    setRouteLoading(false);
    setRouteError(null);
  };

  const toggleDistanceMode = () => {
    setIsDistanceMode(prev => {
      const newMode = !prev;
      if (newMode) {
        setIsRouteMode(false);
        resetRouteState();
      } else {
        resetDistanceState();
      }
      return newMode;
    });
  };

  const toggleRouteMode = () => {
    setIsRouteMode(prev => {
      const newMode = !prev;
      if (newMode) {
        setIsDistanceMode(false);
        resetDistanceState();
      } else {
        resetRouteState();
      }
      return newMode;
    });
  };

  // ============ 지도 클릭 핸들러 ============
  const handleMapClick = (_: kakao.maps.Map, mouseEvent: kakao.maps.event.MouseEvent) => {
    const clickedLatLng = mouseEvent.latLng;

    // 1) 일직선 거리 모드
    if (isDistanceMode) {
      const newPts = [...distancePoints, clickedLatLng];
      if (newPts.length === 1) {
        setDistancePoints(newPts);
        setDistanceKm(null);
        return;
      }
      if (newPts.length === 2) {
        const [p1, p2] = newPts;
        const km = getDistanceFromLatLonInKm(p1.getLat(), p1.getLng(), p2.getLat(), p2.getLng());
        setDistancePoints(newPts);
        setDistanceKm(km);
        return;
      }
      setDistancePoints([clickedLatLng]);
      setDistanceKm(null);
      return;
    }

    // 2) 경로(보행자) 모드
    if (isRouteMode) {
      const next = [...routeSelectPoints, clickedLatLng];
      if (next.length === 1) {
        setRouteSelectPoints(next);
        setRouteError(null);
        setRoutePath([]);
        setRouteInfo(null);
        return;
      }
      if (next.length === 2) {
        setRouteSelectPoints(next);
        setRouteLoading(true);
        setRouteError(null);
        setRoutePath([]);
        setRouteInfo(null);

        const [s, e] = next;
        const start = { lat: s.getLat(), lng: s.getLng() };
        const end = { lat: e.getLat(), lng: e.getLng() };

        // ✅ 절대경로 fetch: 프록시/베이스URL 문제 회피
        fetch('http://127.0.0.1:4000/api/tmap/pedestrian', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ start, end })
        })
          .then(async (r) => {
            if (!r.ok) {
              const text = await r.text();
              throw new Error(`HTTP ${r.status} ${text}`);
            }
            return r.json();
          })
          .then((res) => {
            const { coords, summary } = parseTmapGeoJSON(res);
            setRoutePath(coords);
            setRouteInfo(summary ?? null);
          })
          .catch((err: unknown) => {
            console.error(err);
            setRouteError('경로를 불러오지 못했습니다.');
          })
          .finally(() => setRouteLoading(false));
        return;
      }
      setRouteSelectPoints([clickedLatLng]);
      setRoutePath([]);
      setRouteInfo(null);
      setRouteError(null);
      return;
    }
  };

  // ============ Tmap GeoJSON 파서 ============
  function parseTmapGeoJSON(geojson: any): { coords: LatLng[]; summary?: { totalDistance?: number; totalTime?: number } } {
    const features = geojson?.features ?? [];
    const lineFeatures = features.filter((f: any) => f?.geometry?.type === 'LineString');
    const coords: LatLng[] = lineFeatures.flatMap((f: any) =>
      (f.geometry.coordinates ?? []).map(([lng, lat]: [number, number]) => ({ lat, lng }))
    );

    const summaryFeature = features.find((f: any) => f?.properties?.totalDistance || f?.properties?.totalTime);
    const summary = summaryFeature?.properties
      ? { totalDistance: summaryFeature.properties.totalDistance, totalTime: summaryFeature.properties.totalTime }
      : undefined;

    return { coords, summary };
  }

  const formatDistance = (km: number) => (km < 1 ? `${(km * 1000).toFixed(0)} m` : `${km.toFixed(2)} km`);
  const formatMeters = (m?: number) => (m == null ? '' : m < 1000 ? `${m} m` : `${(m / 1000).toFixed(2)} km`);
  const formatMinutes = (sec?: number) => (sec == null ? '' : `${Math.round(sec / 60)} min`);

  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);

  return (
    <div className='main-wrapper'>
      <SearchSidebar
        searchResults={searchResults}
        onClickItem={handlePlaceClick}
        selectedIndex={selectedIndex}
        isOpen={isSidebarOpen}
        toggleOpen={toggleSidebar}
        onSearch={handleSearch}
      />
      {showRelatedPosts && selectedPlace && (
        <RelatedPostsSidebar
          placeName={selectedPlace.place_name}
          relatedPosts={relatedPosts}
          onClose={() => setShowRelatedPosts(false)}
        />
      )}

      {/* 버튼 2개 */}
      <button
        className={`distance-toggle-button ${isDistanceMode ? 'active' : ''}`}
        onClick={toggleDistanceMode}
        style={{ right: 130 }}
      >
        {isDistanceMode ? '일직선 거리 종료' : '일직선 거리'}
      </button>

      <button
        className={`distance-toggle-button ${isRouteMode ? 'active' : ''}`}
        onClick={toggleRouteMode}
        style={{ right: 10 }}
      >
        {isRouteMode ? '경로 보기 종료' : '두 지점 경로'}
      </button>

      {/* 오버레이 */}
      {isDistanceMode && distanceKm !== null && (
        <div className="distance-overlay">
          선택된 두 지점 사이의 직선 거리는 약 {formatDistance(distanceKm)} 입니다.
        </div>
      )}
      {isRouteMode && (routeLoading || routeError || routeInfo) && (
        <div className="distance-overlay">
          {routeLoading && '경로를 불러오는 중...'}
          {!routeLoading && routeError && routeError}
          {!routeLoading && !routeError && routeInfo && (
            <>
              보행자 경로&nbsp;
              {routeInfo.totalDistance != null && <>거리: {formatMeters(routeInfo.totalDistance)}&nbsp;</>}
              {routeInfo.totalTime != null && <>시간: {formatMinutes(routeInfo.totalTime)}</>}
            </>
          )}
        </div>
      )}

      <Map
        center={center}
        style={{ width: '100%', height: '100vh' }}
        level={4}
        onClick={handleMapClick}
      >
        <MapTypeControl position="TOPRIGHT" />
        <ZoomControl position="RIGHT" />

        {/* 검색 결과 마커 */}
        {searchResults.map((place, index) => (
          <MapMarker
            key={`search-${index}`}
            position={{ lat: parseFloat(place.y), lng: parseFloat(place.x) }}
            onClick={() => handlePlaceClick(place)}
            clickable={true}
          >
            {selectedIndex === index && (
              <div className="marker-info">
                <strong>{place.place_name}</strong>
              </div>
            )}
          </MapMarker>
        ))}

        {/* 일직선 거리 모드: 선택 지점 마커 */}
        {isDistanceMode && distancePoints.map((p, idx) => (
          <MapMarker
            key={`distpoint-${idx}`}
            position={{ lat: p.getLat(), lng: p.getLng() }}
            image={{
              src: "https://t1.daumcdn.net/localimg/localimages/07/mapapidoc/marker_red.png",
              size: { width: 64, height: 69 },
              options: { offset: { x: 27, y: 69 } },
            }}
          />
        ))}

        {/* 일직선 거리 모드: 선 */}
        {isDistanceMode && distancePoints.length === 2 && (
          <Polyline
            path={distancePoints.map(p => ({ lat: p.getLat(), lng: p.getLng() }))}
            strokeWeight={5}
            strokeColor={"#FF0000"}
            strokeOpacity={0.8}
            strokeStyle={"solid"}
          />
        )}

        {/* 경로 모드: 시작/도착 선택 마커 */}
        {isRouteMode && routeSelectPoints.map((p, idx) => (
  <MapMarker
    key={`routepick-${idx}`}
    position={{ lat: p.getLat(), lng: p.getLng() }}
    image={{
      src: idx === 0
        ? "https://t1.daumcdn.net/localimg/localimages/07/mapapidoc/markerStar.png" // 출발: 별
        : "https://t1.daumcdn.net/localimg/localimages/07/mapapidoc/markerStar.png", // 도착: 빨간 마커(유효 URL)
      size: idx === 0 ? { width: 24, height: 35 } : { width: 24, height: 35 },
      options: idx === 0 ? { offset: { x: 12, y: 35 } } : { offset: { x: 27, y: 69 } },
    }}
  />
))}

        {/* 경로 모드: Tmap 경로 Polyline */}
        {isRouteMode && routePath.length > 1 && (
          <Polyline
            path={routePath}
            strokeWeight={5}
            strokeColor={"#2E86DE"}
            strokeOpacity={0.8}
            strokeStyle={"solid"}
          />
        )}
      </Map>
    </div>
  );
}

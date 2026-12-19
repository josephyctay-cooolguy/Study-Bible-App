import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { MapPin, BookOpen, Navigation, Layers } from 'lucide-react';
import { MAP_LAYERS, MAP_PLACES, MAP_ROUTES } from '../data/maps';
import type { MapLayerId, MapPlace } from '../types';

interface MapsViewProps {
  focusPlaceId?: string;
  onJumpToScripture: (ref: string) => void;
}

export const MapsView: React.FC<MapsViewProps> = ({ focusPlaceId, onJumpToScripture }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [activeLayer, setActiveLayer] = useState<MapLayerId>('missionary-journeys');
  const [selectedPlace, setSelectedPlace] = useState<MapPlace | null>(null);

  // If navigated from a Study Note or Gospel Harmony place link
  useEffect(() => {
    if (!focusPlaceId) return;
    const found = MAP_PLACES.find((p) => p.id === focusPlaceId);
    if (found) {
      setSelectedPlace(found);
      if (found.layers.length > 0 && !found.layers.includes(activeLayer)) {
        setActiveLayer(found.layers[0]);
      }
    }
  }, [focusPlaceId]);

  const layerPlaces = useMemo(
    () => MAP_PLACES.filter((p) => p.layers.includes(activeLayer)),
    [activeLayer]
  );
  const layerRoutes = useMemo(
    () => MAP_ROUTES.filter((r) => r.layer === activeLayer),
    [activeLayer]
  );
  const currentLayerMeta = useMemo(
    () => MAP_LAYERS.find((l) => l.id === activeLayer) || MAP_LAYERS[0],
    [activeLayer]
  );

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: currentLayerMeta.center,
      zoom: currentLayerMeta.zoom,
      zoomControl: true,
    });

    // Classic terrain/relief map tiles (Esri World Shaded Relief / Street)
    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri',
        maxZoom: 14,
      }
    ).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update markers & routes whenever activeLayer changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // Draw routes
    for (const route of layerRoutes) {
      const poly = L.polyline(route.points, {
        color: route.color,
        weight: 3.5,
        opacity: 0.85,
        dashArray: route.dashed ? '8 6' : undefined,
      });
      poly.bindTooltip(route.name, { sticky: true });
      poly.addTo(group);
    }

    // Draw place pins
    for (const place of layerPlaces) {
      const iconHtml =
        place.iconEmoji
          ? `<div style="font-size:20px;line-height:1;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4));">${place.iconEmoji}</div>`
          : `<div style="width:14px;height:14px;border-radius:9999px;background:#1B2A4A;border:2.5px solid #F5D68E;box-shadow:0 2px 6px rgba(0,0,0,.4);"></div>`;

      const marker = L.marker([place.lat, place.lng], {
        icon: L.divIcon({
          html: iconHtml,
          className: '',
          iconSize: place.iconEmoji ? [24, 24] : [14, 14],
          iconAnchor: place.iconEmoji ? [12, 12] : [7, 7],
        }),
      });

      marker.bindTooltip(place.name, {
        permanent: layerPlaces.length <= 16,
        direction: 'top',
        offset: [0, -8],
      });

      marker.on('click', () => {
        setSelectedPlace(place);
      });

      marker.addTo(group);
    }

    if (focusPlaceId) {
      const target = layerPlaces.find((p) => p.id === focusPlaceId);
      if (target) {
        map.flyTo([target.lat, target.lng], 8, { duration: 0.8 });
        return;
      }
    }

    map.flyTo(currentLayerMeta.center, currentLayerMeta.zoom, { duration: 0.7 });
  }, [activeLayer, layerPlaces, layerRoutes, currentLayerMeta, focusPlaceId]);

  const handleFocusPlace = (place: MapPlace) => {
    setSelectedPlace(place);
    mapInstanceRef.current?.flyTo([place.lat, place.lng], 9, { duration: 0.7 });
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 pb-24 space-y-4">
      {/* Layer Selector Header */}
      <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 sm:p-5 shadow-sm space-y-3">
        <div>
          <span className="text-[11px] uppercase tracking-widest font-bold text-[var(--gold)]">
            Interactive Biblical Atlas
          </span>
          <h1 className="text-xl sm:text-2xl font-bold font-serif-bible">
            Biblical Geography, Journeys &amp; Holy Land Resources
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {MAP_LAYERS.map((layer) => (
            <button
              key={layer.id}
              onClick={() => {
                setActiveLayer(layer.id);
                setSelectedPlace(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                activeLayer === layer.id
                  ? 'bg-[#1B2A4A] text-white border-[#1B2A4A]'
                  : 'bg-[var(--cream-soft)] text-[var(--ink)] border-[var(--border-warm)] hover:border-[#B5892D]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              {layer.title}
            </button>
          ))}
        </div>
      </div>

      {/* Map + Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 rounded-2xl overflow-hidden border border-[var(--border-warm)] shadow-sm bg-[var(--cream-card)]">
          <div ref={mapContainerRef} className="w-full h-[52vh] min-h-[360px]" />

          {/* Route Legend */}
          {layerRoutes.length > 0 && (
            <div className="p-3 bg-[var(--cream-soft)] border-t border-[var(--border-warm)] flex flex-wrap gap-3 text-xs">
              {layerRoutes.map((r) => (
                <button
                  key={r.id}
                  onClick={() => onJumpToScripture(r.scriptureRef)}
                  className="inline-flex items-center gap-2 hover:underline cursor-pointer"
                >
                  <span
                    className="w-5 h-1 rounded-full inline-block"
                    style={{
                      backgroundColor: r.color,
                      borderBottom: r.dashed ? '2px dashed white' : undefined,
                    }}
                  />
                  <span className="font-semibold text-[var(--ink)]">{r.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side Place Inspector & Directory */}
        <div className="lg:col-span-4 space-y-4">
          {selectedPlace ? (
            <div className="rounded-2xl bg-[var(--cream-card)] border border-[#B5892D]/50 shadow-sm overflow-hidden">
              {selectedPlace.photoUrl && (
                <img
                  src={selectedPlace.photoUrl}
                  alt={selectedPlace.name}
                  className="w-full h-40 object-cover"
                />
              )}
              <div className="p-4 space-y-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-[var(--gold)]">
                    <MapPin className="w-3.5 h-3.5" />
                    {selectedPlace.type}
                    {selectedPlace.modernName ? ` • Modern: ${selectedPlace.modernName}` : ''}
                  </div>
                  <h2 className="text-lg font-bold font-serif-bible mt-0.5">
                    {selectedPlace.iconEmoji ? `${selectedPlace.iconEmoji} ` : ''}
                    {selectedPlace.name}
                  </h2>
                </div>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                  {selectedPlace.summary}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedPlace.keyRefs.map((ref) => (
                    <button
                      key={ref}
                      onClick={() => onJumpToScripture(ref)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#1B2A4A] text-white hover:bg-[#2A3F6B] cursor-pointer"
                    >
                      <BookOpen className="w-3 h-3" /> {ref}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 text-sm text-[var(--ink-muted)]">
              <div className="font-bold text-[var(--ink)] mb-1">{currentLayerMeta.title}</div>
              <p>{currentLayerMeta.subtitle}</p>
              <p className="mt-2 text-xs">
                Tap any pin on the map or choose a biblical location below to read its history and
                jump directly to the Scripture passages.
              </p>
            </div>
          )}

          {/* Locations in this Layer */}
          <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 space-y-2 max-h-[42vh] overflow-y-auto">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--gold)] flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5" /> Locations ({layerPlaces.length})
            </h3>
            <div className="space-y-1.5">
              {layerPlaces.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleFocusPlace(p)}
                  className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition-colors cursor-pointer ${
                    selectedPlace?.id === p.id
                      ? 'bg-[#1B2A4A] text-white border-[#1B2A4A]'
                      : 'bg-[var(--cream-soft)]/60 border-[var(--border-warm)] hover:border-[#B5892D]'
                  }`}
                >
                  <div className="font-bold">
                    {p.iconEmoji ? `${p.iconEmoji} ` : ''}
                    {p.name}
                  </div>
                  <div className="opacity-75 truncate">{p.summary}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

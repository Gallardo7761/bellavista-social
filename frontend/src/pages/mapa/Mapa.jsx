import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, LayerGroup, useMap } from "react-leaflet";
import L from "leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import "leaflet/dist/leaflet.css";
import { listDirectory, listEvents, placeIndex } from "@/api/index.js";
import { YEARLY } from "@/data/barrio.js";
import { LAYERS, MAP_CENTER } from "@/data/places.js";
import { Icon, ICONS } from "@/components/ui/Icon.jsx";
import { useData } from "@/lib/useData.js";
import { longDate } from "@/lib/dates.js";
import "./Mapa.css";

const TILES = {
  url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
};

const iconSVG = name => {
  const Svg = ICONS[name];
  return renderToStaticMarkup(<Svg className="pin-ico" strokeWidth={2.2} aria-hidden="true" />);
};

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function pinIcon(layer, selected) {
  const l = LAYERS[layer];
  const size = selected ? 48 : 40;
  return L.divIcon({
    className: "",
    html: `<span class="pin ${selected ? "sel" : ""}" style="--c:${l.color}">${iconSVG(l.icon)}</span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function FocusPlace({ place, markers }) {
  const map = useMap();
  useEffect(() => {
    if (!place) return;
    const open = () => markers.current[place.id]?.openPopup();
    if (reduceMotion) {
      map.setView([place.lat, place.lng], 17);
      open();
      return;
    }
    map.flyTo([place.lat, place.lng], 17, { duration: 0.6 });
    const timer = setTimeout(open, 700);
    return () => clearTimeout(timer);
  }, [place, map, markers]);
  return null;
}

function PlacePopup({ place, allEvents, directory }) {
  const events = allEvents.filter(e => e.placeId === place.id);
  const yearly = YEARLY.filter(y => y.placeId === place.id);
  const who = directory.filter(d => d.placeId === place.id).map(d => d.name);
  return (
    <div className="popup">
      <span className="popup-layer" style={{ "--c": LAYERS[place.layer].color }}>{LAYERS[place.layer].label}</span>
      <h3>{place.name}</h3>
      {place.address && <p className="popup-addr">{place.address}</p>}
      {place.desc && <p>{place.desc}</p>}
      {who.length > 0 && <p><b>Aquí está:</b> {who.join(", ")}</p>}
      {events.length > 0 && (
        <div className="popup-events">
          <b>Próximas actividades</b>
          <ul>
            {events.map(e => <li key={e.id}>{e.title} · {longDate(e.date)}, {e.time}</li>)}
          </ul>
        </div>
      )}
      {yearly.length > 0 && (
        <div className="popup-events">
          <b>Cada año</b>
          <ul>
            {yearly.map(y => <li key={y.title}>{y.title} · {y.month}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function Mapa({ params }) {
  const selected = params.get("lugar");
  const [active, setActive] = useState(() => new Set(Object.keys(LAYERS)));
  const [current, setCurrent] = useState(null);
  const { data: index } = useData(placeIndex);
  const { data: events = [] } = useData(listEvents);
  const { data: directory = [] } = useData(listDirectory);
  const markers = useRef({});
  const places = useMemo(() => index?.list ?? [], [index]);

  useEffect(() => {
    const p = index?.bySlug.get(selected);
    if (p) {
      setCurrent(p);
      setActive(a => new Set(a).add(p.layer));
    }
  }, [selected, index]);

  const counts = useMemo(() => Object.fromEntries(Object.keys(LAYERS).map(k => [k, places.filter(p => p.layer === k).length])), [places]);
  const visible = places.filter(p => active.has(p.layer));

  function toggleLayer(key) {
    setActive(a => {
      const n = new Set(a);
      n.has(key) ? n.delete(key) : n.add(key);
      return n;
    });
  }

  return (
    <>
      <header className="page-head">
        <h1>Mapa del barrio</h1>
        <p>Activa o quita capas con los botones. Pulsa un punto del mapa, o un lugar de la lista, para ver qué hay allí.</p>
      </header>

      <div className="map-layout">
        <div className="map-col">
          <div className="map-wrap card">
            <MapContainer center={MAP_CENTER} zoom={15} minZoom={13} maxZoom={19} scrollWheelZoom={false} className="leaflet-map">
              <TileLayer url={TILES.url} attribution={TILES.attribution} />
              {Object.keys(LAYERS).map(key => active.has(key) && (
                <LayerGroup key={key}>
                  {places.filter(p => p.layer === key).map(p => (
                    <Marker
                      key={p.id}
                      position={[p.lat, p.lng]}
                      icon={pinIcon(p.layer, current?.id === p.id)}
                      title={p.name}
                      alt={p.name}
                      ref={m => { markers.current[p.id] = m; }}
                      eventHandlers={{ click: () => setCurrent(p) }}
                    >
                      <Popup><PlacePopup place={p} allEvents={events} directory={directory} /></Popup>
                    </Marker>
                  ))}
                </LayerGroup>
              ))}
              <FocusPlace place={current} markers={markers} />
            </MapContainer>
          </div>
          <p className="note">Datos del mapa: © colaboradores de OpenStreetMap.</p>
        </div>

        <aside className="map-panel">
          <section className="card pad">
            <h2 className="card-title"><Icon name="layers" />Qué mostrar</h2>
            <div className="layer-list">
              {Object.entries(LAYERS).map(([key, l]) => (
                <button key={key} className="layer-btn" aria-pressed={active.has(key)} onClick={() => toggleLayer(key)} style={{ "--c": l.color }}>
                  <span className="layer-dot" aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconSVG(l.icon) }} />
                  <span className="layer-name">{l.label}</span>
                  <span className="layer-count">{counts[key]}</span>
                  <span className="layer-state">{active.has(key) ? "Visible" : "Oculto"}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="card pad">
            <h2 className="card-title">Lugares ({visible.length})</h2>
            <ul className="place-list">
              {visible.map(p => (
                <li key={p.id}>
                  <button aria-pressed={current?.id === p.id} onClick={() => setCurrent({ ...p })}>
                    <span className="place-dot" style={{ "--c": LAYERS[p.layer].color }} aria-hidden="true" />
                    <span>{p.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </>
  );
}

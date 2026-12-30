import "leaflet/dist/leaflet.css";
import marker from "leaflet/dist/images/marker-icon.png";
import retina from "leaflet/dist/images/marker-icon-2x.png";
import shadow from "leaflet/dist/images/marker-shadow.png";

export async function loadLeaflet() {
  if (window.L) return window.L;
  const { default: L } = await import("leaflet");
  L.Marker.mergeOptions({
    icon: L.icon({
      iconUrl: marker, iconRetinaUrl: retina, shadowUrl: shadow,
      iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
      tooltipAnchor: [16, -28], shadowSize: [41, 41],
    }),
  });
  window.L = L;
  return L;
}

// Image corners (must match the rectangle used in the GEE export script)
const bounds = [[27.60, 68.72], [28.53, 69.84]];

// Approximate river centreline [longitude, latitude], same as in GEE
const riverCoords = [
  [69.74, 28.44], [69.69, 28.37], [69.58, 28.29], [69.52, 28.26],
  [69.40, 28.24], [69.37, 28.20], [69.38, 28.14], [69.27, 28.10],
  [69.19, 28.07], [69.12, 28.02], [69.05, 27.94], [68.95, 27.85],
  [68.95, 27.80], [68.91, 27.74], [68.82, 27.68]
];

const map = L.map('map').fitBounds(bounds);

const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19, attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

const satellite = L.tileLayer(
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  { maxZoom: 18, attribution: 'Imagery &copy; Esri' });

// NDVI images exported from Google Earth Engine
function overlay(file) {
  const layer = L.imageOverlay('data/' + file, bounds, { opacity: 0.85 });
  layer.on('error', () => {
    const w = document.getElementById('warning');
    w.hidden = false;
    w.textContent = 'Missing image: data/' + file + '. Download it from Google Earth Engine.';
  });
  return layer;
}
const classes = overlay('ndvi_classes.png').addTo(map);
const ndvi = overlay('ndvi.png');
const trueColour = overlay('truecolor.png');

// Study area: 8 km buffer around the river
const riverLine = turf.lineString(riverCoords);
const studyArea = L.geoJSON(turf.buffer(riverLine, 8, { units: 'kilometers' }), {
  style: { color: '#111', weight: 2, fill: false }
}).addTo(map).bindPopup('<b>Study area</b><br>8 km buffer along the Indus River');

const centreline = L.geoJSON(riverLine, {
  style: { color: '#111', weight: 2, dashArray: '6 6' }
}).bindPopup('Approximate river centreline');

// Main places
const places = L.layerGroup([
  ['Guddu Barrage (approx.)', 28.42, 69.71],
  ['Ghotki', 28.006, 69.316],
  ['Sukkur', 27.705, 68.857]
].map(([name, lat, lng]) =>
  L.circleMarker([lat, lng], { radius: 6, color: '#111', fillColor: '#fff', fillOpacity: 1 })
    .bindTooltip(name, { permanent: true, direction: 'right' })
)).addTo(map);

L.control.layers(
  { 'OpenStreetMap': osm, 'Satellite': satellite },
  { 'NDVI classes': classes, 'NDVI (continuous)': ndvi, 'True colour': trueColour,
    'Study area': studyArea, 'River line': centreline, 'Places': places },
  { collapsed: false }
).addTo(map);
L.control.scale({ imperial: false }).addTo(map);

document.getElementById('opacity').addEventListener('input', e => {
  [classes, ndvi, trueColour].forEach(l => l.setOpacity(Number(e.target.value)));
});

// Legend
const legendItems = [
  ['#0000ff', 'Water (below 0)'],
  ['#d9c58b', 'Bare soil / sand (0 to 0.2)'],
  ['#ffff66', 'Sparse vegetation (0.2 to 0.4)'],
  ['#66cc33', 'Moderate vegetation (0.4 to 0.6)'],
  ['#006400', 'Dense vegetation (above 0.6)']
];
document.getElementById('legend').innerHTML = legendItems
  .map(([c, t]) => `<li><i style="background:${c}"></i>${t}</li>`).join('');

// Class area chart (values from the GEE Console)
new Chart(document.getElementById('chart'), {
  type: 'bar',
  data: {
    labels: ['Bare', 'Sparse', 'Moderate', 'Dense'],
    datasets: [{
      data: [704.4, 543.2, 380.1, 472.6],
      backgroundColor: ['#d9c58b', '#ffff66', '#66cc33', '#006400'],
      borderColor: '#111', borderWidth: 1
    }]
  },
  options: { plugins: { legend: { display: false } } }
});

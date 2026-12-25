// Paste this at the END of your GEE script, then click Run.
var rect = ee.Geometry.Rectangle([68.72, 27.60, 69.84, 28.53], null, false);

function link(name, img) {
  print(ui.Label('Download ' + name, {}, img.getThumbURL({
    region: rect, dimensions: 2000, crs: 'EPSG:3857', format: 'png'
  })));
}

link('ndvi_classes.png', classes.visualize({min: 1, max: 5, palette: colors}));
link('ndvi.png', ndvi.visualize({min: -0.2, max: 0.8,
  palette: ['0000ff', 'd9c58b', 'ffff66', '66cc33', '006400']}));
link('truecolor.png', image.visualize({bands: ['B4', 'B3', 'B2'], min: 0, max: 0.3}));

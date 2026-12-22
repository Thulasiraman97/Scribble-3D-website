// The 20 pieces. Names, prices and sizes are samples: replace them with the real ones.
// photo: file in /public/pieces. turn: number of frames in /public/turn/<id>/ when the piece has a turning view.
export const PLACES = { rain: 'Rain', ocean: 'Ocean', bloom: 'Bloom', ember: 'Ember', field: 'Field' };
export const PIECES = [
  { id: 'triple-rainfall', name: 'Triple rainfall', kind: 'Necklace', from: 'rain', price: 3450, big: 1, line: 'Three strands of clear drops on wire so fine it disappears. They look as if they landed there.' },
  { id: 'bougainvillea-lariat', name: 'Bougainvillea lariat', kind: 'Necklace and earrings', from: 'bloom', price: 3950, line: 'One pink flower holds the line, seven clear beads fall from it, and a heart ends it.' },
  { id: 'lagoon', name: 'Lagoon', kind: 'Pendant', from: 'ocean', price: 2650, line: 'White foam laid over three poured layers of blue, framed in a thin gold rim.' },
  { id: 'lava-drop', name: 'Lava drop', kind: 'Pendant', from: 'ember', price: 2850, line: 'Smoke-dark resin with a river of orange running through it and gold leaf at the banks.' },
  { id: 'first-drop', name: 'First drop', kind: 'Pendant', from: 'rain', price: 1950, line: 'A single clear teardrop with a few scraps of gold leaf caught halfway down.' },
  { id: 'daisy-moon', name: 'Daisy moon', kind: 'Earrings', from: 'field', price: 2250, big: 1, line: 'Pressed white flowers and baby’s breath gathered along the lower edge of a clear round.' },
  { id: 'hibiscus', name: 'Hibiscus', kind: 'Pendant', from: 'bloom', price: 2750, line: 'Five ruffled petals in coral resin, each shaped while it was still soft.' },
  { id: 'long-rain', name: 'Long rain', kind: 'Earrings', from: 'rain', price: 1750, line: 'Two slender drops, each with one small air bubble left in on purpose.' },
  { id: 'cinder', name: 'Cinder', kind: 'Earrings', from: 'ember', price: 1850, line: 'Two uneven pebbles, smoky outside, with a warm orange centre that shows against the light.' },
  { id: 'shoreline', name: 'Shoreline', kind: 'Ring', from: 'ocean', price: 1650, line: 'Sand, foam and clear water, seen from above on a stone the size of a fingertip.' },
  { id: 'tidal-star', name: 'Tidal star', kind: 'Necklace', from: 'ocean', price: 3650, big: 1, line: 'Blue beads that change colour as they move, with a star of sea ice at the centre.' },
  { id: 'pale-blossom', name: 'Pale blossom', kind: 'Necklace and earring', from: 'bloom', price: 2850, line: 'A four-petalled flower in the lightest pink, with clear drops either side.' },
  { id: 'fern', name: 'Fern', kind: 'Pendant', from: 'field', price: 2150, line: 'The tip of one fern, pressed flat and sealed in a clear oval.' },
  { id: 'magma-cuff', name: 'Magma', kind: 'Cuff', from: 'ember', price: 3150, line: 'An open cuff that goes from clear to smoke, with orange and gold running through.' },
  { id: 'petal-earrings', name: 'Three petals', kind: 'Earrings', from: 'bloom', price: 1650, line: 'Bougainvillea in miniature, thin enough for light to show the veins.' },
  { id: 'maple', name: 'Maple', kind: 'Hair pin', from: 'field', price: 1450, big: 1, line: 'One small red leaf with flecks of gold around it, on a slim two-pronged pin.' },
  { id: 'dew-line', name: 'Dew line', kind: 'Bracelet', from: 'rain', price: 1850, line: 'Drops in three sizes, scattered along a wire the way dew sits on grass.' },
  { id: 'sea-glass', name: 'Sea glass', kind: 'Necklace', from: 'ocean', price: 2450, line: 'Frosted and clear beads in shallow-water colours, with small gold spacers.' },
  { id: 'forget-me-not', name: 'Forget-me-not', kind: 'Bangle', from: 'field', price: 2950, line: 'Small blue flowers set all the way round, so every turn of the wrist shows new ones.' },
  { id: 'petal-rain', name: 'Petal rain', kind: 'Necklace', from: 'bloom', price: 2550, line: 'Nine small flowers and a scatter of drops along one fine gold chain.' },
];
export const rupees = (n) => '₹' + n.toLocaleString('en-IN');

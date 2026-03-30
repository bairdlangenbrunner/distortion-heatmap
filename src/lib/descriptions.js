export const descriptions = {
  mercator: {
    area: 'Mercator — area distortion. Conformal (preserves local angles) but area inflates dramatically toward poles.',
    shape: 'Mercator — shape distortion. Perfectly conformal: zero angular distortion everywhere.',
    combined: 'Mercator — combined. All distortion comes from area inflation; shapes are locally perfect.',
  },
  robinson: {
    area: 'Robinson — area distortion. A compromise; moderate inflation at high latitudes.',
    shape: 'Robinson — shape distortion. Neither conformal nor equal-area; shapes warp near poles and edges.',
    combined: 'Robinson — combined. The classic "looks nice" trade-off.',
  },
  equirectangular: {
    area: 'Equirectangular — area distortion. Stretches areas horizontally toward poles.',
    shape: 'Equirectangular — shape distortion. Circles become wide ellipses at high latitudes.',
    combined: 'Equirectangular — combined. Distortion grows steadily with latitude.',
  },
  sinusoidal: {
    area: 'Sinusoidal — area distortion. Equal-area: every pixel represents the same real-world area.',
    shape: 'Sinusoidal — shape distortion. Preserves area perfectly, but shapes shear at the edges.',
    combined: 'Sinusoidal — combined. Shape distortion is the price for honest area.',
  },
  mollweide: {
    area: 'Mollweide — area distortion. Equal-area: relative sizes are honest everywhere.',
    shape: 'Mollweide — shape distortion. Shapes compress and stretch near the edges.',
    combined: 'Mollweide — combined. Shape absorbs the distortion so area can be truthful.',
  },
}

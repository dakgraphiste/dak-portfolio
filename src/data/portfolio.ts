// Portfolio PDF (2026) affiché en livre feuilletable sur /portfolio.
// Images dans public/portfolio : pNN.webp (planche entière), pNN-g / pNN-d (moitiés gauche/droite), pNN-t (vignette).
// Pour mettre à jour : remplacer les images (mêmes noms) et ajuster PAGES et CHAPTERS.
export const PORTFOLIO = {
  title: 'Portfolio 2026',
  pages: 32,
  pdf: 'https://drive.google.com/file/d/1o0Sg1tYnCkbeyGEBXVbTqTDcu7vQz7f4/view',
  chapters: [
    { label: 'Ouverture', page: 1 },
    { label: 'Identité visuelle', page: 4 },
    { label: 'Réseaux sociaux', page: 9 },
    { label: 'Campagnes', page: 17 },
    { label: 'Packaging', page: 26 },
    { label: 'Affiches', page: 30 },
  ],
};

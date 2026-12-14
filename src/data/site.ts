import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Coordonnées et liens de Davy Aymard Kouassi (Dak.graphiste)
export const SITE = {
  brand: 'dak.graphiste',
  name: 'Davy Aymard Kouassi',
  role: 'Creative Director & Visual Strategist',
  city: "Abidjan, Côte d'Ivoire",
  email: 'dakgraphiste@gmail.com',
  phone: '+225 07 78 34 27 09',
  phoneHref: 'tel:+2250778342709',
  whatsapp: 'https://wa.me/2250778342709',
  behance: 'https://www.behance.net/davyaymard',
  linkedin: 'https://ci.linkedin.com/in/davy-aymard-kouassi-7a3861281',
  facebook: 'https://www.facebook.com/davy.aymard.kouassi.2025/',
  // Remplacer par l'identifiant Formspree (https://formspree.io) pour recevoir les messages du formulaire
  formAction: 'https://formspree.io/f/VOTRE_ID',
  // Mettre le nom du fichier déposé dans public/ (ex. '/cv-davy-aymard-kouassi.pdf') pour afficher le bouton
  cv: '/cv-davy-aymard-kouassi.pdf',
  // Google Search Console : coller ici le code de la balise « google-site-verification » (sans guillemets autour)
  googleVerification: 'xWbfjBnfrkx4GvoEA--HWIY9XAY04riyTrkIi32ZG_c'
};

/** Coupe un texte à ~155 caractères sur un mot (descriptions pour Google). */
export const clip = (s: string, n = 155) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)).replace(/[,;:.\s]+$/, '') + '…');

/** Vrai si le texte est rempli (pas vide et sans texte provisoire entre crochets). */
export const filled = (s?: string) => !!s && !/\[[^\]]*\]/.test(s);

/** Version 480 px d'une image (vignettes). */
export const sm = (src: string) => src.replace(/\.webp(\?.*)?$/, '-480.webp$1');
/** srcset pour laisser le navigateur choisir la bonne taille. */
export const srcset = (src: string) => `${sm(src)} 480w, ${src} 1600w`;

export const NAV = [
  { href: '/projets', label: 'Projets' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/a-propos', label: 'À propos' },
  { href: '/ecole', label: 'École' },
  { href: '/contact', label: 'Contact' }
];

export type Category = 'Identité' | 'Réseaux sociaux' | 'Campagnes' | 'Packaging' | 'Affiches' | 'Édition' | 'Retouche';
export const CATEGORIES: Category[] = ['Identité', 'Réseaux sociaux', 'Campagnes', 'Packaging', 'Affiches', 'Édition', 'Retouche'];

export type Project = {
  slug: string;
  title: string;
  client: string;
  category: Category;
  categoryLabel: string;
  deliverables: string;
  cover: string;
  behance: string; // vide si le projet n'est pas sur Behance
  year: string;
  role: string;
  brief: string;
  concept: string;
  conceptLabel?: string; // « Le concept », « Le mécanisme », « La mission »…
  challenge: string;
  gallery: string[]; // 3 visuels du projet (cascade au survol + galerie)
  poster: string; // version verticale soignée (livre ouvert de l'accueil, roue, projets récents)
  theme?: { p1: string; p2: string; ink?: string }; // couleurs de la page du projet
  brand?: { logo: string; symbol?: string; palette: { name: string; hex: string }[]; values: string[] }; // identités visuelles
  posts?: string[]; // publications regroupées (réseaux sociaux, affiches, campagnes)
  video?: { src: string; poster: string; title: string }; // film d'étude de cas (public/videos)
  story?: string; // étude de cas « récit » : src/content/projects/<slug>.json (préfixe des images)
  seo?: { title: string; description: string };
  compare?: { before: string; after: string }; // retouche : curseur avant / après
  slides?: { src: string; caption: string }[]; // extraits du dossier Behance (images 16:9 + légende)
  secret?: [string, string][]; // note « Top secret » du dossier : infos propres au projet
  fold?: { texture: string; caption: string };
  range?: { logo?: string; items: { src: string; name: string; note: string; color: string }[] }; // gamme de packagings (une carte par produit) // packaging : le patron se replie en carton 3D (src/data/<slug>-dieline.json)
};

const DA = 'Direction artistique & design graphique';
const AGENCE = 'Direction artistique · agence SimplyBlack';
// Empreinte du fichier dans l'adresse : une image modifiée est rechargée tout de suite (pas d'ancienne version en cache)
const version = (name: string) => {
  try { return createHash('md5').update(readFileSync(`public/images/projets/${name}.webp`)).digest('hex').slice(0, 8); } catch { return '1'; }
};
export const img = (name: string) => `/images/projets/${name}.webp?v=${version(name)}`;
const crops = (name: string, n = 3) => Array.from({ length: n }, (_, k) => img(`${name}-c${k + 1}`));

type In = Omit<Project, 'cover' | 'gallery' | 'poster' | 'behance' | 'year' | 'role' | 'brief' | 'concept' | 'challenge'> &
  Partial<Pick<Project, 'behance' | 'year' | 'role' | 'brief' | 'concept' | 'challenge'>> & { image: string; gallery?: string[]; shots?: number };
const make = ({ image, gallery, shots = 3, ...p }: In): Project => ({
  behance: '', year: '', role: DA, brief: '', concept: '', challenge: '',
  ...p, cover: img(image), poster: img(`${image}-poster`), gallery: gallery || crops(image, shots)
});

/* ---------- Projets du portfolio PDF (textes de Davy) ---------- */
const PORTFOLIO: Project[] = [
  // Brand & Visual Identity
  make({ slug: 'dydy-yeman-casino-de-paris', title: 'Dydy Yeman × Casino de Paris', client: 'Thim Production', category: 'Campagnes', categoryLabel: 'Campagne 360 · musique', deliverables: 'Affiches 40×60, 80×120, 80×240 · Réseaux sociaux · Web · Motion', image: 'dydy-01-cover', year: '2026', role: 'Direction artistique & design de la campagne',
    brief: "Direction artistique de la campagne du concert de Dydy Yeman au Casino de Paris : un key visual où le bonnet de l’artiste passe devant son nom, décliné du post Instagram au billboard.",
    gallery: [img('dydy-01-cover'), img('dydy-04-key-visual'), img('dydy-09-billboard')] }),
  make({ slug: 'orika', title: 'Orika — Brand identity', client: 'Orika', category: 'Identité', categoryLabel: 'Identité visuelle', deliverables: 'Logo, palette, univers de marque', image: 'orika',
    brief: "Orika conçoit des produits cosmétiques premium, pensés et fabriqués localement, avec l'ambition de s'imposer sur les marchés internationaux. Sa promesse : transformer un geste quotidien, l'application d'une crème, en une expérience sensorielle à part entière.",
    concept: "Une palette douce et charnelle (Magenta Bloom, Dusty Rose, Snow) et un symbole inspiré du geste : une pommade qui glisse délicatement du doigt à la peau, cette courbure du geste.",
    challenge: "Représenter la délicatesse, le côté premium et l'expérience sensorielle du toucher dans une seule forme." }),
  make({ slug: 'chapn', title: "Chap'n — Brand identity", client: "Chap'n", category: 'Identité', categoryLabel: 'Identité visuelle', deliverables: 'Logo, palette, charte, déclinaisons app & réseaux', image: 'chapn-brand',
    behance: 'https://www.behance.net/gallery/253832481/CHAPN-BRAND-GUIDELINES',
    brief: "Chap'n est une fintech pensée pour les jeunes entrepreneurs et freelances d'Afrique de l'Ouest. Le nom vient du nouchi ivoirien « chap'n » = vite : une promesse assumée, la vitesse n'est pas un argument marketing, c'est le produit.",
    concept: "Une palette Indigo Bloom (#5E2BBF), Chartreuse (#C9F35B), noir et Porcelain, et un symbole unique qui fusionne l'éclair, le mouvement et l'échange : « Envoie. Reçois. Chap'n. »",
    challenge: "Dire trois choses avec une seule forme : l'éclair (vitesse), le mouvement (rapidité) et la transaction (envoi/réception), sans superposer plusieurs pictogrammes." }),
  make({ slug: 'lumora', title: 'Lumora — Brand identity', client: 'Lumora', category: 'Identité', categoryLabel: 'Identité visuelle', deliverables: 'Logo, palette, identité visuelle, déclinaisons', image: 'lumora-brand',
    behance: 'https://www.behance.net/gallery/243408119/Lumora-Branding-Visual-Identity',
    brief: "Lumora™ est une entreprise polyvalente qui regroupe plusieurs secteurs essentiels : agriculture et élevage, immobilier, mobilier et import-export. L'objectif : une identité solide, cohérente et moderne, capable de représenter cette diversité tout en inspirant confiance et stabilité.",
    concept: "Tout part du nom : Lumora, la lumière. Des faisceaux qui s'élèvent au-dessus d'un logotype élégant, sur une palette chaude du bordeaux au corail.",
    challenge: "Représenter la diversité, la polyvalence, l'authenticité et la confiance en un seul symbole, unique et moderne." }),
  make({ slug: 'pakinou', title: 'Pakinou — Brand identity', client: 'Pakinou', category: 'Identité', categoryLabel: 'Identité visuelle', deliverables: 'Logo, palette, univers graphique', image: 'pakinou-brand',
    behance: 'https://www.behance.net/gallery/249453527/PROJET-PAKINOU',
    brief: "Pakinou est une célébration, une fête culturelle baoulé qui rassemble des milliers de personnes autour d'une chaleur conviviale. L'objectif : une identité solide qui transmet le rythme, la danse, la joie, la cérémonie et la culture.",
    concept: "Un lettrage massif et chaleureux, des instruments traditionnels et une palette terre, du crème au brun profond, pour une identité festive et enracinée.",
    challenge: "Concevoir un logo qui transmet cette ambiance : le rythme, la danse et cette culture." }),
  // Social Media Visuals
  make({ slug: 'budweiser', title: 'Budweiser — Social media & Fan Festival', client: "Budweiser Côte d'Ivoire", category: 'Réseaux sociaux', categoryLabel: 'Réseaux sociaux & évènementiel', deliverables: 'Content calendar 2024–2026, Fan Festival BudFC 2026', image: 'budweiser', year: '2024 – 2026', role: AGENCE,
    brief: "Au sein de l'agence SimplyBlack, j'ai travaillé sur la direction artistique de Budweiser Côte d'Ivoire, l'un des comptes les plus exigeants du marché local : codes de marque mondiaux à respecter à la lettre et actualité sportive à suivre au jour le jour.",
    concept: "Deux volets : le Fan Festival BudFC 2026 pendant la Coupe du Monde (expérience food & fan zone, dans la continuité du territoire « Let It Pour »), et le content calendar 2024–2026, produit en continu au rythme du calendrier sportif sans jamais perdre la cohérence de marque.",
    challenge: "Faire cohabiter des codes de marque mondiaux non négociables avec un calendrier sportif local qui ne laisse aucune place à l'approximation ni au retard." }),
  make({ slug: 'fanmilk', title: 'FanMilk — Social media', client: 'FanMilk', category: 'Réseaux sociaux', categoryLabel: 'Réseaux sociaux', deliverables: "Content calendars Côte d'Ivoire, Togo, Bénin", image: 'fanmilk',
    brief: "FanMilk est une marque de produits laitiers frais et onctueux. J'ai travaillé sur la marque, ses contraintes et des content calendars à livrer à temps pour plusieurs pays : Côte d'Ivoire, Togo et Bénin.",
    challenge: "Produire une série de contenus d'une même marque pour trois pays, avec des codes propres à chaque pays." }),
  make({ slug: 'bonnet-rouge', title: 'Bonnet Rouge — Social media', client: 'Bonnet Rouge', category: 'Réseaux sociaux', categoryLabel: 'Réseaux sociaux', deliverables: "Content calendars Côte d'Ivoire & Burkina Faso", image: 'bonnet-rouge-sm',
    brief: "Deux pays (Côte d'Ivoire et Burkina Faso), deux content calendars, un seul système visuel.",
    challenge: "La difficulté n'était pas créative mais opérationnelle : produire les mêmes packshots (lait en poudre, gamme crémeuse) en les recontextualisant pour deux marchés, sans dupliquer le travail ni décaler le planning de sortie." }),
  make({ slug: 'la-vache-qui-rit', title: 'La Vache qui rit — Social media', client: 'La Vache qui rit (Bel Group)', category: 'Réseaux sociaux', categoryLabel: 'Réseaux sociaux', deliverables: "Contenus Côte d'Ivoire & Sénégal", image: 'la-vache-qui-rit',
    brief: "Côte d'Ivoire et Sénégal. Bel Group impose des guidelines mondiales très strictes sur la mascotte (proportions, sourire, couleurs) : tout écart part en refus de validation.",
    challenge: "Produire des contenus qui parlent local (petit-déjeuner ivoirien, fêtes religieuses sénégalaises) tout en passant la validation globale du premier coup, pour ne pas perdre de jours de production sur un calendrier déjà serré." }),
  make({ slug: 'superclean', title: 'SuperClean — Social media', client: 'SuperClean', category: 'Réseaux sociaux', categoryLabel: 'Réseaux sociaux', deliverables: 'Content calendar', image: 'superclean', role: AGENCE,
    brief: "Au sein de l'agence SimplyBlack, j'ai travaillé sur la direction artistique de SuperClean « le génie » : un calendrier riche en concepts simples et efficaces.",
    challenge: "Montrer le génie de SuperClean dans un environnement simple et propre, en respectant les éléments de la charte graphique." }),
  make({ slug: 'yango', title: 'Yango — Social media', client: 'Yango', category: 'Réseaux sociaux', categoryLabel: 'Réseaux sociaux', deliverables: 'Contenus multi-pays', image: 'yango',
    brief: "Nous avons piloté la marque Yango, présente dans plusieurs pays africains : Côte d'Ivoire, Sénégal, Cameroun, Angola et bien d'autres.",
    challenge: "Faire cohabiter des codes de marque mondiaux non négociables avec un calendrier sans place pour l'approximation, en s'adaptant aux contraintes de chaque marché : pays, langues et habitudes." }),
  make({ slug: 'bavaria-smalt', title: 'Bavaria Smalt — Social media', client: 'Bavaria', category: 'Réseaux sociaux', categoryLabel: 'Réseaux sociaux', deliverables: "Contenus Gabon, Côte d'Ivoire, Cameroun", image: 'bavaria-smalt',
    brief: "Bavaria Smalt, une boisson à base de malt et de soda. L'idée : faire comprendre aux consommateurs qu'elle respecte tous les codes du sans-alcool et peut facilement s'imposer au quotidien.",
    challenge: "Effacer l'association à la Bavaria alcoolisée et installer cette nouvelle gamme de soda au malt, en respectant les codes de la marque dans plusieurs pays : Gabon, Côte d'Ivoire, Cameroun." }),
  // KV Campaigns
  make({ slug: 'bonnet-rouge-fetes', title: 'Bonnet Rouge — KV fêtes de fin d’année', client: 'Bonnet Rouge', category: 'Campagnes', categoryLabel: 'Campagne (KV)', deliverables: "Key visual Côte d'Ivoire & Burkina Faso", image: 'bonnet-rouge-kv', shots: 1,
    brief: "Pour les fêtes de fin d'année, un KV pour Bonnet Rouge utilisé au Burkina Faso et en Côte d'Ivoire. L'idée : intégrer Bonnet Rouge comme un membre de la famille, celui qu'on côtoie tout le temps, même pour Noël et le Nouvel An.",
    concept: "Célébrer avec Bonnet Rouge." }),
  make({ slug: 'totalenergies-rentree', title: 'TotalEnergies — Back to School', client: 'TotalEnergies', category: 'Campagnes', categoryLabel: 'Campagne (KV)', deliverables: 'Key visual promo boutique', image: 'totalenergies-bts', shots: 1,
    brief: "Pour la rentrée, un KV pour la campagne Promo Back to School de TotalEnergies, afin de mettre en avant sa boutique : un endroit où l'on repart avec un kit scolaire en cadeau (sac à dos, gourde, stylos, blocs-notes…).",
    concept: "Pour tout achat de 15 000 FCFA dans la boutique TotalEnergies, des kits scolaires, gourdes et autres cadeaux offerts.", conceptLabel: 'Le mécanisme' }),
  make({ slug: 'totalenergies-pakinou', title: 'TotalEnergies — Promo Pakinou', client: 'TotalEnergies', category: 'Campagnes', categoryLabel: 'Campagne (KV)', deliverables: 'Key visual promo boutique', image: 'totalenergies-pakinou', shots: 1, year: '2025',
    brief: "Pour la fête de Pakinou, un KV pour la campagne Promo Pakinou de TotalEnergies : mettre en avant la boutique tout en reflétant l'esprit de la fête.",
    concept: "Du 1er au 30 avril 2025, pour tout achat en boutique à partir de 10 000 FCFA, tentez de gagner un an de carburant.", conceptLabel: 'Le mécanisme' }),
  make({ slug: 'totalenergies-quartz', title: 'TotalEnergies — Promo Quartz', client: 'TotalEnergies', category: 'Campagnes', categoryLabel: 'Campagne (KV)', deliverables: 'Key visual promo lubrifiants', image: 'totalenergies-quartz', shots: 2, year: '2025', role: AGENCE,
    brief: "Promo Quartz pour la rentrée : un KV pour mettre en avant la réduction sur les lubrifiants Quartz de TotalEnergies.",
    concept: "« À la rentrée Quartz, ça chauffe pas ! » : 1 000 FCFA de réduction sur les lubrifiants Quartz, du 1er au 30 septembre 2025.", conceptLabel: 'Le mécanisme' }),
  make({ slug: 'mitsubishi-destinator', title: 'Mitsubishi — Destinator', client: 'Mitsubishi', category: 'Campagnes', categoryLabel: 'Campagne (KV)', deliverables: "Key visuals pour appel d'offres", image: 'mitsubishi-destinator',
    brief: "Pour le lancement du Destinator, SUV 7 places, nous avons conçu des KV pour l'appel d'offres de Mitsubishi.",
    concept: "Le véhicule parfait pour toute la famille." }),
  make({ slug: 'air-elegance-can', title: 'Air Elegance — CAN au Maroc', client: 'Air Elegance', category: 'Campagnes', categoryLabel: 'Campagne (KV)', deliverables: 'Key visual campagne « No Stress »', image: 'air-elegance-can', shots: 1, year: '2025',
    brief: "Pour la CAN au Maroc, Air Elegance lance une campagne « No Stress » pour ses clients. Un KV réalisé pour communiquer sur leur offre.",
    concept: "« No stress. Sois serein, on gère. »" }),
  make({ slug: 'pakinou-campagne', title: 'Pakinou — Campagne évènement', client: 'Pakinou', category: 'Campagnes', categoryLabel: 'Campagne (KV)', deliverables: 'Teasers, KV 12 m², supports évènement', image: 'pakinou-kv',
    brief: "À l'occasion de Pâques, nous avons géré la communication autour de l'évènement culturel Pakinou : teasers, KV pour 12 m² et autres supports, pour promouvoir l'évènement.",
    concept: "« Lève-toi et danse. Aujourd'hui ça va chauffer. »" }),
  // Packaging & Product Design
  make({ slug: 'ninnin', title: 'NinNin Douceurs — Packaging', client: 'NinNin Douceurs (Pause Gourmande)', category: 'Packaging', categoryLabel: 'Packaging', deliverables: 'Carton présentoir x50, sachets 20 g, packs x10 (arachide, cajou, coco), patrons et fichiers print', image: 'ninnin', year: '2026',
    gallery: [img('ninnin')],
    slides: [
      { src: img('ninnin-patron'), caption: 'Le patron (dieline) : carton de 22 × 10 × 10 cm, dessus détachable en présentoir.' },
      { src: img('ninnin-face'), caption: 'Le carton imprimé, face avant.' },
      { src: img('ninnin-dos'), caption: 'Face arrière : distributeur, contacts, code-barres et poids net.' },
      { src: img('ninnin-cotes'), caption: 'Le côté (mentions en français, anglais, espagnol et arabe) et le dessus avec sa découpe présentoir.' },
    ],
    range: { logo: img('ninnin-logo'), items: [
      { src: img('ninnin-sachet'), name: "Caramel d'arachide", note: 'Sachet individuel 20 g', color: '#FBBF09' },
      { src: img('ninnin-cajou'), name: 'Caramel de cajou', note: 'Pack x10', color: '#C9AEDB' },
      { src: img('ninnin-coco'), name: 'Coco grillé sucré', note: 'Pack x10 · 200 g', color: '#4E9447' },
    ] },
    brand: { logo: img('ninnin-logo'), palette: [
      { name: 'Jaune caramel', hex: '#FBBF09' }, { name: 'Rose NinNin', hex: '#D6259B' }, { name: 'Jaune logo', hex: '#F4F020' },
      { name: 'Bleu arachide', hex: '#2C86D0' }, { name: 'Lilas cajou', hex: '#C9AEDB' }, { name: 'Vert coco', hex: '#4E9447' },
    ], values: ['Gourmand', 'Coloré', 'Fabriqué en Côte d’Ivoire'] },
    fold: { texture: '/packaging/ninnin/tex.webp', caption: 'Le patron imprimé se replie en carton : glisse sur la frise ou fais tourner la boîte.' },
    brief: "NinNin Douceurs fabrique en Côte d'Ivoire des barres caramélisées : arachide, cajou et coco grillé. Il fallait une gamme de packagings qui se reconnaisse d'un coup d'œil, du sachet individuel de 20 g au carton présentoir de 50 barres.",
    concept: "Le logo NinNin en rose et jaune, une fenêtre sur la barre pour montrer le produit, et une couleur par saveur : jaune caramel pour l'arachide, lilas pour le cajou, vert pour le coco. Le carton x50 se transforme en présentoir (dessus détachable, découpe ronde pour la prise en main) et toutes les mentions tiennent sur les côtés, en quatre langues.", conceptLabel: 'La mission' }),
  make({ slug: 'trajolou', title: 'Trajolou — Packaging', client: 'Trajolou', category: 'Packaging', categoryLabel: 'Packaging', deliverables: 'Packaging de la nouvelle gamme de poupées', image: 'trajolou', gallery: [img('trajolou'), img('trajolou-ecran')], year: '2025',
    brief: "Trajolou, marque de poupées locale : le compagnon idéal pour les petites filles qui veulent des poupées aux codes internationaux, dans le respect de la culture africaine.",
    concept: "Création du packaging de la nouvelle gamme de poupées Trajolou, en restant dans l'univers des petites filles.", conceptLabel: 'La mission' }),
  make({ slug: 'abodjama', title: 'Abodjama — Attiéké de Babi', client: 'Abodjama', category: 'Packaging', categoryLabel: 'Packaging', deliverables: 'Packaging 900 g à 50 kg', image: 'abodjama', shots: 1,
    brief: "Abodjama commercialise l'attiéké, semoule de manioc, dans des emballages représentatifs de la culture ivoirienne.",
    concept: "Créer le packaging « Attiéké de Babi » en respectant les codes visuels d'Abodjama et les codes culturels.", conceptLabel: 'La mission' }),
  make({ slug: 'bronze', title: 'Bronzé — Logo & packaging', client: 'Bronzé', category: 'Packaging', categoryLabel: 'Logo & packaging', deliverables: 'Logo, packaging', image: 'bronze', shots: 1,
    brief: "Bronzé, marque de senteurs de luxe et de bougies parfumées, qui se veut unique et premium. Nous avons réalisé le logo et le packaging.",
    concept: "Un packaging simple, épuré et luxueux.", conceptLabel: 'La mission' }),
  // Posters
  make({ slug: 'sante-afrique', title: 'Santé Afrique — Magazine', client: 'Santé Afrique', category: 'Édition', categoryLabel: 'Édition & mise en page', deliverables: 'Couvertures et mise en page du magazine', image: 'sante-afrique', gallery: [img('sante-afrique'), img('sante-afrique-numeros')], year: '2025 – 2026', role: 'Design éditorial & mise en page',
    brief: "Santé Afrique est un magazine consacré à la santé en Côte d'Ivoire et en Afrique : dossiers de fond, portraits de professionnels de santé, actualité de la santé publique.",
    concept: "Des couvertures portées par un portrait fort et une titraille massive, une couleur dominante différente à chaque numéro, et des pages intérieures aérées où l'illustration accompagne les sujets.",
    challenge: "Rendre attractifs des sujets sérieux (addictions, santé maternelle, accès aux médicaments) tout en gardant une lecture claire et crédible, numéro après numéro." }),
  make({ slug: 'couvertures-de-livres', title: 'Éclipsé & Dérive — Couvertures de livres', client: 'Création personnelle', category: 'Édition', categoryLabel: 'Couvertures de livres', deliverables: 'Deux couvertures et leurs mises en situation', image: 'couvertures', gallery: [img('couvertures'), img('couvertures-eclipse'), img('couvertures-derive')], role: 'Direction artistique, photomontage & typographie',
    brief: "Une série personnelle signée « DVK.GRVPHISTE — Welcome to my world » : deux couvertures de livres imaginaires, chacune accompagnée de son court texte.",
    concept: "Des ambiances bleutées et brumeuses, un seul sujet isolé (un cocon suspendu, une barque perdue entre ciel et eau) et une typographie à empattements très espacée pour installer le silence.",
    challenge: "Raconter une histoire entière avec une image, un titre et quelques lignes, sans rien expliquer." }),
  make({ slug: 'delices-africains', title: 'Les Délices Africains — Flyer & menu', client: 'Les Délices Africains', category: 'Affiches', categoryLabel: 'Flyer & menu', deliverables: "Flyer recto verso : offre du mois et menu de la semaine", image: 'delices-africains', shots: 1, year: '2025',
    brief: "Les Délices Africains proposent des plats africains à commander. Pour le mois d'avril, une offre spéciale : tous les plats à 12,50 €.",
    concept: "Un recto qui donne envie (« Savourez l'Afrique chez vous ! », le prix et la date en rouge vif sur fond noir) et un verso qui informe : le menu de la semaine, du mafé au thiéboudienne." }),
  make({ slug: 'fete-independance', title: 'Faith — Affiches de fêtes', client: 'Création personnelle', category: 'Affiches', categoryLabel: 'Affiches événementielles', deliverables: "Série « Faith », « Indé-pen-dance » et affiche de Pâques", image: 'faith', shots: 1, role: 'Direction artistique, photomontage & typographie',
    brief: "Des affiches publiées sur les réseaux de Dak.graphiste pour célébrer les grandes dates : la Fête de l'Indépendance de la Côte d'Ivoire, puis Pâques.",
    concept: "« Faith » : un lettrage géant, orange et liquide, aux couleurs du drapeau, avec au centre un éléphant ou une personnalité qui garde la foi. « Indé-pen-dance » : un taille-crayon d'où sort, fier, un bois forgé à la forme de la carte du pays, à côté d'un boulet de prisonnier.",
    challenge: "Parler de liberté, de fierté nationale ou de foi avec des symboles simples (un clou, un cœur, un boulet), compris au premier regard." }),
  make({ slug: 'retouche-avant-apres', title: 'Retouche — Avant / après', client: 'Dak Studio School', category: 'Retouche', categoryLabel: 'Retouche photo', deliverables: "Retouche et étalonnage d'un portrait sportif", image: 'retouche-ba', shots: 1, role: 'Retouche photo & colorimétrie',
    brief: "Une démonstration de retouche publiée pour Dak Studio School : le même cliché, avant et après.",
    concept: "Lumière sculptée, contrastes et couleurs relevés, détails du maillot, du ballon et des crampons ravivés : la photo reste naturelle mais devient percutante. Fais glisser le curseur pour comparer." }),
  make({ slug: 'danone', title: 'Danone — Réseaux sociaux', client: 'Danone', category: 'Réseaux sociaux', categoryLabel: 'Visuels réseaux sociaux', deliverables: 'Publications Instagram et Facebook', image: 'danone', shots: 1,
    brief: "Des publications pour les yaourts à boire Danone : donner envie de les consommer et de les cuisiner au quotidien.",
    concept: "Un produit toujours bien visible, des recettes faciles (smoothie, grotto fruité, gâteau au yaourt) et une titraille bleue et blanche aux couleurs de la marque." }),
  make({ slug: 'arsenal-man-city', title: 'Arsenal vs Manchester City — Matchday', client: 'Création personnelle', category: 'Affiches', categoryLabel: 'Affiche de match', deliverables: 'Affiche Matchday : montage et deux rendus finaux (violet et sombre)', image: 'ars-city', year: '2026', role: 'Direction artistique, photomontage & retouche',
    brief: "Une affiche Matchday pour le choc de Premier League Arsenal – Manchester City à l'Emirates Stadium, publiée sur les réseaux de Dak.graphiste.",
    concept: "Chaque club arrive avec son symbole : le canon des Gunners, qui tire des boulets de feu, face au navire de Manchester. Quatre joueurs mis en scène sous un ciel en feu au-dessus de l'Emirates. Puis la retouche transforme le montage : lumière dramatique, couleurs poussées et halos, déclinés en deux rendus finaux : violet Premier League et version sombre.",
    challenge: "Réunir quatre portraits shootés séparément, un canon, un navire et un stade dans une seule scène crédible : même lumière, même ambiance, et une hiérarchie qui laisse lire le match, le lieu et l'heure." }),
  make({ slug: 'posters-football', title: 'Posters — Football & sport', client: 'Création personnelle', category: 'Affiches', categoryLabel: 'Affiches sport', deliverables: 'Posters de joueurs et affiches de match', image: 'posters-football', shots: 1, role: 'Direction artistique, photomontage & illustration',
    brief: "Une série de posters publiée sur les réseaux de Dak.graphiste autour des grands clubs et des stars : Real Madrid, PSG, Barcelone, Chelsea, Manchester City, la finale de Ligue des champions PSG–Arsenal, et même la NBA avec Oklahoma City.",
    concept: "Chaque affiche raconte une scène : Mbappé en super-héros sous la pluie de Madrid, en chevalier devant l'Allianz Arena, le Death Note avant Real–Benfica. Une typographie de match sobre laisse toute la place à l'image.",
    challenge: "Annoncer un match (date, heure, affiche) tout en créant un visuel qu'on a envie de partager pour lui-même." }),
  make({ slug: 'fantastik-creol', title: 'Affiches musique & spectacles', client: 'Thim Prod & Direct Prod', category: 'Affiches', categoryLabel: 'Affiche événementielle', deliverables: "Affiche Fantastik Créol (deux versions) et visuel d'artiste Axelle Diby", image: 'fantastik-creol', shots: 1, year: '2026',
    brief: "Fantastik Créol, spectacle VIP aux Folies Bergère à Paris le 15 mai 2026, produit par Thim Prod et Direct Prod.",
    concept: "Un titre gothique doré et brillant, l'artiste en majesté au centre, et toutes les infos pratiques (heure, lieu, date, tarifs, points de vente) organisées en étiquettes lisibles. Deux versions : violette et rose. Pour Axelle Diby : un lettrage graffiti blanc, un fond rose texturé et des étoiles chromées." }),
  make({ slug: 'posters-coupe-du-monde-2026', title: 'Posters — Coupe du Monde 2026', client: 'Création personnelle', category: 'Affiches', categoryLabel: 'Affiches sport', deliverables: 'Série de posters', image: 'posters-fwc-2026', year: '2026', role: 'Direction artistique, illustration & design',
    brief: "À l'occasion de la Coupe du Monde 2026, des visuels de soutien à la Côte d'Ivoire autour d'un seul fil conducteur : « D'Abidjan to the World ».",
    concept: "Plusieurs concepts pour illustrer le parcours des Éléphants à chaque étape de la compétition, tout en motivant et en supportant l'équipe." }),
  make({ slug: 'posters-can-2025', title: 'Posters — CAN 2025', client: 'Création personnelle', category: 'Affiches', categoryLabel: 'Affiches sport', deliverables: 'Série de posters', image: 'posters-can-2025', year: '2025', role: 'Direction artistique, illustration & design',
    brief: "À l'occasion de la CAN au Maroc, des visuels de soutien à la Côte d'Ivoire avec un storytelling fort, qui casse les codes du design déjà connus.",
    concept: "Passer par les histoires des animés pour mettre en scène les duels et confrontations, ou l'histoire des différents pays.", conceptLabel: 'La direction' })
];

/* ---------- Autres projets publiés sur Behance ---------- */
const bh = (slug: string, title: string, client: string, category: Category, categoryLabel: string, deliverables: string, cover: string, behanceId: string): Project =>
  make({ slug, title, client, category, categoryLabel, deliverables, image: cover, behance: `https://www.behance.net/gallery/${behanceId}`, gallery: [img(cover)] });

// Textes rédigés d'après les visuels publiés sur Behance (à relire)
type Details = Partial<Pick<Project, 'role' | 'brief' | 'concept' | 'challenge' | 'year'>>;
const DETAILS: Record<string, Details> = {
  chapn: { role: DA,
    brief: "Chap'n avait besoin d'une identité capable de grandir avec la marque : un logo reconnaissable, une palette et des règles claires pour que chaque support parle le même langage.",
    concept: "Une étoile vive comme signature, un violet profond qui tranche avec la concurrence et une typographie ronde et généreuse. L'ensemble est accessible et énergique.",
    challenge: "Rester mémorable tout en restant simple à décliner. Le guide de marque fixe usages, couleurs, zones de protection et exemples pour que n'importe quel prestataire l'applique sans erreur." },
  lumora: { role: DA,
    brief: "Créer l'identité visuelle de Lumora : un nom autour de la lumière, qui devait inspirer élégance et confiance dès le premier regard.",
    concept: "Des faisceaux qui s'élèvent au-dessus d'un logotype fin, sur un bordeaux profond. La lumière devient un symbole simple, chaleureux et premium.",
    challenge: "Traduire une idée abstraite, la lumière, en un signe lisible du petit format (réseaux, cachet) au grand format (enseigne, affiche)." },
  pakinou: { role: DA,
    brief: "Donner à Pakinou un univers graphique festif, ancré dans la culture et la musique, qui donne envie de participer.",
    concept: "Un lettrage massif et chaleureux entouré d'instruments (tambour, maracas) et de notes. Le logo se lit comme une invitation à la fête.",
    challenge: "Garder un logo lisible malgré la richesse des illustrations, avec une version simplifiée pour les petits formats." },
  'kpalo-energie': { role: 'Direction artistique, design publicitaire & retouche',
    brief: "Lancer la boisson KPALO Énergie avec une campagne qui associe le produit au dépassement de soi et à la jeunesse.",
    concept: "« Joue chaque instant à fond » : une athlète en plein effort, la canette en héros et un éclairage dramatique, déclinés en affichage grand format.",
    challenge: "Faire exister la canette dans une scène d'action sans la noyer, et garder un message lisible en une seconde sur un panneau vu de loin." },
  freeandize: { role: 'Design packaging & visuel publicitaire',
    brief: "Concevoir le packaging et le visuel de lancement d'un produit Freeandize, pour qu'il se démarque en rayon et sur les réseaux.",
    concept: "Un sachet aux couleurs franches et un visuel publicitaire spectaculaire : un sportif en plein saut qui attrape le produit, pour l'énergie et le plaisir.",
    challenge: "Concilier un pack lisible en magasin (nom, saveur, mentions) et une mise en scène publicitaire forte qui reste fidèle au produit réel." },
  'deborah-djaouri': { role: DA,
    brief: "Réaliser une affiche pour Deborah Djaouri, pensée pour être vue, partagée et retenue.",
    concept: "Une composition éditoriale qui met en scène les produits dans un univers lumineux, avec une hiérarchie claire entre l'accroche et les informations pratiques.",
    challenge: "Faire tenir beaucoup d'informations sans perdre l'impact visuel, en version imprimée comme en version écran." },
  'king-fish': { role: 'Design graphique (print & digital)',
    brief: "King Fish voulait des affiches et des bannières qui donnent faim et font venir les clients pour son poisson.",
    concept: "Le plat en vedette, des couleurs chaudes et une accroche gourmande et directe, avec prix et contacts bien visibles.",
    challenge: "Adapter un même visuel à plusieurs formats (affiche, bannière, réseaux) sans perdre la lisibilité du prix et du message." },
  'poulet-a-gogo': { role: 'Design graphique pour les réseaux sociaux',
    brief: "Faire connaître les offres de Poulet à gogo et générer des commandes, notamment le « kit commando ».",
    concept: "Des visuels qui vont droit au but : produit, contenu du kit, prix en FCFA, localisation et numéro de commande, dans un style frais et rural assumé.",
    challenge: "Rendre une offre très détaillée lisible en quelques secondes sur un téléphone, et la décliner en affichage." },
  'placali-chap': { role: 'Design graphique pour les réseaux sociaux',
    brief: "Mettre en avant les plats de Placali Chap sur les réseaux sociaux et attirer de nouveaux clients.",
    concept: "Des couleurs vives (rouge, jaune), le plat photographié en gros plan, un prix d'appel bien visible et la livraison mise en avant.",
    challenge: "Créer une série de posts cohérents et reconnaissables d'une publication à l'autre, tout en variant les plats et les offres." },
  finance: { role: 'Design graphique pour les réseaux sociaux',
    brief: "Rendre la finance personnelle accessible : épargne, budget, assurance, avec des publications pédagogiques pour les réseaux sociaux.",
    concept: "Une ligne verte rassurante, des portraits authentiques et des titres simples (« Planifier dès aujourd'hui ») pour un ton proche et bienveillant.",
    challenge: "Vulgariser des sujets techniques sans perdre en crédibilité, et garder une série cohérente sur de nombreux posts." },
  'retouche-photo-1': { role: 'Retouche photo & colorimétrie',
    brief: "Sublimer une série de portraits beauté tout en gardant une peau naturelle et crédible.",
    concept: "Une retouche fine : grain de peau préservé, lumière travaillée et couleurs chaudes pour des portraits lumineux et expressifs.",
    challenge: "Trouver l'équilibre entre une image soignée et un rendu authentique, sans effet « plastique »." },
  'retouche-photo-2': { role: 'Retouche photo & colorimétrie',
    brief: "Retoucher une série de portraits expressifs sur fond coloré, pour un usage publicitaire et réseaux sociaux.",
    concept: "Des couleurs franches (orange, accessoires vifs), des contrastes nets et une peau unifiée qui garde sa texture.",
    challenge: "Gérer une colorimétrie très saturée sans dénaturer les teintes de peau, sur toute la série." }
};

const BEHANCE: Project[] = [
  bh('kpalo-energie', 'KPALO Énergie — Campagne', 'KPALO Énergie', 'Campagnes', 'Campagne publicitaire', 'Campagne visuelle, affichage', 'kpalo', '225557179/Projet-Visuel-KPALO-ENERGIE'),
  bh('freeandize', 'Freeandize — Packaging', 'Freeandize', 'Packaging', 'Packaging & publicité', 'Packaging, visuel publicitaire', 'freeandize', '220603885/PACKAGING-FREEANDIZE'),
  bh('king-fish', 'King Fish — Posters & bannières', 'King Fish', 'Affiches', 'Affiches', 'Posters, bannières', 'king-fish', '223531183/KING-FISH-POSTERS-BANNERS'),
  bh('deborah-djaouri', 'Poster Deborah Djaouri', 'Deborah Djaouri', 'Affiches', 'Affiche', 'Poster', 'deborah-djaouri', '223583551/POSTER-DEBORAH-DJAOURI'),
  bh('poulet-a-gogo', 'Poulet à gogo — Social media', 'Poulet à gogo', 'Réseaux sociaux', 'Réseaux sociaux', 'Visuels social media', 'poulet-a-gogo', '220603711/SOCIAL-MEDIA-DESIGN-POULET-a-GOGO'),
  bh('placali-chap', 'Placali Chap — Social media', 'Placali Chap', 'Réseaux sociaux', 'Réseaux sociaux', 'Visuels social media', 'placali-chap', '220603459/SOCIAL-MEDIA-DESIGN-PLACALI-CHAP'),
  bh('finance', 'Finance — Social media', 'Marque de services financiers', 'Réseaux sociaux', 'Réseaux sociaux', 'Visuels social media', 'finance', '215856159/SOCIAL-MEDIA-DESIGN-FINANCE'),
  bh('retouche-photo-1', 'Retouche photo — Série 1', 'Shooting beauté', 'Retouche', 'Retouche photo', 'Retouche beauté', 'retouche-1', '238235983/RETOUCHE-PHOTO'),
  bh('retouche-photo-2', 'Retouche photo — Série 2', 'Shooting beauté', 'Retouche', 'Retouche photo', 'Retouche beauté', 'retouche-2', '236832235/RETOUCHE-PHOTO')
].map((p) => ({ ...p, ...DETAILS[p.slug] }));

/* ---------- Mise en scène des études de cas ---------- */
const posts = (image: string, n: number) => Array.from({ length: n }, (_, i) => img(`${image}-p${String(i + 1).padStart(2, '0')}`));
const STAGE: Record<string, Partial<Project>> = {
  orika: { theme: { p1: '#CE3754', p2: '#FAF1F2' }, brand: { logo: 'orika-logo', symbol: 'orika-symbole', values: ['Délicatesse', 'Premium', 'Sensoriel', 'Fait ici', 'Pensé pour le monde'],
    palette: [{ name: 'Magenta Bloom', hex: '#CE3754' }, { name: 'Dusty Rose', hex: '#CB7D79' }, { name: 'Snow', hex: '#FAF1F2' }] } },
  'king-fish': {
    slides: [
      { src: img('king-fish-bh-01'), caption: "Chevalet trottoir : « Déguster le vrai garba »" },
      { src: img('king-fish-bh-02'), caption: "Bannière sur lampadaire" },
      { src: img('king-fish-bh-03'), caption: "Banderoles grand format" },
      { src: img('king-fish-bh-04'), caption: "Couverture de page Facebook" },
      { src: img('king-fish-bh-05'), caption: "Étiquettes à suspendre" },
      { src: img('king-fish-bh-06'), caption: "Flyer" },
      { src: img('king-fish-bh-07'), caption: "Flyers et cartes de comptoir" },
    ],
  },
  'kpalo-energie': {
    slides: [
      { src: img('kpalo-bh-01'), caption: 'Affichage en station : « Joue chaque instant à fond »' },
      { src: img('kpalo-bh-02'), caption: 'Déclinaisons réseaux sociaux' },
      { src: img('kpalo-bh-03'), caption: 'Grand format : « 4h du matin, serrez lêkê »' },
      { src: img('kpalo-bh-04'), caption: 'Abribus' },
      { src: img('kpalo-bh-05'), caption: 'Écran géant en façade' },
      { src: img('kpalo-bh-06'), caption: "L'affiche, format carré" },
      { src: img('kpalo-bh-07'), caption: 'Packaging, version noire' },
      { src: img('kpalo-bh-08'), caption: 'Packaging, version orange' },
    ],
  },
  chapn: { theme: { p1: '#5E2BBF', p2: '#C9F35B' },
    slides: [
      { src: img('chapn-bh-01'), caption: 'Couverture du guide de marque' },
      { src: img('chapn-bh-02'), caption: '« Le portefeuille de tous les entrepreneurs »' },
      { src: img('chapn-bh-03'), caption: 'Le logo sur Chartreuse' },
      { src: img('chapn-bh-04'), caption: 'Déclinaisons : notification, affiche, story' },
      { src: img('chapn-bh-05'), caption: 'La palette : Indigo Bloom, Noir, Chartreuse, Porcelain' },
    ],
    brand: { logo: 'chapn-logo', symbol: 'chapn-symbole', values: ['Vitesse', 'Mouvement', 'Envoie', 'Reçois', "Chap'n"],
    palette: [{ name: 'Indigo Bloom', hex: '#5E2BBF' }, { name: 'Chartreuse', hex: '#C9F35B' }, { name: 'Noir', hex: '#000000' }, { name: 'Porcelain', hex: '#F7F7EF' }] } },
  lumora: { theme: { p1: '#8E2222', p2: '#FD5F54' },
    slides: [
      { src: img('lumora-bh-01'), caption: "Lumora, l'identité" },
      { src: img('lumora-bh-02'), caption: "Le concept : la lumière qui accompagne chaque besoin" },
      { src: img('lumora-bh-03'), caption: "Structure, stabilité, cohérence" },
      { src: img('lumora-bh-04'), caption: "Le symbole et l'icône d'application" },
      { src: img('lumora-bh-05'), caption: "Le logo" },
      { src: img('lumora-bh-06'), caption: "Version négative" },
      { src: img('lumora-bh-07'), caption: "Déclinaisons du logo" },
      { src: img('lumora-bh-08'), caption: "Typographies" },
      { src: img('lumora-bh-09'), caption: "Planche d'ambiance" },
      { src: img('lumora-bh-10'), caption: "Réseaux sociaux" },
      { src: img('lumora-bh-11'), caption: "Sacs « Merci pour la confiance »" },
      { src: img('lumora-bh-12'), caption: "Cartes de visite" },
      { src: img('lumora-bh-13'), caption: "Enseigne" },
      { src: img('lumora-bh-14'), caption: "Polos" },
      { src: img('lumora-bh-15'), caption: "Merci d'avoir regardé" },
    ],
    brand: { logo: 'lumora-logo', values: ['Lumière', 'Diversité', 'Confiance', 'Stabilité', 'Authenticité'],
    palette: [{ name: 'Bordeaux profond', hex: '#380E0F' }, { name: 'Rouge brique', hex: '#8E2222' }, { name: 'Corail', hex: '#FD5F54' }, { name: 'Rose poudré', hex: '#FACAC6' }, { name: 'Blanc lumière', hex: '#F7F7FF' }] } },
  pakinou: { theme: { p1: '#A6421E', p2: '#F3E8D2' }, brand: { logo: 'pakinou-logo', symbol: 'pakinou-symbole', values: ['Rythme', 'Danse', 'Joie', 'Cérémonie', 'Culture'],
    palette: [{ name: 'Terre cuite', hex: '#A6421E' }, { name: 'Ocre', hex: '#E8813E' }, { name: 'Brun rouge', hex: '#882E0C' }, { name: 'Orange festif', hex: '#FD8D37' }, { name: 'Crème', hex: '#F3E8D2' }] } },
  budweiser: { theme: { p1: '#C8102E', p2: '#F5F1E8' }, posts: posts('budweiser', 9) },
  fanmilk: { theme: { p1: '#1E5CC8', p2: '#EAF2FF' }, posts: posts('fanmilk', 10) },
  'bonnet-rouge': { theme: { p1: '#D0021B', p2: '#FFF1E8' }, posts: posts('bonnet-rouge-sm', 9) },
  'la-vache-qui-rit': { theme: { p1: '#E2001A', p2: '#FFF4E6' }, posts: posts('la-vache-qui-rit', 8) },
  superclean: { theme: { p1: '#2433A0', p2: '#EEF1FF' }, posts: posts('superclean', 10) },
  yango: { theme: { p1: '#E4002B', p2: '#FFF0F2' }, posts: posts('yango', 9) },
  'bavaria-smalt': { theme: { p1: '#0B4AA8', p2: '#EAF2FF' }, posts: posts('bavaria-smalt', 10) },
  'posters-coupe-du-monde-2026': { theme: { p1: '#FF6A13', p2: '#FFF3EA' }, posts: posts('posters-fwc-2026', 21) },
  'sante-afrique': { theme: { p1: '#4B2A6B', p2: '#EAF6FC' } },
  'couvertures-de-livres': { theme: { p1: '#1A6A86', p2: '#E6F2F5' }, posts: posts('couvertures', 2) },
  'delices-africains': { theme: { p1: '#E2231A', p2: '#FFF6D6' } },
  'fete-independance': { theme: { p1: '#F26B1D', p2: '#E8F6EC' }, posts: posts('faith', 6) },
  'retouche-avant-apres': { theme: { p1: '#6B5FB5', p2: '#F1EEFA' }, compare: { before: img('retouche-ba-avant'), after: img('retouche-ba-apres') } },
  'dydy-yeman-casino-de-paris': { theme: { p1: '#253944', p2: '#F2DC3F' }, story: 'dydy',
    seo: { title: 'Dydy Yeman × Casino de Paris — Case study', description: "Direction artistique de la campagne du concert de Dydy Yeman au Casino de Paris : un key visual où le bonnet de l’artiste passe devant son nom, décliné du post Instagram au billboard." } },
  'arsenal-man-city': { theme: { p1: '#4A1569', p2: '#FDEBE4' },
    compare: { before: img('ars-city-p01'), after: img('ars-city-p02') },
    slides: [
      { src: img('ars-city-p01'), caption: "Avant : le montage assemblé, sur fond crème" },
      { src: img('ars-city-p02'), caption: "Après (version violette) : retouche, étalonnage et effets, fond violet Premier League" },
      { src: img('ars-city-p03'), caption: "Après (version sombre) : même retouche, ambiance nocturne" },
      { src: img('ars-city-src-stade'), caption: "Ingrédient : le ciel en feu au-dessus de l'Emirates" },
      { src: img('ars-city-src-canon'), caption: "Ingrédient : le canon des Gunners" },
      { src: img('ars-city-src-navire'), caption: "Ingrédient : le navire de Manchester" },
      { src: img('ars-city-src-joueur3'), caption: "Portrait 1 : le capitaine des Gunners, bras croisés" },
      { src: img('ars-city-src-joueur4'), caption: "Portrait 2 : le doigt pointé, repris au premier plan" },
      { src: img('ars-city-src-joueur2'), caption: "Portrait 3 : le sourire côté City" },
      { src: img('ars-city-src-joueur'), caption: "Portrait 4 : l'attaquant de City, qui tient le navire" },
    ],
  },
  'posters-football': { theme: { p1: '#1D3FD1', p2: '#EEF2FF' }, posts: posts('posters-football', 16) },
  'fantastik-creol': { theme: { p1: '#7A1FB8', p2: '#FCEBFF' }, posts: posts('fantastik-creol', 3) },
  danone: { theme: { p1: '#0B3D91', p2: '#EAF2FB' }, posts: posts('danone', 4) },
  'posters-can-2025': { theme: { p1: '#5B2A86', p2: '#F4EEFA' }, posts: posts('posters-can-2025', 15) },
  'mitsubishi-destinator': { theme: { p1: '#E60012', p2: '#F2F4F7' }, posts: posts('mitsubishi-destinator', 4) },
  'pakinou-campagne': { theme: { p1: '#A6421E', p2: '#F3E8D2' }, posts: posts('pakinou-kv', 3) },
  'totalenergies-rentree': { theme: { p1: '#E4002B', p2: '#FFF5EC' } }, 'totalenergies-pakinou': { theme: { p1: '#E4002B', p2: '#FFF5EC' } },
  'totalenergies-quartz': { theme: { p1: '#E4002B', p2: '#FFF5EC' } }, 'bonnet-rouge-fetes': { theme: { p1: '#D0021B', p2: '#FFF1E8' } },
  'air-elegance-can': { theme: { p1: '#0F7A4A', p2: '#EFF8F3' } }, trajolou: { theme: { p1: '#0E7C74', p2: '#FFEFF6' } },
  abodjama: { theme: { p1: '#C79A1B', p2: '#FBF5E6' } }, bronze: { theme: { p1: '#7A1F2B', p2: '#F4F1EE' } }
};

// Infos « Top secret » propres à chaque projet (tirées du portfolio)
const SECRET: Record<string, [string, string][]> = {
  "budweiser": [["Nom de code", "« Let It Pour »"], ["Période", "2024 – 2026"], ["Temps fort", "Fan Festival BudFC, Coupe du Monde 2026"]],
  "fanmilk": [["Marchés", "Côte d'Ivoire, Togo, Bénin"], ["Défi", "3 pays, 3 codes, une seule marque"]],
  "bonnet-rouge": [["Marchés", "Côte d'Ivoire, Burkina Faso"], ["Produits", "Lait en poudre, gamme crémeuse"], ["Règle", "Un seul système visuel"]],
  "la-vache-qui-rit": [["Marchés", "Côte d'Ivoire, Sénégal"], ["Contrainte", "Guidelines mondiales de la mascotte"], ["Temps forts", "Petit-déjeuner ivoirien, fêtes religieuses"]],
  "superclean": [["Héros", "« Le génie »"], ["Agence", "SimplyBlack"]],
  "yango": [["Marchés", "Côte d'Ivoire, Sénégal, Cameroun, Angola…"], ["Contrainte", "Codes de marque mondiaux"]],
  "bavaria-smalt": [["Marchés", "Gabon, Côte d'Ivoire, Cameroun"], ["Mission", "Imposer un soda au malt sans alcool"]],
  "totalenergies-rentree": [["Seuil", "15 000 FCFA d'achat"], ["Cadeaux", "Sac à dos, gourde, stylos, blocs-notes"]],
  "totalenergies-pakinou": [["Période", "Du 1er au 30 avril 2025"], ["Seuil", "10 000 FCFA d'achat"], ["À gagner", "Un an de carburant"]],
  "totalenergies-quartz": [["Accroche", "« Ça chauffe pas ! »"], ["Remise", "1 000 FCFA"], ["Période", "Septembre 2025"]],
  "mitsubishi-destinator": [["Véhicule", "Destinator, SUV 7 places"], ["Cadre", "Appel d'offres"]],
  "air-elegance-can": [["Événement", "CAN au Maroc"], ["Accroche", "« No stress »"]],
  "bonnet-rouge-fetes": [["Marchés", "Burkina Faso, Côte d'Ivoire"], ["Moment", "Noël et Nouvel An"]],
  "pakinou-campagne": [["Supports", "Teasers, KV de 12 m²"], ["Accroche", "« Lève-toi et danse »"]],
  "chapn": [["Origine du nom", "Nouchi « chap'n » = vite"], ["Cible", "Jeunes entrepreneurs et freelances d'Afrique de l'Ouest"], ["Couleur signature", "Indigo Bloom #5E2BBF"]],
  "orika": [["Fabrication", "Locale"], ["Ambition", "Les marchés internationaux"], ["Couleur signature", "Magenta Bloom #CE3754"]],
  "lumora": [["Secteurs", "Agriculture, élevage, immobilier, mobilier, import-export"], ["Idée source", "La lumière"]],
  "pakinou": [["Communauté", "Baoulé"], ["Esprit", "Rythme, danse, joie, cérémonie"]],
  "trajolou": [["Produit", "Poupée Érell, senteur chocolat"], ["Âge", "3 ans et plus"]],
  "abodjama": [["Produit", "Attiéké de Babi"], ["Formats", "De 900 g à 50 kg"]],
  "bronze": [["Univers", "Senteurs de luxe et bougies parfumées"], ["Livrables", "Logo et packaging"]],
  "posters-coupe-du-monde-2026": [["Fil conducteur", "« D'Abidjan to the World »"], ["Équipe", "Les Éléphants"]],
  "posters-can-2025": [["Inspiration", "Les animés"], ["Thème", "Duels et confrontations"]],
  "sante-afrique": [["Numéros", "Du n° 19 au n° 23"], ["Dossiers", "Toxicomanie, santé maternelle, cosmétologie"]],
  "couvertures-de-livres": [["Signature", "DVK.GRVPHISTE — Welcome to my world"], ["Titres", "Éclipsé, Dérive"]],
  "delices-africains": [["Offre", "Tous les plats à 12,50 €"], ["Bonus", "Un jus de bissap offert"]],
  "fete-independance": [["Mot clé", "Faith : garder la foi"], ["Symbole", "Le boulet brisé"]],
  "retouche-avant-apres": [["Signé", "Dak Studio School"]],
  "arsenal-man-city": [["Stade", "Emirates Stadium, 16 h 30"], ["Symboles", "Le canon contre le navire"], ["Hashtag", "#ARSMANCITY"]],
  "posters-football": [["Clubs", "Real Madrid, Manchester City, Chelsea"], ["Références", "Spider-Man, Death Note, chevaliers"]],
  "fantastik-creol": [["Lieu", "Folies Bergère, Paris"], ["Date", "15 mai 2026, 18 h"]],
};

// Ordre d'affichage : grandes marques et projets d'agence d'abord
const ORDER = ['dydy-yeman-casino-de-paris', 'budweiser', 'totalenergies-rentree', 'la-vache-qui-rit', 'yango', 'fanmilk', 'totalenergies-pakinou', 'mitsubishi-destinator', 'bonnet-rouge',
  'air-elegance-can', 'totalenergies-quartz', 'bavaria-smalt', 'superclean', 'bonnet-rouge-fetes', 'chapn', 'orika', 'lumora', 'pakinou', 'pakinou-campagne',
  'danone', 'ninnin', 'trajolou', 'abodjama', 'bronze', 'sante-afrique', 'couvertures-de-livres', 'posters-coupe-du-monde-2026', 'posters-can-2025', 'arsenal-man-city', 'posters-football', 'fantastik-creol', 'fete-independance', 'delices-africains', 'retouche-avant-apres'];
const rank = (s: string) => { const i = ORDER.indexOf(s); return i < 0 ? 999 : i; };
export const PROJECTS: Project[] = [...PORTFOLIO, ...BEHANCE].map((p) => ({ ...p, ...STAGE[p.slug], secret: SECRET[p.slug] })).sort((a, b) => rank(a.slug) - rank(b.slug));
export const isAgency = (p: Project) => /agence/i.test(p.role);
/** identifiant de catégorie pour les liens filtrés (/projets?cat=identite) */
export const catSlug = (c: string) => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, '-');

// Marques accompagnées (en agence chez SimplyBlack et en freelance)
export const CLIENTS = ['Budweiser', 'TotalEnergies', 'La Vache qui rit', 'Yango', 'FanMilk', 'Bonnet Rouge', 'Mitsubishi', 'Bavaria', 'SuperClean', 'Air Elegance', 'Orika', "Chap'n", 'Lumora', 'Pakinou', 'Trajolou', 'Abodjama', 'Bronzé', 'KPALO', 'Santé Afrique', 'Les Délices Africains'];

// Les formations sont dans src/data/academy.ts

/** Sélection : les projets les plus forts, présentés en grand (accueil + page Projets). Les autres vont dans les archives. */
export const SELECTION = ['dydy-yeman-casino-de-paris', 'budweiser', 'ninnin', 'chapn', 'arsenal-man-city', 'totalenergies-rentree', 'orika',
  'la-vache-qui-rit', 'yango', 'lumora', 'mitsubishi-destinator', 'posters-can-2025', 'fanmilk']
  .map((s) => PROJECTS.find((p) => p.slug === s)!).filter(Boolean);

// Phrases courtes sous le titre de chaque tuile (sinon : type de projet)
const TAGLINES: Record<string, string> = {
  'dydy-yeman-casino-de-paris': 'Une campagne 360, du post Instagram au billboard.',
  'arsenal-man-city': 'Un stade, un canon, quatre portraits. Une affiche.',
  'chapn': "Une fintech qui va vite. Une identité qui suit.",
  'orika': 'Le geste du soin, devenu symbole.',
  'lumora': 'La lumière comme point de départ.',
  'budweiser': 'Le contenu social d’une marque mondiale.',
  'totalenergies-rentree': 'Le key visual de la rentrée.',
  'la-vache-qui-rit': 'Une icône, au quotidien sur les réseaux.',
  'yango': 'Des campagnes pour plusieurs pays.',
  'mitsubishi-destinator': 'Des key visuals pour un SUV taillé pour la route.',
  'posters-can-2025': 'Une série de posters pour vivre la CAN.',
  'fanmilk': 'Du contenu frais pour trois pays.',
  'ninnin': 'Une gamme gourmande, du sachet au carton en 3D.',
};
/** Phrase courte d'un projet (sinon : type de projet). */
export const tagline = (p: Project) => TAGLINES[p.slug] || p.categoryLabel;

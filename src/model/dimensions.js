// Dimensions retenues pour Notre-Dame de Paris (1 unité = 1 mètre).
//
// Sources :
//  - notredamedeparis.fr, « Main dimensions » et « The Western Facade » :
//    longueur 127 m, largeur 48 m, façade 43,5 m × 45 m (69 m avec les tours),
//    nef 60 m × 13 m, bas-côtés 5,9 m, voûte 33 m, sous toiture 43 m,
//    transept 48 m × 14 m, chœur 38 m, rose ouest 9,6 m, roses du transept 13,1 m,
//    galerie des rois à 20 m (28 rois), façade 1200-1250.
//  - friendsofnotredamedeparis.org (layout) : mêmes cotes, longueur 128 m.
//  - Coupe transversale (Wikimedia Commons, « Notre-Dame de Paris transverse section.svg ») :
//    corniche de la nef ≈ 34 m, faîtage ≈ 45 m, tribunes ≈ 22 m, bas-côtés ≈ 11,5 m,
//    arcs-boutants d'une seule volée par-dessus le double bas-côté.
//  - Flèche de Viollet-le-Duc (1859), reconstruite à l'identique : 93 m, 96 m avec le coq
//    (paris.fr, rebatirnotredamedeparis.fr) ; 16 statues de cuivre à sa base.
//
// Observations relevées sur les photos de référence (façade ouest 2013) :
//  - façade : 4 contreforts verticaux, 3 travées ; 5 registres horizontaux :
//    portails (≈ 0-20 m), galerie des rois (28 niches), galerie de la Vierge (balcon),
//    rose + baies latérales jumelées sous un grand arc, galerie haute ajourée, tours.
//  - largeur relative : chaque tour ≈ 36 % de la façade, vide central ≈ 18 %.
//  - portail central plus large et plus haut ; seul le portail nord (Vierge) a un gâble.
//  - chaque face de tour : 2 hautes baies en lancette (abat-sons sombres) ;
//    sommet plat avec balustrade et une petite tourelle d'escalier coiffée.
//  - pierre calcaire crème, toitures en plomb gris bleuté, flèche gris foncé,
//    statues de cuivre vert-de-gris au pied de la flèche.
//  - chevet : abside semi-circulaire, grands arcs-boutants rayonnants, toit conique.
//  - contexte : parvis pavé à l'ouest, Seine au sud, square planté à l'est.

export const D = {
  length: 127,
  width: 48,
  facadeWidth: 43.5,
  facadeHeight: 45,
  towerHeight: 69,
  spireHeight: 96,
  vault: 33,
  eave: 34,
  ridge: 45,
  naveWidth: 13,
  aisleWidth: 5.9,
  transeptWidth: 14,
  roseWest: 9.6,
  roseTransept: 13.1,
  kings: 28,
  kingsHeight: 20,
};

// Implantation sur l'axe ouest → est (x), centre de l'édifice en x = 0.
export const X_WEST = -63.5; // nu de la façade ouest
export const X_TOWERS_END = X_WEST + 14; // fin du massif des tours (-49.5)
export const X_TRANSEPT_0 = -4.5; // transept : 16 m hors œuvre (14 m dans œuvre)
export const X_TRANSEPT_1 = 11.5;
export const X_CROSSING = 3.5; // croisée = pied de la flèche
export const X_APSE = 39.5; // centre de l'abside (127 - 24 m)

// Coupe transversale (z, demi-largeurs hors œuvre)
export const Z_NAVE = 8; // murs du vaisseau central
export const Z_TRIBUNE = 14.2; // bas-côté intérieur + tribunes
export const Z_CHAPELS = 22.8; // bas-côté extérieur + chapelles
export const Z_TRANSEPT = 24; // pignons du transept (48 m)

export const NAVE_BAYS = 7;
export const CHOIR_BAYS = 4;

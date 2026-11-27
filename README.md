<p align="center">
  <img src="docs/banner.png" alt="Notre-Dame 3D : Notre-Dame de Paris reconstruite en 3D, uniquement en code" width="100%">
</p>

<p align="center">
  <a href="https://github.com/JulesROGUE/notre-dame-3d/releases/latest"><img src="https://img.shields.io/github/v/release/JulesROGUE/notre-dame-3d?label=version&color=6750A4" alt="Version"></a>
  <img src="https://img.shields.io/badge/Windows%20%C2%B7%20Linux-desktop-0078D4" alt="Windows · Linux">
  <img src="https://img.shields.io/badge/Three.js%20%2B%20Electron-0.187%20%C2%B7%2045-111111?logo=threedotjs" alt="Three.js + Electron">
  <img src="https://img.shields.io/badge/licence-MIT-2ea44f" alt="Licence MIT">
</p>

<p align="center"><b>Notre-Dame de Paris en 3D, modélisée uniquement avec du code : aucun modèle 3D, aucune texture téléchargée.</b></p>

<p align="center"><a href="https://github.com/JulesROGUE/notre-dame-3d/releases/latest"><b>⬇️ Télécharger pour Windows ou Linux</b></a></p>

---

## L'idée

Le défi : reconstruire la cathédrale Notre-Dame de Paris **uniquement en code**, avec l'aide de l'IA. Pas de fichier `.glb`, pas de photogrammétrie, pas d'image plaquée : chaque tour, chaque arc-boutant, chaque statue est une géométrie Three.js (boîtes, extrusions de profils en ogive, cylindres, tours…), et les vitraux des roses sont dessinés dans un `<canvas>`.

Pour rester fidèle, le modèle a été calé sur des **images de référence réelles** (photos et coupe transversale de Wikimedia Commons) : proportions des registres de la façade, nombre de niches de la galerie des rois, baies des tours, profil des arcs-boutants, contexte au sol. Les cotes viennent du site officiel de la cathédrale (voir [Sources](#sources)).

Le résultat est une **reproduction stylisée** qu'on peut explorer en tournant autour, de jour comme de nuit.

## Aperçu

<p align="center">
  <img src="docs/screenshots/facade.png" alt="Façade ouest avec ses deux tours, la rose et la galerie des rois" width="49%">
  <img src="docs/screenshots/seine.png" alt="Flanc sud vu depuis la Seine : transept, rose, arcs-boutants et flèche" width="49%">
  <img src="docs/screenshots/chevet.png" alt="Chevet et arcs-boutants rayonnants, la flèche devant les tours" width="49%">
  <img src="docs/screenshots/nuit.png" alt="Vue de nuit : pierre éclairée, vitraux et roses illuminés" width="49%">
</p>
<p align="center">
  <img src="docs/screenshots/aerien.png" alt="Vue aérienne : parvis, square et Seine sur l'île de la Cité" width="49%">
</p>

## Références visuelles

Ces images ont servi uniquement à mesurer et à comparer. Elles ne sont **pas redistribuées** dans ce dépôt ni dans l'application.

| Image (Wikimedia Commons) | Ce qu'on en a tiré |
|---|---|
| [Façade ouest, 2013](https://commons.wikimedia.org/wiki/File:Notre-Dame_de_Paris_2013-07-24.jpg) | 4 contreforts et 3 travées, 5 registres (portails, galerie des rois, galerie de la Vierge, rose, grande galerie), tours ≈ 36 % de la largeur chacune, 2 baies par face de tour, gâble du seul portail de la Vierge |
| [Flanc sud](https://commons.wikimedia.org/wiki/File:Paris_Notre-Dame_South_View_02.JPG) | Pignon du transept sud : claire-voie de lancettes, grande rose, gâble percé d'une petite rose, tourelles à flèche, toits en plomb |
| [Chevet, vue est](https://commons.wikimedia.org/wiki/File:Notre_Dame_de_Paris,_East_View_140207_1.jpg) | Abside semi-circulaire, arcs-boutants rayonnants, toit conique, flèche plus haute que les tours, statues de cuivre vert-de-gris |
| [Vue aérienne](https://commons.wikimedia.org/wiki/File:Vue_a%C3%A9rienne_de_la_Cath%C3%A9drale_Notre-Dame_de_Paris_(2).jpg) | Implantation : grand parvis dégagé à l'ouest, Seine au sud, îlots d'immeubles autour |
| [Parvis vu des tours](https://commons.wikimedia.org/wiki/File:Notre-dame-paris-top-view-to-the-west.jpg) | Parvis pavé, pelouses et alignement d'arbres côté Seine |
| [Flèche, vue vers l'est](https://commons.wikimedia.org/wiki/File:Notre-dame-paris-top-facing-east_2.jpg) | Étages de la flèche, crochets le long des arêtes, statues à sa base |
| [Coupe transversale](https://commons.wikimedia.org/wiki/File:Notre-Dame_de_Paris_transverse_section.svg) | Corniche ≈ 34 m, faîtage ≈ 45 m, tribunes ≈ 22 m, bas-côtés ≈ 11,5 m, arcs-boutants d'une seule volée |
| [Plan ancien](https://commons.wikimedia.org/wiki/File:Plan_de_la_cath%C3%A9drale_Notre-Dame-de-Paris._D.14500-14.jpg) | 7 travées de nef, transept à peine saillant, chœur et abside à double déambulatoire, chapelles entre les contreforts |

## Ce qui est modélisé

| Élément | Construction | Dimensions retenues |
|---|---|---|
| Façade ouest | Murs extrudés et percés (`ExtrudeGeometry` + trous en ogive), contreforts en boîtes | 43,5 m de large, 45 m sans les tours |
| Portails | 4 voussures en ogive emboîtées, tympan, linteau, trumeau, portes, statues d'ébrasement | Portail central ≈ 9,8 m × 15,8 m |
| Galerie des rois | Arcature de 28 niches + 28 statues instanciées | À 20 m du sol |
| Rose ouest | Disque à vitrail dessiné en `CanvasTexture` (jour) et version lumineuse (nuit) | 9,6 m de diamètre |
| Grande galerie | Écran ajouré de 17 arcades, ouvert sur le ciel entre les tours | 37,4 → 43,6 m |
| Tours | Massifs avec contreforts d'angle, 2 baies en lancette par face, balustrade, tourelle d'escalier | 69 m |
| Nef, chœur, transept | Volumes en coupe : vaisseau central, tribunes, bas-côtés et chapelles ; toits en plomb extrudés | Longueur 127 m, transept 48 m × 14 m, voûte 33 m |
| Abside | Demi-cylindres et toits en `LatheGeometry` | Rayon hors œuvre ≈ 24 m |
| Arcs-boutants | Profil courbe extrudé, 25 arcs d'une seule volée + culées à pinacles (fusionnés) | Volée ≈ 12 m |
| Pignons du transept | Portail à gâble, claire-voie, rose, gâble percé, tourelles à flèche | Roses de 13,1 m |
| Flèche | Octogones superposés, aiguille, crochets instanciés, globe, croix et coq | 93 m, 96 m avec le coq |
| Statues de cuivre | 16 statues instanciées dans les noues de la croisée | 4 rangées |
| Fenêtres | 92 baies en ogive dans un seul `InstancedMesh`, éclairées la nuit | — |
| Contexte | Île de la Cité, quais, Seine, parvis pavé, square, arbres et immeubles instanciés | — |

Toutes les pièces de même matériau sont fusionnées (`mergeGeometries`) ou instanciées : la scène complète tient en quelques dizaines d'appels de dessin. Le rendu se fait **à la demande** (au chargement, quand la caméra bouge, pendant les courtes transitions) : l'app ne consomme rien quand on ne la touche pas.

## Commandes

| Action | Souris / clavier |
|---|---|
| Tourner autour | Glisser avec le clic gauche |
| Zoomer | Molette |
| Se déplacer | Glisser avec le clic droit |
| Points de vue | Boutons de la barre ou touches `1` Façade, `2` Côté Seine, `3` Chevet, `4` Aérien |
| Jour / nuit | Bouton « Nuit » / « Jour » ou touche `N` |
| Visite (rotation lente) | Bouton « Visite » ou touche `V` (désactivée par défaut) |

Les points de vue s'ouvrent aussi par l'adresse : `#facade`, `#seine`, `#chevet`, `#aerien`.

## Installation

Téléchargez la dernière version sur la [page des releases](https://github.com/JulesROGUE/notre-dame-3d/releases/latest).

- **Windows** : l'exécutable portable `…-portable.exe`. Pas d'installateur : double-cliquez, c'est tout. L'exécutable n'est pas signé, Windows SmartScreen peut afficher « Windows a protégé votre ordinateur » : cliquez sur « Informations complémentaires » puis « Exécuter quand même ».
- **Linux** : l'`AppImage` (rendez-la exécutable avec `chmod +x`, puis lancez-la) ou le paquet `.deb` (`sudo apt install ./fichier.deb`).

## Développement

```bash
npm install
npm start        # compile puis lance l'app Electron
npm run dist     # construit les exécutables dans release/
```

| Outil | Version |
|---|---|
| Three.js | 0.187.0 |
| Electron | 45.2.1 |
| React | 19.3.1 |
| Vite | 8.3.5 |
| electron-builder | 26.18.1 |

Organisation du code :

```
src/
  App.jsx            monte la scène et la surcouche
  viewpoints.js      points de vue nommés
  scene/             renderer, caméra, lumières, ciel, sol et Seine
  model/             dimensions.js (cotes + sources), façade, nef et abside,
                     arcs-boutants, transept, flèche, matériaux
  ui/                carte d'informations et barre de commandes
```

Les builds Windows et Linux sont produits par GitHub Actions à chaque tag `v*`.

## Sources

- [Notre-Dame de Paris : Main dimensions](https://notredamedeparis.fr/en/?p=3424) (longueur, largeur, hauteurs, roses, nef, transept)
- [Notre-Dame de Paris : The Western Facade](https://www.notredamedeparis.fr/en/?p=3428) (69 m, galerie des rois à 20 m, 28 rois, rose de 9,6 m, 1200-1250)
- [Notre-Dame de Paris : Exterior architecture](https://notredamedeparis.fr/en/?p=3426) (façade 43,5 m, arcs-boutants du chœur)
- [Friends of Notre-Dame de Paris : Layout](https://www.friendsofnotredamedeparis.org/cathedral/architecture/layout/)
- [Ville de Paris : l'histoire de la flèche](https://www.paris.fr/pages/l-histoire-en-images-de-la-fleche-de-notre-dame-6716) (93 m, 96 m avec le coq, 1859, 16 statues de cuivre)
- [Rebâtir Notre-Dame de Paris : la flèche renaît](https://rebatirnotredamedeparis.fr/en/news/the-spire-of-notre-dame-de-paris-is-reborn)

## Licence

Code sous licence MIT © Jules ROGUE. La police Roboto est distribuée sous licence SIL Open Font License.

Il s'agit d'une **reproduction stylisée et non officielle**, réalisée avec l'aide de l'IA, sans lien avec la cathédrale Notre-Dame de Paris, son affectataire ou l'établissement public chargé de sa restauration.

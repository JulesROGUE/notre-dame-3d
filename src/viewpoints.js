// Points de vue nommés, choisis près des angles des photos de référence.
// Ouvrables par l'adresse (#facade, #seine, #chevet, #aerien), les boutons ou les touches 1 à 4.
export const VIEWPOINTS = {
  facade: { label: 'Façade', position: [-188, 13, 0], target: [-63.5, 35, 0] },
  seine: { label: 'Côté Seine', position: [62, 14, 122], target: [-6, 34, 0] },
  chevet: { label: 'Chevet', position: [188, 18, 36], target: [18, 42, 0] },
  aerien: { label: 'Aérien', position: [-190, 155, 170], target: [-6, 10, 0] },
};

export const VIEW_NAMES = Object.keys(VIEWPOINTS);

export function viewFromHash() {
  const h = decodeURIComponent(location.hash.replace('#', ''));
  return VIEWPOINTS[h] ? h : 'facade';
}

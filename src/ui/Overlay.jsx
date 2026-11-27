import { VIEWPOINTS } from '../viewpoints.js';
import './overlay.css';

// Surcouche : fiche du monument, barre des points de vue et aide discrète.
export default function Overlay({ view, night, touring, onView, onNight, onTour }) {
  return (
    <>
      <section className="nd-card" aria-label="Fiche du monument">
        <p className="nd-kicker">Reproduction 3D stylisée</p>
        <h1>Notre-Dame de Paris</h1>
        <p className="nd-place">Île de la Cité, Paris · 1163 – 1345</p>
        <dl className="nd-facts">
          <div><dt>69 m</dt><dd>tours</dd></div>
          <div><dt>96 m</dt><dd>flèche et coq</dd></div>
          <div><dt>127 m</dt><dd>longueur</dd></div>
          <div><dt>9,6 m</dt><dd>rose ouest</dd></div>
        </dl>
      </section>

      <p className="nd-help">Glisser : tourner · Molette : zoomer · Clic droit : déplacer</p>

      <nav className="nd-bar" aria-label="Points de vue">
        {Object.entries(VIEWPOINTS).map(([key, v], i) => (
          <button key={key} type="button" className={view === key ? 'on' : ''} onClick={() => onView(key)}>
            <span className="nd-key">{i + 1}</span>
            {v.label}
          </button>
        ))}
        <span className="nd-sep" />
        <button type="button" onClick={onNight} title="Jour / nuit (touche N)">
          <span className="material-symbols-outlined">{night ? 'light_mode' : 'dark_mode'}</span>
          {night ? 'Jour' : 'Nuit'}
        </button>
        <button type="button" className={touring ? 'on' : ''} onClick={onTour} title="Visite (touche V)">
          <span className="material-symbols-outlined">{touring ? 'pause' : '360'}</span>
          Visite
        </button>
      </nav>
    </>
  );
}

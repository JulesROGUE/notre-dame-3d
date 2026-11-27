import { useCallback, useEffect, useRef, useState } from 'react';
import { createViewer } from './scene/viewer.js';
import { VIEW_NAMES, viewFromHash } from './viewpoints.js';
import Overlay from './ui/Overlay.jsx';
import './ui/overlay.css';

const isDark = () => document.documentElement.dataset.theme === 'dark';

// Monte la scène 3D (canvas plein écran) et la petite surcouche HTML.
export default function App() {
  const hostRef = useRef(null);
  const viewerRef = useRef(null);
  const [view, setView] = useState(viewFromHash);
  const [night, setNight] = useState(isDark);
  const [touring, setTouring] = useState(false);

  const selectView = useCallback((name) => {
    if (location.hash === `#${name}`) viewerRef.current?.goTo(name);
    else location.hash = name;
  }, []);
  const toggleNight = useCallback(() => {
    document.documentElement.dataset.theme = isDark() ? 'light' : 'dark';
  }, []);
  const toggleTour = useCallback(() => viewerRef.current?.toggleTour(), []);

  useEffect(() => {
    const viewer = createViewer(hostRef.current, { night: isDark(), view: viewFromHash(), onTour: setTouring });
    viewerRef.current = viewer;
    const onHash = () => {
      const name = viewFromHash();
      setView(name);
      viewer.goTo(name);
    };
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const i = Number(e.key) - 1;
      if (i >= 0 && i < VIEW_NAMES.length) selectView(VIEW_NAMES[i]);
      else if (e.key === 'n' || e.key === 'N') toggleNight();
      else if (e.key === 'v' || e.key === 'V') viewer.toggleTour();
    };
    const mo = new MutationObserver(() => setNight(isDark()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('hashchange', onHash);
    window.addEventListener('keydown', onKey);
    return () => {
      mo.disconnect();
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('keydown', onKey);
      viewer.dispose();
      viewerRef.current = null;
    };
  }, [selectView, toggleNight]);

  useEffect(() => {
    viewerRef.current?.setNight(night);
  }, [night]);

  return (
    <div className="nd-root">
      <div className="nd-canvas" ref={hostRef} />
      <Overlay
        view={view}
        night={night}
        touring={touring}
        onView={selectView}
        onNight={toggleNight}
        onTour={toggleTour}
      />
    </div>
  );
}

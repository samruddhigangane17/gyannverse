
'use client';

import { useEffect, useState } from 'react';
import './universe-scene.css';

type Realm = {
  id: string;
  name: string;
  element: string;
  color: string;
  image: string;
  x: number;
  y: number;
  width: number;
};

const REALMS: Realm[] = [
  {
    id: 'prithvi',
    name: 'Prithvi',
    element: 'Earth',
    color: '#86efac',
    image: '/world/prithvi.jpg',
    x: 18,
    y: 33,
    width: 23,
  },
  {
    id: 'jal',
    name: 'Jal',
    element: 'Water',
    color: '#67e8f9',
    image: '/world/jal.jpg',
    x: 22,
    y: 70,
    width: 25,
  },
  {
    id: 'agni',
    name: 'Agni',
    element: 'Fire',
    color: '#fb923c',
    image: '/world/agni.jpg',
    x: 49,
    y: 75,
    width: 27,
  },
  {
    id: 'vayu',
    name: 'Vayu',
    element: 'Air',
    color: '#bae6fd',
    image: '/world/vayu.jpg',
    x: 76,
    y: 32,
    width: 25,
  },
  {
    id: 'akash',
    name: 'Akash',
    element: 'Space',
    color: '#d8b4fe',
    image: '/world/akash.jpg',
    x: 83,
    y: 69,
    width: 24,
  },
];

type Props = {
  selectedId: string;
  onSelect: (id: string) => void;
};

export default function UniverseScene({
  selectedId,
  onSelect,
}: Props) {
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  const active = REALMS.find(
    (realm) => realm.id === selectedId
  );

  useEffect(() => {
    const media = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    const update = () => setReducedMotion(media.matches);

    update();
    media.addEventListener('change', update);

    return () => media.removeEventListener('change', update);
  }, []);

  function selectRealm(id: string) {
    onSelect(id);
    setZoomed(false);
  }

  return (
    <section
      className="universe"
      aria-label="Interactive Gyannverse world map"
    >
      <div
        className="universe-viewport"
        onPointerMove={(event) => {
          if (
            reducedMotion ||
            event.pointerType === 'touch'
          ) return;

          const rect =
            event.currentTarget.getBoundingClientRect();

          setPan({
            x: (
              (event.clientX - rect.left) / rect.width - 0.5
            ) * 14,
            y: (
              (event.clientY - rect.top) / rect.height - 0.5
            ) * 10,
          });
        }}
        onPointerLeave={() => setPan({ x: 0, y: 0 })}
      >
        <div
          className="universe-sky"
          style={{
            transform: reducedMotion
              ? 'scale(1.04)'
              : `scale(1.06) translate(${pan.x}px, ${pan.y}px)`,
          }}
        />

        <div className="universe-atmosphere" />

        <div
          className="universe-world"
          style={{
            transform: zoomed && active
              ? `scale(1.35) translate(${(50 - active.x) * 0.35}%, ${(50 - active.y) * 0.35}%)`
              : 'scale(1)',
          }}
        >
          <div className="kalpa-tree">
            <div className="kalpa-halo" />

            <img
              src="/world/kalpavriksha.jpg"
              alt="Golden Kalpavriksha"
              className="kalpa-art"
            />

            <span className="kalpa-label">
              ✦ Kalpavriksha
            </span>
          </div>

          {REALMS.map((realm, index) => {
            const selected = selectedId === realm.id;

            return (
              <button
                key={realm.id}
                type="button"
                className={
                  'realm-island' +
                  (selected ? ' realm-active' : '')
                }
                aria-label={`Select ${realm.name}, ${realm.element}`}
                aria-pressed={selected}
                onClick={() => selectRealm(realm.id)}
                style={{
                  left: `${realm.x}%`,
                  top: `${realm.y}%`,
                  width: `${realm.width}%`,
                  color: realm.color,
                  animationDelay: `${index * -0.8}s`,
                }}
              >
                <span className="realm-aura" />

                <img
                  className="realm-art"
                  src={realm.image}
                  alt=""
                  draggable={false}
                />

                <span className="realm-label">
                  <span className="realm-dot" />

                  <span>
                    <strong>{realm.name}</strong>
                    <small>{realm.element}</small>
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {active && (
          <aside className="realm-info">
            <span
              className="realm-element"
              style={{ color: active.color }}
            >
              {active.element} realm
            </span>

            <h2>{active.name}</h2>

            <p>
              Explore this realm and discover its
              unique cognitive journey.
            </p>

            <div className="realm-actions">
              <a href={`/island/${active.id}`}>
                Enter realm →
              </a>

              <button
                type="button"
                onClick={() => setZoomed(!zoomed)}
              >
                {zoomed ? 'Zoom out' : 'Zoom in'}
              </button>
            </div>
          </aside>
        )}
      </div>

      <nav
        className="realm-navigation"
        aria-label="Select a realm"
      >
        {REALMS.map((realm) => (
          <button
            key={realm.id}
            type="button"
            aria-pressed={selectedId === realm.id}
            onClick={() => selectRealm(realm.id)}
            style={{ color: realm.color }}
          >
            ● {realm.name}
          </button>
        ))}
      </nav>
    </section>
  );
}

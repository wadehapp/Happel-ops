"use client";

import { useEffect, useState } from "react";

const WAVE2 = [
  {
    name: "Jenny's Nails & Spa",
    url: "https://nails-and-spa.apps.grok.bot",
    prefix: "jennys",
  },
  {
    name: "JV Nails & Spa",
    url: "https://jv-nails-spa.apps.grok.bot",
    prefix: "jv",
  },
  {
    name: "Broadway Bar",
    url: "https://broadway-bar.apps.grok.bot",
    prefix: "broadway",
  },
] as const;

export function QaGallery() {
  const [lightbox, setLightbox] = useState<string | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  return (
    <>
      <div className="qa-grid">
        {WAVE2.map((demo) => (
          <article className="card" key={demo.prefix}>
            <h3 className="display">{demo.name}</h3>
            <p>
              <a href={demo.url} target="_blank" rel="noreferrer">
                {demo.url}
              </a>
            </p>
            <div className="qa-pair">
              <figure>
                <img
                  src={`/qa-screenshots/wave2/${demo.prefix}-desktop-fold.png`}
                  alt={`${demo.name} desktop fold`}
                  onClick={() => setLightbox(`/qa-screenshots/wave2/${demo.prefix}-desktop-full.png`)}
                />
                <figcaption>Desktop</figcaption>
              </figure>
              <figure>
                <img
                  src={`/qa-screenshots/wave2/${demo.prefix}-mobile-fold.png`}
                  alt={`${demo.name} mobile fold`}
                />
                <figcaption>Mobile</figcaption>
              </figure>
            </div>
            <button
              type="button"
              className="btn-outline"
              style={{ marginTop: 12 }}
              onClick={() => setLightbox(`/qa-screenshots/wave2/${demo.prefix}-desktop-full.png`)}
            >
              Inspect full page
            </button>
          </article>
        ))}
      </div>
      {lightbox ? (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setLightbox(null)}>
          <button type="button" className="btn-primary lightbox-close" onClick={() => setLightbox(null)}>
            Close
          </button>
          <img src={lightbox} alt="Desktop full-page QA screenshot" onClick={(event) => event.stopPropagation()} />
        </div>
      ) : null}
    </>
  );
}

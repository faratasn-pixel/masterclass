import { imageSources } from "./image-sources";
import type { ReactNode } from "react";
import { bonuses, features, offerItems } from "./programme-content";

function CheckIcon() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C4B5FD" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" strokeWidth="2" />
      <path d="M8 12.5l2.5 2.5L16 9.5" />
    </svg>
  );
}

function SectionContent({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className="izi izi-sec">
      <div className="izi-wrap">
        <h2 className="izi-h2" data-reveal>{title}</h2>
        {children}
      </div>
    </div>
  );
}

type ArtworkProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  smallerWidths: number[];
  className?: string;
  priority?: boolean;
};

function Artwork({ src, alt, width, height, sizes, smallerWidths, className, priority }: ArtworkProps) {
  return (
    <picture style={{ display: "contents" }}>
      <source
        media="(prefers-reduced-data: reduce)"
        srcSet={imageSources(src, width, smallerWidths)}
        sizes={sizes}
      />
      <img
        className={className}
        src={src}
        width={width}
        height={height}
        style={{ aspectRatio: `${width} / ${height}` }}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding={priority ? undefined : "async"}
      />
    </picture>
  );
}

const bundleSrc = "/media/offre-izisaas.webp";

function BundleImage({ hero = false }: { hero?: boolean }) {
  return (
    <Artwork
      className="izi-bundle"
      src={bundleSrc}
      smallerWidths={[400, 768, 1200]}
      sizes={hero ? "(max-width: 760px) calc(100vw - 60px), (max-width: 800px) calc(100vw - 116px), min(calc(100vw - 196px), 720px)" : "auto, (max-width: 650px) 85vw, 560px"}
      width={1500}
      height={768}
      alt={hero ? "IZI SaaS Premium : programme, assistant IA, playbook, communauté et coaching" : "IZI SaaS Premium"}
      priority={hero}
    />
  );
}

export function Hero() {
  return (
    <div className="izi izi-hero izi-pdvhero">
      <link rel="preload" as="image" href={bundleSrc} fetchPriority="high" media="not all and (prefers-reduced-data: reduce)" />
      <div className="izi-wrap">
        <div className="izi-pill izi-mono">
          <span className="izi-dot" aria-hidden="true" />
          <span>IZI SAAS PREMIUM™ · PAR AMADOU FALL</span>
        </div>
        <h1 className="izi-h1">
          Le Système Complet Pour Créer Et Lancer Ton <span className="izi-glow">Premier&nbsp;SaaS</span> En Moins De <span className="izi-glow">30 Jours</span> Avec L’IA ...
        </h1>
        <p className="izi-sub">Même si tu pars de zéro et que tu n’as jamais écrit une ligne de code.</p>
        <BundleImage hero />
        <div className="izi-pricechip">
          <span>Valeur totale <s>1&nbsp;970&nbsp;000&nbsp;FCFA</s></span>
          <span>Aujourd’hui <strong>100&nbsp;000&nbsp;FCFA</strong></span>
        </div>
      </div>
    </div>
  );
}

export function Programme() {
  return (
    <SectionContent title={<>Voici Tout Ce Que Tu Vas Obtenir Avec <span className="izi-acc">IZI SaaS Premium</span> Aujourd’hui</>}>
      <div className="izi-feats">
        {features.map((feature, index) => (
          <article key={feature.label} className={index % 2 ? "izi-feat izi-rev" : "izi-feat"} data-reveal>
            <div className="izi-feat-media">
              <Artwork
                src={feature.image}
                smallerWidths={[480, 960]}
                sizes="auto, (max-width: 760px) 82vw, 510px"
                width={feature.width}
                height={feature.height}
                alt={feature.alt}
              />
            </div>
            <div>
              <span className="izi-kicker izi-mono">{feature.label}</span>
              <h3>{feature.title}</h3>
              <p className="izi-feat-lead">{feature.description}</p>
              <ul className="izi-checks">
                {feature.checks.map((check, i) => (
                  <li key={i}><CheckIcon /><span>{check}</span></li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </SectionContent>
  );
}

export function Bonuses() {
  return (
    <SectionContent title={<><span className="izi-acc">4 Bonus Exclusifs</span> D’une Valeur De 770&nbsp;000&nbsp;FCFA, Offerts Si Tu Rejoins Dès Ce Soir</>}>
      <div className="izi-bonus-grid">
        {bonuses.map((bonus, index) => (
          <article key={bonus.title} className="izi-bonus" data-reveal>
            <div className="izi-bonus-cover">
              <Artwork
                src={bonus.image}
                smallerWidths={[200, 400]}
                sizes="auto, (max-width: 760px) 96px, 150px"
                width={bonus.width}
                height={bonus.height}
                alt={bonus.title}
              />
            </div>
            <div>
              <span className="izi-badge izi-mono">BONUS {index + 1}</span>
              <h3>{bonus.title}</h3>
              <p>{bonus.description}</p>
            </div>
          </article>
        ))}
      </div>
    </SectionContent>
  );
}

export function Offer() {
  return (
    <SectionContent title={<>Récapitulatif : Voici Tout Ce Que Tu Obtiens <span className="izi-acc">Aujourd’hui</span></>}>
      <div className="izi-offer" data-reveal>
        <BundleImage />
        <ul className="izi-offer-list">
          {offerItems.map(item => (
            <li key={item.title}>
              <CheckIcon />
              <span>
                <b>{item.title}{item.bonus && <> <span className="izi-badge izi-mono">BONUS</span></>}</b>
                {item.description}
              </span>
            </li>
          ))}
        </ul>
        <div className="izi-total">
          <p>Valeur totale : <s>1&nbsp;970&nbsp;000&nbsp;FCFA</s></p>
          <p>Prix public : <s>200&nbsp;000&nbsp;FCFA</s></p>
          <p className="izi-now"><small className="izi-mono">AUJOURD’HUI</small>100&nbsp;000&nbsp;FCFA</p>
          <span className="izi-save">Tu économises 100&nbsp;000&nbsp;FCFA</span>
        </div>
      </div>
    </SectionContent>
  );
}

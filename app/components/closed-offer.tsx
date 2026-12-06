import { imageSources } from "./image-sources";
import { PageFooter } from "./page-footer";
import styles from "./closed-offer.module.css";

const bundle = "/media/offre-izisaas.webp";

export function ClosedOffer({ full }: { full: boolean }) {
  return (
    <div className={styles.page}>
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <header className={`announcement ${styles.banner}`}>
        <div className={`announcement-inner ${styles.bannerInner}`}>
          <p className="announcement-message">Offre fermée</p>
        </div>
      </header>
      <main id="contenu" tabIndex={-1} className={`izi izi-hero izi-pdvhero ${styles.hero}`}>
        <div className="izi-wrap">
          <div className={`izi-pill izi-mono ${styles.signature}`}>
            <span className={`izi-dot ${styles.dot}`} aria-hidden="true" />
            <span>IZI SAAS PREMIUM™ · PAR AMADOU FALL</span>
          </div>
          <h1 className="izi-h1">
            {full
              ? <>Toutes les places <span className="izi-glow">sont prises</span></>
              : <>Les inscriptions <span className="izi-glow">sont fermées</span></>}
          </h1>
          <p className={`izi-sub ${styles.message}`}>
            {full
              ? "Les inscriptions à cette session d’IZI SaaS Premium sont fermées."
              : "Merci pour ton intérêt pour cette session d’IZI SaaS Premium."}
          </p>
          <img
            className={`izi-bundle ${styles.bundle}`}
            src={bundle}
            srcSet={imageSources(bundle, 1500, [400, 768, 1200])}
            sizes="(max-width: 760px) calc(100vw - 40px), 620px"
            width={1500}
            height={768}
            alt="Le programme IZI SaaS Premium d’Amadou Fall"
            fetchPriority="high"
          />
        </div>
      </main>
      <PageFooter />
    </div>
  );
}

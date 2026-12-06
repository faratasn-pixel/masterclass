import type { CSSProperties } from "react";
import { imageSources } from "./image-sources";
import { TestimonialCarousel } from "./testimonial-carousel";

type Video = { provider: "youtube" | "wistia"; id: string } | { provider: "local"; filename: string };
type Member = { name: string; image: string; video?: Video };
type Student = Member & {
  role: string;
  story: string;
  result: string;
  caption: string;
  smallMetric?: boolean;
};

const students: Student[] = [
  {
    name: "Raphael Botoyiye",
    image: "temoin-raphael-botoyiye.webp",
    video: { provider: "youtube", id: "2mJmb5slxn4" },
    role: "Jeune entrepreneur béninois, 17 ans",
    story: "Il a créé et lancé son SaaS, et atteint 35 millions de FCFA de transactions facturées sur sa plateforme en seulement 30 jours.",
    result: "35M FCFA",
    caption: "de transactions en 30 jours",
  },
  {
    name: "Fatayma & David",
    image: "temoin-fatayma-david.webp",
    video: { provider: "youtube", id: "LsNbBBBkgoQ" },
    role: "Couple d’e-commerçants sénégalais",
    story: "E-commerçants au départ, ils ont lancé leur SaaS et généré 2 millions de FCFA en 4 jours.",
    result: "2M FCFA",
    caption: "en 4 jours",
  },
  {
    name: "Bassirou Khoumare",
    image: "temoin-bassirou-khoumare.webp",
    video: { provider: "wistia", id: "qypj40qxfl" },
    role: "Designer pro",
    story: "Designer graphique. Sans aucune compétence en développement, il a utilisé la méthode iziSAAS pour lancer deux SaaS : printacote et atozom.",
    result: "+10M FCFA",
    caption: "facturés sur la plateforme",
  },
  {
    name: "Wilson Bototoyiye",
    image: "temoin-wilson-bototoyiye.webp",
    role: "Fondateur de Maketou et CreateurSuite",
    story: "Créateur de contenu business, coach et formateur. Il a lancé Maketou et CreateurSuite.",
    result: "+200M FCFA",
    caption: "générés",
  },
  {
    name: "Badro",
    image: "temoin-badro.webp",
    video: { provider: "youtube", id: "sO8_J31j3dA" },
    role: "Spécialiste de l’e-commerce",
    story: "Il a créé et lancé son SaaS, et dépassé le million de FCFA de revenus en seulement 5 jours.",
    result: "+1M FCFA",
    caption: "de revenus en 5 jours",
  },
  {
    name: "Gamaliel Tankeu",
    image: "temoin-gamaliel-tankeu.webp",
    video: { provider: "wistia", id: "cvxna5v1hj" },
    role: "Créateur de contenu tech",
    story: "+400K abonnés sur les réseaux. Il est parti de zéro, sans savoir coder. Avec la méthode iziSAAS, il a lancé revizions.ai.",
    result: "+9 000",
    caption: "utilisateurs en un mois",
  },
  {
    name: "Boubacar Cissé",
    image: "temoin-boubacar-cisse.webp",
    role: "Fondateur de WolofTuto",
    story: "Créateur de contenu tech, +83K abonnés sur YouTube. Il a lancé oneSMS et Doléreseau.",
    result: "+30M FCFA",
    caption: "générés en 6 mois",
  },
  {
    name: "Mohamed Diallo",
    image: "temoin-mohamed-diallo.webp",
    video: { provider: "wistia", id: "pmflul4yro" },
    role: "Freelance & créateur de contenu",
    story: "Freelance et créateur de contenu YouTube (+5 000 abonnés). Il est parti de zéro, sans savoir coder. Avec la méthode iziSAAS, il a lancé dailykash.app.",
    result: "dailykash.app",
    caption: "lancé sans savoir coder",
    smallMetric: true,
  },
  {
    name: "Romeo Moumouni",
    image: "temoin-romeo-moumouni.webp",
    video: { provider: "wistia", id: "fcht3ibd16" },
    role: "Fondateur de L’école des Freelances",
    story: "Entrepreneur et formateur. Il a lancé son SaaS monfuturboulot.com grâce à iziSAAS.",
    result: "monfuturboulot.com",
    caption: "lancé grâce à iziSAAS",
    smallMetric: true,
  },
];

const speakers: Member[] = [
  { name: "Omar Idriss", image: "temoin-omar-idriss.webp", video: { provider: "local", filename: "omar-idriss" } },
  { name: "Mouhamad Cherif", image: "temoin-mouhamad-cherif.webp", video: { provider: "local", filename: "mouhamad-cherif" } },
  { name: "Fadima Diouf", image: "temoin-fadima-diouf.webp", video: { provider: "local", filename: "fadima-diouf" } },
];

function playbackUrl(video: Video) {
  switch (video.provider) {
    case "local": return `/videos/${video.filename}.mp4`;
    case "wistia": return `https://fast.wistia.net/embed/iframe/${video.id}?autoPlay=true&playsinline=true`;
    case "youtube": return `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1`;
  }
}

function Thumbnail({ member, portrait = false }: { member: Member; portrait?: boolean }) {
  const { video, image, name } = member;
  const poster = `/media/${image}`;
  const photo = (
    <img
      src={poster}
      srcSet={portrait ? imageSources(poster, 720, [360]) : undefined}
      sizes={portrait ? "auto, (max-width: 760px) min(62vw, 260px), 260px" : undefined}
      width={portrait ? 720 : 800}
      height={portrait ? 1280 : 500}
      alt={video ? "" : name}
      loading="lazy"
      decoding="async"
    />
  );
  if (!video) return <div className="izi-thumb">{photo}</div>;

  return (
    <a className="izi-thumb izi-video" href={playbackUrl(video)} data-speaker={name} aria-label={`Lire le témoignage de ${name}`}
      type={video.provider === "local" ? "video/mp4" : undefined}
      data-captions={video.provider === "local" ? `/videos/${video.filename}.fr.vtt` : undefined}>
      {video.provider !== "youtube" && (
        <span className="izi-placeholder izi-mono" aria-hidden="true">
          [{portrait ? "VIDÉO" : "VIDÉO À AJOUTER"} · {name.toLocaleUpperCase("fr")}]
        </span>
      )}
      {photo}
      <span className="izi-play" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#FFFFFF"><path d="M8 5v14l11-7z" /></svg>
      </span>
    </a>
  );
}

function revealDelay(index: number) {
  return { "--d": `${(index % 3) / 10}s` } as CSSProperties;
}

export function StudentTestimonials() {
  return (
    <div className="izi izi-sec">
      <div className="izi-wrap">
        <h2 className="izi-h2" data-reveal=""><span className="izi-acc">+729 Élèves</span> Ont Validé La Méthode IZI SaaS. Voici Ce Qu’ils En Disent.</h2>
        <TestimonialCarousel total={students.length}>
          {students.map((student, index) => (
            <article key={student.name} className="izi-testi" data-reveal="" style={revealDelay(index)}>
              <Thumbnail member={student} />
              <div className="izi-testi-body">
                <span className="izi-role izi-mono">{student.role}</span>
                <h3>{student.name}</h3>
                <p>{student.story}</p>
                <div className="izi-metric"><strong data-count="" className={student.smallMetric ? "izi-small" : undefined}>{student.result}</strong><span>{student.caption}</span></div>
              </div>
            </article>
          ))}
        </TestimonialCarousel>
        <p className="izi-mono" style={{ margin: "22px auto 0", maxWidth: 760, textAlign: "center", fontSize: 12, lineHeight: 1.6, letterSpacing: ".3px", color: "#B8B0D0", opacity: .85 }}>
          Résultats individuels, non garantis. Ils dépendent du travail, de l’implication et de la situation de chacun.
        </p>
      </div>
    </div>
  );
}

export function VideoTestimonials() {
  return (
    <div className="izi izi-sec" style={{ paddingTop: 56 }}>
      <div className="izi-wrap">
        <h2 id="temoignages-video" className="izi-h2" data-reveal="">Ils Ont Rejoint <span className="izi-acc">IZI SaaS Premium</span> : Écoute-Les</h2>
        <TestimonialCarousel total={speakers.length} portrait>
          {speakers.map((speaker, index) => (
            <article key={speaker.name} className="izi-testi" data-reveal="" style={revealDelay(index)}>
              <Thumbnail member={speaker} portrait />
              <div className="izi-vname">{speaker.name}</div>
            </article>
          ))}
        </TestimonialCarousel>
      </div>
    </div>
  );
}

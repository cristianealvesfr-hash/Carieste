import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { PROCEDURES, getWhatsAppUrl, type Procedure } from "../config/site";
import { WhatsAppIcon } from "./WhatsAppIcon";

function ProcedureMedia({ proc }: { proc: Procedure }) {
  const images =
    proc.gallery && proc.gallery.length > 0
      ? proc.gallery
      : [{ src: proc.image, alt: proc.imageAlt, position: proc.imagePosition }];

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const hasGallery = images.length > 1;

  useEffect(() => {
    if (!hasGallery || paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [hasGallery, paused, images.length]);

  const goPrev = () => {
    setPaused(true);
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goNext = () => {
    setPaused(true);
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!hasGallery) return;
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!hasGallery || touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 35) {
      if (diff > 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  return (
    <div
      className={`${proc.imageAspect || "aspect-[4/3]"} relative w-full overflow-hidden bg-champagne`}
      onMouseEnter={() => hasGallery && setPaused(true)}
      onMouseLeave={() => hasGallery && setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {images.map((img, idx) => (
        <img
          key={img.src}
          src={img.src}
          alt={img.alt}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            img.position || proc.imagePosition || "object-center"
          } ${idx === activeIndex ? "opacity-100" : "pointer-events-none opacity-0"}`}
          loading="lazy"
        />
      ))}

      {hasGallery && (
        <>
          {/* Setas discretas para alternar entre as fotos */}
          <button
            type="button"
            onClick={goPrev}
            aria-label={`Foto anterior de ${proc.name}`}
            className="absolute left-3 top-1/2 z-10 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-white/85 text-marrom-profundo shadow-md backdrop-blur-sm transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-marrom"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label={`Próxima foto de ${proc.name}`}
            className="absolute right-3 top-1/2 z-10 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-white/85 text-marrom-profundo shadow-md backdrop-blur-sm transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-marrom"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Miniaturas interativas no canto inferior direito mostrando as 2 fotos */}
          <div
            role="group"
            aria-label={`Selecionar foto de ${proc.name}`}
            className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 rounded-xl bg-marrom-profundo/60 p-1.5 backdrop-blur-sm"
          >
            {images.map((img, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={img.src}
                  type="button"
                  onClick={() => {
                    setPaused(true);
                    setActiveIndex(idx);
                  }}
                  aria-label={`Ver foto ${idx + 1} de ${proc.name}`}
                  aria-pressed={isActive}
                  className={`relative h-12 w-10 overflow-hidden rounded-lg transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    isActive
                      ? "ring-2 ring-white scale-100 opacity-100"
                      : "opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img.src}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export function Procedures() {
  return (
    <section id="procedimentos" className="bg-porcelana py-20 lg:py-28">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold leading-[1.15] tracking-[-0.01em] text-marrom-profundo sm:text-4xl lg:text-[46px]">
            Procedimentos
          </h2>
          <p className="mt-4 text-base leading-relaxed text-marrom-profundo/80 sm:text-lg">
            Conheça alguns dos principais protocolos realizados pela Dra. Carine.
          </p>
        </div>

        <div className="mt-14 flex flex-wrap justify-center gap-8">
          {PROCEDURES.map((proc) => (
            <article
              key={proc.id}
              className="flex w-full flex-col overflow-hidden rounded-2xl border border-dourado/60 bg-white transition-shadow hover:shadow-lg hover:shadow-marrom/10 md:w-[calc(50%-1rem)] lg:w-[calc((100%-4rem)/3)]"
            >
              <ProcedureMedia proc={proc} />

              <div className="flex flex-1 flex-col p-7">
                <h3 className="text-2xl font-bold text-marrom-profundo">{proc.name}</h3>
                <p className="mt-1 text-sm font-semibold text-caramelo">{proc.subtitle}</p>

                <p className="mt-4 text-[15px] leading-relaxed text-marrom-profundo/80">
                  {proc.description}
                </p>

                <div className="mt-6 border-t border-dourado/40 pt-5">
                  {proc.highlightsTitle && (
                    <h4 className="mb-3 text-sm font-bold text-marrom-profundo">
                      {proc.highlightsTitle}
                    </h4>
                  )}
                  <ul className="space-y-2.5">
                    {proc.highlights.map((item) => (
                      <li
                        key={item.label || item.value}
                        className="flex items-start gap-2.5 text-sm text-marrom-profundo/85"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-caramelo" />
                        <span>
                          {item.label ? (
                            <>
                              <strong className="font-semibold text-marrom-profundo">
                                {item.label}:
                              </strong>{" "}
                              {item.value}
                            </>
                          ) : (
                            item.value
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {proc.details && proc.details.length > 0 && (
                  <div className="mt-5 space-y-2.5 rounded-xl border border-dourado/40 bg-porcelana/70 p-4 text-sm leading-relaxed text-marrom-profundo/85">
                    {proc.details.map((detail) => (
                      <p key={detail.label}>
                        <strong className="font-semibold text-marrom-profundo">
                          {detail.label}:
                        </strong>{" "}
                        {detail.value}
                      </p>
                    ))}
                  </div>
                )}

                <div className="mt-auto pt-8">
                  <a
                    href={getWhatsAppUrl(proc.whatsappMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-marrom px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-marrom-profundo focus:outline-none focus-visible:ring-2 focus-visible:ring-marrom focus-visible:ring-offset-2"
                  >
                    <WhatsAppIcon className="h-5 w-5 text-white" />
                    <span>Agendar pelo WhatsApp</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

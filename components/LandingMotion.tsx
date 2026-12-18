"use client";

import { useEffect } from "react";
import { animate, createTimeline, stagger } from "animejs";

type Revertible = { revert: (render?: boolean) => unknown };

export function LandingMotion() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.querySelector<HTMLElement>(".kl");
    if (!root) return;

    const animations: Revertible[] = [];
    const observers: IntersectionObserver[] = [];

    const all = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));
    const one = (selector: string) => root.querySelector<HTMLElement>(selector);

    const track = <T extends Revertible>(animation: T) => {
      animations.push(animation);
      return animation;
    };

    /* ----------------------- Boucles d'ambiance ----------------------- */

    const decor = all(".kl-decor i");
    if (decor.length) {
      track(
        animate(decor, {
          rotate: [0, 360],
          duration: 90000,
          delay: stagger(9000),
          loop: true,
          ease: "linear",
        }),
      );
    }

    const cardMarks = all(".kl-card-mark");
    if (cardMarks.length) {
      track(
        animate(cardMarks, {
          rotate: [0, 360],
          duration: 16000,
          loop: true,
          ease: "linear",
        }),
      );
    }

    const sparks = all(".kl-spark");
    if (sparks.length) {
      track(
        animate(sparks, {
          rotate: [0, 360],
          duration: 11000,
          loop: true,
          ease: "linear",
        }),
      );
    }

    const bell = all(".kl-remind-ico");
    if (bell.length) {
      track(
        animate(bell, {
          scale: [1, 1.12],
          duration: 1400,
          loop: true,
          alternate: true,
          ease: "inOutSine",
        }),
      );
    }

    /* ------------------------- Héros (au chargement) ------------------ */

    const hero = track(createTimeline({ defaults: { ease: "outExpo", duration: 900 } }));

    const heroMark = one(".kl-hero-mark");
    if (heroMark) hero.add(heroMark, { opacity: [0, 1], duration: 900 }, 0);

    const h1 = one(".kl-hero h1");
    if (h1) {
      hero.add(h1, { opacity: [0, 1], y: [70, 0], scale: [0.9, 1], duration: 1100 }, 0);
    }

    const arrowPill = one(".kl-arrowpill");
    if (arrowPill) {
      hero.add(
        arrowPill,
        { opacity: [0, 1], scale: [0, 1], rotate: [-140, 0], duration: 1000, ease: "outElastic" },
        380,
      );
    }

    const sub = one(".kl-hero-sub");
    if (sub) hero.add(sub, { opacity: [0, 1], y: [28, 0], duration: 800 }, 240);

    const note = one(".kl-hero-note");
    if (note) hero.add(note, { opacity: [0, 1], x: [-40, 0], duration: 800 }, 360);

    const stars = all(".kl-stars svg");
    if (stars.length) {
      hero.add(
        stars,
        {
          opacity: [0, 1],
          scale: [0, 1],
          rotate: [-180, 0],
          duration: 900,
          delay: stagger(70),
          ease: "outBack",
        },
        420,
      );
    }

    const join = one(".kl-join");
    if (join) {
      hero.add(
        join,
        { opacity: [0, 1], x: [40, 0], scale: [0.8, 1], duration: 850, ease: "outBack" },
        420,
      );
    }

    all(".kl-card").forEach((card, index) => {
      hero.add(
        card,
        {
          opacity: [0, 1],
          y: [120, 0],
          scale: [0.76, 1],
          rotate: [index === 0 ? -9 : index === 2 ? 9 : 0, 0],
          duration: 1250,
          ease: "outElastic",
        },
        460 + index * 150,
      );
    });

    /* ------------------- Animations au défilement --------------------- */

    const onEnter = (
      selector: string,
      build: () => void,
      threshold = 0.12,
      rootMargin = "0px 0px -50px 0px",
    ) => {
      const element = root.querySelector<HTMLElement>(selector);
      if (!element) return;
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer.disconnect();
            build();
          }
        },
        { threshold, rootMargin },
      );
      observer.observe(element);
      observers.push(observer);
    };

    /* 2. Bénéfices */
    onEnter("#benefices", () => {
      const tl = track(createTimeline({ defaults: { ease: "outExpo", duration: 850 } }));
      tl.add(all("#benefices .kl-panel"), { opacity: [0, 1], y: [54, 0], scale: [0.95, 1], duration: 950 }, 0)
        .add(all("#benefices .kl-panel-head .kl-h2"), { opacity: [0, 1], y: [30, 0] }, 140)
        .add(all("#benefices .kl-panel-head .kl-lead"), { opacity: [0, 1], x: [30, 0] }, 200)
        .add(
          all("#benefices .kl-svc"),
          {
            opacity: [0, 1],
            y: [80, 0],
            scale: [0.86, 1],
            rotate: [-3, 0],
            duration: 950,
            delay: stagger(140),
            ease: "outBack",
          },
          260,
        )
        .add(all("#benefices .kl-quote p"), { opacity: [0, 1], scale: [0.86, 1] }, 560)
        .add(
          all("#benefices .kl-pillword"),
          {
            opacity: [0, 1],
            scale: [0.4, 1],
            rotate: [-12, 0],
            duration: 900,
            delay: stagger(150),
            ease: "outElastic",
          },
          660,
        )
        .add(all("#benefices .kl-quote-by"), { opacity: [0, 1], y: [14, 0] }, 820);
    });

    /* 3. Types de dossiers */
    onEnter("#types", () => {
      const tl = track(createTimeline({ defaults: { ease: "outExpo", duration: 850 } }));
      tl.add(all("#types .kl-sec-head .kl-h2"), { opacity: [0, 1], y: [36, 0] }, 0)
        .add(all("#types .kl-sec-head .kl-lead"), { opacity: [0, 1], x: [30, 0] }, 120);

      all("#types .kl-type").forEach((card, index) => {
        tl.add(
          card,
          {
            opacity: [0, 1],
            y: [90, 0],
            scale: [0.84, 1],
            rotate: [index === 1 ? 4 : -4, 0],
            duration: 1000,
            ease: "outBack",
          },
          180 + index * 150,
        );
      });

      tl.add(
        all("#types .kl-type-ico"),
        {
          opacity: [0, 1],
          scale: [0, 1],
          rotate: [-120, 0],
          duration: 900,
          delay: stagger(150),
          ease: "outBack",
        },
        420,
      ).add(
        all("#types .kl-art-pill"),
        {
          opacity: [0, 1],
          scale: [0.3, 1],
          duration: 800,
          delay: stagger(90),
          ease: "outBack",
        },
        560,
      );
    });

    /* 4a. Étapes */
    onEnter("#etapes", () => {
      const tl = track(createTimeline({ defaults: { ease: "outExpo", duration: 850 } }));
      tl.add(all("#etapes .kl-sec-head .kl-h2"), { opacity: [0, 1], y: [36, 0] }, 0)
        .add(all("#etapes .kl-sec-head .kl-lead"), { opacity: [0, 1], x: [30, 0] }, 120)
        .add(
          all("#etapes .kl-step"),
          {
            opacity: [0, 1],
            y: [70, 0],
            scale: [0.88, 1],
            duration: 900,
            delay: stagger(140),
            ease: "outBack",
          },
          180,
        )
        .add(
          all("#etapes .kl-step-num"),
          {
            opacity: [0, 1],
            scale: [0.4, 1],
            duration: 900,
            delay: stagger(140),
            ease: "outElastic",
          },
          300,
        );
    });

    /* 4b. Assistant IA */
    onEnter(
      "#assistant",
      () => {
        const tl = track(createTimeline({ defaults: { ease: "outExpo", duration: 850 } }));
        tl.add(all("#assistant"), { opacity: [0, 1], y: [50, 0], scale: [0.94, 1], duration: 950 }, 0)
          .add(all("#assistant .kl-eyebrow"), { opacity: [0, 1], x: [-24, 0] }, 140)
          .add(all("#assistant .kl-h2"), { opacity: [0, 1], y: [30, 0] }, 200)
          .add(all("#assistant .kl-ai-lead"), { opacity: [0, 1], y: [22, 0] }, 260)
          .add(
            all("#assistant .kl-ai-list li"),
            { opacity: [0, 1], x: [-30, 0], duration: 700, delay: stagger(90) },
            320,
          )
          .add(
            all("#assistant .kl-btn-lime"),
            { opacity: [0, 1], scale: [0.6, 1], duration: 800, ease: "outBack" },
            500,
          )
          .add(
            all("#assistant .kl-chat"),
            { opacity: [0, 1], x: [50, 0], rotate: [3, 0], duration: 900 },
            160,
          )
          .add(
            all("#assistant .kl-msg"),
            {
              opacity: [0, 1],
              y: [24, 0],
              scale: [0.88, 1],
              duration: 750,
              delay: stagger(130),
              ease: "outBack",
            },
            380,
          );
      },
      0.15,
    );

    /* 5a. FAQ */
    onEnter("#faq", () => {
      const tl = track(createTimeline({ defaults: { ease: "outExpo", duration: 850 } }));
      tl.add(all("#faq .kl-sec-head .kl-h2"), { opacity: [0, 1], y: [36, 0], scale: [0.94, 1] }, 0)
        .add(all("#faq .kl-sec-head .kl-lead"), { opacity: [0, 1], y: [20, 0] }, 120)
        .add(
          all("#faq .kl-faq details"),
          { opacity: [0, 1], x: [-40, 0], duration: 700, delay: stagger(100) },
          200,
        );
    });

    /* 5b. Appel à l'action */
    onEnter(
      "#faq .kl-cta",
      () => {
        const tl = track(createTimeline({ defaults: { ease: "outExpo", duration: 850 } }));
        tl.add(all("#faq .kl-cta"), { opacity: [0, 1], y: [60, 0], scale: [0.94, 1], duration: 950 }, 0)
          .add(all("#faq .kl-cta .kl-h2"), { opacity: [0, 1], y: [30, 0] }, 140)
          .add(all("#faq .kl-cta p"), { opacity: [0, 1], y: [20, 0] }, 220)
          .add(
            all("#faq .kl-cta-actions > *"),
            { opacity: [0, 1], scale: [0.7, 1], duration: 850, delay: stagger(120), ease: "outBack" },
            320,
          );
      },
      0.2,
    );

    /* Pied de page */
    onEnter(
      ".kl-foot",
      () => {
        track(
          animate(all(".kl-foot"), {
            opacity: [0, 1],
            y: [24, 0],
            duration: 800,
            ease: "outExpo",
          }),
        );
      },
      0.2,
    );

    return () => {
      observers.forEach((observer) => observer.disconnect());
      animations.forEach((animation) => {
        try {
          animation.revert();
        } catch {
          // Ignore les animations déjà terminées ou révoquées.
        }
      });
    };
  }, []);

  return null;
}

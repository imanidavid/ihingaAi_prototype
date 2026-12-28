import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import bgImage from '../../assets/images/aerial_farmland_dusk_1786792063738.jpg';

interface FeatureItem {
  id: string;
  title: string;
  description: string;
  image: string;
}

// Four capabilities; each covers two of the earlier seven (data fusion + community validation,
// risk scoring + predictive analytics, geospatial precision + multi-channel delivery, decision support).
const FEATURES: FeatureItem[] = [
  {
    id: 'data-from-fields-and-skies',
    title: 'Data From Fields and Skies',
    description:
      'Weather, satellite, soil and crop data from several providers, checked against farmers\' own field reports to sharpen every forecast.',
    image:
      'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'risk-forecasts',
    title: 'Risk Forecasts',
    description:
      'Forecasts extreme weather up to 10 days ahead, with a likely range, and rates each threat Low, Watch, High or Critical.',
    image:
      'https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'targeted-alerts',
    title: 'Targeted Alerts',
    description:
      'Warnings reach the right farmers, from sector down to cell, by SMS, voice call, mobile app and web dashboard at once.',
    image:
      'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'advice-to-act-on',
    title: 'Advice to Act On',
    description:
      'Turns each risk into clear planting, spraying and harvest advice, based on the officer\'s risk thresholds.',
    image:
      'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=1200&q=80',
  },
];

const BG_IMAGE_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260709_082449_46df5cc4-ad98-4541-9236-a2659c1478a4.png&w=1920&q=85';

function CardLogoSvg() {
  return (
    <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center p-2 text-white">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-6 h-6 flex-shrink-0"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="16"
          height="16"
          rx="4"
          fill="#ffffff"
        />
        <rect
          x="22"
          y="2"
          width="16"
          height="16"
          rx="4"
          fill="rgba(255,255,255,0.7)"
        />
        <rect
          x="2"
          y="22"
          width="16"
          height="16"
          rx="4"
          fill="rgba(255,255,255,0.7)"
        />
        <rect
          x="22"
          y="22"
          width="16"
          height="16"
          rx="4"
          fill="rgba(255,255,255,0.3)"
        />
      </svg>
    </div>
  );
}

export function CoreCapabilitiesSection() {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [revealedIndices, setRevealedIndices] = useState<Set<number>>(new Set());
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const navButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [highlight, setHighlight] = useState<{ top: number; height: number } | null>(null);

  useEffect(() => {
    // 1. Reveal observer (threshold: 0.15)
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute('data-index'));
            if (!isNaN(index)) {
              setRevealedIndices((prev) => {
                if (prev.has(index)) return prev;
                const next = new Set(prev);
                next.add(index);
                return next;
              });
            }
          }
        });
      },
      {
        threshold: 0.15,
      }
    );

    cardRefs.current.forEach((card) => {
      if (card) {
        revealObserver.observe(card);
      }
    });

    // 2. Active card = the one whose middle is closest to the middle of the screen, so the
    //    white highlight follows the cards as you scroll, both down and up.
    let frame = 0;
    const updateActive = () => {
      frame = 0;
      const middle = window.innerHeight / 2;
      let best = -1;
      let bestDistance = Infinity;
      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const distance = Math.abs(rect.top + rect.height / 2 - middle);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });
      if (best >= 0) setActiveIdx(best);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(updateActive);
    };
    updateActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      revealObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Slide the white highlight to the active item
  useLayoutEffect(() => {
    const measure = () => {
      const button = navButtonRefs.current[activeIdx];
      setHighlight(button && button.offsetHeight ? { top: button.offsetTop, height: button.offsetHeight } : null);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [activeIdx]);

  const handleNavClick = (index: number) => {
    setActiveIdx(index);
    const target = cardRefs.current[index];
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  };

  return (
    <section
      id="core-capabilities-section"
      className="relative z-10 w-full px-5 md:px-10 lg:px-16 py-20 md:py-36 lg:py-44 font-sans selection:bg-white/20 selection:text-white bg-[#05090f] border-t border-white/5"
    >
      {/* Background pinned to the screen while the cards scroll over it (sticky layer, screen high;
          overflow-clip, not overflow-hidden, so the sticky layer still sticks) */}
      <div className="absolute inset-0 -z-10 overflow-clip pointer-events-none">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <img
            src={bgImage}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-60 scale-105"
          />
          {/* Dark overlay for contrast, blending into #05090f */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#05090f] via-black/40 to-black/50" />
        </div>
        {/* Soft fades at the section's top and bottom edges */}
        <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#05090f] via-[#05090f]/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#05090f] via-[#05090f]/80 to-transparent" />
      </div>

      {/* Main Grid Layout */}
      <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[380px_1fr] xl:grid-cols-[440px_1fr] gap-12 lg:gap-20 xl:gap-36 items-start">
        {/* Left Column (Sticky Navigation pinned on Desktop while cards scroll) */}
        <div className="lg:sticky lg:top-0 lg:h-screen lg:flex lg:flex-col lg:justify-between lg:py-16 xl:py-24 z-20">
          {/* Heading */}
          <div>
            <h2 className="text-white text-3xl sm:text-4xl lg:text-[46px] leading-[1.12] font-serif tracking-tight">
              Core Capabilities
            </h2>
          </div>

          {/* Feature Nav Buttons (hidden below lg) */}
          <nav
            aria-label="Core capabilities navigation"
            className="hidden lg:flex lg:flex-col space-y-2.5 my-auto py-6 relative"
          >
            {/* White highlight that slides to the active item */}
            {highlight && (
              <span
                aria-hidden="true"
                className="absolute left-0 right-0 rounded-2xl bg-white shadow-md transition-all duration-500 ease-out pointer-events-none"
                style={{ top: highlight.top, height: highlight.height, marginTop: 0 }}
              />
            )}
            {FEATURES.map((item, index) => {
              const isActive = activeIdx === index;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    navButtonRefs.current[index] = el;
                  }}
                  onClick={() => handleNavClick(index)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`relative text-left px-5 py-3.5 rounded-2xl text-sm sm:text-base font-sans font-light transition-colors duration-300 cursor-pointer border border-transparent ${
                    isActive
                      ? 'bg-transparent text-black'
                      : 'bg-white/[0.04] backdrop-blur-sm text-white/80 hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  {item.title}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Column (Scrolling Cards) */}
        <div className="flex flex-col gap-12 sm:gap-16 md:gap-20">
          {FEATURES.map((item, index) => {
            const isRevealed = revealedIndices.has(index);

            return (
              <div
                key={item.id}
                data-index={index}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                className={`w-full md:w-[70%] md:mx-auto bg-[#0b121c]/80 backdrop-blur-md rounded-2xl md:rounded-3xl p-5 md:p-6 space-y-4 border border-white/10 shadow-xl transition-all duration-700 ease-out transform hover:border-white/30 ${
                  isRevealed
                    ? 'opacity-100 translate-x-0'
                    : 'opacity-0 translate-x-16'
                }`}
              >
                {/* SVG Logo */}
                <div>
                  <CardLogoSvg />
                </div>

                {/* Card Title */}
                <h3 className="text-white text-2xl md:text-3xl font-serif tracking-tight leading-[1.12]">
                  {item.title}
                </h3>

                {/* Aspect Image */}
                <div className="aspect-video rounded-xl md:rounded-2xl overflow-hidden bg-black/50 w-full relative border border-white/10 shadow-inner group">
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transform transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Description */}
                <p className="text-white/80 font-light text-sm sm:text-base leading-relaxed font-sans">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

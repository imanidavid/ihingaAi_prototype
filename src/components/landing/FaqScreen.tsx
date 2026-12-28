import { ArrowRight, ArrowUpRight } from 'lucide-react';
import bgImage from '../../assets/images/dramatic_agro_valley_1786792091015.jpg';
import { FAQ_TEASER_IDS, findFaqQuestion } from './faqContent';

interface FaqScreenProps {
  /** Opens the FAQ page; with a question id it opens at that answer. */
  onOpenFaq: (focusId?: string) => void;
}

/** The landing page's short FAQ: a few common questions that open the full FAQ page. */
export function FaqScreen({ onOpenFaq }: FaqScreenProps) {
  const questions = FAQ_TEASER_IDS.map((id) => ({ id, question: findFaqQuestion(id)?.question })).filter(
    (q): q is { id: string; question: string } => Boolean(q.question),
  );

  return (
    <section
      id="faq-screen"
      className="relative z-10 w-full py-24 sm:py-32 px-6 sm:px-10 md:px-16 lg:px-20 bg-[#05090f] font-sans selection:bg-white/20 selection:text-white overflow-hidden border-t border-white/5 flex flex-col items-center justify-center text-center"
    >
      {/* Background atmosphere matching the hero */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none -z-0">
        <img
          src={bgImage}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-60 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#05090f] via-black/40 to-black/50" />
        <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#05090f] via-[#05090f]/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#05090f] via-[#05090f]/80 to-transparent" />
      </div>

      <div className="relative z-10 max-w-4xl w-full mx-auto flex flex-col items-center">
        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif text-white tracking-tight leading-[1.12]">
          Questions, answered
        </h2>
        <p className="mt-4 mb-10 sm:mb-12 max-w-xl text-base sm:text-lg font-light text-white/80 leading-relaxed">
          Plain answers about warnings, the forecast, your reports and your data.
        </p>

        <div className="w-full bg-[#0b121c]/80 backdrop-blur-md rounded-2xl md:rounded-3xl border border-white/10 overflow-hidden shadow-2xl text-left divide-y divide-white/5">
          {questions.map((q) => (
            <button
              key={q.id}
              onClick={() => onOpenFaq(q.id)}
              className="w-full text-left px-5 sm:px-7 py-5 flex items-center justify-between gap-4 cursor-pointer group transition-colors hover:bg-white/[0.03]"
            >
              <span className="text-base sm:text-lg font-medium tracking-tight text-white/85 group-hover:text-white transition-colors">
                {q.question}
              </span>
              <ArrowUpRight className="w-5 h-5 shrink-0 text-white/40 group-hover:text-white transition-colors" />
            </button>
          ))}
        </div>

        <button
          onClick={() => onOpenFaq()}
          className="mt-10 flex items-center justify-center gap-2 bg-white text-black px-8 py-4 rounded-full font-semibold transition-transform hover:scale-105 active:scale-95 text-sm sm:text-base cursor-pointer shadow-lg shadow-white/5"
        >
          <span>See all questions</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}

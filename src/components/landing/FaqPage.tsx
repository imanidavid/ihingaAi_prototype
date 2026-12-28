import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, LogIn, Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import bgImage from '../../assets/images/aerial_farmland_dusk_1786792063738.jpg';
import { RISK_LEVEL_COLORS } from '../../data/musanzeData';
import { FAQ_TOPICS, RISK_LEVELS, RISK_LEVEL_MEANING, type FaqQuestion, type FaqTopic } from './faqContent';
import { Footer } from './Footer';

interface FaqPageProps {
  /** Back to the landing page; `section` names a landing section to scroll to (e.g. "Pricing"). */
  onBackToHome: (section?: string) => void;
  onSignIn: () => void;
  onCreateAccount: () => void;
  /** A topic id or question id to open and scroll to when the page opens. */
  focusId?: string | null;
}

const topicAnchor = (id: string) => `faq-topic-${id}`;
const questionAnchor = (id: string) => `faq-q-${id}`;

/** Every word of the question and its answer, for search. */
function searchText(q: FaqQuestion): string {
  const levels = q.showRiskLevels ? RISK_LEVELS.map((l) => `${l} ${RISK_LEVEL_MEANING[l]}`).join(' ') : '';
  return [q.question, ...q.answer, ...(q.points ?? []), levels].join(' ').toLowerCase();
}

/** The FAQ page: its own screen before sign-in, reached from the landing page. */
export function FaqPage({ onBackToHome, onSignIn, onCreateAccount, focusId }: FaqPageProps) {
  const [query, setQuery] = useState('');
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());
  const [activeTopicId, setActiveTopicId] = useState(FAQ_TOPICS[0].id);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const chipRowRef = useRef<HTMLElement | null>(null);

  // On small screens keep the active topic chip in view in its sideways-scrolling row.
  useEffect(() => {
    const row = chipRowRef.current;
    const chip = row?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!row || !chip) return;
    row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' });
  }, [activeTopicId]);

  const trimmed = query.trim().toLowerCase();
  const visibleTopics: FaqTopic[] = useMemo(() => {
    if (!trimmed) return FAQ_TOPICS;
    const words = trimmed.split(/\s+/);
    return FAQ_TOPICS.map((topic) => ({
      ...topic,
      questions: topic.questions.filter((q) => {
        const text = searchText(q);
        return words.every((w) => text.includes(w));
      }),
    })).filter((topic) => topic.questions.length > 0);
  }, [trimmed]);
  const matchCount = visibleTopics.reduce((n, t) => n + t.questions.length, 0);

  // A search with only a few answers opens them; the reader can still close each one.
  useEffect(() => {
    if (trimmed && matchCount > 0 && matchCount <= 4) {
      setOpenIds(new Set(visibleTopics.flatMap((t) => t.questions.map((q) => q.id))));
    }
  }, [trimmed, matchCount, visibleTopics]);

  // Open on the requested topic or question, otherwise at the top.
  useEffect(() => {
    if (!focusId) {
      window.scrollTo({ top: 0 });
      return;
    }
    const topic = FAQ_TOPICS.find((t) => t.id === focusId || t.questions.some((q) => q.id === focusId));
    if (!topic) {
      window.scrollTo({ top: 0 });
      return;
    }
    const isQuestion = topic.id !== focusId;
    if (isQuestion) setOpenIds(new Set([focusId]));
    setActiveTopicId(topic.id);
    const timer = window.setTimeout(() => {
      const el = document.getElementById(isQuestion ? questionAnchor(focusId) : topicAnchor(topic.id));
      el?.scrollIntoView({ block: 'start' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [focusId]);

  // The topic list follows the reader: the last topic whose heading is in the top 40% of the screen.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = visibleTopics[0]?.id;
      for (const topic of visibleTopics) {
        const el = document.getElementById(topicAnchor(topic.id));
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = topic.id;
      }
      if (current) setActiveTopicId(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [visibleTopics]);

  const toggle = (id: string) =>
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const goToTopic = (id: string) => {
    setActiveTopicId(id);
    document.getElementById(topicAnchor(id))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const clearSearch = () => {
    setQuery('');
    searchRef.current?.focus();
  };

  // Footer links: stay on this page for FAQ and data questions, otherwise go home to that section.
  const handleFooterSection = (section: string) => {
    if (section === 'FAQ') window.scrollTo({ top: 0, behavior: 'smooth' });
    else if (section === 'Data & Security' || section === 'Compliance') {
      setQuery('');
      window.setTimeout(() => goToTopic('privacy'), 0);
    } else onBackToHome(section);
  };

  return (
    <div className="relative w-full min-h-screen overflow-x-clip bg-[#05090f] text-white font-sans selection:bg-white/20 selection:text-white">
      {/* The Core capabilities photo fills the screen and stays put while the page scrolls over it */}
      <div aria-hidden className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden">
        <img
          src={bgImage}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-[0.76] scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#05090f]/60 via-black/24 to-black/30" />
      </div>

      {/* Top bar */}
      <header className="sticky top-0 z-40 w-full bg-[#05090f]/75 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center justify-between px-6 sm:px-12 py-4 sm:py-5">
          <div className="flex items-center gap-6 sm:gap-10">
            <button
              onClick={() => onBackToHome()}
              className="text-white text-xl font-semibold tracking-tight hover:opacity-90 transition-opacity cursor-pointer"
            >
              IHINGA AI
            </button>
            <button
              onClick={() => onBackToHome()}
              className="hidden sm:inline-flex items-center gap-2 text-sm sm:text-base font-light text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to home
            </button>
          </div>
          <div className="flex items-center gap-5 sm:gap-8">
            <button
              onClick={onSignIn}
              className="text-sm sm:text-base font-light text-white/90 hover:text-white/80 transition-colors cursor-pointer"
            >
              Sign in
            </button>
            <button
              onClick={onCreateAccount}
              className="bg-white text-black text-sm font-semibold px-5 sm:px-6 py-2.5 sm:py-3 rounded-full hover:bg-gray-100 transition-all hover:scale-105 active:scale-95 shadow-sm cursor-pointer"
            >
              Sign up
            </button>
          </div>
        </div>
      </header>

      {/* Hero: title and search */}
      <section className="relative z-10 w-full px-6 sm:px-10 md:px-16 lg:px-20 pt-20 sm:pt-28 pb-16 sm:pb-20 flex flex-col items-center text-center">

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-3xl flex flex-col items-center"
        >
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-serif text-white tracking-tight leading-[1.08]">
            Questions, answered
          </h1>
          <p className="mt-5 max-w-xl text-base sm:text-lg font-light text-white/80 leading-relaxed">
            Plain answers about warnings, the weather forecast, your farm reports and your data.
          </p>

          <div className="relative mt-10 w-full max-w-xl">
            <label htmlFor="faq-search" className="sr-only">
              Search the questions
            </label>
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50 pointer-events-none" />
            <input
              ref={searchRef}
              id="faq-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search, for example: SMS, rain, my data"
              autoComplete="off"
              className="w-full rounded-full bg-[#0b121c]/80 backdrop-blur-md border border-white/15 focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/10 pl-13 pr-12 py-4 text-base font-light text-white placeholder:text-white/45 transition-colors [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <p className="mt-4 h-5 text-sm font-light text-white/60" aria-live="polite">
            {trimmed ? (matchCount === 1 ? '1 answer found' : `${matchCount} answers found`) : ''}
          </p>
        </motion.div>
      </section>

      {/* Topics and answers */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 md:px-16 lg:px-8 pb-24">
        {/* Topic chips on small screens */}
        {visibleTopics.length > 0 && (
          <nav
            ref={chipRowRef}
            aria-label="Topics"
            className="md:hidden sticky top-[68px] z-30 -mx-6 sm:-mx-10 px-6 sm:px-10 py-3 mb-6 bg-[#05090f]/85 backdrop-blur-md flex gap-2 overflow-x-auto [scrollbar-width:none]"
          >
            {visibleTopics.map((topic) => (
              <button
                key={topic.id}
                onClick={() => goToTopic(topic.id)}
                aria-current={activeTopicId === topic.id ? 'true' : undefined}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-light transition-colors cursor-pointer border ${
                  activeTopicId === topic.id
                    ? 'bg-white text-black border-white'
                    : 'bg-white/[0.04] text-white/80 border-white/10 hover:text-white'
                }`}
              >
                {topic.title}
              </button>
            ))}
          </nav>
        )}

        <div className="md:grid md:grid-cols-[240px_1fr] lg:grid-cols-[260px_1fr] md:gap-12 lg:gap-16">
          {/* Topic list on larger screens */}
          <aside className="hidden md:block">
            {visibleTopics.length > 0 && (
              <nav aria-label="Topics" className="sticky top-32 flex flex-col gap-2">
                {visibleTopics.map((topic) => {
                  const isActive = activeTopicId === topic.id;
                  return (
                    <button
                      key={topic.id}
                      onClick={() => goToTopic(topic.id)}
                      aria-current={isActive ? 'true' : undefined}
                      className={`flex items-center gap-3 text-left px-5 py-3.5 rounded-2xl text-sm sm:text-base font-light transition-colors duration-300 cursor-pointer border ${
                        isActive
                          ? 'bg-white text-black border-white shadow-md'
                          : 'bg-white/[0.04] backdrop-blur-sm text-white/80 border-transparent hover:text-white hover:bg-white/[0.08]'
                      }`}
                    >
                      <span className="flex-1">{topic.title}</span>
                    </button>
                  );
                })}
              </nav>
            )}
          </aside>

          <div className="min-w-0 space-y-14 sm:space-y-16">
            {visibleTopics.length === 0 && (
              <div className="rounded-3xl border border-white/10 bg-[#0b121c]/80 backdrop-blur-md px-6 sm:px-10 py-12 text-center">
                <h2 className="text-2xl sm:text-3xl font-serif tracking-tight">No answer found for “{query.trim()}”</h2>
                <p className="mt-3 text-base font-light text-white/80 leading-relaxed max-w-md mx-auto">
                  Try another word, like rain, SMS or report. Or ask your agricultural officer or cooperative leader.
                </p>
                <button
                  onClick={clearSearch}
                  className="mt-7 inline-flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full text-sm font-semibold hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                >
                  Show all questions
                </button>
              </div>
            )}

            {visibleTopics.map((topic) => {
              return (
                <section key={topic.id} id={topicAnchor(topic.id)} className="scroll-mt-36 md:scroll-mt-32">
                  <div className="mb-6">
                    <div>
                      <h2 className="text-3xl sm:text-4xl font-serif tracking-tight leading-[1.1]">{topic.title}</h2>
                      <p className="mt-1.5 text-sm sm:text-base font-light text-white/70">{topic.summary}</p>
                    </div>
                  </div>

                  <div className="w-full bg-[#0b121c]/80 backdrop-blur-md rounded-2xl md:rounded-3xl border border-white/10 overflow-hidden shadow-2xl divide-y divide-white/5">
                    {topic.questions.map((q) => {
                      const isOpen = openIds.has(q.id);
                      const panelId = `${questionAnchor(q.id)}-answer`;
                      return (
                        <div key={q.id} id={questionAnchor(q.id)} className="scroll-mt-40 md:scroll-mt-32 transition-colors hover:bg-white/[0.02]">
                          <h3>
                            <button
                              onClick={() => toggle(q.id)}
                              aria-expanded={isOpen}
                              aria-controls={panelId}
                              className="w-full text-left px-5 sm:px-7 py-5 flex items-center justify-between gap-4 cursor-pointer group"
                            >
                              <span
                                className={`text-base sm:text-lg font-medium tracking-tight transition-colors ${
                                  isOpen ? 'text-white' : 'text-white/85 group-hover:text-white'
                                }`}
                              >
                                {q.question}
                              </span>
                              <ChevronDown
                                className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                                  isOpen ? 'rotate-180 text-white' : 'text-white/40 group-hover:text-white/70'
                                }`}
                              />
                            </button>
                          </h3>

                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <motion.div
                                id={panelId}
                                key="answer"
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                                className="overflow-hidden"
                              >
                                <div className="px-5 sm:px-7 pb-6 pt-0.5 space-y-3 text-sm sm:text-base font-light text-white/80 leading-relaxed max-w-3xl">
                                  {q.answer.map((para) => (
                                    <p key={para}>{para}</p>
                                  ))}
                                  {q.points && (
                                    <ul className="space-y-2 pt-1">
                                      {q.points.map((point) => (
                                        <li key={point} className="flex gap-3">
                                          <span aria-hidden className="mt-[0.6em] w-1.5 h-1.5 shrink-0 rounded-full bg-white/50" />
                                          <span>{point}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                  {q.showRiskLevels && (
                                    <ul className="grid sm:grid-cols-2 gap-2.5 pt-2">
                                      {RISK_LEVELS.map((level) => (
                                        <li
                                          key={level}
                                          className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
                                        >
                                          <span className="flex items-center gap-2.5 font-medium text-white">
                                            <span
                                              aria-hidden
                                              className="w-2.5 h-2.5 rounded-full"
                                              style={{ backgroundColor: RISK_LEVEL_COLORS[level] }}
                                            />
                                            {level}
                                          </span>
                                          <span className="block mt-1 text-sm text-white/75">{RISK_LEVEL_MEANING[level]}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </main>

      {/* Still have a question */}
      <section className="relative z-10 w-full px-6 sm:px-10 md:px-16 lg:px-20 pb-24 sm:pb-28">
        <div className="max-w-4xl mx-auto rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] backdrop-blur-md px-6 sm:px-12 py-12 sm:py-14 text-center">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-tight leading-[1.1]">Still have a question?</h2>
          <p className="mt-4 max-w-xl mx-auto text-base sm:text-lg font-light text-white/80 leading-relaxed">
            Ask your agricultural officer or your cooperative leader. Once you are signed in, you can message them in the app.
          </p>
          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onCreateAccount}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white text-black px-8 py-4 rounded-full font-semibold transition-transform hover:scale-105 active:scale-95 text-sm sm:text-base cursor-pointer shadow-lg shadow-white/5"
            >
              <span>Sign up</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onSignIn}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 border border-white/40 backdrop-blur-sm px-8 py-4 rounded-full font-semibold transition-all hover:bg-white/10 active:scale-95 text-sm sm:text-base text-white cursor-pointer"
            >
              <span>Sign in</span>
              <div className="w-5 h-5 flex items-center justify-center bg-white/20 rounded-full">
                <LogIn className="w-3 h-3 text-white" />
              </div>
            </button>
          </div>
        </div>
      </section>

      <Footer
        onOpenSection={handleFooterSection}
        onOpenPortal={onSignIn}
        onOpenJoin={onCreateAccount}
        onOpenContact={onCreateAccount}
        onOpenRiskMap={onSignIn}
      />
    </div>
  );
}

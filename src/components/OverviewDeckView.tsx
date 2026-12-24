import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Download, Presentation } from 'lucide-react';
import { downloadOverviewPptx, OVERVIEW_SLIDES, OverviewSlide } from '../lib/pptxDeck';

interface OverviewDeckViewProps {
  onOpenEditor: () => void;
}

const ACCENT_BORDER: Record<'teal' | 'slate' | 'amber' | 'green', string> = {
  teal: 'border-[#0F3D3E]',
  slate: 'border-[#475569]',
  amber: 'border-[#B45309]',
  green: 'border-[#15803D]',
};

const ACCENT_TEXT: Record<'teal' | 'slate' | 'amber' | 'green', string> = {
  teal: 'text-[#0F3D3E]',
  slate: 'text-[#334155]',
  amber: 'text-[#B45309]',
  green: 'text-[#15803D]',
};

const ACCENT_BG: Record<'teal' | 'slate' | 'amber' | 'green', string> = {
  teal: 'bg-[#ECF5F5]',
  slate: 'bg-[#F1F5F9]',
  amber: 'bg-[#FFFBEB]',
  green: 'bg-[#F0FDF4]',
};

const ACCENT_BAR: Record<'teal' | 'slate' | 'amber' | 'green', string> = {
  teal: 'bg-[#0F3D3E]',
  slate: 'bg-[#475569]',
  amber: 'bg-[#B45309]',
  green: 'bg-[#15803D]',
};

function SlideCanvas({ slide, total }: { slide: OverviewSlide; total: number }) {
  if (slide.layout === 'cover') {
    return (
      <div className="aspect-[16/9] w-full bg-[#0F3D3E] text-white rounded-lg border border-[#0A2B2C] shadow-sm flex flex-col justify-between p-8 sm:p-12 overflow-hidden">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A7D1D1]">
            {slide.kicker}
          </p>
          <h2 className="text-4xl sm:text-6xl font-bold tracking-tight mt-3 leading-none">
            {slide.title}
          </h2>
          <p className="text-sm sm:text-lg text-[#DCE9E9] max-w-2xl mt-4 leading-relaxed">
            {slide.subtitle}
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            {slide.cards.map((card) => (
              <div
                key={card.heading}
                className="p-4 rounded-md bg-[#164F50] border border-[#2B6D6E]"
              >
                <h3 className="text-sm sm:text-base font-semibold text-white">{card.heading}</h3>
                <p className="text-xs text-[#CDE2E2] mt-1 leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#A7D1D1]">
            <span>Freelance Invoice Generator &amp; Tracker</span>
            <span className="font-mono tabular-nums">
              {slide.number} / {total}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="aspect-[16/9] w-full bg-[#F4F5F7] rounded-lg border border-[#E2E5EA] shadow-sm flex flex-col justify-between overflow-hidden">
      <div className="h-1.5 w-full bg-[#0F3D3E] shrink-0" />

      <div className="flex-1 px-6 sm:px-10 py-5 sm:py-7 flex flex-col justify-between min-h-0">
        <div>
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F3D3E]">
            {slide.kicker}
          </p>
          <h2 className="text-xl sm:text-3xl font-bold tracking-tight text-[#111827] mt-1 leading-tight">
            {slide.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#4B5563] mt-1.5 max-w-3xl leading-relaxed">
            {slide.subtitle}
          </p>
        </div>

        {/* Body Layout */}
        {slide.layout === 'two-column' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
            {slide.cards.map((card) => {
              const accent = card.accent || 'teal';
              const lines = card.body.split('\n').filter(Boolean);
              return (
                <div
                  key={card.heading}
                  className="bg-white border border-[#E2E5EA] rounded-md overflow-hidden"
                >
                  <div className={`h-1 w-full ${ACCENT_BAR[accent]}`} />
                  <div className="p-4 sm:p-5">
                    <h3 className={`text-sm sm:text-base font-semibold ${ACCENT_TEXT[accent]}`}>
                      {card.heading}
                    </h3>
                    <ul className="mt-3 space-y-2 text-xs text-[#374151]">
                      {lines.map((line) => (
                        <li key={line} className="flex items-start gap-2 leading-relaxed">
                          <span className="text-[#9CA3AF] mt-0.5">•</span>
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {slide.layout === 'grid-3' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-4">
            {slide.cards.map((card) => {
              const accent = card.accent || 'teal';
              return (
                <div
                  key={card.heading}
                  className="bg-white border border-[#E2E5EA] rounded-md p-3.5 sm:p-4"
                >
                  <div className={`h-1 w-7 rounded-xs mb-2.5 ${ACCENT_BAR[accent]}`} />
                  <h3 className="text-xs sm:text-sm font-semibold text-[#111827]">
                    {card.heading}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#4B5563] mt-1 leading-relaxed">
                    {card.body}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {slide.layout === 'steps' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
            {slide.cards.map((card, idx) => (
              <div
                key={card.heading}
                className="bg-white border border-[#E2E5EA] rounded-md p-4 flex flex-col"
              >
                <div className="w-7 h-7 rounded-full bg-[#0F3D3E] text-white text-xs font-semibold flex items-center justify-center mb-3 font-mono tabular-nums">
                  {idx + 1}
                </div>
                <h3 className="text-xs sm:text-sm font-semibold text-[#111827]">
                  {card.heading.replace(/^\d+\.\s*/, '')}
                </h3>
                <p className="text-[11px] sm:text-xs text-[#4B5563] mt-1.5 leading-relaxed">
                  {card.body}
                </p>
              </div>
            ))}
          </div>
        )}

        {(slide.layout === 'math' || slide.layout === 'lifecycle' || slide.layout === 'closing') && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 my-4 items-stretch">
            {slide.cards.map((card, idx) => {
              const accent = card.accent || 'teal';
              const isLifecycle = slide.layout === 'lifecycle';
              return (
                <div key={card.heading} className="relative flex">
                  <div
                    className={`w-full rounded-md border p-4 sm:p-5 ${
                      isLifecycle
                        ? `${ACCENT_BG[accent]} ${ACCENT_BORDER[accent]}`
                        : 'bg-white border-[#E2E5EA]'
                    }`}
                  >
                    <h3 className={`text-sm sm:text-base font-semibold ${ACCENT_TEXT[accent]}`}>
                      {card.heading}
                    </h3>
                    <p className="text-xs text-[#374151] mt-2 leading-relaxed">{card.body}</p>
                  </div>
                  {isLifecycle && idx < 2 && (
                    <ArrowRight className="hidden sm:block w-4 h-4 text-[#6B7280] absolute -right-3 top-1/2 -translate-y-1/2 z-10" />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Footnote Callout */}
        <div className="space-y-2">
          {slide.footnote && (
            <div className="px-4 py-2 bg-white border border-[#E2E5EA] rounded-md text-[11px] sm:text-xs text-[#374151]">
              {slide.footnote}
            </div>
          )}
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-[#9CA3AF]">
            <span>Folio · Platform Overview</span>
            <span className="font-mono tabular-nums">
              {slide.number} / {total}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OverviewDeckView({ onOpenEditor }: OverviewDeckViewProps) {
  const [index, setIndex] = useState(0);
  const [downloading, setDownloading] = useState(false);

  const slide = OVERVIEW_SLIDES[index];
  const total = OVERVIEW_SLIDES.length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(total - 1, i + 1));
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [total]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadOverviewPptx();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#111827] flex items-center gap-2.5">
            <Presentation className="w-5 h-5 text-[#0F3D3E]" />
            Platform presentation
          </h1>
          <p className="text-xs text-[#6B7280] mt-1">
            A simple 10-slide walkthrough covering how Folio works. Preview here or download as a PowerPoint (.pptx) file.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={onOpenEditor}
            className="px-3.5 py-2 text-xs font-medium bg-white border border-[#CBD2DC] text-[#111827] rounded-md hover:bg-[#F4F5F7] transition-colors whitespace-nowrap shrink-0"
          >
            Back to editor
          </button>
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#0F3D3E] text-white rounded-md hover:bg-[#0A2B2C] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {downloading ? 'Preparing .pptx...' : 'Download PowerPoint (.pptx)'}
          </button>
        </div>
      </div>

      {/* Active 16:9 Slide */}
      <SlideCanvas slide={slide} total={total} />

      {/* Slide Controls */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-[#CBD2DC] text-[#111827] rounded-md hover:bg-[#F4F5F7] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        <span className="text-xs text-[#4B5563] font-mono tabular-nums">
          Slide {slide.number} of {total}
        </span>

        <button
          type="button"
          disabled={index === total - 1}
          onClick={() => setIndex((i) => Math.min(total - 1, i + 1))}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-[#CBD2DC] text-[#111827] rounded-md hover:bg-[#F4F5F7] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Slide Index */}
      <div className="bg-white border border-[#E2E5EA] rounded-lg p-3">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {OVERVIEW_SLIDES.map((item, idx) => {
            const active = idx === index;
            return (
              <button
                key={item.number}
                type="button"
                onClick={() => setIndex(idx)}
                className={`text-left px-3 py-2 rounded-md border text-xs transition-colors ${
                  active
                    ? 'bg-[#0F3D3E] text-white border-[#0F3D3E]'
                    : 'bg-[#FAFAFB] text-[#374151] border-[#E2E5EA] hover:border-[#CBD2DC]'
                }`}
              >
                <span
                  className={`block font-mono text-[10px] tabular-nums ${
                    active ? 'text-[#A7D1D1]' : 'text-[#6B7280]'
                  }`}
                >
                  Slide {item.number}
                </span>
                <span className="block font-medium truncate mt-0.5">{item.kicker}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

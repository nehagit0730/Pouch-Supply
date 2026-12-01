import React, { useState } from 'react';
import { ArrowRight, ChevronDown, Minus, Plus } from 'lucide-react';
import { PageSection } from '../types';

export interface FaqItemData {
  q: string;
  a: string;
}

export const DEFAULT_FAQ_ITEMS: FaqItemData[] = [
  {
    q: 'What is included in an individual styling consultation?',
    a: 'Every consultation begins with a comprehensive silhouette, lifestyle, and color typology assessment. You receive a curated wardrobe roadmap, fit recommendations, and tailored outfit pairings designed around pieces you already own and key investments.',
  },
  {
    q: 'Where are your fabrics sourced and crafted?',
    a: 'Our ready-to-wear and capsule garments are milled in family-owned workshops in Northern Portugal and Northern Italy using GOTS-certified organic cotton, virgin wool, and traceable silk.',
  },
  {
    q: 'How fast is dispatch and international shipping?',
    a: 'Orders placed before 2:00 PM ship the same business day via tracked express courier. Domestic deliveries arrive within 1–2 business days and international shipments within 3–5 business days.',
  },
  {
    q: 'What is your return and exchange policy?',
    a: 'We offer complimentary 30-day exchanges and returns on all unworn garments with original tags attached, including pre-paid courier collection.',
  },
];

interface FaqAccordionSectionProps {
  section: PageSection;
  onSelectBlock?: (blockId: string) => void;
  selectedBlockId?: string | null;
  interactive?: boolean;
}

export function FaqAccordionSection({
  section,
  onSelectBlock,
  selectedBlockId,
  interactive = true,
}: FaqAccordionSectionProps) {
  const [openIndices, setOpenIndices] = useState<Record<number, boolean>>({ 0: true });
  const settings = section.settings || {};

  const baseFaqs: Array<{ q: string; a: string; blockKey: string }> = (
    Array.isArray(settings.faqItems) && settings.faqItems.length > 0
      ? settings.faqItems
      : DEFAULT_FAQ_ITEMS
  ).map((item: any, idx: number) => ({
    q: item.q || item.question || `Question ${idx + 1}`,
    a: item.a || item.answer || '',
    blockKey: `faq-${idx}`,
  }));

  // Also include any custom blocks of type 'faq' appended to settings.blocks
  const extraFaqBlocks: Array<{ q: string; a: string; blockKey: string }> = Array.isArray(settings.blocks)
    ? settings.blocks
        .filter((b: any) => b && b.type === 'faq')
        .map((b: any) => ({
          q: b.question || b.title || 'New Question',
          a: b.answer || b.text || '',
          blockKey: b.id,
        }))
    : [];

  const allFaqs = [...baseFaqs, ...extraFaqBlocks];

  const toggleIndex = (idx: number) => {
    if (!interactive) return;
    setOpenIndices((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const align = (settings.alignment || 'Center').toLowerCase();
  const headerAlignClass =
    align === 'left' ? 'text-left' : align === 'right' ? 'text-right' : 'text-center';

  return (
    <div
      className="py-14 md:py-20 px-6 border-y border-[#ece7de]"
      style={{ backgroundColor: settings.backgroundColor || '#fdfcfb' }}
    >
      <div className="max-w-3xl mx-auto space-y-10">
        {/* Editorial Heading */}
        <div className={`space-y-3 ${headerAlignClass}`}>
          <span className="text-[10px] tracking-[0.32em] font-sans font-bold uppercase text-[#b58d59] block">
            {settings.badge || settings.subtitle || 'HELP & ASSISTANCE'}
          </span>
          <h2
            className="font-serif text-3xl sm:text-4xl font-normal tracking-tight leading-tight"
            style={{ color: settings.headingColor || '#1a1a1a' }}
          >
            {settings.title || 'Frequently Asked'}{' '}
            {settings.italicTitle ? (
              <span className="font-editorial-italic font-normal text-[#b58d59]">
                {settings.italicTitle}
              </span>
            ) : !settings.title ? (
              <span className="font-editorial-italic font-normal text-[#b58d59]">
                Questions
              </span>
            ) : null}
          </h2>
          {settings.description && (
            <p
              className={`text-xs sm:text-sm leading-relaxed font-sans max-w-xl ${
                align === 'center' ? 'mx-auto' : align === 'right' ? 'ml-auto' : ''
              }`}
              style={{ color: settings.textColor || '#6b655e' }}
            >
              {settings.description}
            </p>
          )}
        </div>

        {/* Hairline Accordion List */}
        <div className="border-t border-[#e5dfd4] divide-y divide-[#e5dfd4] text-left">
          {allFaqs.map((faq, idx) => {
            const isOpen = !!openIndices[idx];
            const isBlockSelected = selectedBlockId === faq.blockKey;
            return (
              <div
                key={faq.blockKey}
                className={`transition-colors ${
                  isBlockSelected ? 'bg-[#f8f3ea] ring-1 ring-[#b58d59]/50 px-3 -mx-3' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleIndex(idx);
                    onSelectBlock?.(faq.blockKey);
                  }}
                  aria-expanded={isOpen}
                  className="w-full py-5 flex items-center justify-between gap-5 text-left cursor-pointer group"
                >
                  <div className="flex items-baseline gap-3.5 min-w-0">
                    <span className="text-[11px] font-serif italic text-[#b58d59] shrink-0 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-serif text-base sm:text-lg font-normal text-[#1a1a1a] group-hover:text-[#9c7643] transition-colors leading-snug">
                      {faq.q}
                    </span>
                  </div>
                  <span
                    className={`shrink-0 w-7 h-7 flex items-center justify-center border transition-colors ${
                      isOpen
                        ? 'border-[#b58d59] bg-[#b58d59] text-white'
                        : 'border-[#dcd4c6] text-[#6b655e] group-hover:border-[#b58d59] group-hover:text-[#1a1a1a]'
                    }`}
                  >
                    {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  </span>
                </button>

                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    isOpen ? 'max-h-[480px] pb-6 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className="pl-8 pr-6 text-xs sm:text-[13.5px] leading-[1.75] text-[#5c554c] font-sans">
                    {faq.a || 'Add an answer for this question in the section editor.'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Any additional non-faq custom blocks added to this FAQ section */}
        <SectionCustomBlocks
          blocks={(settings.blocks || []).filter((b: any) => b && b.type !== 'faq')}
          alignment={settings.alignment}
          onSelectBlock={onSelectBlock}
          selectedBlockId={selectedBlockId}
          darkSurface={false}
        />
      </div>
    </div>
  );
}

interface SectionCustomBlocksProps {
  blocks?: any[];
  alignment?: string;
  onSelectBlock?: (blockId: string) => void;
  selectedBlockId?: string | null;
  onLinkClick?: (link?: string) => void;
  darkSurface?: boolean;
}

export function SectionCustomBlocks({
  blocks,
  alignment = 'Center',
  onSelectBlock,
  selectedBlockId,
  onLinkClick,
  darkSurface = false,
}: SectionCustomBlocksProps) {
  const [openFaqIds, setOpenFaqIds] = useState<Record<string, boolean>>({});

  if (!Array.isArray(blocks) || blocks.length === 0) return null;

  const align = alignment.toLowerCase();
  const alignClass =
    align === 'left' ? 'text-left items-start' : align === 'right' ? 'text-right items-end' : 'text-center items-center';

  const headingColor = darkSurface ? 'text-white' : 'text-[#1a1a1a]';
  const bodyColor = darkSurface ? 'text-white/80' : 'text-[#555555]';
  const borderColor = darkSurface ? 'border-white/15' : 'border-[#e5dfd4]';

  return (
    <div className={`w-full max-w-3xl mx-auto pt-6 space-y-4 flex flex-col ${alignClass}`}>
      {blocks.map((blk: any, idx: number) => {
        if (!blk) return null;
        const id = blk.id || `blk-${idx}`;
        const isSelected = selectedBlockId === id;
        const wrapperRing = isSelected
          ? 'ring-2 ring-[#b58d59] ring-offset-2 rounded-sm'
          : onSelectBlock
          ? 'hover:ring-1 hover:ring-[#b58d59]/40 rounded-sm'
          : '';

        if (blk.type === 'divider') {
          return (
            <div
              key={id}
              onClick={(e) => {
                if (onSelectBlock) {
                  e.stopPropagation();
                  onSelectBlock(id);
                }
              }}
              className={`w-full py-3 cursor-pointer ${wrapperRing}`}
            >
              <div className={`h-px w-full border-t ${borderColor}`} />
            </div>
          );
        }

        if (blk.type === 'heading') {
          return (
            <div
              key={id}
              onClick={(e) => {
                if (onSelectBlock) {
                  e.stopPropagation();
                  onSelectBlock(id);
                }
              }}
              className={`w-full space-y-1.5 ${onSelectBlock ? 'cursor-pointer' : ''} ${wrapperRing}`}
            >
              {blk.subtitle && (
                <span className="text-[10px] font-sans font-bold uppercase tracking-[0.25em] text-[#b58d59] block">
                  {blk.subtitle}
                </span>
              )}
              <h3 className={`font-serif text-xl sm:text-2xl font-normal ${headingColor}`}>
                {blk.title || 'Section Heading'}
              </h3>
            </div>
          );
        }

        if (blk.type === 'button' || blk.type === 'buttons') {
          return (
            <div
              key={id}
              onClick={(e) => {
                if (onSelectBlock) {
                  e.stopPropagation();
                  onSelectBlock(id);
                }
              }}
              className={`pt-1 ${wrapperRing}`}
            >
              <button
                type="button"
                onClick={(e) => {
                  if (onSelectBlock) {
                    e.stopPropagation();
                    onSelectBlock(id);
                    return;
                  }
                  onLinkClick?.(blk.buttonLink || blk.linkUrl || '/collections/all');
                }}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#b58d59] hover:bg-[#9f7948] text-white text-[10px] font-sans font-bold uppercase tracking-[0.2em] transition-colors cursor-pointer"
              >
                <span>{blk.buttonText || blk.title || 'Explore More'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        }

        if (blk.type === 'image') {
          return (
            <div
              key={id}
              onClick={(e) => {
                if (onSelectBlock) {
                  e.stopPropagation();
                  onSelectBlock(id);
                }
              }}
              className={`w-full space-y-2 ${onSelectBlock ? 'cursor-pointer' : ''} ${wrapperRing}`}
            >
              <div className={`overflow-hidden border ${borderColor} bg-[#f4f0e9]`}>
                <img
                  src={blk.imageUrl || 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=80'}
                  alt={blk.title || 'Editorial visual'}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-80 object-cover"
                />
              </div>
              {(blk.title || blk.text) && (
                <p className={`text-[11px] font-serif italic ${bodyColor}`}>
                  {blk.title || blk.text}
                </p>
              )}
            </div>
          );
        }

        if (blk.type === 'faq') {
          const isOpen = openFaqIds[id] ?? idx === 0;
          return (
            <div
              key={id}
              onClick={(e) => {
                if (onSelectBlock) {
                  e.stopPropagation();
                  onSelectBlock(id);
                }
              }}
              className={`w-full text-left border-b ${borderColor} ${
                darkSurface ? 'bg-white/5 px-4' : 'bg-[#fdfcfb] px-4 border'
              } ${wrapperRing}`}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenFaqIds((prev) => ({ ...prev, [id]: !isOpen }));
                  onSelectBlock?.(id);
                }}
                className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <span className={`font-serif text-base font-normal ${headingColor}`}>
                  {blk.question || blk.title || 'Frequently Asked Question'}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-[#b58d59] shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="pb-4 text-xs sm:text-[13px] leading-relaxed font-sans text-[#6b655e]">
                  {blk.answer || blk.text || 'Click this block to add your answer.'}
                </div>
              )}
            </div>
          );
        }

        if (blk.type === 'feature') {
          return (
            <div
              key={id}
              onClick={(e) => {
                if (onSelectBlock) {
                  e.stopPropagation();
                  onSelectBlock(id);
                }
              }}
              className={`w-full text-left p-4 border ${borderColor} ${
                darkSurface ? 'bg-white/5' : 'bg-[#fbf9f6]'
              } flex items-start gap-3.5 ${onSelectBlock ? 'cursor-pointer' : ''} ${wrapperRing}`}
            >
              <span className="font-serif text-2xl font-light text-[#b58d59] leading-none shrink-0">
                {blk.badge || String(idx + 1).padStart(2, '0')}
              </span>
              <div className="space-y-1">
                <h4 className={`font-serif text-base font-normal ${headingColor}`}>
                  {blk.title || 'Atelier Highlight'}
                </h4>
                <p className={`text-xs leading-relaxed font-sans ${bodyColor}`}>
                  {blk.text || 'Describe a signature detail, service promise, or craftsmanship note.'}
                </p>
              </div>
            </div>
          );
        }

        // Default 'text' block
        return (
          <div
            key={id}
            onClick={(e) => {
              if (onSelectBlock) {
                e.stopPropagation();
                onSelectBlock(id);
              }
            }}
            className={`w-full space-y-1 ${onSelectBlock ? 'cursor-pointer' : ''} ${wrapperRing}`}
          >
            {blk.title && blk.title !== 'New Text Block' && (
              <h4 className={`font-serif text-base font-medium ${headingColor}`}>
                {blk.title}
              </h4>
            )}
            <p className={`text-xs sm:text-sm leading-relaxed font-sans ${bodyColor}`}>
              {blk.text || blk.title || 'Edit this text block in the settings panel.'}
            </p>
          </div>
        );
      })}
    </div>
  );
}

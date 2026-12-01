import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Link2, Search, X } from 'lucide-react';
import { BlogPost } from '../types';

interface JournalImageProps {
  src?: string;
  alt: string;
  className?: string;
}

function JournalImage({ src, alt, className = '' }: JournalImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div className={`w-full h-full bg-gradient-to-br from-[#ede6db] via-[#e4dacb] to-[#d7cab6] flex flex-col items-center justify-center p-6 text-center ${className}`}>
        <span className="text-[10px] font-sans uppercase tracking-[0.28em] text-[#8a7658] mb-2">
          Jade Tailor Atelier
        </span>
        <span className="font-serif italic text-lg text-[#4e463c] max-w-xs line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

interface JournalIndexViewProps {
  blogs: BlogPost[];
  frontendBlogQuery: string;
  setFrontendBlogQuery: (q: string) => void;
  selectedFrontCategory: string;
  setSelectedFrontCategory: (cat: string) => void;
  onSelectBlog: (slug: string) => void;
}

export function JournalIndexView({
  blogs,
  frontendBlogQuery,
  setFrontendBlogQuery,
  selectedFrontCategory,
  setSelectedFrontCategory,
  onSelectBlog,
}: JournalIndexViewProps) {
  const activeBlogs = blogs.filter((b) => b.status === 'Active');

  const categories = [
    'All',
    ...Array.from(new Set(activeBlogs.map((b) => b.category).filter(Boolean))),
  ];

  const normalizedQuery = frontendBlogQuery.trim().toLowerCase();

  const filteredBlogs = activeBlogs.filter((blog) => {
    const safeTags = Array.isArray(blog.tags) ? blog.tags : [];
    const matchesQuery =
      !normalizedQuery ||
      (blog.title || '').toLowerCase().includes(normalizedQuery) ||
      (blog.excerpt || '').toLowerCase().includes(normalizedQuery) ||
      (blog.author || '').toLowerCase().includes(normalizedQuery) ||
      safeTags.some((t) => (t || '').toLowerCase().includes(normalizedQuery));
    const matchesCategory =
      selectedFrontCategory === 'All' || blog.category === selectedFrontCategory;
    return matchesQuery && matchesCategory;
  });

  const isDefaultUnfiltered = !normalizedQuery && selectedFrontCategory === 'All';
  const featuredBlog = isDefaultUnfiltered ? activeBlogs[0] : undefined;
  const gridBlogs =
    featuredBlog && activeBlogs.length > 1
      ? filteredBlogs.filter((b) => b.id !== featuredBlog.id)
      : filteredBlogs;

  return (
    <div className="bg-[#fdfcfb] text-[#1a1a1a] min-h-screen selection:bg-[#b58d59] selection:text-white">
      {/* Editorial Masthead */}
      <header className="bg-[#0f0f10] text-white border-b border-[#b58d59]/25">
        <div className="max-w-[1240px] mx-auto px-6 py-16 md:py-22">
          <div className="max-w-3xl space-y-5 text-left">
            <div className="flex items-center gap-3 text-[10px] font-sans font-semibold uppercase tracking-[0.3em] text-[#caa26c]">
              <span>Editorial &amp; Notes</span>
              <span className="text-white/25">/</span>
              <span className="text-white/60 tabular-nums">{activeBlogs.length} Publications</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[56px] font-normal tracking-tight leading-[1.08] text-white">
              The Atelier{' '}
              <span className="font-editorial-italic text-[#caa26c] font-normal">
                Journal
              </span>
            </h1>

            <p className="text-sm sm:text-base text-white/70 max-w-xl leading-relaxed font-sans font-light">
              Style essays, seasonal capsule guides, heritage milling stories, and tailoring
              notes compiled by our creative directors.
            </p>
          </div>
        </div>
      </header>

      {/* Filter & Search Bar */}
      <div className="border-b border-[#e8e2d9] bg-[#faf7f2]">
        <div className="max-w-[1240px] mx-auto px-6 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Category Tabs (Clean underline navigation, zero pills) */}
          <nav
            aria-label="Journal categories"
            className="flex items-center gap-6 overflow-x-auto scrollbar-none py-1"
          >
            {categories.map((cat) => {
              const isActive = selectedFrontCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedFrontCategory(cat)}
                  className={`text-[11px] font-sans uppercase tracking-[0.2em] pb-1.5 border-b-2 transition-colors cursor-pointer shrink-0 ${
                    isActive
                      ? 'border-[#b58d59] text-[#1a1a1a] font-semibold'
                      : 'border-transparent text-[#78716c] hover:text-[#1a1a1a]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </nav>

          {/* Search & Count */}
          <div className="flex items-center justify-between lg:justify-end gap-5 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-72">
              <Search className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8c7e6a]" />
              <input
                type="text"
                placeholder="Search essays, themes, authors..."
                value={frontendBlogQuery}
                onChange={(e) => setFrontendBlogQuery(e.target.value)}
                className="w-full bg-transparent border-b border-[#d9d0c3] focus:border-[#b58d59] pl-6 pr-7 py-2 text-xs font-sans text-[#1a1a1a] placeholder-[#9b9183] focus:outline-none transition-colors"
              />
              {frontendBlogQuery && (
                <button
                  type="button"
                  onClick={() => setFrontendBlogQuery('')}
                  aria-label="Clear search"
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-[#8c7e6a] hover:text-[#1a1a1a] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <span className="hidden sm:inline-block text-[10px] font-sans uppercase tracking-[0.22em] text-[#8c7e6a] tabular-nums shrink-0">
              {filteredBlogs.length} {filteredBlogs.length === 1 ? 'Story' : 'Stories'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Broadsheet Content */}
      <main className="max-w-[1240px] mx-auto px-6 py-12 md:py-16 space-y-16">
        {/* Lead Feature Story */}
        {featuredBlog && (
          <section aria-label="Lead Editorial Story" className="pb-14 border-b border-[#e8e2d9]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center group">
              <div
                onClick={() => onSelectBlog(featuredBlog.slug)}
                className="lg:col-span-7 aspect-[16/10] bg-[#ede8df] overflow-hidden cursor-pointer border border-[#e8e2d9]"
              >
                <JournalImage
                  src={featuredBlog.image}
                  alt={featuredBlog.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between space-y-6 text-left">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] font-sans font-semibold uppercase tracking-[0.24em] text-[#9c7643]">
                    <span>Lead Story</span>
                    <span className="text-[#cfc5b4]">·</span>
                    <span>{featuredBlog.category || 'Editorial'}</span>
                    {featuredBlog.publishedAt && (
                      <>
                        <span className="text-[#cfc5b4]">·</span>
                        <span className="text-[#78716c] font-normal">{featuredBlog.publishedAt}</span>
                      </>
                    )}
                  </div>

                  <h2
                    onClick={() => onSelectBlog(featuredBlog.slug)}
                    className="font-serif text-3xl sm:text-[38px] font-normal text-[#1a1a1a] leading-[1.14] tracking-tight group-hover:text-[#9c7643] transition-colors cursor-pointer"
                  >
                    {featuredBlog.title}
                  </h2>

                  {featuredBlog.excerpt && (
                    <p className="text-sm sm:text-[15px] text-[#5a534a] leading-[1.7] font-sans">
                      {featuredBlog.excerpt}
                    </p>
                  )}

                  {Array.isArray(featuredBlog.tags) && featuredBlog.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[11px] font-sans text-[#8a8073]">
                      {featuredBlog.tags.slice(0, 4).map((tag, idx) => (
                        <span key={idx}>#{tag}</span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-5 border-t border-[#e8e2d9] flex flex-wrap items-center justify-between gap-4">
                  <div className="text-xs font-sans text-[#6b655e]">
                    <span className="text-[#1a1a1a] font-medium">
                      {featuredBlog.author || 'Atelier Editorial'}
                    </span>
                    <span className="mx-2 text-[#cfc5b4]">·</span>
                    <span>{featuredBlog.readTime || '5 min read'}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectBlog(featuredBlog.slug)}
                    className="inline-flex items-center gap-2.5 bg-[#1a1a1a] hover:bg-[#b58d59] text-white text-[11px] font-sans font-semibold uppercase tracking-[0.2em] px-6 py-3 transition-colors cursor-pointer"
                  >
                    <span>Read Story</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Archive / Publications Grid */}
        <section aria-label="Publications">
          <div className="flex items-baseline justify-between border-b border-[#e8e2d9] pb-4 mb-10">
            <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#1a1a1a]">
              {isDefaultUnfiltered ? (
                <>
                  Recent <span className="font-editorial-italic">Dispatches</span>
                </>
              ) : (
                <>
                  Curated <span className="font-editorial-italic">Selection</span>
                </>
              )}
            </h3>
            <span className="text-[10px] font-sans uppercase tracking-[0.24em] text-[#78716c] tabular-nums">
              {gridBlogs.length} {gridBlogs.length === 1 ? 'Article' : 'Articles'}
            </span>
          </div>

          {filteredBlogs.length === 0 ? (
            <div className="border border-[#e8e2d9] bg-[#faf7f2] py-16 px-6 text-center space-y-5">
              <span className="text-[10px] font-sans uppercase tracking-[0.28em] text-[#9c7643] block">
                No Results Found
              </span>
              <h4 className="font-serif text-2xl sm:text-3xl font-normal text-[#1a1a1a]">
                No publications match your criteria
              </h4>
              <p className="text-xs sm:text-sm text-[#6b655e] max-w-md mx-auto leading-relaxed">
                Adjust your search term or return to all journal categories to explore our
                complete editorial archive.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFrontendBlogQuery('');
                  setSelectedFrontCategory('All');
                }}
                className="bg-[#1a1a1a] hover:bg-[#b58d59] text-white text-[11px] font-sans font-semibold uppercase tracking-[0.2em] px-7 py-3 transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 text-left">
              {(isDefaultUnfiltered && activeBlogs.length > 1 ? gridBlogs : filteredBlogs).map(
                (blog) => (
                  <article
                    key={blog.id}
                    className="flex flex-col justify-between group border-b border-[#e8e2d9] pb-8"
                  >
                    <div className="space-y-4">
                      <div
                        onClick={() => onSelectBlog(blog.slug)}
                        className="aspect-[4/3] bg-[#ede8df] overflow-hidden cursor-pointer border border-[#e8e2d9]"
                      >
                        <JournalImage
                          src={blog.image}
                          alt={blog.title}
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-sans uppercase tracking-[0.22em] text-[#9c7643] pt-1">
                        <span className="font-semibold">{blog.category || 'Editorial'}</span>
                        {blog.publishedAt && (
                          <>
                            <span className="text-[#cfc5b4]">·</span>
                            <span className="text-[#78716c]">{blog.publishedAt}</span>
                          </>
                        )}
                      </div>

                      <h4
                        onClick={() => onSelectBlog(blog.slug)}
                        className="font-serif text-xl sm:text-2xl font-normal text-[#1a1a1a] group-hover:text-[#9c7643] transition-colors leading-[1.25] cursor-pointer line-clamp-2"
                      >
                        {blog.title}
                      </h4>

                      {blog.excerpt && (
                        <p className="text-xs sm:text-[13px] text-[#5f584f] line-clamp-3 leading-relaxed font-sans">
                          {blog.excerpt}
                        </p>
                      )}
                    </div>

                    <div className="pt-5 mt-5 border-t border-[#efeae1] flex items-center justify-between gap-3">
                      <div className="text-[11px] font-sans text-[#6b655e] truncate">
                        <span className="text-[#1a1a1a] font-medium">
                          {blog.author || 'Atelier Editorial'}
                        </span>
                        <span className="mx-1.5 text-[#cfc5b4]">·</span>
                        <span>{blog.readTime || '5 min read'}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectBlog(blog.slug)}
                        className="inline-flex items-center gap-1.5 text-[10px] font-sans font-semibold uppercase tracking-[0.2em] text-[#1a1a1a] group-hover:text-[#9c7643] transition-colors cursor-pointer shrink-0"
                      >
                        <span>Read</span>
                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </article>
                )
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

interface JournalArticleViewProps {
  blogs: BlogPost[];
  selectedBlogSlug: string;
  onBackToJournal: () => void;
  onSelectBlog: (slug: string) => void;
}

export function JournalArticleView({
  blogs,
  selectedBlogSlug,
  onBackToJournal,
  onSelectBlog,
}: JournalArticleViewProps) {
  const [readProgress, setReadProgress] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  const matchedBlog = blogs.find(
    (b) =>
      b.slug === selectedBlogSlug ||
      b.slug?.toLowerCase() === (selectedBlogSlug || '').toLowerCase()
  );

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      const progress = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      setReadProgress(progress);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [selectedBlogSlug]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(false);
    }
  };

  if (!matchedBlog) {
    return (
      <div className="bg-[#fdfcfb] min-h-[75vh] flex items-center justify-center px-6 py-24">
        <div className="max-w-md text-center space-y-5">
          <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#9c7643] block">
            Archive 404 · Entry Unavailable
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#1a1a1a]">
            This essay could not be found
          </h1>
          <p className="text-xs sm:text-sm text-[#6b655e] leading-relaxed font-sans">
            The article may have been moved, renamed, or set to draft status by the studio
            editorial team.
          </p>
          <button
            type="button"
            onClick={onBackToJournal}
            className="inline-flex items-center gap-2 bg-[#1a1a1a] hover:bg-[#b58d59] text-white text-[11px] font-sans font-semibold uppercase tracking-[0.2em] px-7 py-3.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Journal</span>
          </button>
        </div>
      </div>
    );
  }

  const renderArticleContent = (text: string) => {
    if (!text) {
      return (
        <p className="font-serif italic text-lg text-[#78716c] text-center py-8">
          No body copy has been added to this publication yet.
        </p>
      );
    }

    const looksLikeHtml =
      /<(p|div|h1|h2|h3|h4|ul|ol|li|table|img|iframe|strong|em|blockquote|br|a)\b/i.test(
        text
      );

    if (looksLikeHtml) {
      return (
        <div
          className="font-sans text-[15px] sm:text-[16.5px] leading-[1.85] text-[#2b2621] space-y-5
            [&_h1]:font-serif [&_h1]:text-3xl sm:[&_h1]:text-4xl [&_h1]:font-normal [&_h1]:text-[#1a1a1a] [&_h1]:mt-10 [&_h1]:mb-4 [&_h1]:leading-tight
            [&_h2]:font-serif [&_h2]:text-2xl sm:[&_h2]:text-[28px] [&_h2]:font-normal [&_h2]:text-[#1a1a1a] [&_h2]:mt-10 [&_h2]:mb-4 [&_h2]:pb-2 [&_h2]:border-b [&_h2]:border-[#e8e2d9] [&_h2]:leading-snug
            [&_h3]:font-serif [&_h3]:text-xl sm:[&_h3]:text-2xl [&_h3]:font-normal [&_h3]:text-[#1a1a1a] [&_h3]:mt-8 [&_h3]:mb-3
            [&_h4]:font-sans [&_h4]:text-xs [&_h4]:uppercase [&_h4]:tracking-[0.2em] [&_h4]:font-semibold [&_h4]:text-[#9c7643] [&_h4]:mt-6 [&_h4]:mb-2
            [&_p]:mb-5
            [&_strong]:font-semibold [&_strong]:text-[#1a1a1a]
            [&_em]:font-serif [&_em]:italic [&_em]:text-[1.06em]
            [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-5 [&_ul]:space-y-2.5
            [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-5 [&_ol]:space-y-2.5
            [&_blockquote]:my-9 [&_blockquote]:py-6 [&_blockquote]:px-4 [&_blockquote]:border-y [&_blockquote]:border-[#e2d9cb] [&_blockquote]:font-serif [&_blockquote]:italic [&_blockquote]:text-xl sm:[&_blockquote]:text-2xl [&_blockquote]:text-[#3c352d] [&_blockquote]:text-center [&_blockquote]:leading-relaxed
            [&_a]:text-[#9c7643] [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-[#1a1a1a]
            [&_img]:w-full [&_img]:max-w-full [&_img]:my-8 [&_img]:border [&_img]:border-[#e8e2d9]
            [&_hr]:my-10 [&_hr]:border-[#e8e2d9]
            [&_table]:w-full [&_table]:my-6 [&_table]:border-collapse [&_th]:text-left [&_th]:text-xs [&_th]:uppercase [&_th]:tracking-wider [&_th]:py-2.5 [&_th]:px-3 [&_th]:border-b [&_th]:border-[#d6ccb9] [&_td]:py-2.5 [&_td]:px-3 [&_td]:border-b [&_td]:border-[#efeae1]"
          dangerouslySetInnerHTML={{ __html: text }}
        />
      );
    }

    let firstParagraphRendered = false;

    return text.split('\n\n').map((paragraph, index) => {
      const trimmed = paragraph.trim();
      if (!trimmed) return null;

      if (trimmed.startsWith('### ')) {
        return (
          <h3
            key={index}
            className="font-serif text-xl sm:text-2xl font-normal text-[#1a1a1a] mt-8 mb-3"
          >
            {trimmed.replace('### ', '')}
          </h3>
        );
      }
      if (trimmed.startsWith('## ')) {
        return (
          <h2
            key={index}
            className="font-serif text-2xl sm:text-[28px] font-normal text-[#1a1a1a] mt-10 mb-4 pb-2 border-b border-[#e8e2d9]"
          >
            {trimmed.replace('## ', '')}
          </h2>
        );
      }
      if (trimmed.startsWith('# ')) {
        return (
          <h1
            key={index}
            className="font-serif text-3xl sm:text-4xl font-normal text-[#1a1a1a] mt-10 mb-4"
          >
            {trimmed.replace('# ', '')}
          </h1>
        );
      }
      if (trimmed.startsWith('> ')) {
        return (
          <blockquote
            key={index}
            className="my-9 py-6 px-4 border-y border-[#e2d9cb] font-serif italic text-xl sm:text-2xl text-[#3c352d] text-center leading-relaxed"
          >
            {trimmed.replace(/^>\s*/, '')}
          </blockquote>
        );
      }
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const listItems = trimmed
          .split('\n')
          .map((item) => item.replace(/^[-*]\s+/, ''));
        return (
          <ul
            key={index}
            className="list-disc pl-6 my-5 text-[15px] sm:text-[16.5px] leading-[1.85] text-[#2b2621] space-y-2.5 font-sans"
          >
            {listItems.map((item, i) => (
              <li
                key={i}
                dangerouslySetInnerHTML={{
                  __html: item
                    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-[#1a1a1a]">$1</strong>')
                    .replace(/\*(.*?)\*/g, '<em class="font-serif italic text-[1.06em]">$1</em>'),
                }}
              />
            ))}
          </ul>
        );
      }

      const cleanHTML = trimmed
        .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-[#1a1a1a]">$1</strong>')
        .replace(/\*(.*?)\*/g, '<em class="font-serif italic text-[1.06em]">$1</em>');

      const applyDropCap = !firstParagraphRendered;
      firstParagraphRendered = true;

      return (
        <p
          key={index}
          className={`mb-5 text-[15px] sm:text-[16.5px] leading-[1.85] text-[#2b2621] font-sans ${
            applyDropCap
              ? 'first-letter:font-serif first-letter:text-[3.4rem] first-letter:leading-[0.82] first-letter:float-left first-letter:mr-3.5 first-letter:pt-1.5 first-letter:text-[#1a1a1a]'
              : ''
          }`}
          dangerouslySetInnerHTML={{ __html: cleanHTML }}
        />
      );
    });
  };

  const otherArticles = blogs
    .filter((b) => b.status === 'Active' && b.id !== matchedBlog.id)
    .slice(0, 3);

  const safeTags = Array.isArray(matchedBlog.tags) ? matchedBlog.tags : [];

  return (
    <div className="bg-[#fdfcfb] text-[#1a1a1a] min-h-screen selection:bg-[#b58d59] selection:text-white">
      {/* Subtle Top Reading Progress Line */}
      <div className="sticky top-0 z-30 h-[2px] w-full bg-[#efeae1]">
        <div
          className="h-full bg-[#b58d59] transition-[width] duration-150"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      {/* Top Breadcrumb & Utility Bar */}
      <div className="border-b border-[#e8e2d9] bg-[#faf7f2]">
        <div className="max-w-[1140px] mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToJournal}
            className="inline-flex items-center gap-2 text-[11px] font-sans font-semibold uppercase tracking-[0.2em] text-[#5f584f] hover:text-[#1a1a1a] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Journal</span>
          </button>

          <div className="flex items-center gap-5">
            {matchedBlog.status !== 'Active' && (
              <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.22em] text-[#9c7643]">
                Draft Preview
              </span>
            )}
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 text-[10px] font-sans font-semibold uppercase tracking-[0.2em] text-[#5f584f] hover:text-[#1a1a1a] transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#9c7643]" />
                  <span className="text-[#9c7643]">Link Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Article Canvas */}
      <article className="pt-12 md:pt-16 pb-16">
        {/* Centered Editorial Header */}
        <header className="max-w-3xl mx-auto px-6 text-center space-y-6">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] font-sans font-semibold uppercase tracking-[0.28em] text-[#9c7643]">
            <span>{matchedBlog.category || 'Editorial'}</span>
            {matchedBlog.publishedAt && (
              <>
                <span className="text-[#cfc5b4]">·</span>
                <span className="text-[#78716c] font-normal">{matchedBlog.publishedAt}</span>
              </>
            )}
            <span className="text-[#cfc5b4]">·</span>
            <span className="text-[#78716c] font-normal">
              {matchedBlog.readTime || '5 min read'}
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-[52px] font-normal text-[#1a1a1a] leading-[1.12] tracking-tight text-balance">
            {matchedBlog.title}
          </h1>

          {matchedBlog.excerpt && (
            <p className="font-serif italic text-lg sm:text-[22px] text-[#575047] leading-[1.55] max-w-2xl mx-auto">
              {matchedBlog.excerpt}
            </p>
          )}

          {/* Byline & Topic Metadata */}
          <div className="pt-4 pb-2 border-y border-[#e8e2d9] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-sans text-[#6b655e]">
            <div>
              <span className="text-[#8c7e6a]">Words by </span>
              <span className="text-[#1a1a1a] font-medium">
                {matchedBlog.author || 'Atelier Editorial'}
              </span>
            </div>

            {safeTags.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-[#8a8073]">
                {safeTags.map((tag, idx) => (
                  <span key={idx}>#{tag}</span>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* Framed Hero Cover Image */}
        <figure className="max-w-[1040px] mx-auto px-6 mt-10 md:mt-12">
          <div className="aspect-[16/9] max-h-[560px] w-full bg-[#ede8df] overflow-hidden border border-[#e8e2d9]">
            <JournalImage
              src={matchedBlog.image}
              alt={matchedBlog.title}
              className="w-full h-full object-cover"
            />
          </div>
          <figcaption className="mt-3 text-center sm:text-left font-serif italic text-xs text-[#78716c]">
            Fig. 01 — {matchedBlog.title}
          </figcaption>
        </figure>

        {/* Optimal Reading Column */}
        <div className="max-w-[680px] mx-auto px-6 mt-12 md:mt-14 text-left">
          {renderArticleContent(matchedBlog.content)}

          {/* Colophon End Mark */}
          <div className="mt-14 pt-8 border-t border-[#e8e2d9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs font-sans text-[#78716c]">
              <span className="font-serif italic text-base text-[#b58d59] mr-2">◆</span>
              Published in <span className="text-[#1a1a1a] font-medium">{matchedBlog.category || 'Atelier Journal'}</span>
            </div>

            <button
              type="button"
              onClick={onBackToJournal}
              className="inline-flex items-center gap-2 text-[11px] font-sans font-semibold uppercase tracking-[0.2em] text-[#1a1a1a] hover:text-[#9c7643] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Journal Stories</span>
            </button>
          </div>
        </div>
      </article>

      {/* Continue Reading Band */}
      {otherArticles.length > 0 && (
        <section className="bg-[#f7f4ef] border-t border-[#e8e2d9] py-16">
          <div className="max-w-[1140px] mx-auto px-6 space-y-10">
            <div className="flex items-baseline justify-between border-b border-[#e2d9cb] pb-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1a1a1a]">
                Continue <span className="font-editorial-italic">Reading</span>
              </h2>
              <button
                type="button"
                onClick={onBackToJournal}
                className="text-[10px] font-sans font-semibold uppercase tracking-[0.22em] text-[#6b655e] hover:text-[#1a1a1a] transition-colors cursor-pointer"
              >
                View Archive
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
              {otherArticles.map((blog) => (
                <article
                  key={blog.id}
                  onClick={() => onSelectBlog(blog.slug)}
                  className="group cursor-pointer flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="aspect-[4/3] bg-[#ede8df] overflow-hidden border border-[#e2d9cb]">
                      <JournalImage
                        src={blog.image}
                        alt={blog.title}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-sans uppercase tracking-[0.2em] text-[#9c7643]">
                      <span className="font-semibold">{blog.category || 'Editorial'}</span>
                      {blog.publishedAt && (
                        <>
                          <span className="text-[#cfc5b4]">·</span>
                          <span className="text-[#78716c]">{blog.publishedAt}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-serif text-xl font-normal text-[#1a1a1a] group-hover:text-[#9c7643] transition-colors leading-snug line-clamp-2">
                      {blog.title}
                    </h3>
                    {blog.excerpt && (
                      <p className="text-xs text-[#6b655e] line-clamp-2 leading-relaxed font-sans">
                        {blog.excerpt}
                      </p>
                    )}
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-[10px] font-sans font-semibold uppercase tracking-[0.2em] text-[#1a1a1a] group-hover:text-[#9c7643] transition-colors pt-1">
                    <span>Read Story</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

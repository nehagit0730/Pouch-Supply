import React, { useState, useEffect, useRef } from 'react';
import { Collection, Product } from '../types';
import {
  ArrowLeft, Search, Plus, X, Image as ImageIcon, Save, Check, Globe,
  FolderHeart, Trash2, ArrowUpDown, ChevronDown, Cloud, ExternalLink, Copy,
  AlertCircle, CheckCircle2, Bold, Italic, Underline, Strikethrough, Pilcrow,
  Code, Link2, Video, List, ListOrdered
} from 'lucide-react';
import ImageUploadInput from './ImageUploadInput';
import { getActiveCurrency, formatPrice } from '../utils/currency';

interface CollectionEditorProps {
  collection: Collection | null;
  allProducts: Product[];
  onSave: (updatedCollection: Collection) => void;
  onCancel: () => void;
  onDelete?: (id: string) => void;
}

export default function CollectionEditor({
  collection,
  allProducts,
  onSave,
  onCancel,
  onDelete
}: CollectionEditorProps) {
  const activeCurrency = getActiveCurrency();
  const titleInputRef = useRef<HTMLInputElement>(null);

  // Collection states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'Manual' | 'Smart'>('Manual');
  const [image, setImage] = useState('');
  const [productIds, setProductIds] = useState<string[]>([]);
  const [productConditions, setProductConditions] = useState('');

  // Rich text editor state
  const [descTab, setDescTab] = useState<'write' | 'preview'>('write');
  const [inlineEmbedType, setInlineEmbedType] = useState<'link' | 'image' | 'video' | null>(null);
  const [inlineEmbedUrl, setInlineEmbedUrl] = useState('');
  const [inlineEmbedLabel, setInlineEmbedLabel] = useState('');

  // SEO fields state
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [ogImage, setOgImage] = useState('');
  const [seoPreviewMode, setSeoPreviewMode] = useState<'Google' | 'Social'>('Google');
  const [showSeoFields, setShowSeoFields] = useState(false);

  // Sorting & filtering inside collection
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<string>('Best selling');

  // Product Picker modal state
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerActiveIds, setPickerActiveIds] = useState<string[]>([]);

  // Feedbacks & modals
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [migratingCld, setMigratingCld] = useState(false);

  const triggerToast = (message: string, toastType: 'success' | 'error' = 'success') => {
    setToast({ message, type: toastType });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    if (collection) {
      setTitle(collection.title || '');
      setDescription(collection.description || '');
      setType(collection.type === 'Smart' || (collection.type as string) === 'Automated' ? 'Smart' : 'Manual');
      setImage(collection.image && collection.image !== '/placeholder.png' ? collection.image : '');
      setProductIds(collection.productIds || []);
      setProductConditions(collection.productConditions || '');
      setCustomSlug(collection.slug || collection.id || '');
      setSeoTitle(collection.seoTitle || collection.title || '');
      setSeoDescription(collection.seoDescription || (collection.description || '').replace(/<[^>]*>/g, '').slice(0, 155));
      setOgImage(collection.ogImage || (collection.image !== '/placeholder.png' ? collection.image : '') || '');
    } else {
      setTitle('');
      setDescription('');
      setType('Manual');
      setImage('');
      setProductIds([]);
      setProductConditions('');
      setCustomSlug('');
      setSeoTitle('');
      setSeoDescription('');
      setOgImage('');
    }
    setFormError(null);
  }, [collection]);

  const slugify = (text: string) => {
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-');
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);
    if (formError) setFormError(null);
    if (!collection) {
      setCustomSlug(slugify(val));
    }
    if (!seoTitle || seoTitle === title) {
      setSeoTitle(val);
    }
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setDescription(val);
    if (!seoDescription || seoDescription === description.replace(/<[^>]*>/g, '').slice(0, 155)) {
      setSeoDescription(val.replace(/<[^>]*>/g, '').slice(0, 155));
    }
  };

  const insertHtmlAtCursor = (snippet: string) => {
    const textarea = document.getElementById('col-editor-desc') as HTMLTextAreaElement | null;
    if (!textarea) {
      setDescription(prev => prev + snippet);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const newText = text.substring(0, start) + snippet + text.substring(end);
    setDescription(newText);

    if (!seoDescription || seoDescription === description.replace(/<[^>]*>/g, '').slice(0, 155)) {
      setSeoDescription(newText.replace(/<[^>]*>/g, '').slice(0, 155));
    }

    setTimeout(() => {
      textarea.focus();
      const cursorPos = start + snippet.length;
      textarea.setSelectionRange(cursorPos, cursorPos);
    }, 30);
  };

  const applyFormatting = (
    style: 'bold' | 'italic' | 'underline' | 'strikethrough' | 'paragraph' | 'code' | 'ul' | 'ol' | 'link' | 'image' | 'video'
  ) => {
    if (style === 'link' || style === 'image' || style === 'video') {
      setInlineEmbedType(prev => (prev === style ? null : style));
      setInlineEmbedUrl('');
      setInlineEmbedLabel('');
      return;
    }

    const textarea = document.getElementById('col-editor-desc') as HTMLTextAreaElement | null;
    const selectedText = textarea ? textarea.value.substring(textarea.selectionStart, textarea.selectionEnd) : '';

    let replacement = '';
    switch (style) {
      case 'bold':
        replacement = `<strong>${selectedText || 'bold text'}</strong>`;
        break;
      case 'italic':
        replacement = `<em>${selectedText || 'italic text'}</em>`;
        break;
      case 'underline':
        replacement = `<u>${selectedText || 'underlined text'}</u>`;
        break;
      case 'strikethrough':
        replacement = `<s>${selectedText || 'strikethrough text'}</s>`;
        break;
      case 'paragraph':
        replacement = `<p>${selectedText || 'Paragraph text'}</p>`;
        break;
      case 'code':
        replacement = `<code>${selectedText || 'detail'}</code>`;
        break;
      case 'ul':
        replacement = `<ul>\n  <li>${selectedText || 'Curated item'}</li>\n</ul>`;
        break;
      case 'ol':
        replacement = `<ol>\n  <li>${selectedText || 'First note'}</li>\n</ol>`;
        break;
      default:
        return;
    }

    insertHtmlAtCursor(replacement);
  };

  const handleConfirmInlineEmbed = (e: React.FormEvent) => {
    e.preventDefault();
    const url = inlineEmbedUrl.trim();
    if (!url || !inlineEmbedType) return;

    let snippet = '';
    if (inlineEmbedType === 'link') {
      const label = inlineEmbedLabel.trim() || url;
      snippet = `<a href="${url}" target="_blank" rel="noopener noreferrer" class="underline font-medium">${label}</a>`;
    } else if (inlineEmbedType === 'image') {
      const alt = inlineEmbedLabel.trim() || 'Collection detail';
      snippet = `<div class="my-4"><img src="${url}" alt="${alt}" class="rounded-lg border border-slate-200 max-h-72 object-contain" /></div>`;
    } else if (inlineEmbedType === 'video') {
      snippet = `<div class="aspect-video w-full max-w-lg bg-slate-900 rounded-lg overflow-hidden my-4"><iframe src="${url}" class="w-full h-full" frameborder="0" allowfullscreen></iframe></div>`;
    }

    insertHtmlAtCursor(snippet);
    setInlineEmbedType(null);
    setInlineEmbedUrl('');
    setInlineEmbedLabel('');
  };

  const handleMigrateToCloudinary = async (targetUrl: string) => {
    if (!targetUrl || targetUrl.includes('res.cloudinary.com')) return;
    setMigratingCld(true);
    try {
      const res = await fetch('/api/cloudinary/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl, folder: 'collections' })
      });
      const data = await res.json();
      if (res.ok && data.secure_url) {
        setImage(data.secure_url);
        triggerToast('Uploaded cover image to Cloudinary CDN');
      } else {
        throw new Error(data.error || 'Failed to upload to Cloudinary');
      }
    } catch (err: any) {
      triggerToast('Cloudinary upload failed: ' + err.message, 'error');
    } finally {
      setMigratingCld(false);
    }
  };

  const handleOpenPicker = () => {
    setPickerActiveIds([...productIds]);
    setPickerSearch('');
    setShowProductPicker(true);
  };

  const handleConfirmPicker = () => {
    setProductIds([...pickerActiveIds]);
    setShowProductPicker(false);
    triggerToast('Linked products updated');
  };

  const handleToggleProductIdInPicker = (id: string) => {
    setPickerActiveIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const handleRemoveProduct = (pId: string) => {
    setProductIds(prev => prev.filter(id => id !== pId));
    triggerToast('Removed product from collection');
  };

  const assignedProducts = allProducts.filter(p => productIds.includes(p.id));
  const filteredAssignedProducts = assignedProducts.filter(p => {
    const q = searchQuery.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      (p.vendor || '').toLowerCase().includes(q) ||
      (p.sku || '').toLowerCase().includes(q)
    );
  });

  const sortedAndFilteredProducts = (() => {
    const list = [...filteredAssignedProducts];
    if (sortBy === 'Title A-Z') return list.sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === 'Title Z-A') return list.sort((a, b) => b.title.localeCompare(a.title));
    if (sortBy === 'Price Low-High') return list.sort((a, b) => a.price - b.price);
    if (sortBy === 'Price High-Low') return list.sort((a, b) => b.price - a.price);
    return list;
  })();

  const handleSaveSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter a collection title before saving.');
      titleInputRef.current?.focus();
      titleInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const finalSlug = customSlug.trim() ? slugify(customSlug) : slugify(title);
    const saved: Collection = {
      id: collection?.id || finalSlug || `collection-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      type: type,
      image: image || '/placeholder.png',
      productIds: productIds,
      productConditions: productConditions || undefined,
      slug: finalSlug,
      seoTitle: seoTitle.trim() || undefined,
      seoDescription: seoDescription.trim() || undefined,
      ogImage: ogImage.trim() || undefined,
      createdAt: collection?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSave(saved);
  };

  const plainDescription = description.replace(/<[^>]*>/g, '').trim();
  const descWordCount = plainDescription ? plainDescription.split(/\s+/).filter(Boolean).length : 0;

  return (
    <div className="space-y-6 font-sans text-slate-900 pb-16">
      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[120] rounded-lg border px-4 py-2.5 shadow-lg flex items-center gap-2 text-xs font-medium ${
            toast.type === 'error'
              ? 'bg-rose-950 text-rose-100 border-rose-800'
              : 'bg-slate-900 text-white border-slate-700'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Editorial Header Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2.5 text-xs text-slate-500">
            <button
              type="button"
              onClick={onCancel}
              className="group inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Collections</span>
            </button>
            <span aria-hidden="true">/</span>
            <span>{collection ? 'Edit Curation' : 'New Curation'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-slate-700 tabular-nums">
              {type} · {collection?.id === 'all' ? allProducts.length : productIds.length} products
            </span>
          </div>

          <h1 className="font-serif text-2xl sm:text-[28px] font-semibold text-slate-900 tracking-tight leading-tight truncate">
            {title.trim() || 'Untitled Curation'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onDelete && collection && collection.id !== 'all' && (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="py-2 px-3.5 border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 font-semibold text-xs rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          )}

          {collection && (
            <a
              href={`/collections/${encodeURIComponent(collection.slug || collection.id)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 px-3.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
              <span>View Live</span>
            </a>
          )}

          <button
            type="button"
            onClick={onCancel}
            className="py-2 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => handleSaveSubmit()}
            className="py-2 px-5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Collection</span>
          </button>
        </div>
      </div>

      {/* Inline Validation Alert */}
      {formError && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 text-xs font-medium text-rose-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
            <span>{formError}</span>
          </div>
          <button type="button" onClick={() => setFormError(null)} className="text-rose-500 hover:text-rose-800 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Two-Column Editorial Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (8 cols) */}
        <div className="lg:col-span-8 space-y-6 text-left">
          {/* Card 1: Curation Identity & Narrative */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="pb-3 border-b border-slate-100">
              <h2 className="font-serif text-lg font-semibold text-slate-900">Curation Identity & Narrative</h2>
              <p className="text-xs text-slate-500 mt-0.5">Define the collection headline and editorial story presented on the storefront banner.</p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="col-editor-title" className="block text-xs font-semibold text-slate-700">
                Collection Title
              </label>
              <input
                ref={titleInputRef}
                id="col-editor-title"
                type="text"
                placeholder="e.g. Autumn / Winter Tailored Capsules"
                required
                value={title}
                onChange={handleTitleChange}
                className="w-full font-serif text-lg font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition-all"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="col-editor-desc" className="block text-xs font-semibold text-slate-700">
                  Editorial Description
                </label>

                <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200/70">
                  <button
                    type="button"
                    onClick={() => setDescTab('write')}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                      descTab === 'write' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Write
                  </button>
                  <button
                    type="button"
                    onClick={() => setDescTab('preview')}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                      descTab === 'preview' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Preview
                  </button>
                </div>
              </div>

              {descTab === 'write' ? (
                <div className="border border-slate-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-slate-900/10 focus-within:border-slate-400 transition-all bg-white">
                  <div className="bg-slate-50/80 border-b border-slate-200 px-3 py-2 flex flex-wrap items-center gap-1 select-none text-slate-600">
                    <button
                      type="button"
                      onClick={() => applyFormatting('paragraph')}
                      className="p-1.5 hover:bg-slate-200/70 rounded-md cursor-pointer"
                      title="Paragraph"
                    >
                      <Pilcrow className="h-3.5 w-3.5" />
                    </button>
                    <div className="h-4 w-px bg-slate-200 mx-1" />
                    <button type="button" onClick={() => applyFormatting('bold')} className="p-1.5 hover:bg-slate-200/70 rounded-md cursor-pointer" title="Bold">
                      <Bold className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => applyFormatting('italic')} className="p-1.5 hover:bg-slate-200/70 rounded-md cursor-pointer" title="Italic">
                      <Italic className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => applyFormatting('underline')} className="p-1.5 hover:bg-slate-200/70 rounded-md cursor-pointer" title="Underline">
                      <Underline className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => applyFormatting('strikethrough')} className="p-1.5 hover:bg-slate-200/70 rounded-md cursor-pointer" title="Strikethrough">
                      <Strikethrough className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => applyFormatting('code')} className="p-1.5 hover:bg-slate-200/70 rounded-md cursor-pointer" title="Code">
                      <Code className="h-3.5 w-3.5" />
                    </button>
                    <div className="h-4 w-px bg-slate-200 mx-1" />
                    <button type="button" onClick={() => applyFormatting('ul')} className="p-1.5 hover:bg-slate-200/70 rounded-md cursor-pointer" title="Bullet list">
                      <List className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => applyFormatting('ol')} className="p-1.5 hover:bg-slate-200/70 rounded-md cursor-pointer" title="Numbered list">
                      <ListOrdered className="h-3.5 w-3.5" />
                    </button>
                    <div className="h-4 w-px bg-slate-200 mx-1" />
                    <button
                      type="button"
                      onClick={() => applyFormatting('link')}
                      className={`px-2 py-1 rounded-md cursor-pointer inline-flex items-center gap-1 text-[11px] font-medium ${
                        inlineEmbedType === 'link' ? 'bg-slate-900 text-white' : 'hover:bg-slate-200/70'
                      }`}
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      <span>Link</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => applyFormatting('image')}
                      className={`px-2 py-1 rounded-md cursor-pointer inline-flex items-center gap-1 text-[11px] font-medium ${
                        inlineEmbedType === 'image' ? 'bg-slate-900 text-white' : 'hover:bg-slate-200/70'
                      }`}
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      <span>Image</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => applyFormatting('video')}
                      className={`px-2 py-1 rounded-md cursor-pointer inline-flex items-center gap-1 text-[11px] font-medium ${
                        inlineEmbedType === 'video' ? 'bg-slate-900 text-white' : 'hover:bg-slate-200/70'
                      }`}
                    >
                      <Video className="h-3.5 w-3.5" />
                      <span>Video</span>
                    </button>
                  </div>

                  {inlineEmbedType && (
                    <form onSubmit={handleConfirmInlineEmbed} className="bg-slate-50 border-b border-slate-200 px-3.5 py-2.5 flex flex-wrap items-center gap-2">
                      <input
                        type="url"
                        required
                        value={inlineEmbedUrl}
                        onChange={(e) => setInlineEmbedUrl(e.target.value)}
                        placeholder={
                          inlineEmbedType === 'link'
                            ? 'https://example.com'
                            : inlineEmbedType === 'image'
                            ? 'Paste image URL...'
                            : 'Paste YouTube embed URL...'
                        }
                        className="flex-1 min-w-[180px] text-xs px-2.5 py-1.5 border border-slate-200 rounded-md bg-white focus:outline-none"
                      />
                      {inlineEmbedType !== 'video' && (
                        <input
                          type="text"
                          value={inlineEmbedLabel}
                          onChange={(e) => setInlineEmbedLabel(e.target.value)}
                          placeholder={inlineEmbedType === 'link' ? 'Link text (optional)' : 'Alt text (optional)'}
                          className="w-40 text-xs px-2.5 py-1.5 border border-slate-200 rounded-md bg-white focus:outline-none"
                        />
                      )}
                      <button type="submit" className="px-3 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-md cursor-pointer">
                        Insert
                      </button>
                      <button type="button" onClick={() => setInlineEmbedType(null)} className="px-2 py-1.5 text-xs text-slate-500 hover:text-slate-800 cursor-pointer">
                        Cancel
                      </button>
                    </form>
                  )}

                  <textarea
                    id="col-editor-desc"
                    placeholder="Introduce this seasonal edit, material story, and curated styling notes..."
                    value={description}
                    onChange={handleDescriptionChange}
                    className="w-full text-[13.5px] px-4 py-3.5 bg-white focus:outline-none h-40 resize-y leading-relaxed text-slate-800"
                  />

                  <div className="px-4 py-2 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                    <span>Supports rich HTML formatting</span>
                    <span>{descWordCount} words · {description.length} characters</span>
                  </div>
                </div>
              ) : (
                <div className="border border-slate-200 rounded-lg bg-slate-50/50 p-5 min-h-[12rem]">
                  {description.trim() ? (
                    <div
                      className="text-sm text-slate-700 leading-relaxed space-y-3 prose prose-slate max-w-none break-words"
                      dangerouslySetInnerHTML={{ __html: description }}
                    />
                  ) : (
                    <p className="font-editorial italic text-base text-slate-400">
                      Nothing written yet — switch to Write to author a collection introduction.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Card 2: Linked Products */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 className="font-serif text-lg font-semibold text-slate-900">Curated Pieces</h2>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {productIds.length} {productIds.length === 1 ? 'product' : 'products'} linked to this collection
                </p>
              </div>

              <button
                type="button"
                onClick={handleOpenPicker}
                className="bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 font-semibold text-xs rounded-lg inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Browse Products</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Filter linked pieces by title, vendor, or SKU..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs pl-9 pr-14 py-2 rounded-lg border border-slate-200 bg-slate-50/70 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="relative shrink-0">
                <ArrowUpDown className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="pl-8 pr-8 py-2 text-xs font-medium border border-slate-200 bg-slate-50/70 rounded-lg focus:outline-none cursor-pointer appearance-none"
                >
                  <option value="Best selling">Best selling</option>
                  <option value="Title A-Z">Title: A-Z</option>
                  <option value="Title Z-A">Title: Z-A</option>
                  <option value="Price Low-High">Price: Low-High</option>
                  <option value="Price High-Low">Price: High-Low</option>
                </select>
                <ChevronDown className="h-3.5 w-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {sortedAndFilteredProducts.length > 0 ? (
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] text-slate-500 font-semibold">
                        <th className="py-2.5 px-4 w-10 text-center">#</th>
                        <th className="py-2.5 px-3">Product</th>
                        <th className="py-2.5 px-3">Brand</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Price</th>
                        <th className="py-2.5 px-4 text-right">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sortedAndFilteredProducts.map((p, pIdx) => (
                        <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 text-center font-mono text-[11px] text-slate-400 tabular-nums">
                            {pIdx + 1}
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-3 min-w-[200px]">
                              <div className="h-10 w-10 border border-slate-200 rounded-lg overflow-hidden bg-slate-100 shrink-0 flex items-center justify-center">
                                {p.image ? (
                                  <img src={p.image} className="h-full w-full object-cover" alt={p.title} referrerPolicy="no-referrer" />
                                ) : (
                                  <ImageIcon className="h-4 w-4 text-slate-400" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <span className="font-serif text-[13px] font-semibold text-slate-900 block truncate max-w-xs">
                                  {p.title}
                                </span>
                                <span className="text-[10.5px] text-slate-400 font-mono">
                                  {p.sku || p.id}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-slate-600 whitespace-nowrap">{p.vendor || 'Atelier'}</td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span className={`font-medium ${p.status === 'Active' ? 'text-emerald-700' : 'text-slate-500'}`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                            {formatPrice(p.price, activeCurrency.code)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleRemoveProduct(p.id)}
                              className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
                              title="Remove from collection"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="py-10 border border-dashed border-slate-200 rounded-xl bg-slate-50/40 text-center space-y-2.5 px-6">
                <FolderHeart className="h-6 w-6 text-slate-400 mx-auto" />
                <div className="space-y-1 max-w-sm mx-auto">
                  <p className="font-serif text-sm font-semibold text-slate-800">No Products Linked Yet</p>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Browse your catalog to assign garments and accessories to this collection.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenPicker}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2 px-4 rounded-lg cursor-pointer transition-colors"
                >
                  Select Products
                </button>
              </div>
            )}
          </div>

          {/* Card 3: Search & Social Preview */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-slate-500" />
                <div>
                  <h2 className="font-serif text-lg font-semibold text-slate-900">Search & Social Preview</h2>
                  <p className="text-xs text-slate-500">Customize search engine listing text and Open Graph share image.</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200/70">
                  {(['Google', 'Social'] as const).map(mode => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSeoPreviewMode(mode)}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                        seoPreviewMode === mode ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowSeoFields(!showSeoFields)}
                  className="text-xs font-semibold text-slate-700 hover:text-slate-900 underline underline-offset-4 cursor-pointer ml-1"
                >
                  {showSeoFields ? 'Hide fields' : 'Edit SEO'}
                </button>
              </div>
            </div>

            {seoPreviewMode === 'Google' ? (
              <div className="bg-slate-50/70 border border-slate-200 p-4 rounded-xl space-y-1 max-w-2xl">
                <span className="text-slate-500 font-mono text-[11px] block truncate">
                  {window.location.origin}/collections/{customSlug || slugify(title || 'untitled')}
                </span>
                <span className="text-[#1a0dab] font-serif text-base block font-semibold leading-snug">
                  {seoTitle || title || 'Untitled Curation'}
                </span>
                <p className="text-slate-600 text-xs leading-relaxed line-clamp-2">
                  {seoDescription || plainDescription || 'Explore curated luxury garments, architectural tailoring, and seasonal atelier capsules.'}
                </p>
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl overflow-hidden max-w-md bg-white">
                <div className="aspect-[1.91/1] bg-slate-100 overflow-hidden flex items-center justify-center">
                  {(ogImage || image) ? (
                    <img src={ogImage || image} className="w-full h-full object-cover" alt="Social preview" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="text-center text-slate-400 p-6 space-y-1.5">
                      <ImageIcon className="h-7 w-7 mx-auto" />
                      <p className="text-xs">No Open Graph image selected</p>
                    </div>
                  )}
                </div>
                <div className="p-3.5 bg-slate-50/60 border-t border-slate-100 space-y-1">
                  <span className="text-[11px] font-mono text-slate-400 block truncate">
                    /collections/{customSlug || slugify(title || 'untitled')}
                  </span>
                  <h4 className="font-serif text-sm font-semibold text-slate-900 line-clamp-1">
                    {seoTitle || title || 'Untitled Curation'}
                  </h4>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {seoDescription || plainDescription || 'Explore curated luxury garments and seasonal atelier capsules.'}
                  </p>
                </div>
              </div>
            )}

            {showSeoFields && (
              <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <label htmlFor="seo-field-title" className="font-medium text-slate-700">Search Meta Title</label>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums">{seoTitle.length}/75</span>
                    </div>
                    <input
                      id="seo-field-title"
                      type="text"
                      maxLength={75}
                      value={seoTitle}
                      onChange={(e) => setSeoTitle(e.target.value)}
                      placeholder="Collection SEO title..."
                      className="w-full text-xs px-3.5 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <label htmlFor="seo-field-desc" className="font-medium text-slate-700">Meta Description</label>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums">{seoDescription.length}/320</span>
                    </div>
                    <textarea
                      id="seo-field-desc"
                      value={seoDescription}
                      onChange={(e) => setSeoDescription(e.target.value)}
                      maxLength={320}
                      placeholder="Concise summary for search engines..."
                      className="w-full text-xs px-3.5 py-2 border border-slate-200 rounded-lg h-24 focus:outline-none focus:border-slate-400 resize-y"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="seo-field-slug" className="block text-xs font-medium text-slate-700">
                      URL Handle
                    </label>
                    <div className="flex items-center rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                      <span className="px-3 py-2 text-slate-500 border-r border-slate-200 font-mono text-xs select-none">/collections/</span>
                      <input
                        id="seo-field-slug"
                        type="text"
                        value={customSlug}
                        onChange={(e) => setCustomSlug(slugify(e.target.value))}
                        placeholder="collection-slug"
                        className="w-full px-3 py-2 bg-white text-xs font-mono focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 p-3.5 bg-slate-50/70 border border-slate-200 rounded-xl">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-medium text-slate-700">Social Share Image</label>
                      <button
                        type="button"
                        onClick={() => {
                          if (image) {
                            setOgImage(image);
                            triggerToast('Synced social image with collection cover');
                          } else {
                            triggerToast('Set a collection cover image first', 'error');
                          }
                        }}
                        className="text-[11px] font-semibold text-slate-700 hover:text-slate-900 underline cursor-pointer"
                      >
                        Use cover image
                      </button>
                    </div>
                    <ImageUploadInput
                      label="OG Image (1200x630)"
                      value={ogImage}
                      onChange={(url) => {
                        setOgImage(url);
                        triggerToast('Updated social image');
                      }}
                      placeholder="Paste social image URL or upload..."
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDEBAR (4 cols) */}
        <div className="lg:col-span-4 space-y-6 text-left">
          {/* Live Collection Banner Preview */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-semibold text-slate-900">Storefront Banner</h3>
              <span className="text-[11px] text-slate-400">Live Preview</span>
            </div>

            <div className="aspect-16/10 rounded-xl overflow-hidden bg-slate-900 relative border border-slate-200">
              {image ? (
                <img
                  src={image}
                  alt={title || 'Collection banner'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-4 flex flex-col justify-end text-white">
                <span className="font-editorial italic text-sm text-[#dec196]">
                  {type} Collection · {collection?.id === 'all' ? allProducts.length : productIds.length} Pieces
                </span>
                <h4 className="font-serif text-lg font-semibold leading-snug line-clamp-1 mt-0.5">
                  {title.trim() || 'Untitled Curation'}
                </h4>
              </div>
            </div>
          </div>

          {/* Collection Cover Image */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-serif text-base font-semibold text-slate-900">Cover Media</h3>
              {image && (
                <button
                  type="button"
                  onClick={() => {
                    setImage('');
                    triggerToast('Cleared cover image');
                  }}
                  className="text-xs font-medium text-rose-600 hover:text-rose-700 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <ImageUploadInput
              label="Featured Visual"
              value={image}
              onChange={(res) => {
                setImage(res);
                triggerToast(res.includes('res.cloudinary.com') ? 'Uploaded to Cloudinary CDN' : 'Cover visual updated');
              }}
              placeholder="Paste cover image URL or upload..."
            />

            {image && (
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-medium">Storage</span>
                  <span className="font-semibold text-slate-700">
                    {image.includes('res.cloudinary.com')
                      ? 'Cloudinary CDN'
                      : image.startsWith('/api/images/')
                      ? 'Database Stored'
                      : 'External URL'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-md border border-slate-200 text-[11px] font-mono">
                  <span className="truncate flex-1 text-slate-600" title={image}>{image}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(image);
                      triggerToast('Copied image URL');
                    }}
                    className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-900 cursor-pointer shrink-0"
                    title="Copy URL"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <a
                    href={image}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-900 shrink-0"
                    title="Open image in new tab"
                  >
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {!image.includes('res.cloudinary.com') && (
                  <button
                    type="button"
                    disabled={migratingCld}
                    onClick={() => handleMigrateToCloudinary(image)}
                    className="w-full py-1.5 px-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-md font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Cloud className="w-3.5 h-3.5 text-slate-500" />
                    <span>{migratingCld ? 'Uploading to CDN...' : 'Move to Cloudinary CDN'}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Curation Type */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
            <h3 className="font-serif text-base font-semibold text-slate-900 pb-2 border-b border-slate-100">
              Curation Type
            </h3>

            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/70">
              <button
                type="button"
                onClick={() => setType('Manual')}
                className={`text-xs font-semibold py-1.5 rounded-md transition-colors cursor-pointer ${
                  type === 'Manual' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Manual
              </button>
              <button
                type="button"
                onClick={() => setType('Smart')}
                className={`text-xs font-semibold py-1.5 rounded-md transition-colors cursor-pointer ${
                  type === 'Smart' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Smart Rules
              </button>
            </div>

            {type === 'Smart' ? (
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600">Rule Condition</label>
                <input
                  type="text"
                  placeholder="e.g. tags CONTAINS winter"
                  value={productConditions}
                  onChange={(e) => setProductConditions(e.target.value)}
                  className="w-full text-xs font-mono px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-slate-400"
                />
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Automatically matches matching catalog tags and vendor rules.
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-500 leading-relaxed">
                Manually add or remove pieces using Browse Products in the curated list.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Footer Save Bar */}
      <div className="pt-5 border-t border-slate-200 flex justify-end items-center gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="py-2.5 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() => handleSaveSubmit()}
          className="py-2.5 px-6 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5"
        >
          <Save className="h-3.5 w-3.5" />
          <span>Save Collection</span>
        </button>
      </div>

      {/* PRODUCT PICKER MODAL */}
      {showProductPicker && (
        <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <div>
                <h3 className="font-serif text-base font-semibold text-slate-900">
                  Select Catalog Pieces
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Choose products to include in {title.trim() || 'this collection'}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowProductPicker(false)}
                className="p-1.5 hover:bg-slate-200/70 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 border-b border-slate-200 flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search by title, brand, category, or SKU..."
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  className="w-full text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-200 bg-white placeholder-slate-400 focus:outline-none focus:border-slate-400"
                />
              </div>

              <span className="text-xs font-mono font-semibold text-slate-700 tabular-nums shrink-0">
                {pickerActiveIds.length} selected
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2 max-h-[45vh] bg-slate-50/40">
              {allProducts.filter(p => {
                const s = pickerSearch.toLowerCase();
                return (
                  p.title.toLowerCase().includes(s) ||
                  (p.vendor || '').toLowerCase().includes(s) ||
                  (p.sku && p.sku.toLowerCase().includes(s)) ||
                  (p.category || '').toLowerCase().includes(s)
                );
              }).length > 0 ? (
                allProducts.filter(p => {
                  const s = pickerSearch.toLowerCase();
                  return (
                    p.title.toLowerCase().includes(s) ||
                    (p.vendor || '').toLowerCase().includes(s) ||
                    (p.sku && p.sku.toLowerCase().includes(s)) ||
                    (p.category || '').toLowerCase().includes(s)
                  );
                }).map(prod => {
                  const isChecked = pickerActiveIds.includes(prod.id);
                  return (
                    <div
                      key={prod.id}
                      onClick={() => handleToggleProductIdInPicker(prod.id)}
                      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer select-none transition-colors ${
                        isChecked
                          ? 'bg-slate-900/5 border-slate-400'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`h-4.5 w-4.5 rounded border flex items-center justify-center shrink-0 ${
                          isChecked ? 'bg-slate-900 border-slate-900 text-white' : 'border-slate-300 bg-white'
                        }`}>
                          {isChecked && <Check className="h-3 w-3 stroke-[2.5px]" />}
                        </div>

                        <div className="h-10 w-10 shrink-0 border border-slate-200 rounded-lg overflow-hidden bg-slate-100">
                          {prod.image ? (
                            <img src={prod.image} className="h-full w-full object-cover" alt={prod.title} referrerPolicy="no-referrer" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                              <ImageIcon className="h-4 w-4" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="font-serif text-sm font-semibold text-slate-900 truncate">{prod.title}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                            {prod.vendor || 'Atelier'} · {prod.inventory ?? 0} in stock
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 pl-3">
                        <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                          {formatPrice(prod.price, activeCurrency.code)}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-12 border border-dashed border-slate-200 rounded-xl bg-white text-center p-6 space-y-1.5 text-slate-400">
                  <p className="font-serif text-sm font-semibold text-slate-800">No Matching Products</p>
                  <p className="text-xs text-slate-500">Try a different search keyword.</p>
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-between items-center">
              <button
                type="button"
                onClick={() => setPickerActiveIds([])}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 underline cursor-pointer"
              >
                Clear selection
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowProductPicker(false)}
                  className="py-2 px-4 text-slate-700 hover:bg-slate-100 border border-slate-200 bg-white font-semibold text-xs rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPicker}
                  className="py-2 px-5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg cursor-pointer"
                >
                  Apply Selection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteConfirm && collection && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[10000]">
          <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-sm w-full shadow-2xl space-y-4 text-left">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-serif text-base font-semibold text-slate-900">Delete Collection</h3>
                <p className="text-xs text-slate-500">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Remove <strong className="text-slate-900">"{title || 'this collection'}"</strong> permanently?
            </p>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  if (onDelete) onDelete(collection.id);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { Product, Collection, ProductVariant, VariantDetail } from '../types';
import {
  ArrowLeft, Plus, X, Image as ImageIcon, Save, Check, Globe,
  SlidersHorizontal, Trash2, GripVertical, ChevronDown, Eye,
  AlertCircle, Info, Link2, Video, Code, Bold, Italic,
  Underline, Strikethrough, Pilcrow, Star, Package, CheckCircle2,
  ExternalLink
} from 'lucide-react';
import ImageUploadInput from './ImageUploadInput';
import { getActiveCurrency, formatPrice } from '../utils/currency';

interface ProductEditorProps {
  product: Product | null;
  allCollections: Collection[];
  onSave: (updatedProduct: Product, selectedCollectionIds: string[]) => void;
  onCancel: () => void;
  onDelete?: (id: string) => void;
}

export default function ProductEditor({
  product,
  allCollections,
  onSave,
  onCancel,
  onDelete
}: ProductEditorProps) {
  const activeCurrency = getActiveCurrency();
  const titleInputRef = useRef<HTMLInputElement>(null);

  // Product state fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [compareAtPrice, setCompareAtPrice] = useState(0);
  const [inventory, setInventory] = useState(0);
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [category, setCategory] = useState('');
  const [vendor, setVendor] = useState('');
  const [status, setStatus] = useState<'Active' | 'Draft' | 'Archived' | 'Unlisted'>('Active');
  const [weight, setWeight] = useState(0);
  const [weightUnit, setWeightUnit] = useState<'g' | 'kg' | 'oz' | 'lb'>('g');
  const [isPhysicalProduct, setIsPhysicalProduct] = useState(true);
  const [inventoryTracked, setInventoryTracked] = useState(true);
  const [flavour, setFlavour] = useState('Natural');
  const [countryOfOrigin, setCountryOfOrigin] = useState('IN');

  // Tags & Collections State
  const [tags, setTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [selectedColIds, setSelectedColIds] = useState<string[]>([]);

  // Media gallery state
  const [mediaList, setMediaList] = useState<string[]>([]);
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [showMediaInputPanel, setShowMediaInputPanel] = useState(false);

  // Description editor UI state
  const [descTab, setDescTab] = useState<'write' | 'preview'>('write');
  const [inlineEmbedType, setInlineEmbedType] = useState<'link' | 'image' | 'video' | null>(null);
  const [inlineEmbedUrl, setInlineEmbedUrl] = useState('');
  const [inlineEmbedLabel, setInlineEmbedLabel] = useState('');

  // Variants state
  const [variantsList, setVariantsList] = useState<ProductVariant[]>([]);
  const [concreteVariantsList, setConcreteVariantsList] = useState<VariantDetail[]>([]);
  const [newOptionValTemp, setNewOptionValTemp] = useState<Record<string, string>>({});

  // SEO fields state
  const [showSeoFields, setShowSeoFields] = useState(false);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [seoPreviewMode, setSeoPreviewMode] = useState<'Google' | 'Social'>('Google');

  // Interactive UI feedbacks
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showUnsavedConfirm, setShowUnsavedConfirm] = useState(false);

  const baseVendors = ['Atelier Studio', 'Jade Tailor', 'Nordic Atelier', 'European Workshop', 'Heritage Atelier', 'Florence Atelier'];
  const baseCategories = ['Outerwear', 'Knitwear', 'Tops & Shirts', 'Tailoring & Trousers', 'Dresses & Silhouettes', 'Accessories'];

  const vendorOptions = Array.from(new Set([...baseVendors, ...(vendor ? [vendor] : [])]));
  const categoryOptions = Array.from(new Set([...baseCategories, ...(category ? [category] : [])]));

  const generateCombinations = (options: ProductVariant[]): string[] => {
    if (!options || options.length === 0) return [];
    const validOptions = options.filter(o => o.name.trim() !== '' && o.values && o.values.length > 0);
    if (validOptions.length === 0) return [];

    const combine = (index: number, current: string[]): string[][] => {
      if (index === validOptions.length) return [current];
      const results: string[][] = [];
      const option = validOptions[index];
      for (const value of option.values) {
        results.push(...combine(index + 1, [...current, value]));
      }
      return results;
    };

    return combine(0, []).map(c => c.join(' / '));
  };

  useEffect(() => {
    if (product) {
      setTitle(product.title || '');
      setDescription(product.description || '');
      setPrice(product.price || 0);
      setCompareAtPrice(product.compareAtPrice || 0);
      setInventory(product.inventory || 0);
      setSku(product.sku || '');
      setBarcode(product.barcode || '');
      setCategory(product.category || 'Outerwear');
      setVendor(product.vendor || 'Atelier Studio');
      setStatus(product.status || 'Active');
      setWeight(product.weight || 0);
      setWeightUnit(product.weightUnit || 'g');
      setTags(product.tags || []);
      setMediaList(product.media || (product.image ? [product.image] : []));
      setVariantsList(product.variants || []);
      setConcreteVariantsList(product.concreteVariants || []);
      setCustomSlug(product.slug || product.id || '');
      setFlavour(product.flavour || 'Natural');
      setSeoTitle(product.seoTitle || product.title || '');
      setSeoDescription(product.seoDescription || (product.description || '').replace(/<[^>]*>/g, '').slice(0, 155));

      const currentMemberships = allCollections
        .filter(c => c.productIds && c.productIds.includes(product.id))
        .map(c => c.id);
      setSelectedColIds(currentMemberships);
    } else {
      setTitle('');
      setDescription('');
      setPrice(0);
      setCompareAtPrice(0);
      setInventory(25);
      setSku(`JT-${100000 + Math.floor(Math.random() * 900000)}`);
      setBarcode('');
      setCategory('Outerwear');
      setVendor('Jade Tailor');
      setStatus('Active');
      setWeight(450);
      setWeightUnit('g');
      setTags(['bespoke', 'atelier-edition']);
      setMediaList([]);
      setVariantsList([]);
      setConcreteVariantsList([]);
      setCustomSlug('');
      setFlavour('Natural');
      setSeoTitle('');
      setSeoDescription('');
      setSelectedColIds(allCollections[0]?.id ? [allCollections[0].id] : []);
    }
    setFormError(null);
  }, [product, allCollections]);

  useEffect(() => {
    const combos = generateCombinations(variantsList);
    if (combos.length === 0) {
      setConcreteVariantsList(prev => prev.length === 0 ? prev : []);
      return;
    }

    setConcreteVariantsList(prev => {
      const prevNames = prev.map(v => v.name);
      const isIdentical = combos.length === prevNames.length && combos.every((c, i) => c === prevNames[i]);
      if (isIdentical) return prev;

      const existingMap = new Map(prev.map(v => [v.name, v]));
      const productMap = new Map((product?.concreteVariants || []).map(v => [v.name, v]));

      return combos.map(comboName => {
        const existing = existingMap.get(comboName) || productMap.get(comboName);
        if (existing) return existing;

        const baseSku = sku || 'JT';
        const cleanCombo = comboName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        return {
          id: `${baseSku}-${cleanCombo}`.toUpperCase(),
          name: comboName,
          price: price || 0,
          inventory: 10,
          description: '',
          images: [],
          flavour: flavour || 'Natural'
        };
      });
    });
  }, [variantsList]);

  useEffect(() => {
    if (concreteVariantsList.length > 0) {
      const sum = concreteVariantsList.reduce((acc, curr) => acc + (curr.inventory || 0), 0);
      setInventory(sum);
    }
  }, [concreteVariantsList]);

  const handleUpdateConcreteVariant = (index: number, updatedFields: Partial<VariantDetail>) => {
    setConcreteVariantsList(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], ...updatedFields };
      return copy;
    });
  };

  const slugify = (text: string) => {
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-');
  };

  const notify = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);
    if (formError) setFormError(null);
    if (!product) {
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
    const textarea = document.getElementById('prod-edit-desc') as HTMLTextAreaElement | null;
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

  const applyFormatting = (style: 'bold' | 'italic' | 'underline' | 'strikethrough' | 'paragraph' | 'code' | 'link' | 'image' | 'video') => {
    if (style === 'link' || style === 'image' || style === 'video') {
      setInlineEmbedType(prev => (prev === style ? null : style));
      setInlineEmbedUrl('');
      setInlineEmbedLabel('');
      return;
    }

    const textarea = document.getElementById('prod-edit-desc') as HTMLTextAreaElement | null;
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
      const alt = inlineEmbedLabel.trim() || 'Product detail';
      snippet = `<div class="my-4"><img src="${url}" alt="${alt}" class="rounded-lg border border-slate-200 max-h-72 object-contain" /></div>`;
    } else if (inlineEmbedType === 'video') {
      snippet = `<div class="aspect-video w-full max-w-lg bg-slate-900 rounded-lg overflow-hidden my-4"><iframe src="${url}" class="w-full h-full" frameborder="0" allowfullscreen></iframe></div>`;
    }

    insertHtmlAtCursor(snippet);
    setInlineEmbedType(null);
    setInlineEmbedUrl('');
    setInlineEmbedLabel('');
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTagInput.trim()) {
      e.preventDefault();
      const cleaned = newTagInput.trim().toLowerCase();
      if (!tags.includes(cleaned)) {
        setTags([...tags, cleaned]);
      }
      setNewTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleToggleCollection = (colId: string) => {
    if (selectedColIds.includes(colId)) {
      setSelectedColIds(selectedColIds.filter(id => id !== colId));
    } else {
      setSelectedColIds([...selectedColIds, colId]);
    }
  };

  const handleAddMediaUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMediaUrl.trim()) {
      setMediaList([...mediaList, newMediaUrl.trim()]);
      setNewMediaUrl('');
      setShowMediaInputPanel(false);
      notify('Media item added to gallery');
    }
  };

  const handleRemoveMediaItem = (index: number) => {
    const updated = [...mediaList];
    updated.splice(index, 1);
    setMediaList(updated);
    notify('Media item removed');
  };

  const handleSetAsCover = (index: number) => {
    if (index === 0 || index >= mediaList.length) return;
    const item = mediaList[index];
    const remaining = mediaList.filter((_, i) => i !== index);
    setMediaList([item, ...remaining]);
    notify('Updated primary cover image');
  };

  const handleAddVariantOption = () => {
    const newOpt: ProductVariant = {
      id: `opt-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      name: '',
      values: []
    };
    setVariantsList([...variantsList, newOpt]);
  };

  const handleUpdateVariantOptionName = (vId: string, name: string) => {
    setVariantsList(variantsList.map(v => v.id === vId ? { ...v, name } : v));
  };

  const handleRemoveVariantOption = (vId: string) => {
    setVariantsList(variantsList.filter(v => v.id !== vId));
  };

  const handleAddOptionValue = (vId: string) => {
    const textVal = (newOptionValTemp[vId] || '').trim();
    if (!textVal) return;

    setVariantsList(variantsList.map(v => {
      if (v.id === vId && !v.values.includes(textVal)) {
        return { ...v, values: [...v.values, textVal] };
      }
      return v;
    }));

    setNewOptionValTemp(prev => ({ ...prev, [vId]: '' }));
  };

  const handleRemoveOptionValue = (vId: string, valueToRemove: string) => {
    setVariantsList(variantsList.map(v => {
      if (v.id === vId) {
        return { ...v, values: v.values.filter(x => x !== valueToRemove) };
      }
      return v;
    }));
  };

  const hasUnsavedChanges = () => {
    if (product) {
      const initColIds = allCollections
        .filter(c => c.productIds && c.productIds.includes(product.id))
        .map(c => c.id);

      const collectionsChanged = JSON.stringify([...selectedColIds].sort()) !== JSON.stringify([...initColIds].sort());
      const tagsChanged = JSON.stringify([...tags].sort()) !== JSON.stringify([...(product.tags || [])].sort());
      const mediaChanged = JSON.stringify(mediaList) !== JSON.stringify(product.media || (product.image ? [product.image] : []));
      const variantsChanged = JSON.stringify(variantsList) !== JSON.stringify(product.variants || []);
      const concreteChanged = JSON.stringify(concreteVariantsList) !== JSON.stringify(product.concreteVariants || []);

      return (
        title !== (product.title || '') ||
        description !== (product.description || '') ||
        price !== (product.price || 0) ||
        compareAtPrice !== (product.compareAtPrice || 0) ||
        inventory !== (product.inventory || 0) ||
        sku !== (product.sku || '') ||
        barcode !== (product.barcode || '') ||
        category !== (product.category || 'Outerwear') ||
        vendor !== (product.vendor || 'Atelier Studio') ||
        status !== (product.status || 'Active') ||
        weight !== (product.weight || 0) ||
        weightUnit !== (product.weightUnit || 'g') ||
        collectionsChanged ||
        tagsChanged ||
        mediaChanged ||
        variantsChanged ||
        concreteChanged
      );
    }

    return Boolean(
      title.trim() ||
      description.trim() ||
      price > 0 ||
      compareAtPrice > 0 ||
      mediaList.length > 0 ||
      variantsList.length > 0
    );
  };

  const handleBackOrDiscard = () => {
    if (hasUnsavedChanges()) {
      setShowUnsavedConfirm(true);
    } else {
      onCancel();
    }
  };

  const executeFormSubmit = () => {
    if (!title.trim()) {
      setFormError('Please enter a product title before saving.');
      titleInputRef.current?.focus();
      titleInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const finalSlug = customSlug.trim() ? slugify(customSlug) : slugify(title);
    const finalParentImage = mediaList[0] || '';

    const calculatedInventory = concreteVariantsList.length > 0
      ? concreteVariantsList.reduce((sum, v) => sum + (v.inventory || 0), 0)
      : (inventoryTracked ? Math.max(0, inventory) : 9999);

    const cleanProduct: Product = {
      id: product?.id || finalSlug || `product-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      price: Math.max(0, price),
      compareAtPrice: Math.max(0, compareAtPrice),
      inventory: calculatedInventory,
      sku: sku.trim(),
      barcode: barcode.trim() || undefined,
      category: category.trim(),
      vendor: vendor.trim(),
      status: status,
      image: finalParentImage,
      weight: Math.max(0, weight),
      weightUnit: weightUnit,
      tags: tags,
      media: mediaList,
      variants: variantsList.filter(v => v.name.trim() !== ''),
      concreteVariants: concreteVariantsList,
      slug: finalSlug,
      seoTitle: seoTitle.trim() || title.trim(),
      seoDescription: seoDescription.trim() || description.replace(/<[^>]*>/g, '').trim().slice(0, 155),
      createdAt: product?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      flavour: flavour,
      strength: (title.match(/(\d+(?:\.\d+)?)\s*mg/i) ? title.match(/(\d+(?:\.\d+)?)\s*mg/i)![1] + 'mg' : '') || product?.strength || ''
    };

    onSave(cleanProduct, selectedColIds);
  };

  const discountPct = compareAtPrice > price && compareAtPrice > 0
    ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
    : 0;
  const descWordCount = description
    ? description.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div className="space-y-6 font-sans text-slate-900 pb-16">
      {/* Subtle Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[120] bg-slate-900 text-white rounded-lg border border-slate-700 px-4 py-2.5 shadow-lg flex items-center gap-2 text-xs font-medium"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Editorial Header Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2.5 text-xs text-slate-500">
            <button
              type="button"
              onClick={handleBackOrDiscard}
              className="group inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Products</span>
            </button>
            <span aria-hidden="true">/</span>
            <span>{product ? 'Edit Piece' : 'New Catalog Piece'}</span>
            <span aria-hidden="true">·</span>
            <span className={`font-semibold ${
              status === 'Active' ? 'text-emerald-700' : status === 'Draft' ? 'text-amber-700' : 'text-slate-500'
            }`}>
              {status}
            </span>
          </div>

          <h1 className="font-serif text-2xl sm:text-[28px] font-semibold text-slate-900 tracking-tight leading-tight truncate">
            {title.trim() || 'Untitled Atelier Piece'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onDelete && product && (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="py-2 px-3.5 border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 font-semibold text-xs rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          )}

          {product && (
            <a
              href={`/products/${encodeURIComponent(product.slug || product.id)}`}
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
            onClick={handleBackOrDiscard}
            className="py-2 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Discard
          </button>

          <button
            type="button"
            onClick={executeFormSubmit}
            className="py-2 px-5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Product</span>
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
          <button
            type="button"
            onClick={() => setFormError(null)}
            className="text-rose-500 hover:text-rose-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Two-Column Editorial Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (8 cols) */}
        <div className="lg:col-span-8 space-y-6 text-left">
          {/* Card 1: Piece Identity & Story */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="pb-3 border-b border-slate-100">
              <h2 className="font-serif text-lg font-semibold text-slate-900">Piece Identity & Story</h2>
              <p className="text-xs text-slate-500 mt-0.5">Craft the display title and editorial description shown on the product page.</p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prod-edit-title" className="block text-xs font-semibold text-slate-700">
                Product Title
              </label>
              <input
                ref={titleInputRef}
                id="prod-edit-title"
                type="text"
                placeholder="e.g. Architectural Melton Wool Overcoat"
                required
                value={title}
                onChange={handleTitleChange}
                className="w-full font-serif text-lg font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition-all"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="prod-edit-desc" className="block text-xs font-semibold text-slate-700">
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
                      className="p-1.5 hover:bg-slate-200/70 rounded-md cursor-pointer inline-flex items-center gap-1 text-xs font-medium"
                      title="Paragraph block"
                    >
                      <Pilcrow className="h-3.5 w-3.5" />
                    </button>
                    <div className="h-4 w-px bg-slate-200 mx-1" />
                    <button
                      type="button"
                      onClick={() => applyFormatting('bold')}
                      className="p-1.5 hover:bg-slate-200/70 rounded-md cursor-pointer"
                      title="Bold"
                    >
                      <Bold className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => applyFormatting('italic')}
                      className="p-1.5 hover:bg-slate-200/70 rounded-md cursor-pointer"
                      title="Italic"
                    >
                      <Italic className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => applyFormatting('underline')}
                      className="p-1.5 hover:bg-slate-200/70 rounded-md cursor-pointer"
                      title="Underline"
                    >
                      <Underline className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => applyFormatting('strikethrough')}
                      className="p-1.5 hover:bg-slate-200/70 rounded-md cursor-pointer"
                      title="Strikethrough"
                    >
                      <Strikethrough className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => applyFormatting('code')}
                      className="p-1.5 hover:bg-slate-200/70 rounded-md cursor-pointer"
                      title="Inline code"
                    >
                      <Code className="h-3.5 w-3.5" />
                    </button>
                    <div className="h-4 w-px bg-slate-200 mx-1" />
                    <button
                      type="button"
                      onClick={() => applyFormatting('link')}
                      className={`px-2 py-1 rounded-md cursor-pointer inline-flex items-center gap-1 text-[11px] font-medium ${
                        inlineEmbedType === 'link' ? 'bg-slate-900 text-white' : 'hover:bg-slate-200/70'
                      }`}
                      title="Insert link"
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
                      title="Insert image"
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
                      title="Embed video"
                    >
                      <Video className="h-3.5 w-3.5" />
                      <span>Video</span>
                    </button>
                  </div>

                  {/* Inline Embed Bar (Replaces window.prompt) */}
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
                      <button
                        type="submit"
                        className="px-3 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-md cursor-pointer"
                      >
                        Insert
                      </button>
                      <button
                        type="button"
                        onClick={() => setInlineEmbedType(null)}
                        className="px-2 py-1.5 text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </form>
                  )}

                  <textarea
                    id="prod-edit-desc"
                    placeholder="Describe the garment silhouette, fabric composition, weave origin, tailoring finish, and care guidance..."
                    value={description}
                    onChange={handleDescriptionChange}
                    className="w-full text-[13.5px] px-4 py-3.5 bg-white focus:outline-none h-48 resize-y leading-relaxed text-slate-800"
                  />

                  <div className="px-4 py-2 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                    <span>Supports rich HTML formatting</span>
                    <span>{descWordCount} words · {description.length} characters</span>
                  </div>
                </div>
              ) : (
                <div className="border border-slate-200 rounded-lg bg-slate-50/50 p-5 min-h-[14rem]">
                  {description.trim() ? (
                    <div
                      className="text-sm text-slate-700 leading-relaxed space-y-3 prose prose-slate max-w-none break-words"
                      dangerouslySetInnerHTML={{ __html: description }}
                    />
                  ) : (
                    <p className="font-editorial italic text-base text-slate-400">
                      Nothing written yet — switch back to Write to compose your garment notes.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Card 2: Visual Gallery */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 className="font-serif text-lg font-semibold text-slate-900">Visual Gallery</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  The first image appears as the main storefront cover. Hover any photo to promote or remove it.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMediaInputPanel(!showMediaInputPanel)}
                className="text-xs font-semibold text-slate-700 hover:text-slate-900 underline underline-offset-4 cursor-pointer self-start sm:self-auto"
              >
                {showMediaInputPanel ? 'Close URL input' : 'Add via URL'}
              </button>
            </div>

            {showMediaInputPanel && (
              <form onSubmit={handleAddMediaUrlSubmit} className="bg-slate-50 border border-slate-200 p-3.5 rounded-lg flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  placeholder="https://..."
                  value={newMediaUrl}
                  onChange={(e) => setNewMediaUrl(e.target.value)}
                  className="flex-1 text-xs px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2 rounded-lg cursor-pointer shrink-0"
                >
                  Add Image
                </button>
              </form>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3.5">
              {mediaList.map((url, index) => (
                <div
                  key={`${url}-${index}`}
                  className={`group relative aspect-square border rounded-xl overflow-hidden bg-slate-100 transition-all ${
                    index === 0 ? 'border-slate-900 ring-2 ring-slate-900/10' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {url && url !== '/placeholder.png' ? (
                    <img
                      src={url}
                      className="h-full w-full object-cover"
                      alt={`${title || 'Product'} view ${index + 1}`}
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <ImageIcon className="h-6 w-6" />
                    </div>
                  )}

                  {index === 0 && (
                    <span className="absolute top-2 left-2 bg-slate-900/90 text-white text-[10px] font-semibold px-2 py-0.5 rounded-md">
                      Cover
                    </span>
                  )}

                  <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity duration-150">
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => handleSetAsCover(index)}
                        className="p-2 bg-white/15 hover:bg-white/25 text-white rounded-lg cursor-pointer"
                        title="Set as main cover"
                      >
                        <Star className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveMediaItem(index)}
                      className="p-2 bg-rose-600/80 hover:bg-rose-600 text-white rounded-lg cursor-pointer"
                      title="Remove media"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="aspect-square border border-dashed border-slate-300 rounded-xl hover:border-slate-500 transition-colors flex flex-col items-center justify-center p-2.5 text-center bg-slate-50/60">
                <ImageUploadInput
                  label="Add Photo"
                  value=""
                  onChange={(res) => {
                    if (res) {
                      setMediaList(prev => [...prev, res]);
                      notify('Image added to gallery');
                    }
                  }}
                  placeholder="Upload image"
                />
              </div>
            </div>
          </div>

          {/* Card 3: Pricing & Inventory */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 className="font-serif text-lg font-semibold text-slate-900">Pricing & Inventory</h2>
                <p className="text-xs text-slate-500 mt-0.5">Configure storefront pricing, SKU identifiers, and available stock.</p>
              </div>
              {discountPct > 0 && (
                <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                  {discountPct}% markdown active ({formatPrice(compareAtPrice - price, activeCurrency.code)} savings)
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Selling Price ({activeCurrency.code})
                </label>
                <div className="relative flex items-center border border-slate-200 rounded-lg focus-within:ring-2 focus-within:ring-slate-900/10 focus-within:border-slate-400 bg-white overflow-hidden">
                  <span className="pl-3.5 pr-1 text-slate-500 font-mono text-xs">{activeCurrency.symbol}</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={price || ''}
                    onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                    className="w-full text-sm font-mono font-semibold py-2.5 pr-3.5 bg-transparent focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Compare-at Price ({activeCurrency.code})
                </label>
                <div className="relative flex items-center border border-slate-200 rounded-lg focus-within:ring-2 focus-within:ring-slate-900/10 focus-within:border-slate-400 bg-white overflow-hidden">
                  <span className="pl-3.5 pr-1 text-slate-500 font-mono text-xs">{activeCurrency.symbol}</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={compareAtPrice || ''}
                    onChange={(e) => setCompareAtPrice(parseFloat(e.target.value) || 0)}
                    className="w-full text-sm font-mono font-semibold py-2.5 pr-3.5 bg-transparent focus:outline-none tabular-nums text-slate-600"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-800">Stock & Identifiers</span>
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={inventoryTracked}
                    onChange={(e) => setInventoryTracked(e.target.checked)}
                    className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4 cursor-pointer"
                  />
                  <span className="text-xs font-medium text-slate-600">Track inventory count</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-600">SKU Code</label>
                  <input
                    type="text"
                    placeholder="JT-100201"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full text-xs font-mono font-medium px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-600">Barcode (ISBN / GTIN)</label>
                  <input
                    type="text"
                    placeholder="Optional"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    className="w-full text-xs font-mono font-medium px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-600">
                    Available Stock {concreteVariantsList.length > 0 && <span className="text-emerald-700">(Sum of variants)</span>}
                  </label>
                  <input
                    type="number"
                    min="0"
                    disabled={!inventoryTracked || concreteVariantsList.length > 0}
                    placeholder="0"
                    value={inventoryTracked ? inventory : ''}
                    onChange={(e) => setInventory(parseInt(e.target.value) || 0)}
                    className="w-full text-xs font-mono font-semibold px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white disabled:bg-slate-50 disabled:text-slate-400 focus:outline-none focus:border-slate-400 tabular-nums"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Shipping & Physical Specs */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3 pb-3 border-b border-slate-100">
              <div>
                <h2 className="font-serif text-lg font-semibold text-slate-900">Shipping & Origin</h2>
                <p className="text-xs text-slate-500 mt-0.5">Parcel weight and atelier production origin for shipping rates.</p>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isPhysicalProduct}
                  onChange={(e) => setIsPhysicalProduct(e.target.checked)}
                  className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4 cursor-pointer"
                />
                <span className="text-xs font-medium text-slate-700">Physical shipped item</span>
              </label>
            </div>

            {isPhysicalProduct && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-600">Parcel Weight</label>
                  <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-slate-400 bg-white">
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder="450"
                      value={weight || ''}
                      onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                      className="w-full text-xs font-mono font-semibold px-3.5 py-2.5 bg-white focus:outline-none border-r border-slate-200 tabular-nums"
                    />
                    <select
                      value={weightUnit}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setWeightUnit(e.target.value as 'g' | 'kg' | 'oz' | 'lb')}
                      className="bg-slate-50 px-3 py-2 text-xs font-mono font-semibold text-slate-700 focus:outline-none cursor-pointer"
                    >
                      <option value="g">g</option>
                      <option value="kg">kg</option>
                      <option value="lb">lb</option>
                      <option value="oz">oz</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-600">Country of Origin</label>
                  <div className="relative">
                    <select
                      value={countryOfOrigin}
                      onChange={(e) => setCountryOfOrigin(e.target.value)}
                      className="w-full text-xs font-medium px-3.5 py-2.5 border border-slate-200 bg-white rounded-lg focus:outline-none focus:border-slate-400 cursor-pointer appearance-none"
                    >
                      <option value="IN">India (Domestic Atelier)</option>
                      <option value="GB">United Kingdom</option>
                      <option value="IT">Italy</option>
                      <option value="PT">Portugal</option>
                      <option value="FR">France</option>
                      <option value="SE">Sweden</option>
                    </select>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Card 5: Variants & Options Builder */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h2 className="font-serif text-lg font-semibold text-slate-900">
                  Variants & Sizing Options
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Define dimensions like Size, Color, or Fabric Finish to generate purchasable combinations.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddVariantOption}
                className="bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 font-semibold text-xs rounded-lg inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 self-start"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Option</span>
              </button>
            </div>

            {variantsList.length > 0 ? (
              <div className="space-y-4">
                {variantsList.map((variant, index) => {
                  const checkNameMissing = !variant.name.trim();
                  return (
                    <div
                      key={variant.id}
                      className={`p-4 rounded-xl border space-y-3.5 bg-slate-50/50 relative ${
                        checkNameMissing ? 'border-amber-300 bg-amber-50/30' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-slate-500">
                        <div className="flex items-center gap-2">
                          <GripVertical className="h-4 w-4 text-slate-400" />
                          <span className="text-xs font-semibold text-slate-700 tabular-nums">Option {index + 1}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveVariantOption(variant.id)}
                          className="p-1.5 rounded-md hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer transition-colors"
                          title="Remove option"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                        <div className="sm:col-span-4 space-y-1.5">
                          <label className="block text-xs font-medium text-slate-600">Option Name</label>
                          <input
                            type="text"
                            placeholder="e.g. Size, Color, Fit"
                            value={variant.name}
                            onChange={(e) => handleUpdateVariantOptionName(variant.id, e.target.value)}
                            className="w-full text-xs font-medium px-3 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-slate-400"
                          />
                          {checkNameMissing && (
                            <p className="text-[11px] text-amber-700 font-medium flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" /> Name required
                            </p>
                          )}
                        </div>

                        <div className="sm:col-span-8 space-y-1.5">
                          <label className="block text-xs font-medium text-slate-600">Option Values</label>
                          {variant.values.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pb-1">
                              {variant.values.map(val => (
                                <span
                                  key={val}
                                  className="inline-flex items-center gap-1.5 text-xs font-medium bg-white border border-slate-200 text-slate-800 px-2.5 py-1 rounded-md"
                                >
                                  <span>{val}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveOptionValue(variant.id, val)}
                                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              placeholder="Type value (e.g. Small, Ivory) and press Enter"
                              value={newOptionValTemp[variant.id] || ''}
                              onChange={(e) => setNewOptionValTemp(prev => ({ ...prev, [variant.id]: e.target.value }))}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddOptionValue(variant.id);
                                }
                              }}
                              className="text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-slate-400 flex-1"
                            />
                            <button
                              type="button"
                              onClick={() => handleAddOptionValue(variant.id)}
                              className="bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs px-3 py-2 rounded-lg cursor-pointer shrink-0"
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 border border-dashed border-slate-200 rounded-xl bg-slate-50/40 text-center space-y-1.5 px-4">
                <Info className="h-5 w-5 mx-auto text-slate-400" />
                <p className="text-xs font-semibold text-slate-800">Single-SKU Product</p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  No options defined yet. Add an option above if this piece comes in multiple sizes, colors, or fabrics.
                </p>
              </div>
            )}

            {/* Concrete Variants Matrix */}
            {variantsList.length > 0 && concreteVariantsList.length > 0 && (
              <div className="pt-4 border-t border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-slate-500" />
                    <h3 className="text-sm font-semibold text-slate-900">
                      Generated Combinations
                    </h3>
                  </div>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {concreteVariantsList.length} variants
                  </span>
                </div>

                <div className="space-y-3">
                  {concreteVariantsList.map((variant, vIdx) => (
                    <div key={variant.name} className="border border-slate-200 rounded-xl p-4 bg-slate-50/40 space-y-3.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
                        <span className="font-serif text-sm font-semibold text-slate-900">
                          {variant.name}
                        </span>
                        <div className="flex items-center gap-2">
                          <label className="text-[11px] font-medium text-slate-500 shrink-0">SKU / ID</label>
                          <input
                            type="text"
                            value={variant.id}
                            onChange={(e) => handleUpdateConcreteVariant(vIdx, { id: e.target.value })}
                            className="text-xs font-mono px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-slate-400 w-48"
                            placeholder="Variant SKU"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                        <div className="md:col-span-4 space-y-1.5">
                          <span className="block text-[11px] font-medium text-slate-600">Variant Photo</span>
                          <ImageUploadInput
                            label=""
                            value={variant.images?.[0] || ''}
                            onChange={(imgUrl) => handleUpdateConcreteVariant(vIdx, { images: imgUrl ? [imgUrl] : [] })}
                            placeholder="Upload variant image..."
                            hideUrlInput={true}
                          />
                        </div>

                        <div className="md:col-span-8 space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="block text-[11px] font-medium text-slate-600">
                                Price ({activeCurrency.symbol} {activeCurrency.code})
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                value={variant.price}
                                onChange={(e) => handleUpdateConcreteVariant(vIdx, { price: Math.max(0, parseFloat(e.target.value) || 0) })}
                                className="w-full text-xs font-mono font-semibold px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none tabular-nums"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-[11px] font-medium text-slate-600">Stock Quantity</label>
                              <input
                                type="number"
                                value={variant.inventory}
                                onChange={(e) => handleUpdateConcreteVariant(vIdx, { inventory: Math.max(0, parseInt(e.target.value) || 0) })}
                                className="w-full text-xs font-mono font-semibold px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none tabular-nums"
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="block text-[11px] font-medium text-slate-600">Variant Notes (optional)</label>
                            <input
                              type="text"
                              value={variant.description}
                              onChange={(e) => handleUpdateConcreteVariant(vIdx, { description: e.target.value })}
                              placeholder="Specific fit, dye lot, or fabric note..."
                              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Card 6: Search Engine & Social Listing Preview */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-slate-500" />
                <div>
                  <h2 className="font-serif text-lg font-semibold text-slate-900">Search & Social Preview</h2>
                  <p className="text-xs text-slate-500">How this piece appears in search results and shared links.</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200/70">
                  {(['Google', 'Social'] as const).map((mode) => (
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
                  {showSeoFields ? 'Hide SEO fields' : 'Edit SEO'}
                </button>
              </div>
            </div>

            {seoPreviewMode === 'Google' ? (
              <div className="bg-slate-50/70 border border-slate-200 p-4 rounded-xl space-y-1 max-w-2xl">
                <span className="text-slate-500 font-mono text-[11px] block truncate">
                  {window.location.origin}/products/{customSlug || slugify(title || 'untitled-piece')}
                </span>
                <span className="text-[#1a0dab] font-serif text-base block font-semibold leading-snug">
                  {seoTitle || title || 'Untitled Atelier Piece'}
                </span>
                <p className="text-slate-600 text-xs leading-relaxed line-clamp-2">
                  {seoDescription || description.replace(/<[^>]*>/g, '') || 'Crafted luxury garments and tailored wardrobe essentials made with architectural precision.'}
                </p>
                <span className="text-emerald-700 text-[11px] font-medium block pt-1 tabular-nums">
                  In stock · {formatPrice(price || 0, activeCurrency.code)} {activeCurrency.code}
                </span>
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl overflow-hidden max-w-md bg-white">
                <div className="aspect-16/9 bg-slate-100 overflow-hidden">
                  {mediaList[0] ? (
                    <img
                      src={mediaList[0]}
                      alt={seoTitle || title || 'Social share preview'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <ImageIcon className="h-7 w-7" />
                    </div>
                  )}
                </div>
                <div className="p-3.5 space-y-1 border-t border-slate-100 bg-slate-50/50">
                  <span className="text-[11px] text-slate-400 block truncate">{vendor || 'Jade Tailor'}</span>
                  <h4 className="font-serif text-sm font-semibold text-slate-900 line-clamp-1">
                    {seoTitle || title || 'Untitled Atelier Piece'}
                  </h4>
                  <p className="text-xs text-slate-500 line-clamp-2">
                    {seoDescription || description.replace(/<[^>]*>/g, '') || 'Explore tailored seasonal silhouettes.'}
                  </p>
                </div>
              </div>
            )}

            {showSeoFields && (
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="p-seo-title" className="block text-xs font-medium text-slate-600">
                    SEO Page Title ({seoTitle.length}/70)
                  </label>
                  <input
                    id="p-seo-title"
                    type="text"
                    maxLength={70}
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder="Enter search title..."
                    className="w-full text-xs px-3.5 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="p-seo-desc" className="block text-xs font-medium text-slate-600">
                    Meta Description ({seoDescription.length}/160)
                  </label>
                  <textarea
                    id="p-seo-desc"
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    maxLength={160}
                    placeholder="Concise summary for search engines..."
                    className="w-full text-xs px-3.5 py-2 border border-slate-200 rounded-lg h-20 focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="p-seo-slug" className="block text-xs font-medium text-slate-600">
                    URL Handle
                  </label>
                  <div className="flex items-center rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                    <span className="px-3 py-2 text-slate-500 border-r border-slate-200 text-xs font-mono">/products/</span>
                    <input
                      id="p-seo-slug"
                      type="text"
                      value={customSlug}
                      onChange={(e) => setCustomSlug(slugify(e.target.value))}
                      className="w-full px-3 py-2 bg-white text-xs font-mono focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDEBAR (4 cols) */}
        <div className="lg:col-span-4 space-y-6 text-left">
          {/* Live Storefront Card Preview */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-semibold text-slate-900">Storefront Card</h3>
              <span className="text-[11px] text-slate-400">Live Preview</span>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
              <div className="aspect-4/5 bg-slate-100 relative overflow-hidden">
                {mediaList[0] ? (
                  <img
                    src={mediaList[0]}
                    alt={title || 'Piece preview'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                    <Package className="h-7 w-7" />
                    <span className="text-[11px]">No cover photo</span>
                  </div>
                )}
              </div>
              <div className="p-4 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-editorial italic text-sm text-[#865f3a]">{vendor || 'Jade Tailor'}</span>
                  <span>{category || 'Catalog'}</span>
                </div>
                <h4 className="font-serif text-base font-semibold text-slate-900 leading-snug line-clamp-2">
                  {title.trim() || 'Untitled Atelier Piece'}
                </h4>
                <div className="flex items-baseline gap-2 pt-1 tabular-nums">
                  <span className="text-sm font-semibold text-slate-900">
                    {formatPrice(price || 0, activeCurrency.code)}
                  </span>
                  {compareAtPrice > price && (
                    <span className="text-xs text-slate-400 line-through">
                      {formatPrice(compareAtPrice, activeCurrency.code)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Publishing Status */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
            <h3 className="font-serif text-base font-semibold text-slate-900 pb-2 border-b border-slate-100">
              Visibility & Status
            </h3>

            <div className="grid grid-cols-2 gap-2">
              {([
                { id: 'Active', desc: 'Live in catalog' },
                { id: 'Draft', desc: 'Hidden draft' },
                { id: 'Unlisted', desc: 'Direct link only' },
                { id: 'Archived', desc: 'Retired piece' }
              ] as const).map((item) => {
                const isSelected = status === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStatus(item.id)}
                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <span className="text-xs font-semibold block">{item.id}</span>
                    <span className={`text-[11px] block mt-0.5 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                      {item.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Organization */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="font-serif text-base font-semibold text-slate-900 pb-2 border-b border-slate-100">
              Organization
            </h3>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-600">Brand / Atelier</label>
              <div className="relative">
                <select
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  className="w-full text-xs font-medium pl-3.5 pr-8 py-2.5 border border-slate-200 bg-white rounded-lg focus:outline-none focus:border-slate-400 cursor-pointer appearance-none"
                >
                  {vendorOptions.map(v => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-600">Category</label>
              <div className="relative">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full text-xs font-medium pl-3.5 pr-8 py-2.5 border border-slate-200 bg-white rounded-lg focus:outline-none focus:border-slate-400 cursor-pointer appearance-none"
                >
                  {categoryOptions.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-600">Collections</label>
              <div className="border border-slate-200 rounded-lg max-h-44 overflow-y-auto p-2 space-y-1 bg-slate-50/40">
                {allCollections.map(col => {
                  const isChecked = selectedColIds.includes(col.id);
                  return (
                    <label
                      key={col.id}
                      className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs cursor-pointer select-none transition-colors ${
                        isChecked ? 'bg-slate-900/5 text-slate-900 font-semibold' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleCollection(col.id)}
                        className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-3.5 w-3.5 cursor-pointer"
                      />
                      <span className="truncate">{col.title || col.id}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-600">Tags</label>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {tags.map(tag => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200 text-slate-700 px-2.5 py-1 rounded-md text-xs font-medium"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <input
                type="text"
                placeholder="Type tag & press Enter..."
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                className="w-full text-xs px-3 py-2 border border-slate-200 bg-white rounded-lg focus:outline-none focus:border-slate-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Save Bar */}
      <div className="pt-5 border-t border-slate-200 flex justify-end items-center gap-3">
        <button
          type="button"
          onClick={handleBackOrDiscard}
          className="py-2.5 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
        >
          Discard
        </button>

        <button
          type="button"
          onClick={executeFormSubmit}
          className="py-2.5 px-6 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5"
        >
          <Save className="h-3.5 w-3.5" />
          <span>Save Product</span>
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && product && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[10000]">
          <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-sm w-full shadow-2xl space-y-4 text-left">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-serif text-base font-semibold text-slate-900">Delete Product</h3>
                <p className="text-xs text-slate-500">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Remove <strong className="text-slate-900">"{title || 'this item'}"</strong> from your catalog permanently?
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
                  if (onDelete) onDelete(product.id);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unsaved Changes Confirmation Modal */}
      {showUnsavedConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[10000]">
          <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-md w-full shadow-2xl space-y-4 text-left">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-serif text-base font-semibold text-slate-900">Unsaved Changes</h3>
                <p className="text-xs text-slate-500">You have edited this piece without saving.</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Leaving now will discard your uncommitted changes to this product.
            </p>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowUnsavedConfirm(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowUnsavedConfirm(false);
                  onCancel();
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Discard Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

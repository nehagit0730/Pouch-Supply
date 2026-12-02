import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  CustomPage, PageSection, Product, Collection, BlogPost, LayoutSettings 
} from '../types';
import { 
  Eye, EyeOff, GripVertical, ChevronDown, ChevronRight, Plus, Trash2, 
  Copy, MoveUp, MoveDown, Monitor, Smartphone, Maximize2, Undo2, Redo2, 
  Save, X, Search, Check, Layers, Image as ImageIcon, Sparkles, User, 
  Columns, Award, MessageSquare, LayoutGrid, BookOpen, Calendar, ShoppingBag, 
  FolderHeart, PlaySquare, Video, FileText, Compass, Flame, HelpCircle, 
  ArrowLeft, MoreHorizontal, Sliders, ExternalLink, RefreshCw, ChevronLeft, 
  Link as LinkIcon, Palette, AlignLeft, AlignCenter, AlignRight, Tag,
  Globe, CheckCircle2, ChevronUp, Bell, Package, FileCode, CheckSquare,
  Phone, Play, Star, Heart, ArrowRight, MapPin, Clock, Mail
} from 'lucide-react';
import ImageUploadInput from './ImageUploadInput';
import { AVAILABLE_SECTION_TEMPLATES, getSectionIcon, getSectionLabel } from './AdminDashboard';
import { DEFAULT_PAGES } from '../initialData';
import { FaqAccordionSection, SectionCustomBlocks, DEFAULT_FAQ_ITEMS } from './SectionBlocksRenderer';

const DEFAULT_PILLARS_SEED = [
  { num: '01', title: 'Wardrobe Styling', desc: 'Tailored outfits built around your proportions, schedule, and daily effortless ease.' },
  { num: '02', title: 'Closet Cleanse', desc: 'Thoughtful editing and organization to reveal versatile combinations already in your wardrobe.' },
  { num: '03', title: 'Shopping Tour', desc: 'VIP private boutique sourcing with pre-pulled silhouettes and bespoke alterations.' },
];

const DEFAULT_PACKAGES_SEED = [
  {
    title: 'In-Home Styling',
    price: '$300',
    imageUrl: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=600&q=80',
    features: [
      { text: 'Complete closet audit & organization', included: true },
      { text: 'Color analysis & silhouette mapping', included: true },
      { text: 'Personalized digital lookbook', included: false },
    ],
    isFeatured: false,
    btnText: 'WORK WITH ME',
  },
  {
    title: 'Half Day Shopping',
    price: '$450',
    imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80',
    features: [
      { text: '4 hours private curated shopping tour', included: true },
      { text: 'Pre-selected garments ready in VIP suites', included: true },
      { text: 'Seasonal capsule wardrobe integration', included: false },
    ],
    isFeatured: true,
    btnText: 'WORK WITH ME',
  },
  {
    title: 'Full Day Shopping',
    price: '$600',
    imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80',
    features: [
      { text: 'Full 8 hours complete wardrobe overhaul', included: true },
      { text: 'Luxury boutique access & stylist discounts', included: true },
      { text: 'Comprehensive seasonal digital lookbook', included: true },
    ],
    isFeatured: false,
    btnText: 'WORK WITH ME',
  },
];

const DEFAULT_GALLERY_SEED = [
  { image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80', title: 'Architectural Tailoring & Cream Trench', category: 'Editorial Streetwear' },
  { image: 'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=800&q=80', title: 'Effortless Summer Linen Ensemble', category: 'Casual Resort' },
  { image: 'https://images.unsplash.com/photo-1516762689617-e1cffcef479d?auto=format&fit=crop&w=800&q=80', title: 'Bohemian Sunhat & Warm Earth Tones', category: 'Seasonal Lookbook' },
];

const DEFAULT_TRUST_BADGES_SEED = [
  { title: 'Bespoke Tailoring', description: 'Precision fit adjustments included on every atelier order.', icon: 'Award' },
  { title: 'Express Courier', description: 'Same-day dispatch on orders placed before 2:00 PM.', icon: 'Truck' },
  { title: 'Certified Textiles', description: 'Traceable European wool, silk, and organic cotton.', icon: 'ShieldCheck' },
  { title: '30-Day Exchanges', description: 'Complimentary courier collection for unworn pieces.', icon: 'RefreshCw' },
];

const DEFAULT_ICON_ITEMS_SEED = [
  { title: 'Private Styling', description: 'One-on-one consultations tailored to your silhouette.', icon: 'Sparkles' },
  { title: 'Traceable Fabrics', description: 'Finest Italian and Portuguese mills.', icon: 'Award' },
  { title: 'Worldwide Delivery', description: 'Tracked express shipping to your door.', icon: 'Globe' },
];

const DEFAULT_STEPS_SEED = [
  { stepNumber: '01', title: 'Book Consultation', description: 'Select in-person or virtual styling at your convenience.' },
  { stepNumber: '02', title: 'Curated Selection', description: 'Receive hand-picked pieces aligned with your palette.' },
  { stepNumber: '03', title: 'Final Tailoring', description: 'Perfect every hem and shoulder line with our atelier.' },
];

const CUSTOM_BLOCK_TYPES = [
  { type: 'text', label: 'Text Block', desc: 'Paragraph or editorial note' },
  { type: 'heading', label: 'Heading', desc: 'Subheading with eyebrow tag' },
  { type: 'button', label: 'Button CTA', desc: 'Action button with destination link' },
  { type: 'image', label: 'Image', desc: 'Framed photo with caption' },
  { type: 'faq', label: 'FAQ Item', desc: 'Collapsible question & answer' },
  { type: 'feature', label: 'Highlight Card', desc: 'Numbered editorial callout' },
  { type: 'divider', label: 'Divider', desc: 'Subtle hairline separator' },
] as const;

export interface ShopifyPageBuilderProps {
  page: CustomPage;
  allPages: CustomPage[];
  onSelectPage: (pageId: string) => void;
  onUpdatePage: (updatedPage: CustomPage) => void;
  onExit: () => void;
  products: Product[];
  collections: Collection[];
  blogs?: BlogPost[];
  layoutSettings?: LayoutSettings;
  onSave: () => void;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  onDirtyChange?: (dirty: boolean) => void;
  onPreviewLive?: () => void;
}

export default function ShopifyPageBuilder({
  page,
  allPages,
  onSelectPage,
  onUpdatePage,
  onExit,
  products,
  collections,
  blogs = [],
  layoutSettings,
  onSave,
  isSaving,
  hasUnsavedChanges,
  onDirtyChange,
  onPreviewLive
}: ShopifyPageBuilderProps) {
  // Device viewport preview state
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile' | 'fullscreen'>('desktop');
  
  // Selected section & block state
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(() => {
    return page.sections && page.sections.length > 0 ? page.sections[0].id : null;
  });

  // Keep selectedSectionId in sync when switching between different pages or section list updates
  useEffect(() => {
    if (page.sections && page.sections.length > 0) {
      if (!selectedSectionId || !page.sections.some(s => s.id === selectedSectionId)) {
        setSelectedSectionId(page.sections[0].id);
      }
    } else {
      setSelectedSectionId(null);
    }
  }, [page.id, page.sections]);

  // Guaranteed full 12-section sync for Homepage when editor opens
  useEffect(() => {
    if (page.isHomepage) {
      const defaultHome = DEFAULT_PAGES.find(p => p.isHomepage);
      if (defaultHome) {
        const liveTypes = [
          'Hero banner',
          'About Jade Tailor',
          'My Services',
          'Service Pillars',
          'Video banner',
          'Styling Packages',
          'Client Reviews',
          'My Portfolio',
          'Editorial Shop Banner',
          'News & Blog',
          'Make An Appointment',
          'Brand Logos'
        ];
        const isComplete = page.sections &&
          page.sections.length === 12 &&
          liveTypes.every(t => page.sections.some(s => s.type === t));
        if (!isComplete) {
          onUpdatePage({
            ...page,
            title: 'Home Page',
            slug: '',
            isHomepage: true,
            visibility: 'Visible',
            sections: JSON.parse(JSON.stringify(defaultHome.sections)),
            updatedAt: 'Just now'
          });
        }
      }
    }
  }, [page.id, page.isHomepage]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);

  // Expanded section blocks in left sidebar (sectionId -> boolean)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  // Top Page Selector dropdown open state & search query
  const [isPageDropdownOpen, setIsPageDropdownOpen] = useState(false);
  const [pageSearchQuery, setPageSearchQuery] = useState('');
  const pageDropdownRef = useRef<HTMLDivElement>(null);

  // Add Section dropdown popover open state & search
  const [isAddSectionOpen, setIsAddSectionOpen] = useState(false);
  const [addSectionQuery, setAddSectionQuery] = useState('');
  const addSectionDropdownRef = useRef<HTMLDivElement>(null);

  // Add Block inline popover state per sectionId
  const [openAddBlockForSectionId, setOpenAddBlockForSectionId] = useState<string | null>(null);

  // Free image stock modal
  const [showStockImageModal, setShowStockImageModal] = useState<string | null>(null);

  // Drag and drop state for reordering
  const [draggedSectionIndex, setDraggedSectionIndex] = useState<number | null>(null);
  const [dragOverSectionIndex, setDragOverSectionIndex] = useState<number | null>(null);

  // References for middle canvas scrolling and section element anchors
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Automatically scroll middle canvas to selected section when selected
  useEffect(() => {
    if (selectedSectionId && sectionRefs.current[selectedSectionId]) {
      sectionRefs.current[selectedSectionId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
      });
    }
  }, [selectedSectionId]);

  // Close dropdowns when clicking outside or pressing Escape
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (pageDropdownRef.current && !pageDropdownRef.current.contains(event.target as Node)) {
        setIsPageDropdownOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsPageDropdownOpen(false);
        setIsAddSectionOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Currently selected section object
  const selectedSection = useMemo(() => {
    return page.sections.find(s => s.id === selectedSectionId) || null;
  }, [page.sections, selectedSectionId]);

  // Section updating helper
  const updateSectionSettings = (sectionId: string, newSettings: Record<string, any>) => {
    const updatedSections = page.sections.map(s => {
      if (s.id === sectionId) {
        return {
          ...s,
          settings: {
            ...s.settings,
            ...newSettings
          }
        };
      }
      return s;
    });

    onUpdatePage({
      ...page,
      sections: updatedSections,
      updatedAt: 'Just now'
    });
    if (onDirtyChange) onDirtyChange(true);
  };

  // Section reordering
  const moveSection = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= page.sections.length || fromIndex === toIndex) return;
    const updatedSections = [...page.sections];
    const [moved] = updatedSections.splice(fromIndex, 1);
    updatedSections.splice(toIndex, 0, moved);

    onUpdatePage({
      ...page,
      sections: updatedSections,
      updatedAt: 'Just now'
    });
    if (onDirtyChange) onDirtyChange(true);
  };

  // Duplicate section
  const duplicateSection = (sectionId: string) => {
    const secIndex = page.sections.findIndex(s => s.id === sectionId);
    if (secIndex === -1) return;
    const sec = page.sections[secIndex];
    const newSec: PageSection = {
      ...JSON.parse(JSON.stringify(sec)),
      id: `sec-${Date.now()}`,
      settings: {
        ...sec.settings,
        title: sec.settings.title ? `${sec.settings.title} (Copy)` : undefined
      }
    };

    const updatedSections = [...page.sections];
    updatedSections.splice(secIndex + 1, 0, newSec);

    onUpdatePage({
      ...page,
      sections: updatedSections,
      updatedAt: 'Just now'
    });
    setSelectedSectionId(newSec.id);
    if (onDirtyChange) onDirtyChange(true);
  };

  // Remove section
  const removeSection = (sectionId: string) => {
    const updatedSections = page.sections.filter(s => s.id !== sectionId);
    onUpdatePage({
      ...page,
      sections: updatedSections,
      updatedAt: 'Just now'
    });
    if (selectedSectionId === sectionId) {
      setSelectedSectionId(updatedSections.length > 0 ? updatedSections[0].id : null);
    }
    if (onDirtyChange) onDirtyChange(true);
  };

  // Toggle visibility of section
  const toggleSectionVisibility = (sectionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const sec = page.sections.find(s => s.id === sectionId);
    if (!sec) return;
    const isHidden = sec.settings.hidden === true;
    updateSectionSettings(sectionId, { hidden: !isHidden });
  };

  // Structured & Custom Blocks helpers so "+ Add block" works genuinely across all sections
  type TreeBlockDescriptor = {
    id: string;
    label: string;
    badge: string;
    source: 'array' | 'blocks';
    arrayKey?: string;
    index: number;
    data: any;
  };

  const getSectionNativeArraySpec = (type: string): {
    arrayKey: string;
    prefix: string;
    nativeLabel: string;
    badge: string;
    fallback: any[];
    createNew: (count: number) => any;
    getLabel: (item: any, idx: number) => string;
  } | null => {
    switch (type) {
      case 'FAQs':
        return {
          arrayKey: 'faqItems',
          prefix: 'faq-',
          nativeLabel: 'FAQ Question & Answer',
          badge: 'Q',
          fallback: DEFAULT_FAQ_ITEMS,
          createNew: (count) => ({
            q: `New Question ${count + 1}`,
            a: 'Provide a clear, detailed answer for your clients here.',
          }),
          getLabel: (item, idx) => item?.q || item?.question || `Question ${idx + 1}`,
        };
      case 'Service Pillars':
      case 'Text column with image':
        return {
          arrayKey: 'pillars',
          prefix: 'pillar-',
          nativeLabel: 'Service Pillar',
          badge: 'P',
          fallback: DEFAULT_PILLARS_SEED,
          createNew: (count) => ({
            num: String(count + 1).padStart(2, '0'),
            title: `Service Pillar ${count + 1}`,
            desc: 'Describe the tailoring craft or styling service offered in this pillar.',
          }),
          getLabel: (item, idx) => item?.title || `Pillar ${idx + 1}`,
        };
      case 'Styling Packages':
        return {
          arrayKey: 'packages',
          prefix: 'pkg-',
          nativeLabel: 'Styling Package',
          badge: 'PK',
          fallback: DEFAULT_PACKAGES_SEED,
          createNew: (count) => ({
            title: `Custom Package ${count + 1}`,
            price: '$350',
            imageUrl: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=600&q=80',
            features: [
              { text: 'Personalized wardrobe consultation', included: true },
              { text: 'Curated lookbook & fittings', included: true },
            ],
            isFeatured: false,
            btnText: 'WORK WITH ME',
          }),
          getLabel: (item, idx) => item?.title || `Package ${idx + 1}`,
        };
      case 'My Portfolio':
      case 'Images gallery':
      case 'Marquee images':
        return {
          arrayKey: 'items',
          prefix: 'item-',
          nativeLabel: 'Gallery / Lookbook Item',
          badge: 'IMG',
          fallback: DEFAULT_GALLERY_SEED,
          createNew: (count) => ({
            image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80',
            title: `Editorial Look ${count + 1}`,
            category: 'Curated Lookbook',
          }),
          getLabel: (item, idx) => item?.title || `Look ${idx + 1}`,
        };
      case 'Trust badges':
        return {
          arrayKey: 'trustBadges',
          prefix: 'badge-',
          nativeLabel: 'Trust Badge',
          badge: 'TB',
          fallback: DEFAULT_TRUST_BADGES_SEED,
          createNew: (count) => ({
            title: `Store Guarantee ${count + 1}`,
            description: 'Highlighted atelier guarantee for your shoppers.',
            icon: 'Award',
          }),
          getLabel: (item, idx) => item?.title || `Badge ${idx + 1}`,
        };
      case 'Icon with text':
        return {
          arrayKey: 'iconItems',
          prefix: 'icon-',
          nativeLabel: 'Icon Feature Item',
          badge: 'IC',
          fallback: DEFAULT_ICON_ITEMS_SEED,
          createNew: (count) => ({
            title: `Feature Highlight ${count + 1}`,
            description: 'Concise supporting detail with visual icon.',
            icon: 'Sparkles',
          }),
          getLabel: (item, idx) => item?.title || `Feature ${idx + 1}`,
        };
      case 'How it works':
        return {
          arrayKey: 'howItWorksSteps',
          prefix: 'step-',
          nativeLabel: 'Workflow Step',
          badge: 'ST',
          fallback: DEFAULT_STEPS_SEED,
          createNew: (count) => ({
            stepNumber: String(count + 1).padStart(2, '0'),
            title: `Step ${count + 1}`,
            description: 'Describe this step in your styling or tailoring process.',
          }),
          getLabel: (item, idx) => item?.title || `Step ${idx + 1}`,
        };
      case 'Slideshow':
        return {
          arrayKey: 'slides',
          prefix: 'slide-',
          nativeLabel: 'Banner Slide',
          badge: 'SL',
          fallback: [],
          createNew: (count) => ({
            title: `Slide ${count + 1}`,
            subtitle: 'SEASONAL CAPSULE',
            description: 'Tailored silhouettes crafted for effortless elegance.',
            imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=80',
            buttonText: 'EXPLORE',
            buttonLink: '/collections/all',
          }),
          getLabel: (item, idx) => item?.title || `Slide ${idx + 1}`,
        };
      default:
        return null;
    }
  };

  const getSectionTreeBlocks = (sec: PageSection): TreeBlockDescriptor[] => {
    const spec = getSectionNativeArraySpec(sec.type);
    const results: TreeBlockDescriptor[] = [];

    if (spec) {
      const existing = sec.settings?.[spec.arrayKey];
      const arr = Array.isArray(existing) && existing.length > 0 ? existing : spec.fallback;
      arr.forEach((item: any, idx: number) => {
        results.push({
          id: `${spec.prefix}${idx}`,
          label: spec.getLabel(item, idx),
          badge: spec.badge,
          source: 'array',
          arrayKey: spec.arrayKey,
          index: idx,
          data: item,
        });
      });
    }

    const customBlocks = Array.isArray(sec.settings?.blocks) ? sec.settings.blocks : [];
    customBlocks.forEach((blk: any, idx: number) => {
      if (!blk) return;
      const badgeMap: Record<string, string> = {
        heading: 'H',
        text: 'T',
        button: 'CTA',
        buttons: 'CTA',
        image: 'IMG',
        faq: 'Q',
        feature: '★',
        divider: '—',
      };
      results.push({
        id: blk.id || `blk-${sec.id}-${idx}`,
        label: blk.question || blk.buttonText || blk.title || blk.text || blk.type || 'Block',
        badge: badgeMap[blk.type] || 'B',
        source: 'blocks',
        index: idx,
        data: blk,
      });
    });

    return results;
  };

  const createCustomBlockObject = (blockType: string) => {
    const id = `blk-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    switch (blockType) {
      case 'heading':
        return { id, type: 'heading', subtitle: 'ATELIER NOTE', title: 'New Section Heading' };
      case 'button':
        return { id, type: 'button', buttonText: 'EXPLORE COLLECTION', buttonLink: '/collections/all' };
      case 'image':
        return {
          id,
          type: 'image',
          title: 'Editorial Atelier Visual',
          imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=80',
        };
      case 'faq':
        return {
          id,
          type: 'faq',
          question: 'New Frequently Asked Question?',
          answer: 'Provide a clear, detailed answer for your clients here.',
        };
      case 'feature':
        return {
          id,
          type: 'feature',
          badge: '01',
          title: 'Signature Craftsmanship',
          text: 'Every garment undergoes multi-point atelier inspection and tailored finishing.',
        };
      case 'divider':
        return { id, type: 'divider', title: 'Hairline Divider' };
      default:
        return {
          id,
          type: 'text',
          title: 'Editorial Paragraph',
          text: 'Share refined context, styling notes, or client care details in this block.',
        };
    }
  };

  const handleAddNativeOrCustomBlock = (sec: PageSection, choice: string) => {
    const spec = getSectionNativeArraySpec(sec.type);
    setSelectedSectionId(sec.id);
    setExpandedSections((prev) => ({ ...prev, [sec.id]: true }));
    setOpenAddBlockForSectionId(null);

    if (choice === '__native__' && spec) {
      const existing = sec.settings?.[spec.arrayKey];
      const baseArr = Array.isArray(existing) && existing.length > 0
        ? [...existing]
        : JSON.parse(JSON.stringify(spec.fallback));
      const nextItem = spec.createNew(baseArr.length);
      const nextArr = [...baseArr, nextItem];
      updateSectionSettings(sec.id, { [spec.arrayKey]: nextArr });
      setSelectedBlockId(`${spec.prefix}${nextArr.length - 1}`);
      return;
    }

    const newBlock = createCustomBlockObject(choice);
    const currentBlocks = Array.isArray(sec.settings?.blocks) ? sec.settings.blocks : [];
    updateSectionSettings(sec.id, { blocks: [...currentBlocks, newBlock] });
    setSelectedBlockId(newBlock.id);
  };

  const updateSelectedBlock = (sec: PageSection, blockDesc: TreeBlockDescriptor, patch: Record<string, any>) => {
    if (blockDesc.source === 'array' && blockDesc.arrayKey) {
      const spec = getSectionNativeArraySpec(sec.type);
      const existing = sec.settings?.[blockDesc.arrayKey];
      const arr = Array.isArray(existing) && existing.length > 0
        ? [...existing]
        : JSON.parse(JSON.stringify(spec?.fallback || []));
      if (blockDesc.index >= 0 && blockDesc.index < arr.length) {
        arr[blockDesc.index] = { ...arr[blockDesc.index], ...patch };
        updateSectionSettings(sec.id, { [blockDesc.arrayKey]: arr });
      }
      return;
    }

    const currentBlocks = Array.isArray(sec.settings?.blocks) ? [...sec.settings.blocks] : [];
    if (blockDesc.index >= 0 && blockDesc.index < currentBlocks.length) {
      currentBlocks[blockDesc.index] = { ...currentBlocks[blockDesc.index], ...patch };
      updateSectionSettings(sec.id, { blocks: currentBlocks });
    }
  };

  const moveSelectedBlock = (sec: PageSection, blockDesc: TreeBlockDescriptor, direction: -1 | 1) => {
    if (blockDesc.source === 'array' && blockDesc.arrayKey) {
      const spec = getSectionNativeArraySpec(sec.type);
      const existing = sec.settings?.[blockDesc.arrayKey];
      const arr = Array.isArray(existing) && existing.length > 0
        ? [...existing]
        : JSON.parse(JSON.stringify(spec?.fallback || []));
      const targetIdx = blockDesc.index + direction;
      if (targetIdx < 0 || targetIdx >= arr.length) return;
      const [moved] = arr.splice(blockDesc.index, 1);
      arr.splice(targetIdx, 0, moved);
      updateSectionSettings(sec.id, { [blockDesc.arrayKey]: arr });
      if (spec) setSelectedBlockId(`${spec.prefix}${targetIdx}`);
      return;
    }

    const currentBlocks = Array.isArray(sec.settings?.blocks) ? [...sec.settings.blocks] : [];
    const targetIdx = blockDesc.index + direction;
    if (targetIdx < 0 || targetIdx >= currentBlocks.length) return;
    const [moved] = currentBlocks.splice(blockDesc.index, 1);
    currentBlocks.splice(targetIdx, 0, moved);
    updateSectionSettings(sec.id, { blocks: currentBlocks });
  };

  const deleteSelectedBlock = (sec: PageSection, blockDesc: TreeBlockDescriptor) => {
    if (blockDesc.source === 'array' && blockDesc.arrayKey) {
      const spec = getSectionNativeArraySpec(sec.type);
      const existing = sec.settings?.[blockDesc.arrayKey];
      const arr = Array.isArray(existing) && existing.length > 0
        ? [...existing]
        : JSON.parse(JSON.stringify(spec?.fallback || []));
      arr.splice(blockDesc.index, 1);
      updateSectionSettings(sec.id, { [blockDesc.arrayKey]: arr });
      setSelectedBlockId(null);
      return;
    }

    const currentBlocks = Array.isArray(sec.settings?.blocks) ? [...sec.settings.blocks] : [];
    currentBlocks.splice(blockDesc.index, 1);
    updateSectionSettings(sec.id, { blocks: currentBlocks });
    setSelectedBlockId(null);
  };

  // Add new section from available templates
  const handleAddNewSection = (type: any) => {
    const liveTemplateSec = DEFAULT_PAGES[0]?.sections.find(s => s.type === type);
    const template = AVAILABLE_SECTION_TEMPLATES.find(t => t.type === type);

    let presetSettings: PageSection['settings'] | null = null;
    if (type === 'FAQs') {
      presetSettings = {
        badge: 'HELP & ASSISTANCE',
        title: 'Frequently Asked',
        italicTitle: 'Questions',
        description: 'Answers regarding private styling consultations, atelier tailoring, shipping, and exchanges.',
        backgroundColor: '#fdfcfb',
        headingColor: '#1a1a1a',
        textColor: '#6b655e',
        alignment: 'Center',
        faqItems: JSON.parse(JSON.stringify(DEFAULT_FAQ_ITEMS)),
        blocks: [],
      };
    } else if (type === 'Rich text') {
      presetSettings = {
        badge: 'ATELIER NOTES',
        subtitle: 'JADE TAILOR • STUDIO',
        title: 'Curated Style Philosophy',
        description: 'Share editorial announcements, brand philosophy, or bespoke styling guidance with clean typography.',
        buttonText: 'EXPLORE COLLECTIONS',
        buttonLink: '/collections/all',
        backgroundColor: '#FFFFFF',
        headingColor: '#1a1a1a',
        textColor: '#555555',
        alignment: 'Center',
        blocks: [],
      };
    } else if (type === 'Trust badges') {
      presetSettings = {
        badge: 'ATELIER PROMISE',
        title: 'Craftsmanship & Service Guarantees',
        backgroundColor: '#fbf9f6',
        headingColor: '#1a1a1a',
        textColor: '#555555',
        alignment: 'Center',
        trustBadges: JSON.parse(JSON.stringify(DEFAULT_TRUST_BADGES_SEED)),
        blocks: [],
      };
    } else if (type === 'Icon with text') {
      presetSettings = {
        badge: 'ATELIER STANDARDS',
        title: 'Why Choose Jade Tailor',
        backgroundColor: '#FFFFFF',
        headingColor: '#1a1a1a',
        textColor: '#555555',
        alignment: 'Center',
        iconItems: JSON.parse(JSON.stringify(DEFAULT_ICON_ITEMS_SEED)),
        blocks: [],
      };
    } else if (type === 'How it works') {
      presetSettings = {
        badge: 'THE PROCESS',
        title: 'How It Works',
        backgroundColor: '#fbf9f6',
        headingColor: '#1a1a1a',
        textColor: '#555555',
        alignment: 'Center',
        howItWorksSteps: JSON.parse(JSON.stringify(DEFAULT_STEPS_SEED)),
        blocks: [],
      };
    }

    const baseSettings: PageSection['settings'] = liveTemplateSec
      ? { blocks: [], ...JSON.parse(JSON.stringify(liveTemplateSec.settings)) }
      : presetSettings || {
          title: template ? template.label : 'New Section',
          subtitle: 'JADE TAILOR • ATELIER',
          description: 'Refined modern silhouettes tailored with virgin wool and organic cotton.',
          buttonText: 'SHOP COLLECTION',
          buttonLink: '/collections/all',
          imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=80',
          backgroundColor: '#FFFFFF',
          headingColor: '#111827',
          textColor: '#4B5563',
          height: 'Large',
          overlayOpacity: 30,
          alignment: 'Center',
          fullWidth: true,
          itemsCount: 4,
          columnsDesktop: 4,
          selectedCollectionId: 'all',
          blocks: [],
        };

    const newSection: PageSection = {
      id: `sec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type: type,
      settings: baseSettings
    };

    const updatedSections = [...page.sections, newSection];
    onUpdatePage({
      ...page,
      sections: updatedSections,
      updatedAt: 'Just now'
    });
    setSelectedSectionId(newSection.id);
    setSelectedBlockId(null);
    setExpandedSections((prev) => ({ ...prev, [newSection.id]: true }));
    setIsAddSectionOpen(false);
    setAddSectionQuery('');
    if (onDirtyChange) onDirtyChange(true);
  };

  // Filtered pages in top selector
  const filteredPages = useMemo(() => {
    if (!pageSearchQuery.trim()) return allPages;
    return allPages.filter(p => 
      p.title.toLowerCase().includes(pageSearchQuery.toLowerCase()) ||
      p.slug.toLowerCase().includes(pageSearchQuery.toLowerCase())
    );
  }, [allPages, pageSearchQuery]);

  // Stock photography archive for quick one-click selection
  const stockImages = [
    { url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=80', label: 'Luxury Fashion Model' },
    { url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1600&q=80', label: 'Coat Styling Archive' },
    { url: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&q=80', label: 'Boutique Shopping Tour' },
    { url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1600&q=80', label: 'Haute Editorial Streetwear' },
    { url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1600&q=80', label: 'Runway High Fashion' },
    { url: 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?auto=format&fit=crop&w=1600&q=80', label: 'Atelier Tailoring' }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#f1f2f4] flex flex-col font-sans select-none overflow-hidden">
      
      {/* ========================================================================= */}
      {/* 1. TOP HEADER BAR (SHOPIFY EXACT REPLICA)                                 */}
      {/* ========================================================================= */}
      <header className="h-14 bg-[#1a1a1a] text-white border-b border-[#2d2d2d] flex items-center justify-between px-3 shrink-0 z-40 select-none shadow-md">
        
        {/* Left tools: Exit button & store indicators */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExit}
            className="p-2 hover:bg-[#2e2e2e] text-slate-300 hover:text-white rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
            title="Exit theme customizer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Exit</span>
          </button>

          <div className="h-4 w-px bg-[#333] mx-1" />

          {/* Theme & Preset Tags */}
          <div className="flex items-center gap-2 text-xs">
            <span className="font-serif font-semibold text-sm text-white flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#3070f0]" />
              Jade Tailor
            </span>
            <span className="bg-[#2a2a2a] text-slate-300 text-[11px] px-1.5 py-0.5 rounded border border-[#3d3d3d] font-medium">
              Live
            </span>
            <span className="hidden md:inline-block text-[11px] text-slate-400">
              • Store default
            </span>
          </div>
        </div>

        {/* Center: Interactive Page Selector Dropdown */}
        <div className="relative" ref={pageDropdownRef}>
          <button
            type="button"
            onClick={() => setIsPageDropdownOpen(!isPageDropdownOpen)}
            className="flex items-center gap-2 bg-[#2a2a2a] hover:bg-[#333333] text-white px-3.5 py-1.5 rounded-lg border border-[#404040] transition-colors cursor-pointer text-xs font-semibold shadow-xs"
          >
            <span>{page.title || (page.isHomepage ? 'Home page' : 'Custom Page')}</span>
            <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform ${isPageDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Dropdown Menu Modal */}
          {isPageDropdownOpen && (
            <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-80 bg-white text-slate-800 rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-100">
              
              {/* Search input in page picker */}
              <div className="p-2.5 border-b border-slate-100 bg-slate-50">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search online store pages..."
                    value={pageSearchQuery}
                    onChange={(e) => setPageSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#005bd3]"
                    autoFocus
                  />
                </div>
              </div>

              {/* Pages & Templates List */}
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 text-xs">
                {/* Home page item */}
                <div className="p-1">
                  <div className="text-[11px] font-semibold text-slate-500 px-3 py-1">Store Templates</div>
                  {filteredPages.map(p => {
                    const isCurrent = p.id === page.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          onSelectPage(p.id);
                          setIsPageDropdownOpen(false);
                          setPageSearchQuery('');
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                          isCurrent ? 'bg-[#eef4ff] text-[#005bd3] font-semibold' : 'hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          {p.isHomepage ? (
                            <span className="text-sm">🏠</span>
                          ) : (
                            <FileCode className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          )}
                          <div className="truncate">
                            <span className="block truncate">{p.title}</span>
                            <span className="text-[10px] font-mono text-slate-400 font-normal">{p.isHomepage ? '/' : `/pages/${p.slug}`}</span>
                          </div>
                        </div>
                        {isCurrent && <Check className="h-4 w-4 text-[#005bd3] shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Standard Shopify navigation targets */}
                <div className="p-1 text-slate-650">
                  <div className="text-[11px] font-semibold text-slate-500 px-3 py-1">Catalog & Store Views</div>
                  <div className="px-3 py-1.5 flex items-center justify-between text-slate-600 hover:bg-slate-50 rounded-lg cursor-pointer">
                    <span className="flex items-center gap-2"><span>🛍️</span> Products catalog</span>
                    <span className="text-[10px] font-mono text-slate-400">/collections/all</span>
                  </div>
                  <div className="px-3 py-1.5 flex items-center justify-between text-slate-600 hover:bg-slate-50 rounded-lg cursor-pointer">
                    <span className="flex items-center gap-2"><span>📰</span> Style Journal</span>
                    <span className="text-[10px] font-mono text-slate-400">/blogs</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right actions: Viewport switchers & Save button */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Device Viewport switchers */}
          <div className="hidden sm:flex items-center bg-[#2a2a2a] p-0.5 rounded-lg border border-[#3d3d3d]">
            <button
              type="button"
              onClick={() => setViewportMode('desktop')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewportMode === 'desktop' ? 'bg-[#3b3b3b] text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Desktop preview"
            >
              <Monitor className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewportMode('mobile')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewportMode === 'mobile' ? 'bg-[#3b3b3b] text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Mobile device preview"
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewportMode('fullscreen')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewportMode === 'fullscreen' ? 'bg-[#3b3b3b] text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Full canvas preview"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="h-4 w-px bg-[#333] hidden sm:block" />

          {/* Preview Live Storefront Button (Opens in New Tab) */}
          {onPreviewLive && (() => {
            const cleanSlug = page.slug ? page.slug.replace(/^\/+/, '').replace(/\/+$/, '') : '';
            const livePreviewUrl = page.isHomepage ? '/' : `/pages/${cleanSlug || page.id}`;
            return (
              <a
                href={livePreviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onPreviewLive()}
                className="px-3 py-1.5 bg-[#2a2a2a] hover:bg-[#383838] text-slate-200 hover:text-white rounded-lg text-xs font-semibold border border-[#444] transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
                title="Preview on the live storefront (opens in new tab)"
              >
                <Eye className="h-3.5 w-3.5 text-sky-400" />
                <span className="hidden md:inline">Preview Storefront</span>
              </a>
            );
          })()}

          {/* Prominent Save Pill Button */}
          <button
            type="button"
            onClick={onSave}
            disabled={!hasUnsavedChanges || isSaving}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap ${
              hasUnsavedChanges
                ? 'bg-[#005bd3] hover:bg-[#004bb5] text-white shadow-blue-500/20'
                : 'bg-[#2a2a2a] text-slate-400 cursor-not-allowed border border-[#3d3d3d]'
            }`}
          >
            {isSaving ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : hasUnsavedChanges ? (
              <span className="h-2 w-2 rounded-full bg-emerald-400 mr-0.5" />
            ) : (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            )}
            <span>{isSaving ? 'Saving...' : hasUnsavedChanges ? 'Save' : 'Saved'}</span>
          </button>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* MAIN 3-PANEL LAYOUT CONTAINER (LEFT SIDEBAR | MIDDLE OUTPUT | RIGHT SETTINGS) */}
      {/* ========================================================================= */}
      <div className="flex-1 flex min-h-0 w-full overflow-hidden">
        
        {/* ===================================================================== */}
        {/* PANEL 1: LEFT SIDEBAR (SECTIONS & BLOCKS TREE)                       */}
        {/* ===================================================================== */}
        <aside className="w-80 bg-white border-r border-slate-200 flex flex-col shrink-0 overflow-hidden shadow-xs z-20">
          
          {/* Left panel header */}
          <div className="p-3.5 px-4 border-b border-slate-100 flex items-center justify-between">
            <div className="truncate pr-2">
              <h2 className="font-serif text-base font-semibold text-slate-900 truncate">
                {page.title || (page.isHomepage ? 'Home Page' : 'Page Template')}
              </h2>
              {page.isHomepage && (
                <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Live Storefront Home
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {page.isHomepage && (
                <button
                  type="button"
                  onClick={() => {
                    const defaultHome = DEFAULT_PAGES.find(p => p.isHomepage);
                    if (defaultHome) {
                      onUpdatePage({
                        ...page,
                        sections: JSON.parse(JSON.stringify(defaultHome.sections)),
                        updatedAt: 'Just now'
                      });
                      if (onDirtyChange) onDirtyChange(true);
                    }
                  }}
                  className="p-1 px-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 text-[10px] font-semibold rounded border border-amber-200 flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  title="Sync with the exact 12 live storefront sections"
                >
                  <RefreshCw className="h-2.5 w-2.5 text-amber-600" />
                  <span>Sync 12</span>
                </button>
              )}
              <span className="text-[11px] font-mono tabular-nums font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full whitespace-nowrap">
                {page.sections.length} sections
              </span>
            </div>
          </div>

          {/* Scrollable list of Header, Template Sections, and Footer */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 scrollbar-thin">
            
            {/* GROUP 1: HEADER */}
            <div className="p-3 space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 block px-2 mb-1.5">
                Header
              </span>

              {/* Announcement Bar item */}
              <div 
                onClick={() => {
                  canvasContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 text-xs text-slate-700 font-medium group transition-colors cursor-pointer"
                title="Scroll to Announcement bar"
              >
                <div className="flex items-center gap-2 truncate">
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  <Bell className="h-3.5 w-3.5 text-slate-500" />
                  <span className="truncate">Announcement bar</span>
                </div>
                <Eye className="h-3.5 w-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>

              {/* Header item */}
              <div 
                onClick={() => {
                  canvasContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 text-xs text-slate-700 font-medium group transition-colors cursor-pointer"
                title="Scroll to Header"
              >
                <div className="flex items-center gap-2 truncate">
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  <Layers className="h-3.5 w-3.5 text-slate-500" />
                  <span className="truncate">Header</span>
                </div>
                <Eye className="h-3.5 w-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>

            {/* GROUP 2: TEMPLATE (MAIN DRAGGABLE SECTIONS & BLOCKS) */}
            <div className="p-3 space-y-1.5">
              <div className="flex items-center justify-between px-2 mb-1.5">
                <span className="text-[11px] font-semibold text-slate-500 block">
                  Template
                </span>
                <span className="text-[10px] text-slate-400">Drag to reorder</span>
              </div>

              {/* Sections Tree List */}
              <div className="space-y-1">
                {page.sections.map((sec, idx) => {
                  const isSelected = selectedSectionId === sec.id;
                  const isExpanded = !!expandedSections[sec.id];
                  const isHidden = sec.settings.hidden === true;
                  const isDragOver = dragOverSectionIndex === idx;
                  const nativeSpec = getSectionNativeArraySpec(sec.type);
                  const treeBlocks = getSectionTreeBlocks(sec);
                  const isAddBlockPickerOpen = openAddBlockForSectionId === sec.id;

                  return (
                    <div 
                      key={sec.id}
                      className={`relative transition-all duration-150 ${isDragOver ? 'border-t-2 border-[#005bd3] pt-1' : ''}`}
                    >
                      {/* Section Item Row */}
                      <div
                        draggable
                        onDragStart={(e) => {
                          setDraggedSectionIndex(idx);
                          e.dataTransfer.setData('text/plain', String(idx));
                          e.dataTransfer.effectAllowed = 'move';
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverSectionIndex(idx);
                        }}
                        onDragLeave={() => {
                          if (dragOverSectionIndex === idx) setDragOverSectionIndex(null);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          setDragOverSectionIndex(null);
                          if (draggedSectionIndex !== null && draggedSectionIndex !== idx) {
                            moveSection(draggedSectionIndex, idx);
                          }
                          setDraggedSectionIndex(null);
                        }}
                        onClick={() => {
                          setSelectedSectionId(sec.id);
                          setSelectedBlockId(null);
                        }}
                        className={`w-full flex items-center justify-between p-2 rounded-lg text-xs font-semibold transition-all cursor-pointer group ${
                          isSelected
                            ? 'bg-[#005bd3] text-white shadow-xs'
                            : 'hover:bg-slate-100 text-slate-700 bg-white border border-transparent'
                        } ${isHidden ? 'opacity-40 line-through' : ''}`}
                      >
                        {/* Left icon + expand + title */}
                        <div className="flex items-center gap-1.5 truncate pr-1">
                          
                          {/* Block expand chevron */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedSections(prev => ({ ...prev, [sec.id]: !prev[sec.id] }));
                            }}
                            className={`p-0.5 rounded hover:bg-black/10 transition-transform ${isSelected ? 'text-white' : 'text-slate-400'}`}
                          >
                            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isExpanded ? '' : '-rotate-90'}`} />
                          </button>

                          {/* Section icon */}
                          <div className={`p-1 rounded shrink-0 ${isSelected ? 'text-white' : 'text-slate-500'}`}>
                            {getSectionIcon(sec.type)}
                          </div>

                          {/* Section label */}
                          <span className="truncate">{getSectionLabel(sec.type)}</span>
                        </div>

                        {/* Right tools: Eye visibility toggle + Drag handle */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => toggleSectionVisibility(sec.id, e)}
                            className={`p-1 rounded hover:bg-black/10 transition-opacity ${
                              isSelected ? 'text-white' : 'text-slate-400 opacity-0 group-hover:opacity-100'
                            }`}
                            title={isHidden ? "Show section" : "Hide section"}
                          >
                            {isHidden ? <EyeOff className="h-3.5 w-3.5 text-rose-400" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>

                          <div 
                            className={`p-1 cursor-grab active:cursor-grabbing ${
                              isSelected ? 'text-white' : 'text-slate-300 group-hover:text-slate-500'
                            }`}
                            title="Drag to reorder section"
                          >
                            <GripVertical className="h-3.5 w-3.5" />
                          </div>
                        </div>
                      </div>

                      {/* Nested Blocks Sub-items (Shopify Subtree) */}
                      {isExpanded && (
                        <div className="pl-5 pr-1 pt-1 pb-1.5 space-y-0.5 border-l-2 border-slate-200 ml-3.5 mt-0.5">
                          {/* Add block trigger */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSectionId(sec.id);
                              if (sec.type === 'FAQs' && !isAddBlockPickerOpen) {
                                // Open picker so user can add FAQ Item or other custom block
                                setOpenAddBlockForSectionId(sec.id);
                              } else {
                                setOpenAddBlockForSectionId(isAddBlockPickerOpen ? null : sec.id);
                              }
                            }}
                            className="w-full flex items-center justify-between gap-1.5 p-1.5 px-2 text-[11px] font-semibold text-[#005bd3] hover:bg-[#eef4ff] rounded transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-1.5">
                              <Plus className="h-3 w-3" />
                              <span>Add block</span>
                            </span>
                            <ChevronDown className={`h-3 w-3 transition-transform ${isAddBlockPickerOpen ? 'rotate-180' : ''}`} />
                          </button>

                          {/* Inline Block Type Picker */}
                          {isAddBlockPickerOpen && (
                            <div className="my-1 p-1.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1 shadow-xs">
                              {nativeSpec && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAddNativeOrCustomBlock(sec, '__native__');
                                  }}
                                  className="w-full text-left px-2 py-1.5 rounded bg-[#eef4ff] hover:bg-[#dce9ff] text-[#005bd3] transition-colors flex items-center gap-2 cursor-pointer"
                                >
                                  <Plus className="h-3 w-3 shrink-0" />
                                  <div className="min-w-0">
                                    <span className="block text-[10px] font-bold leading-tight truncate">
                                      Add {nativeSpec.nativeLabel}
                                    </span>
                                  </div>
                                </button>
                              )}
                              {CUSTOM_BLOCK_TYPES.map((bt) => (
                                <button
                                  key={bt.type}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAddNativeOrCustomBlock(sec, bt.type);
                                  }}
                                  className="w-full text-left px-2 py-1 rounded hover:bg-white text-slate-700 hover:text-[#005bd3] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                                >
                                  <span className="text-[10px] font-semibold truncate">{bt.label}</span>
                                  <span className="text-[9px] text-slate-400 shrink-0">{bt.desc.split(' ')[0]}</span>
                                </button>
                              ))}
                            </div>
                          )}

                          {/* Render real child blocks */}
                          {treeBlocks.length === 0 ? (
                            <p className="px-2 py-1 text-[10px] text-slate-400 italic">
                              No blocks yet. Click + Add block above.
                            </p>
                          ) : (
                            treeBlocks.map((blk) => {
                              const isBlockSelected = selectedSectionId === sec.id && selectedBlockId === blk.id;
                              return (
                                <div
                                  key={blk.id}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedSectionId(sec.id);
                                    setSelectedBlockId(blk.id);
                                  }}
                                  className={`flex items-center justify-between p-1.5 px-2 rounded text-[11px] font-medium transition-colors cursor-pointer group/block ${
                                    isBlockSelected
                                      ? 'bg-[#eef4ff] text-[#005bd3] font-bold'
                                      : 'hover:bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 truncate">
                                    <span className="min-w-[18px] text-center font-mono text-[9px] font-bold text-slate-400 bg-slate-100 px-1 py-0.5 rounded">
                                      {blk.badge}
                                    </span>
                                    <span className="truncate">{blk.label}</span>
                                  </div>
                                  <ChevronRight className={`h-3 w-3 shrink-0 ${isBlockSelected ? 'text-[#005bd3]' : 'text-slate-300 opacity-0 group-hover/block:opacity-100'}`} />
                                </div>
                              );
                            })
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Add Section Button (opens unclipped Section Picker modal) */}
              <div className="pt-2 relative" ref={addSectionDropdownRef}>
                <button
                  type="button"
                  onClick={() => {
                    setAddSectionQuery('');
                    setIsAddSectionOpen(true);
                  }}
                  className="w-full py-2 px-3 border border-dashed border-slate-300 hover:border-[#005bd3] hover:bg-[#f0f6ff] text-[#005bd3] font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add section</span>
                </button>
              </div>
            </div>

            {/* GROUP 3: FOOTER */}
            <div className="p-3 space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 block px-2 mb-1.5">
                Footer
              </span>

              {/* Add section in footer */}
              <button
                type="button"
                onClick={() => handleAddNewSection('Trust badges')}
                className="w-full flex items-center gap-1.5 p-1.5 px-2 text-[11px] font-semibold text-[#005bd3] hover:bg-[#eef4ff] rounded-lg transition-colors"
              >
                <Plus className="h-3 w-3" />
                <span>Add section</span>
              </button>

              {/* Footer item */}
              <div 
                onClick={() => {
                  if (canvasContainerRef.current) {
                    canvasContainerRef.current.scrollTo({ 
                      top: canvasContainerRef.current.scrollHeight, 
                      behavior: 'smooth' 
                    });
                  }
                }}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 text-xs text-slate-700 font-medium group transition-colors cursor-pointer"
                title="Scroll to Footer"
              >
                <div className="flex items-center gap-2 truncate">
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  <LayoutGrid className="h-3.5 w-3.5 text-slate-500" />
                  <span className="truncate">Footer</span>
                </div>
                <Eye className="h-3.5 w-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>

          </div>
        </aside>

        {/* ===================================================================== */}
        {/* PANEL 2: MIDDLE CANVAS (LIVE INTERACTIVE SECTION OUTPUT)              */}
        {/* ===================================================================== */}
        <main 
          ref={canvasContainerRef}
          className="flex-1 h-full min-h-0 overflow-y-auto overflow-x-hidden bg-[#f1f2f4] p-4 sm:p-6 select-auto relative scroll-smooth focus:outline-none"
          tabIndex={0}
          style={{
            scrollbarWidth: 'thin',
            scrollbarColor: '#94a3b8 #e2e8f0',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {/* Quick scroll controls floating inside canvas */}
          <div className="fixed bottom-6 right-90 z-40 hidden md:flex flex-col gap-1.5 opacity-80 hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => canvasContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
              className="p-2 bg-white text-slate-700 hover:text-black hover:bg-slate-50 rounded-full shadow-lg border border-slate-200 transition-all hover:scale-105 cursor-pointer"
              title="Scroll to top of canvas"
            >
              <ChevronUp className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (canvasContainerRef.current) {
                  canvasContainerRef.current.scrollTo({ 
                    top: canvasContainerRef.current.scrollHeight, 
                    behavior: 'smooth' 
                  });
                }
              }}
              className="p-2 bg-white text-slate-700 hover:text-black hover:bg-slate-50 rounded-full shadow-lg border border-slate-200 transition-all hover:scale-105 cursor-pointer"
              title="Scroll to bottom of canvas"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>
          
          {/* Viewport frame wrapper */}
          <div className={`transition-all duration-300 w-full mx-auto ${
            viewportMode === 'mobile' 
              ? 'max-w-[390px] my-4 bg-white rounded-[40px] shadow-2xl border-[10px] border-slate-900 ring-1 ring-slate-800' 
              : viewportMode === 'fullscreen'
              ? 'max-w-none'
              : 'max-w-5xl shadow-sm rounded-xl'
          } bg-white min-h-[85vh] mb-24`}>

            {/* Browser frame mock for desktop */}
            {viewportMode === 'desktop' && (
              <div className="bg-[#e5e7eb] px-4 py-2 border-b border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="bg-white px-6 py-1 rounded-md text-[11px] font-mono text-slate-600 border border-slate-250 truncate max-w-sm">
                  jadetailor.com{page.isHomepage ? '' : `/pages/${page.slug}`}
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </div>
            )}

            {/* Mobile notch simulator */}
            {viewportMode === 'mobile' && (
              <div className="h-6 bg-slate-900 flex items-center justify-center">
                <div className="w-24 h-3 bg-slate-950 rounded-b-xl" />
              </div>
            )}

            {/* --------------------------------------------------------------- */}
            {/* STOREFRONT PREVIEW HEADER (MATCHING STOREFRONT HEADER)          */}
            {/* --------------------------------------------------------------- */}
            <div className="border-b border-[#f0ece5] bg-white sticky top-0 z-30 shadow-xs">
              {/* 1. Top micro bar (dark luxury) */}
              <div className="bg-[#111111] text-[#cccccc] text-[10px] py-1.5 px-4 sm:px-6 border-b border-white/5">
                <div className="max-w-[1340px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-1">
                  <div className="flex items-center gap-4 text-[10px] font-sans tracking-wider">
                    <div className="flex items-center gap-1 text-white/80">
                      <MapPin className="h-2.5 w-2.5 text-[#b58d59]" />
                      <span>{layoutSettings?.address || '0665 Broadway, NYC'}</span>
                    </div>
                    <span className="text-white/30 hidden sm:inline">•</span>
                    <div className="flex items-center gap-1 text-white/90">
                      <Phone className="h-2.5 w-2.5 text-[#b58d59]" />
                      <span>{layoutSettings?.phone || '800 123 4444'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-sans tracking-wider text-white/80">
                    <Clock className="h-2.5 w-2.5 text-[#b58d59]" />
                    <span>Opening: Mon-Fri 10.00 - 20.00</span>
                  </div>
                </div>
              </div>
              
              {/* 2. Main header logo & nav */}
              <div className="py-3.5 px-6 flex items-center justify-between max-w-[1340px] mx-auto">
                {/* Brand Logo */}
                <div className="flex flex-col text-left">
                  <span className="font-serif text-lg font-bold tracking-[0.22em] text-[#1a1a1a] uppercase leading-tight">
                    {layoutSettings?.headerLogoText || 'JADE TAILOR'}
                  </span>
                  <span className="text-[7.5px] font-sans font-semibold tracking-[0.38em] text-[#b58d59] uppercase -mt-0.5">
                    {layoutSettings?.headerLogoSubtext || 'PERSONAL STYLIST'}
                  </span>
                </div>

                {/* Nav Links */}
                <div className="hidden md:flex items-center gap-5 text-[11px] uppercase tracking-wider font-semibold text-slate-700">
                  <span className="text-[#b58d59] border-b border-[#b58d59] pb-0.5">HOME</span>
                  <span className="hover:text-black">SHOP</span>
                  <span className="hover:text-black">WORK WITH ME</span>
                  <span className="hover:text-black">MY SERVICES</span>
                  <span className="hover:text-black">STYLING PACKAGES</span>
                  <span className="hover:text-black">STYLE JOURNAL</span>
                </div>

                {/* Right Action Icons */}
                <div className="flex items-center gap-3 text-slate-700">
                  <Search className="h-3.5 w-3.5 hover:text-black" />
                  <Heart className="h-3.5 w-3.5 hover:text-black hidden sm:block" />
                  <User className="h-3.5 w-3.5 hover:text-black hidden sm:block" />
                  <ShoppingBag className="h-3.5 w-3.5 hover:text-black" />
                </div>
              </div>
            </div>

            {/* --------------------------------------------------------------- */}
            {/* DYNAMIC SECTIONS CANVAS                                         */}
            {/* --------------------------------------------------------------- */}
            <div className="divide-y divide-transparent">
              {page.sections.length === 0 ? (
                <div className="py-32 text-center text-slate-400 space-y-3">
                  <ImageIcon className="h-12 w-12 mx-auto text-slate-300 stroke-[1.5]" />
                  <p className="text-sm font-semibold">Your template has no sections yet</p>
                  <button
                    type="button"
                    onClick={() => setIsAddSectionOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#005bd3] text-white rounded-lg text-xs font-bold shadow-sm"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add your first section
                  </button>
                </div>
              ) : (
                page.sections.map((sec, sIdx) => {
                  const isSelected = selectedSectionId === sec.id;
                  const isHidden = sec.settings.hidden === true;

                  if (isHidden) return null; // Section is toggled hidden

                  const settings = sec.settings || {};
                  const bg = settings.backgroundColor || '#FFFFFF';
                  const titleColor = settings.headingColor || '#111827';
                  const textColor = settings.textColor || '#4B5563';
                  const alignment = (settings.alignment || 'Center').toLowerCase();
                  const alignClass = alignment === 'left' ? 'text-left' : alignment === 'right' ? 'text-right' : 'text-center';

                  return (
                    <div
                      key={sec.id}
                      ref={(el) => { sectionRefs.current[sec.id] = el; }}
                      id={`canvas-section-${sec.id}`}
                      onClick={() => {
                        setSelectedSectionId(sec.id);
                        setSelectedBlockId(null);
                      }}
                      className={`relative group/sec transition-all duration-150 cursor-pointer ${
                        isSelected 
                          ? 'ring-2 ring-[#005bd3] ring-offset-2 z-10' 
                          : 'hover:outline hover:outline-2 hover:outline-dashed hover:outline-slate-300'
                      }`}
                      style={{ backgroundColor: bg }}
                    >
                      {/* ======================================================= */}
                      {/* SHOPIFY SELECTED BLUE TAG BADGE (FROM USER SCREENSHOT)  */}
                      {/* ======================================================= */}
                      {isSelected && (
                        <div className="absolute top-0 left-0 -translate-y-full z-30 flex items-center">
                          <span className="bg-[#005bd3] text-white text-[11px] font-bold px-2.5 py-1 rounded-t-md shadow-xs flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                            {getSectionLabel(sec.type)}
                          </span>
                        </div>
                      )}

                      {/* ======================================================= */}
                      {/* SHOPIFY FLOATING QUICK ACTIONS TOOLBAR (SCREENSHOT)      */}
                      {/* ======================================================= */}
                      {isSelected && (
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 bg-[#1a1a1a]/95 backdrop-blur-md text-white p-1 px-2 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-1.5 text-xs animate-in fade-in slide-in-from-bottom-2">
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); duplicateSection(sec.id); }}
                            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition-colors"
                            title="Duplicate section"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); toggleSectionVisibility(sec.id, e); }}
                            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition-colors"
                            title="Hide section"
                          >
                            <EyeOff className="h-3.5 w-3.5" />
                          </button>
                          <div className="h-3 w-px bg-slate-700 mx-0.5" />
                          <button
                            type="button"
                            disabled={sIdx === 0}
                            onClick={(e) => { e.stopPropagation(); moveSection(sIdx, sIdx - 1); }}
                            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white disabled:opacity-30"
                            title="Move up"
                          >
                            <MoveUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={sIdx === page.sections.length - 1}
                            onClick={(e) => { e.stopPropagation(); moveSection(sIdx, sIdx + 1); }}
                            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white disabled:opacity-30"
                            title="Move down"
                          >
                            <MoveDown className="h-3.5 w-3.5" />
                          </button>
                          <div className="h-3 w-px bg-slate-700 mx-0.5" />
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); removeSection(sec.id); }}
                            className="p-1.5 hover:bg-rose-900/60 rounded-lg text-rose-400 hover:text-rose-300 transition-colors"
                            title="Delete section"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}

                      {/* ======================================================= */}
                      {/* SECTION OUTPUT RENDERING (MATCHING LIVE STOREFRONT)     */}
                      {/* ======================================================= */}
                      <div className="w-full">
                        
                        {/* 1. HERO BANNER / IMAGE BANNER / SLIDESHOW */}
                        {(sec.type === 'Image banner' || sec.type === 'Hero banner' || sec.type === 'Slideshow') && (
                          <div 
                            className="relative w-full min-h-[480px] sm:min-h-[560px] bg-[#111111] overflow-hidden flex items-center justify-center p-8 bg-cover bg-center text-white"
                            style={{ 
                              backgroundImage: `url(${settings.imageUrl || 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=1920&q=85'})` 
                            }}
                          >
                            {/* Dark gradient overlay with live opacity control */}
                            <div 
                              className="absolute inset-0 bg-black" 
                              style={{ opacity: (settings.overlayOpacity ?? 40) / 100 }} 
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40" />
                            
                            {/* Banner Content Card */}
                            <div className="relative z-10 max-w-4xl mx-auto space-y-4 text-center">
                              <span className="text-[11px] sm:text-xs tracking-[0.35em] uppercase font-sans font-semibold text-white/90 drop-shadow-sm block">
                                {settings.subtitle || 'JADE TAILOR • PERSONAL STYLIST'}
                              </span>
                              <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-normal tracking-tight text-white drop-shadow-md leading-[1.1]">
                                {settings.title || 'Elevate Your Style'}
                              </h1>
                              <p className="text-xs sm:text-sm text-white/80 max-w-lg mx-auto font-sans font-light leading-relaxed">
                                {settings.description || 'Bespoke silhouettes, signature color palettes, and effortless everyday elegance.'}
                              </p>
                              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                                <span className="px-7 py-3 bg-[#b58d59] text-white text-[10px] font-sans font-bold uppercase tracking-[0.25em] rounded-xs shadow-lg">
                                  {settings.buttonText || 'WORK WITH JADE'}
                                </span>
                                <span className="px-6 py-3 bg-white/10 text-white border border-white/40 text-[10px] font-sans font-bold uppercase tracking-[0.25em] rounded-xs backdrop-blur-xs flex items-center gap-2">
                                  <ShoppingBag className="h-3.5 w-3.5 text-[#b58d59]" />
                                  <span>SHOP COLLECTION</span>
                                </span>
                              </div>
                            </div>

                            {/* Carousel slide indicators */}
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
                              <span className="h-1.5 w-7 bg-[#b58d59] rounded-full" />
                              <span className="h-1.5 w-2 bg-white/50 rounded-full" />
                            </div>
                          </div>
                        )}

                        {/* 2. ABOUT JADE TAILOR */}
                        {sec.type === 'About Jade Tailor' && (
                          <div className="py-16 md:py-24 px-6 max-w-[1240px] mx-auto bg-white">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                              <div className="lg:col-span-6 space-y-5">
                                <span className="text-[10px] tracking-[0.3em] font-sans font-bold uppercase text-[#888888] block">
                                  {settings.badge || 'ABOUT JADE TAILOR'}
                                </span>
                                <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-[#1a1a1a] leading-tight">
                                  {settings.title || 'Find Your Style'} <span className="font-editorial-italic font-normal">{settings.italicTitle || 'With Me'}</span>
                                </h2>
                                <div className="space-y-3 text-xs sm:text-[13px] text-[#555555] font-sans leading-relaxed">
                                  <p>{settings.description || 'Style sit amet risus ac dui auctor posuere sit amet eget libero. Ut lacinia lectus non risus facilisis, semper consequat sem fringilla.'}</p>
                                  {settings.description2 && <p>{settings.description2}</p>}
                                </div>
                                <div className="pt-2 space-y-2 text-xs font-sans text-[#333333]">
                                  {(Array.isArray(settings.stats) ? settings.stats : ['7+ years of work', '150+ free consultations', '90+ happy clients']).map((stat: string, sIdx: number) => (
                                    <div key={sIdx} className="flex items-center gap-2.5">
                                      <span className="text-[#b58d59] font-bold text-sm">✓</span>
                                      <span className="font-medium">{stat}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                              <div className="lg:col-span-6 relative flex justify-center items-center py-4">
                                <div 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedSectionId(sec.id);
                                  }}
                                  className="relative w-[60%] sm:w-[240px] aspect-[4/5] rounded-xs overflow-hidden shadow-xl z-10 border border-white cursor-pointer group"
                                  title="Click to edit First Image (Jade Portrait)"
                                >
                                  <img 
                                    src={settings.imageUrl || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80'} 
                                    alt="Jade Tailor"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  />
                                  <div className="absolute top-2 left-2 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                    Image 1
                                  </div>
                                </div>
                                <div 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedSectionId(sec.id);
                                  }}
                                  className="relative w-[55%] sm:w-[220px] aspect-[4/5] rounded-xs overflow-hidden shadow-2xl -ml-10 sm:-ml-14 mt-12 sm:mt-16 z-20 border-4 border-[#fdfcfb] cursor-pointer group"
                                  title="Click to edit Second Image (Client Styling Photo)"
                                >
                                  <img 
                                    src={settings.image2Url || settings.imageUrl2 || 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80'} 
                                    alt="Client Styling"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  />
                                  <div className="absolute top-2 right-2 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                    Image 2
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 3. MY SERVICES */}
                        {sec.type === 'My Services' && (
                          <div className="py-14 md:py-20 bg-[#f9f7f4] border-y border-[#ece7de] px-6">
                            <div className="max-w-[1240px] mx-auto">
                              <div className="text-center mb-10 space-y-2">
                                <span className="text-[10px] tracking-[0.35em] font-sans font-bold uppercase text-[#888888] block">
                                  {settings.badge || 'WHAT I DO'}
                                </span>
                                <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-[#1a1a1a]">
                                  {settings.title || 'My'} <span className="font-editorial-italic font-normal">{settings.italicTitle || 'Services'}</span>
                                </h2>
                              </div>

                              <div className="relative max-w-4xl mx-auto bg-white shadow-xl rounded-xs overflow-hidden border border-[#eee9df]">
                                <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                                  <div className="md:col-span-7 h-64 md:h-auto min-h-[320px] relative overflow-hidden bg-slate-100">
                                    <img 
                                      src={settings.imageUrl || 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1000&q=80'} 
                                      alt="Service visual"
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="md:col-span-5 p-8 md:p-10 flex flex-col justify-center bg-white space-y-4">
                                    <h3 className="font-serif text-xl sm:text-2xl font-normal text-[#1a1a1a]">
                                      {settings.cardTitle || 'Individual Consultation'}
                                    </h3>
                                    <p className="text-xs text-[#666666] font-sans leading-relaxed">
                                      {settings.cardDescription || 'A comprehensive one-on-one deep dive into your personal aesthetic, body architecture, and lifestyle requirements.'}
                                    </p>
                                    <div>
                                      <span className="inline-block px-6 py-2.5 bg-[#b58d59] text-white text-[10px] font-sans font-bold uppercase tracking-[0.2em] rounded-xs shadow">
                                        {settings.cardButtonText || 'LEARN MORE'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="flex justify-center items-center gap-2 mt-6">
                                <span className="w-2 h-2 rounded-full bg-[#b58d59] scale-125" />
                                <span className="w-2 h-2 rounded-full bg-[#d6cebf]" />
                                <span className="w-2 h-2 rounded-full bg-[#d6cebf]" />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 4. SERVICE PILLARS / TEXT COLUMN WITH IMAGE */}
                        {(sec.type === 'Service Pillars' || sec.type === 'Text column with image') && (
                          <div className="py-12 bg-[#f9f7f4] border-b border-[#ece7de] px-6">
                            <div className="max-w-[1240px] mx-auto">
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
                                {(settings.pillars || [
                                  { num: '01', title: 'Wardrobe Styling', desc: 'Lorem ipsum nisl quam nestibulum drana odio elementum scesue the monte.' },
                                  { num: '02', title: 'Closet Cleanse', desc: 'Lorem ipsum nisl quam nestibulum drana odio elementum monte.' },
                                  { num: '03', title: 'Shopping Tour', desc: 'Lorem ipsum nisl quam nestibulum drana odio elementum scesue the can.' }
                                ]).map((p: any, idx: number) => (
                                  <div key={idx} className="flex gap-4 items-start">
                                    <span 
                                      className="font-serif text-4xl sm:text-5xl font-light leading-none shrink-0" 
                                      style={{ color: settings.accentColor || '#B58D59' }}
                                    >
                                      {p.num || `0${idx + 1}`}
                                    </span>
                                    <div className="space-y-1.5">
                                      <h4 className="font-serif text-lg font-normal text-[#1a1a1a]">{p.title}</h4>
                                      <p className="text-xs text-[#666666] font-sans leading-relaxed">{p.desc}</p>
                                      <span className="inline-flex items-center gap-1.5 text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-[#b58d59] mt-1">
                                        <span>Shop Curated Pieces</span>
                                        <ArrowRight className="h-3 w-3" />
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 5. VIDEO BANNER */}
                        {sec.type === 'Video banner' && (
                          <div className="relative w-full h-[40vh] min-h-[340px] overflow-hidden bg-[#111111] flex items-center justify-center">
                            <div 
                              className="absolute inset-0 bg-cover bg-center"
                              style={{ backgroundImage: `url('${settings.imageUrl || 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1800&q=85'}')` }}
                            >
                              <div className="absolute inset-0 bg-black/45" />
                              <div className="absolute inset-0 bg-[#b58d59]/15 mix-blend-overlay" />
                            </div>

                            <div className="relative z-10 text-center text-white px-6 space-y-5">
                              <h2 className="font-serif text-2xl sm:text-4xl font-normal tracking-tight text-white leading-tight">
                                <span className="font-editorial-italic text-[#caa26c]">{settings.italicWord || 'Discover'}</span> {settings.title ? settings.title.replace(settings.italicWord || 'Discover', '').trim() : 'My Video Tips And Hints'}
                              </h2>
                              <div>
                                <div className="w-14 h-14 rounded-full border border-white/70 bg-white/10 text-white flex items-center justify-center mx-auto shadow-2xl">
                                  <Play className="h-5 w-5 fill-white text-white translate-x-0.5" />
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 6. STYLING PACKAGES / PLANS */}
                        {(sec.type === 'Styling Packages' || sec.type === 'Plans') && (
                          <div className="py-16 md:py-24 px-6 max-w-[1240px] mx-auto bg-white">
                            <div className="text-center mb-12 space-y-2">
                              <span className="text-[10px] tracking-[0.35em] font-sans font-bold uppercase text-[#888888] block">
                                {settings.badge || 'PRICING PLAN'}
                              </span>
                              <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-[#1a1a1a]">
                                {settings.title || 'Styling'} <span className="font-editorial-italic font-normal">{settings.italicTitle || 'Packages'}</span>
                              </h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                              {(settings.packages || [
                                {
                                  title: 'In-Home Styling',
                                  price: '$300',
                                  imageUrl: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=600&q=80',
                                  features: [
                                    { text: 'Complete closet audit & organization', included: true },
                                    { text: 'Color analysis & silhouette mapping', included: true },
                                    { text: 'Personalized digital lookbook', included: false }
                                  ],
                                  isFeatured: false,
                                  btnText: 'WORK WITH ME'
                                },
                                {
                                  title: 'Half Day Shopping',
                                  price: '$450',
                                  imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80',
                                  features: [
                                    { text: '4 hours private curated shopping tour', included: true },
                                    { text: 'Pre-selected garments ready in VIP suites', included: true },
                                    { text: 'Seasonal capsule wardrobe integration', included: false }
                                  ],
                                  isFeatured: true,
                                  btnText: 'WORK WITH ME'
                                },
                                {
                                  title: 'Full Day Shopping',
                                  price: '$600',
                                  imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80',
                                  features: [
                                    { text: 'Full 8 hours complete wardrobe overhaul', included: true },
                                    { text: 'Luxury boutique access & stylist discounts', included: true },
                                    { text: 'Comprehensive seasonal digital lookbook', included: true }
                                  ],
                                  isFeatured: false,
                                  btnText: 'WORK WITH ME'
                                }
                              ]).map((pkg: any, idx: number) => (
                                <div 
                                  key={idx} 
                                  className={`bg-white rounded-xs border transition-all flex flex-col justify-between overflow-hidden ${
                                    pkg.isFeatured ? 'border-[#b58d59] shadow-lg ring-1 ring-[#b58d59]/20' : 'border-[#e8e4dc]'
                                  }`}
                                >
                                  <div>
                                    <div className="h-44 w-full overflow-hidden bg-slate-100">
                                      <img 
                                        src={pkg.imageUrl || pkg.image || 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=600&q=80'} 
                                        alt={pkg.title}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    <div className="p-6 text-center space-y-3">
                                      <h3 className="font-serif text-lg font-normal text-[#1a1a1a]">{pkg.title}</h3>
                                      <div className="flex items-baseline justify-center gap-1.5">
                                        <span className="text-xs text-[#777777] font-sans font-light">starting at</span>
                                        <span className="font-serif text-2xl font-light text-[#b58d59]">{pkg.price}</span>
                                      </div>
                                      <div className="pt-3 border-t border-[#f0ece5] space-y-2 text-left text-xs text-[#666666]">
                                        {(pkg.features || []).map((f: any, fIdx: number) => (
                                          <div key={fIdx} className="flex items-center gap-2">
                                            {f.included !== false ? (
                                              <span className="text-[#b58d59] font-bold text-sm leading-none shrink-0">✓</span>
                                            ) : (
                                              <span className="text-[#999999] text-xs leading-none shrink-0">✕</span>
                                            )}
                                            <span className={f.included !== false ? 'text-[#444444]' : 'text-[#888888] line-through'}>
                                              {f.text}
                                            </span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="p-6 pt-0">
                                    <span className={`block w-full py-2.5 text-center text-[10px] font-sans font-bold uppercase tracking-[0.2em] rounded-xs ${
                                      pkg.isFeatured ? 'bg-[#b58d59] text-white' : 'bg-[#1a1a1a] text-white'
                                    }`}>
                                      {pkg.btnText || 'WORK WITH ME'}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="mt-8 p-5 bg-[#fbf9f6] border border-[#e8e4dc] rounded-xs flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                              <div className="space-y-0.5">
                                <h4 className="font-serif text-sm font-semibold text-[#1a1a1a]">Prefer to explore garments directly?</h4>
                                <p className="text-[11px] text-[#666666] font-sans">Browse Jade's full curated storefront collections and ready-to-wear pieces online.</p>
                              </div>
                              <span className="px-5 py-2 bg-[#111111] text-white text-[10px] font-sans font-bold uppercase tracking-[0.2em] rounded-xs flex items-center gap-1.5 shrink-0">
                                <ShoppingBag className="h-3 w-3 text-[#b58d59]" />
                                <span>Go to Shop Page (/collections/all)</span>
                              </span>
                            </div>
                          </div>
                        )}

                        {/* 7. CLIENT REVIEWS */}
                        {sec.type === 'Client Reviews' && (
                          <div className="py-16 md:py-24 bg-[#fbf9f6] border-y border-[#ece7de] px-6">
                            <div className="max-w-[1240px] mx-auto">
                              <div className="text-center mb-12 space-y-2">
                                <span className="text-[10px] tracking-[0.35em] font-sans font-bold uppercase text-[#888888] block">
                                  {settings.badge || 'CLIENTS REVIEWS'}
                                </span>
                                <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-[#1a1a1a]">
                                  {settings.title || 'What Clients Say'} <span className="font-editorial-italic font-normal">{settings.italicTitle || 'About Me'}</span>
                                </h2>
                              </div>

                              <div className="relative max-w-4xl mx-auto">
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                                  <div className="md:col-span-5 h-[320px] rounded-xs overflow-hidden shadow-xl border border-white bg-slate-100">
                                    <img 
                                      src={settings.imageUrl || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80'} 
                                      alt="Client portrait"
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="md:col-span-7 bg-white p-6 sm:p-10 shadow-xl rounded-xs border border-[#eee9df] relative">
                                    <span className="text-5xl font-serif text-[#ebd9bd] absolute top-2 right-4 select-none opacity-80 leading-none">“</span>
                                    <h3 className="font-serif text-lg sm:text-xl font-normal text-[#1a1a1a] mb-3">
                                      "{settings.quote || 'Highly recommend, thank you again!'}"
                                    </h3>
                                    <p className="text-xs text-[#555555] font-sans leading-relaxed mb-5 font-light">
                                      {settings.content || 'Jade is so lovely and did such a great job with my wedding dress along with bridal party and mother of the bride outfits... She understood exactly what flattered my shape while keeping me entirely comfortable.'}
                                    </p>
                                    <div className="flex items-center gap-3 pt-3 border-t border-[#f0ece5]">
                                      <img 
                                        src={settings.avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'} 
                                        alt={settings.author || 'Emily Brown'}
                                        className="w-9 h-9 rounded-full object-cover border border-[#b58d59]"
                                      />
                                      <div>
                                        <h4 className="font-serif text-sm font-semibold text-[#1a1a1a]">
                                          {settings.author || 'Emily Brown'}
                                        </h4>
                                        <span className="text-[9px] text-[#888888] font-sans uppercase tracking-wider block">
                                          {settings.role || 'Customer Review'}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 7B. FAQS ACCORDION */}
                        {sec.type === 'FAQs' && (
                          <FaqAccordionSection
                            section={sec}
                            selectedBlockId={selectedSectionId === sec.id ? selectedBlockId : null}
                            onSelectBlock={(blkId) => {
                              setSelectedSectionId(sec.id);
                              setSelectedBlockId(blkId);
                              setExpandedSections((prev) => ({ ...prev, [sec.id]: true }));
                            }}
                          />
                        )}

                        {/* 8. MY PORTFOLIO / IMAGES GALLERY */}
                        {(sec.type === 'My Portfolio' || sec.type === 'Images gallery') && (
                          <div className="py-16 md:py-24 px-6 max-w-[1240px] mx-auto bg-white">
                            <div className="text-center mb-12 space-y-2">
                              <span className="text-[10px] tracking-[0.35em] font-sans font-bold uppercase text-[#888888] block">
                                {settings.badge || 'MY PORTFOLIO'}
                              </span>
                              <h2 className="font-serif text-2xl sm:text-4xl font-normal text-[#1a1a1a] whitespace-pre-line">
                                {settings.title || 'Find Your Ideal Style and Look?'}
                              </h2>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                              {(settings.items || [
                                { image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80', title: 'Architectural Tailoring & Cream Trench', category: 'Editorial Streetwear' },
                                { image: 'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=800&q=80', title: 'Effortless Summer Linen Ensemble', category: 'Casual Resort' },
                                { image: 'https://images.unsplash.com/photo-1516762689617-e1cffcef479d?auto=format&fit=crop&w=800&q=80', title: 'Bohemian Sunhat & Warm Earth Tones', category: 'Seasonal Lookbook' },
                                { image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80', title: 'Modern Sport-Luxe & Monochrome', category: 'Contemporary Casual' },
                                { image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80', title: 'Pastel Blazer & Checked Silk Separates', category: 'Executive Style' },
                                { image: 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=800&q=80', title: 'Evening Velvet & Statement Eyewear', category: 'Gala & Red Carpet' }
                              ]).map((item: any, idx: number) => (
                                <div key={idx} className="group relative aspect-[3/4] rounded-xs overflow-hidden bg-slate-100 shadow-sm">
                                  <img 
                                    src={item.image} 
                                    alt={item.title}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
                                    <span className="text-[8px] uppercase tracking-[0.25em] text-[#dec196] font-sans font-bold">
                                      {item.category}
                                    </span>
                                    <h4 className="font-serif text-xs font-normal mt-0.5 leading-snug line-clamp-1">
                                      {item.title}
                                    </h4>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 9. NEWS & BLOG / BLOG POST */}
                        {(sec.type === 'News & Blog' || sec.type === 'Blog post') && (
                          <div className="py-16 md:py-24 bg-[#0f0f10] text-white px-6">
                            <div className="max-w-[1240px] mx-auto">
                              <div className="text-center mb-12 space-y-2">
                                <span className="text-[10px] tracking-[0.35em] font-sans font-bold uppercase text-[#888888] block">
                                  {settings.badge || 'LATEST NEWS'}
                                </span>
                                <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-white">
                                  {settings.title || 'News'} <span className="font-editorial-italic text-[#caa26c]">{settings.italicTitle || '& Blog'}</span>
                                </h2>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                                {(blogs && blogs.filter(b => b.status === 'Active').length > 0 ? blogs.filter(b => b.status === 'Active').slice(0, 2) : [
                                  {
                                    id: 'b1',
                                    title: 'How To Elevate Your Whimsical Wardrobe',
                                    category: 'FASHION STYLE',
                                    publishedAt: 'Dec 29, 2026',
                                    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80'
                                  },
                                  {
                                    id: 'b2',
                                    title: "Women's Business Formal Attire To Promote Your Style",
                                    category: 'BUSINESS STYLE',
                                    publishedAt: 'Dec 27, 2026',
                                    image: 'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=800&q=80'
                                  }
                                ]).map((b: any, bIdx: number) => {
                                  const dMatch = (b.publishedAt || '').match(/^([A-Za-z]{3})\s+(\d{1,2})/);
                                  const badgeMonth = dMatch ? dMatch[1].toUpperCase() : 'DEC';
                                  const badgeDay = dMatch ? dMatch[2].padStart(2, '0') : (bIdx === 0 ? '29' : '27');
                                  return (
                                    <div key={b.id || bIdx} className="bg-[#18181a] border border-white/10 rounded-xs overflow-hidden">
                                      <div className="relative h-56 overflow-hidden">
                                        <img 
                                          src={b.image || 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80'} 
                                          alt={b.title}
                                          className="w-full h-full object-cover"
                                        />
                                        <div className="absolute top-3 left-3 bg-white/95 text-[#1a1a1a] px-2.5 py-1 text-center shadow-md">
                                          <span className="block text-[7px] uppercase tracking-wider font-bold text-[#777777]">{badgeMonth}</span>
                                          <span className="block font-serif text-base font-bold leading-none text-[#b58d59]">{badgeDay}</span>
                                        </div>
                                      </div>
                                      <div className="p-5 space-y-1.5">
                                        <span className="text-[8px] uppercase tracking-[0.25em] text-[#caa26c] font-sans font-bold block">
                                          {b.category || 'FASHION STYLE'}
                                        </span>
                                        <h3 className="font-serif text-base font-normal text-white leading-snug line-clamp-2">
                                          {b.title}
                                        </h3>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 10. MAKE AN APPOINTMENT */}
                        {sec.type === 'Make An Appointment' && (
                          <div 
                            className="relative py-16 md:py-24 px-6 bg-cover bg-center overflow-hidden"
                            style={{ backgroundImage: `url('${settings.imageUrl || 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=1600&q=80'}')` }}
                          >
                            <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />

                            <div className="relative z-10 max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center text-white">
                              <div className="lg:col-span-6 space-y-5">
                                <p className="font-serif italic text-lg sm:text-2xl text-white/90 leading-relaxed font-light">
                                  "{settings.promptText || 'To submit an enquiry or to arrange an appointment please call me or alternatively please complete the form.'}"
                                </p>
                                <div className="pt-2 flex items-center gap-3.5">
                                  <div className="w-11 h-11 rounded-full bg-[#b58d59] flex items-center justify-center text-white shadow-lg shrink-0">
                                    <Phone className="h-5 w-5" />
                                  </div>
                                  <div>
                                    <span className="text-[9px] tracking-[0.25em] uppercase font-sans font-bold text-[#caa26c] block">
                                      CALL ME DIRECTLY
                                    </span>
                                    <span className="font-serif text-xl sm:text-2xl font-light text-white tracking-wide">
                                      {settings.phone || '800 123 4444'}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="lg:col-span-6 bg-white text-[#1a1a1a] p-6 sm:p-8 rounded-xs shadow-2xl border border-white/20">
                                <h3 className="font-serif text-xl font-normal text-[#1a1a1a] mb-4 text-center">
                                  {settings.formTitle || 'Make An Appointment'}
                                </h3>
                                <div className="space-y-3">
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <input 
                                      type="text" 
                                      placeholder="Your Name *"
                                      disabled
                                      className="w-full px-3 py-2 bg-[#fdfcfb] border border-[#e5e0d8] text-xs"
                                    />
                                    <input 
                                      type="text" 
                                      placeholder="Your Phone *"
                                      disabled
                                      className="w-full px-3 py-2 bg-[#fdfcfb] border border-[#e5e0d8] text-xs"
                                    />
                                  </div>
                                  <input 
                                    type="email" 
                                    placeholder="Your Email Address *"
                                    disabled
                                    className="w-full px-3 py-2 bg-[#fdfcfb] border border-[#e5e0d8] text-xs"
                                  />
                                  <textarea 
                                    rows={2}
                                    placeholder="Tell me about your styling goals..."
                                    disabled
                                    className="w-full px-3 py-2 bg-[#fdfcfb] border border-[#e5e0d8] text-xs"
                                  />
                                  <span className="block w-full py-3 bg-[#b58d59] text-white text-[10px] font-sans font-bold uppercase tracking-[0.25em] text-center shadow">
                                    {settings.buttonText || 'MAKE APPOINTMENT'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 11. BRAND LOGOS / LOGO LIST / BRAND LIST */}
                        {(sec.type === 'Brand Logos' || sec.type === 'Logo list' || sec.type === 'Brand list' || sec.type === 'Brands we offer') && (
                          <div className="py-10 bg-white border-b border-[#ece7de] overflow-hidden px-6">
                            <div className="max-w-[1240px] mx-auto">
                              <div className="flex flex-wrap items-center justify-between gap-6 md:gap-10 opacity-70 grayscale">
                                {(settings.logos || ["CHIPPY'S", "FASTLANE", "SWEETY.", "MIGHTY FURNITURES", "CARA INDOORS", "GOLDEN NET 109", "avant garde"]).map((logo: string, lIdx: number) => {
                                  if (logo.includes('FASTLANE')) {
                                    return (
                                      <div key={lIdx} className="flex items-center gap-1.5 font-sans font-black tracking-widest text-xs sm:text-sm text-[#222222]">
                                        <span className="h-3.5 w-1 bg-[#1a1a1a] inline-block" />
                                        <span>{logo}</span>
                                      </div>
                                    );
                                  }
                                  if (logo.includes('MIGHTY')) {
                                    return (
                                      <div key={lIdx} className="flex flex-col text-center font-sans">
                                        <span className="text-[9px] font-black tracking-[0.3em] uppercase text-[#1a1a1a]">MIGHTY</span>
                                        <span className="text-[7px] tracking-[0.2em] uppercase text-[#666666]">FURNITURES</span>
                                      </div>
                                    );
                                  }
                                  if (logo.includes('CARA')) {
                                    return (
                                      <div key={lIdx} className="flex items-center gap-1 text-[11px] font-bold tracking-widest text-[#333333]">
                                        <span>CARA</span>
                                        <span className="text-[8px] text-[#b58d59]">INDOORS</span>
                                      </div>
                                    );
                                  }
                                  return (
                                    <span key={lIdx} className="font-serif text-sm sm:text-base tracking-[0.2em] uppercase font-light text-[#111111]">
                                      {logo}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 12. EDITORIAL SHOP BANNER / CLEARANCE SALE */}
                        {(sec.type === 'Editorial Shop Banner' || sec.type === 'Shop Banner' || sec.type === 'Clearance Sale') && (
                          <div className="py-14 md:py-18 bg-gradient-to-r from-[#141416] via-[#1c1c1f] to-[#141416] text-white border-y border-[#b58d59]/30 relative overflow-hidden px-6">
                            <div className="absolute inset-0 bg-[radial-gradient(#b58d59_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none" />
                            <div className="relative max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
                              <div className="space-y-2 max-w-xl">
                                <span className="text-[9px] tracking-[0.35em] font-sans font-bold uppercase text-[#b58d59] block">
                                  {settings.badge || 'CURATED WARDROBE • READY-TO-WEAR'}
                                </span>
                                <h3 className="font-serif text-2xl sm:text-3xl font-normal text-white leading-tight">
                                  {settings.title || "Shop Jade's Curated Collection"}
                                </h3>
                                <p className="text-xs text-[#cccccc] font-sans font-light leading-relaxed">
                                  {settings.description || 'Explore hand-selected luxury tailoring, elevated silk separates, and signature wardrobe capsules.'}
                                </p>
                              </div>
                              <span className="px-7 py-3 bg-[#b58d59] text-white text-[10px] font-sans font-bold uppercase tracking-[0.25em] rounded-xs shadow-xl flex items-center gap-2 shrink-0">
                                <ShoppingBag className="h-3.5 w-3.5" />
                                <span>{settings.buttonText || 'SHOP NOW (/collections/all)'}</span>
                              </span>
                            </div>
                          </div>
                        )}

                        {/* 13. FEATURED COLLECTION */}
                        {sec.type === 'Featured collection' && (
                          <div className={`py-12 px-6 space-y-6 ${alignClass}`}>
                            <div className="space-y-1">
                              <h2 className="text-2xl font-serif font-bold" style={{ color: titleColor }}>
                                {settings.title || 'Featured Collection'}
                              </h2>
                              <p className="text-xs" style={{ color: textColor }}>
                                {settings.description || 'Explore our seasonal ready-to-wear curations.'}
                              </p>
                            </div>

                            {/* Live product cards grid */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                              {products.slice(0, settings.itemsCount || 4).map((p) => (
                                <div key={p.id} className="border border-slate-200 rounded-xl overflow-hidden bg-white text-left group/card shadow-2xs">
                                  <div className="aspect-3/4 bg-slate-100 overflow-hidden relative">
                                    <img 
                                      src={p.image || 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80'} 
                                      alt={p.title}
                                      className="w-full h-full object-cover group-hover/card:scale-105 transition-transform duration-300"
                                    />
                                    <span className="absolute top-2 left-2 bg-[#111] text-white text-[9px] uppercase font-bold px-1.5 py-0.5 rounded">
                                      New
                                    </span>
                                  </div>
                                  <div className="p-3 space-y-1">
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">{p.category || 'Atelier'}</span>
                                    <h4 className="text-xs font-bold text-slate-900 truncate">{p.title}</h4>
                                    <span className="text-xs font-black text-slate-900 block">£{p.price?.toFixed(2)}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 14. COLLECTION LIST */}
                        {sec.type === 'Collection list' && (
                          <div className={`py-12 px-6 space-y-6 ${alignClass}`}>
                            <div className="space-y-1">
                              <h2 className="text-2xl font-serif font-bold" style={{ color: titleColor }}>
                                {settings.title || 'Collections'}
                              </h2>
                              <p className="text-xs" style={{ color: textColor }}>
                                {settings.description || 'Handcrafted wardrobe capsules.'}
                              </p>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                              {collections.slice(0, 3).map((col) => (
                                <div key={col.id} className="relative rounded-xl overflow-hidden aspect-4/3 bg-slate-900 group/col shadow-sm">
                                  <img 
                                    src={col.image || 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=600&q=80'} 
                                    alt={col.title}
                                    className="w-full h-full object-cover opacity-75 group-hover/col:scale-105 transition-transform duration-300"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                                    <span className="text-white font-serif font-bold text-sm tracking-wide">{col.title}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 15. IMAGE WITH TEXT */}
                        {sec.type === 'Image with text' && (
                          <div className="py-12 px-6 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                            <div className="rounded-2xl overflow-hidden aspect-4/3 bg-slate-100 shadow-md">
                              <img 
                                src={settings.imageUrl || 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80'} 
                                alt="Section visual"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className={`space-y-4 ${alignClass}`}>
                              <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-[#d4af37] block">
                                {settings.subtitle || 'CURATED ELEGANCE'}
                              </span>
                              <h2 className="text-2xl sm:text-3xl font-serif font-bold" style={{ color: titleColor }}>
                                {settings.title || 'Image with text'}
                              </h2>
                              <p className="text-sm font-light leading-relaxed" style={{ color: textColor }}>
                                {settings.description || 'Pair text with an image to focus on your chosen product, collection, or blog post. Add details on availability, style, or even provide a review.'}
                              </p>
                              {settings.buttonText && (
                                <button className="px-5 py-2.5 bg-[#111111] text-white font-bold text-xs uppercase tracking-wider rounded-md hover:bg-black transition-colors">
                                  {settings.buttonText}
                                </button>
                              )}
                            </div>
                          </div>
                        )}

                        {/* 16. RICH TEXT */}
                        {sec.type === 'Rich text' && (
                          <div className={`py-14 px-6 max-w-3xl mx-auto space-y-4 ${alignClass}`}>
                            {(settings.badge || settings.subtitle) && (
                              <span className="text-[10px] tracking-[0.3em] uppercase font-sans font-bold text-[#b58d59] block">
                                {settings.badge || settings.subtitle}
                              </span>
                            )}
                            <h2 className="font-serif text-3xl sm:text-4xl font-normal" style={{ color: titleColor }}>
                              {settings.title || 'Atelier Story'}{' '}
                              {settings.italicTitle && <span className="font-editorial-italic text-[#b58d59]">{settings.italicTitle}</span>}
                            </h2>
                            {settings.description && (
                              <p className="text-xs sm:text-sm leading-relaxed font-sans max-w-2xl mx-auto" style={{ color: textColor }}>
                                {settings.description}
                              </p>
                            )}
                            {settings.buttonText && (
                              <div className="pt-2">
                                <span className="inline-block px-6 py-2.5 bg-[#1a1a1a] text-white text-[10px] font-sans font-bold uppercase tracking-[0.2em]">
                                  {settings.buttonText}
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* 17. DEFAULT FALLBACK FOR ANY OTHER CUSTOM SECTION TYPES */}
                        {!['Image banner', 'Hero banner', 'Slideshow', 'About Jade Tailor', 'My Services', 'Service Pillars', 'Text column with image', 'Video banner', 'Styling Packages', 'Plans', 'Client Reviews', 'FAQs', 'Rich text', 'My Portfolio', 'Images gallery', 'News & Blog', 'Blog post', 'Make An Appointment', 'Brand Logos', 'Logo list', 'Brand list', 'Brands we offer', 'Editorial Shop Banner', 'Shop Banner', 'Clearance Sale', 'Featured collection', 'Collection list', 'Image with text'].includes(sec.type) && (
                          <div className={`py-12 px-6 space-y-3 ${alignClass}`}>
                            <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#b58d59] block">
                              {settings.badge || settings.subtitle || getSectionLabel(sec.type)}
                            </span>
                            <h2 className="text-2xl font-serif font-normal" style={{ color: titleColor }}>
                              {settings.title || getSectionLabel(sec.type)}
                            </h2>
                            <p className="text-xs max-w-lg mx-auto leading-relaxed" style={{ color: textColor }}>
                              {settings.description || 'Customize this section and add extra content blocks in the settings panel.'}
                            </p>
                            {settings.buttonText && (
                              <div className="pt-1">
                                <span className="inline-block px-5 py-2 bg-[#111] text-white text-[10px] font-bold uppercase tracking-widest">
                                  {settings.buttonText}
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* CUSTOM BLOCKS APPENDED TO THIS SECTION */}
                        {sec.type !== 'FAQs' && Array.isArray(settings.blocks) && settings.blocks.length > 0 && (
                          <div
                            className={`px-6 pb-8 ${
                              ['Hero banner', 'Image banner', 'Slideshow', 'Video banner', 'News & Blog', 'Blog post', 'Editorial Shop Banner', 'Shop Banner', 'Clearance Sale'].includes(sec.type)
                                ? 'bg-[#141416]'
                                : ''
                            }`}
                          >
                            <SectionCustomBlocks
                              blocks={settings.blocks}
                              alignment={settings.alignment}
                              selectedBlockId={selectedSectionId === sec.id ? selectedBlockId : null}
                              onSelectBlock={(blkId) => {
                                setSelectedSectionId(sec.id);
                                setSelectedBlockId(blkId);
                                setExpandedSections((prev) => ({ ...prev, [sec.id]: true }));
                              }}
                              darkSurface={['Hero banner', 'Image banner', 'Slideshow', 'Video banner', 'News & Blog', 'Blog post', 'Editorial Shop Banner', 'Shop Banner', 'Clearance Sale'].includes(sec.type)}
                            />
                          </div>
                        )}

                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* --------------------------------------------------------------- */}
            {/* STOREFRONT PREVIEW FOOTER (MATCHING STOREFRONT FOOTER)          */}
            {/* --------------------------------------------------------------- */}
            <div className="bg-[#0e0e10] text-[#a0a0a5] border-t border-white/5 font-sans p-8 sm:p-12 text-left">
              <div className="max-w-[1240px] mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
                {/* Col 1: Contact */}
                <div className="space-y-3">
                  <h4 className="font-serif text-base font-normal text-white">Contact</h4>
                  <p className="text-[11px] text-[#8f8f94] font-light leading-relaxed">
                    {layoutSettings?.address || '0665 Broadway NY, New York 10001 United States of America'}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-white/90">
                    <Phone className="h-3 w-3 text-[#b58d59]" />
                    <span>{layoutSettings?.phone || '800 123 4444'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#8f8f94]">
                    <Mail className="h-3 w-3 text-[#b58d59]" />
                    <span>concierge@jadetailor.com</span>
                  </div>
                </div>

                {/* Col 2: Navigation */}
                <div className="space-y-3">
                  <h4 className="font-serif text-base font-normal text-white">Navigation</h4>
                  <ul className="space-y-1.5 text-[11px] text-[#8f8f94] font-light">
                    <li className="hover:text-white transition-colors">Home Page</li>
                    <li className="hover:text-white transition-colors">Curated Shop (/collections/all)</li>
                    <li className="hover:text-white transition-colors">Work With Me</li>
                    <li className="hover:text-white transition-colors">Personal Styling Packages</li>
                    <li className="hover:text-white transition-colors">Style Journal & Blog</li>
                  </ul>
                </div>

                {/* Col 3: Services */}
                <div className="space-y-3">
                  <h4 className="font-serif text-base font-normal text-white">Services</h4>
                  <ul className="space-y-1.5 text-[11px] text-[#8f8f94] font-light">
                    <li>Personal Wardrobe Styling</li>
                    <li>Closet Cleanse & Edit</li>
                    <li>Curated VIP Shopping Tour</li>
                    <li>Editorial & Photoshoots</li>
                    <li>Virtual Consultations</li>
                  </ul>
                </div>

                {/* Col 4: Newsletter */}
                <div className="space-y-3">
                  <h4 className="font-serif text-base font-normal text-white">Newsletter</h4>
                  <p className="text-[11px] text-[#8f8f94] font-light leading-relaxed">
                    Subscribe for exclusive style dispatches, trend forecasts, and private shopping releases.
                  </p>
                  <div className="flex gap-1.5">
                    <input 
                      type="email" 
                      placeholder="Your email address" 
                      disabled 
                      className="bg-white/5 border border-white/10 rounded-xs px-2.5 py-1.5 text-xs text-white w-full placeholder:text-white/40"
                    />
                    <button className="bg-[#b58d59] text-white px-3 py-1.5 rounded-xs text-[10px] font-bold uppercase tracking-wider shrink-0">
                      Join
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom Copyright */}
              <div className="max-w-[1240px] mx-auto mt-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] text-[#666666]">
                <div>
                  © {new Date().getFullYear()} {layoutSettings?.storeName || 'Jade Tailor Store'}. All rights reserved.
                </div>
                <div className="flex items-center gap-4 text-[#888888]">
                  <span>Privacy Policy</span>
                  <span>Terms & Conditions</span>
                  <span>Shipping & Returns</span>
                </div>
              </div>
            </div>

          </div>
        </main>

        {/* ===================================================================== */}
        {/* PANEL 3: RIGHT SIDEBAR (SECTION & BLOCK SETTINGS REPLICA)             */}
        {/* ===================================================================== */}
        <aside className="w-84 bg-white border-l border-slate-200 flex flex-col shrink-0 overflow-hidden shadow-xs z-20">
          
          {selectedSection ? (() => {
            const activeSectionBlocks = getSectionTreeBlocks(selectedSection);
            const selectedBlockDesc = selectedBlockId
              ? activeSectionBlocks.find((b) => b.id === selectedBlockId) || null
              : null;
            const nativeSpec = getSectionNativeArraySpec(selectedSection.type);

            if (selectedBlockDesc) {
              const blk = selectedBlockDesc.data || {};
              const isFaqBlock = selectedBlockDesc.arrayKey === 'faqItems' || blk.type === 'faq';
              const isPillarBlock = selectedBlockDesc.arrayKey === 'pillars';
              const isPackageBlock = selectedBlockDesc.arrayKey === 'packages';
              const isGalleryBlock = selectedBlockDesc.arrayKey === 'items';
              const isTrustOrIconOrStep = ['trustBadges', 'iconItems', 'howItWorksSteps'].includes(selectedBlockDesc.arrayKey || '');
              const isSlideBlock = selectedBlockDesc.arrayKey === 'slides';

              return (
                <div className="flex-1 flex flex-col overflow-hidden">
                  {/* Block Editor Header */}
                  <div className="p-3.5 px-4 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0 bg-slate-50/70">
                    <button
                      type="button"
                      onClick={() => setSelectedBlockId(null)}
                      className="flex items-center gap-1.5 font-serif text-sm font-semibold text-slate-900 hover:text-[#005bd3] transition-colors truncate cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{selectedBlockDesc.label}</span>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveSelectedBlock(selectedSection, selectedBlockDesc, -1)}
                        disabled={selectedBlockDesc.index === 0}
                        className="p-1.5 hover:bg-slate-200/70 rounded text-slate-500 disabled:opacity-30 cursor-pointer"
                        title="Move block up"
                      >
                        <MoveUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSelectedBlock(selectedSection, selectedBlockDesc, 1)}
                        className="p-1.5 hover:bg-slate-200/70 rounded text-slate-500 cursor-pointer"
                        title="Move block down"
                      >
                        <MoveDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSelectedBlock(selectedSection, selectedBlockDesc)}
                        className="p-1.5 hover:bg-rose-50 rounded text-slate-500 hover:text-rose-600 cursor-pointer"
                        title="Delete block"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Block Editor Controls */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
                    <div className="px-2.5 py-2 bg-[#eef4ff] border border-[#005bd3]/20 rounded-lg flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-[#005bd3]">
                        Editing block in {getSectionLabel(selectedSection.type)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedBlockId(null)}
                        className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 underline cursor-pointer whitespace-nowrap"
                      >
                        Section Settings
                      </button>
                    </div>

                    {isFaqBlock && (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Question</label>
                          <input
                            type="text"
                            value={selectedBlockDesc.source === 'array' ? (blk.q || '') : (blk.question || blk.title || '')}
                            onChange={(e) =>
                              updateSelectedBlock(
                                selectedSection,
                                selectedBlockDesc,
                                selectedBlockDesc.source === 'array' ? { q: e.target.value } : { question: e.target.value, title: e.target.value }
                              )
                            }
                            placeholder="Enter question..."
                            className="w-full p-2 border border-slate-250 rounded-lg text-slate-800 font-medium text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Answer</label>
                          <textarea
                            rows={5}
                            value={selectedBlockDesc.source === 'array' ? (blk.a || '') : (blk.answer || blk.text || '')}
                            onChange={(e) =>
                              updateSelectedBlock(
                                selectedSection,
                                selectedBlockDesc,
                                selectedBlockDesc.source === 'array' ? { a: e.target.value } : { answer: e.target.value, text: e.target.value }
                              )
                            }
                            placeholder="Write the detailed answer..."
                            className="w-full p-2 border border-slate-250 rounded-lg text-slate-800 font-medium text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {isPillarBlock && (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Pillar Number</label>
                          <input
                            type="text"
                            value={blk.num || ''}
                            onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { num: e.target.value })}
                            placeholder="01"
                            className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Pillar Title</label>
                          <input
                            type="text"
                            value={blk.title || ''}
                            onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { title: e.target.value })}
                            className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Description</label>
                          <textarea
                            rows={3}
                            value={blk.desc || ''}
                            onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { desc: e.target.value })}
                            className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {isPackageBlock && (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Package Title</label>
                          <input
                            type="text"
                            value={blk.title || ''}
                            onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { title: e.target.value })}
                            className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Starting Price</label>
                          <input
                            type="text"
                            value={blk.price || ''}
                            onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { price: e.target.value })}
                            placeholder="$300"
                            className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Package Photo</label>
                          <ImageUploadInput
                            label=""
                            value={blk.imageUrl || blk.image || ''}
                            onChange={(url) => updateSelectedBlock(selectedSection, selectedBlockDesc, { imageUrl: url })}
                            placeholder="Image URL..."
                            accept="image/*"
                            resourceType="image"
                            allowMediaLibrary={true}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Button Label</label>
                          <input
                            type="text"
                            value={blk.btnText || ''}
                            onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { btnText: e.target.value })}
                            placeholder="WORK WITH ME"
                            className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                          />
                        </div>
                        <label className="flex items-center gap-2 pt-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!blk.isFeatured}
                            onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { isFeatured: e.target.checked })}
                            className="h-4 w-4 accent-[#005bd3]"
                          />
                          <span className="text-[11px] font-bold text-slate-700">Highlight as Featured Package</span>
                        </label>
                      </div>
                    )}

                    {isGalleryBlock && (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Look Title</label>
                          <input
                            type="text"
                            value={blk.title || ''}
                            onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { title: e.target.value })}
                            className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Category</label>
                          <input
                            type="text"
                            value={blk.category || ''}
                            onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { category: e.target.value })}
                            className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Image</label>
                          <ImageUploadInput
                            label=""
                            value={blk.image || blk.imageUrl || ''}
                            onChange={(url) => updateSelectedBlock(selectedSection, selectedBlockDesc, { image: url })}
                            placeholder="Image URL..."
                            accept="image/*"
                            resourceType="image"
                            allowMediaLibrary={true}
                          />
                        </div>
                      </div>
                    )}

                    {isTrustOrIconOrStep && (
                      <div className="space-y-3">
                        {selectedBlockDesc.arrayKey === 'howItWorksSteps' && (
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">Step Number</label>
                            <input
                              type="text"
                              value={blk.stepNumber || ''}
                              onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { stepNumber: e.target.value })}
                              className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                            />
                          </div>
                        )}
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Title</label>
                          <input
                            type="text"
                            value={blk.title || ''}
                            onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { title: e.target.value })}
                            className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Description</label>
                          <textarea
                            rows={3}
                            value={blk.description || ''}
                            onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { description: e.target.value })}
                            className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {isSlideBlock && (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Slide Heading</label>
                          <input
                            type="text"
                            value={blk.title || ''}
                            onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { title: e.target.value })}
                            className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Subtitle</label>
                          <input
                            type="text"
                            value={blk.subtitle || ''}
                            onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { subtitle: e.target.value })}
                            className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Slide Image</label>
                          <ImageUploadInput
                            label=""
                            value={blk.imageUrl || ''}
                            onChange={(url) => updateSelectedBlock(selectedSection, selectedBlockDesc, { imageUrl: url })}
                            accept="image/*"
                            resourceType="image"
                            allowMediaLibrary={true}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Button Text</label>
                          <input
                            type="text"
                            value={blk.buttonText || ''}
                            onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { buttonText: e.target.value })}
                            className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {/* General Custom Block Editors (settings.blocks items) */}
                    {selectedBlockDesc.source === 'blocks' && !isFaqBlock && (
                      <div className="space-y-3">
                        {blk.type === 'divider' ? (
                          <p className="text-[11px] text-slate-500">
                            Editorial hairline divider block. Use the move or delete buttons above to adjust its placement.
                          </p>
                        ) : (
                          <>
                            {(blk.type === 'heading' || blk.type === 'feature') && (
                              <div>
                                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                  {blk.type === 'feature' ? 'Number / Badge' : 'Eyebrow Tag'}
                                </label>
                                <input
                                  type="text"
                                  value={blk.type === 'feature' ? (blk.badge || '') : (blk.subtitle || '')}
                                  onChange={(e) =>
                                    updateSelectedBlock(
                                      selectedSection,
                                      selectedBlockDesc,
                                      blk.type === 'feature' ? { badge: e.target.value } : { subtitle: e.target.value }
                                    )
                                  }
                                  className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                                />
                              </div>
                            )}

                            {(blk.type === 'text' || blk.type === 'heading' || blk.type === 'image' || blk.type === 'feature') && (
                              <div>
                                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                  {blk.type === 'image' ? 'Image Caption' : 'Title'}
                                </label>
                                <input
                                  type="text"
                                  value={blk.title || ''}
                                  onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { title: e.target.value })}
                                  className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                                />
                              </div>
                            )}

                            {(blk.type === 'text' || blk.type === 'feature') && (
                              <div>
                                <label className="block text-[11px] font-bold text-slate-700 mb-1">Body Copy</label>
                                <textarea
                                  rows={4}
                                  value={blk.text || ''}
                                  onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { text: e.target.value })}
                                  className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                                />
                              </div>
                            )}

                            {(blk.type === 'button' || blk.type === 'buttons') && (
                              <>
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Button Text</label>
                                  <input
                                    type="text"
                                    value={blk.buttonText || blk.title || ''}
                                    onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { buttonText: e.target.value, title: e.target.value })}
                                    className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Button Link</label>
                                  <input
                                    type="text"
                                    value={blk.buttonLink || blk.linkUrl || ''}
                                    onChange={(e) => updateSelectedBlock(selectedSection, selectedBlockDesc, { buttonLink: e.target.value, linkUrl: e.target.value })}
                                    placeholder="/collections/all or /pages/contact"
                                    className="w-full p-2 border border-slate-250 rounded-lg text-xs"
                                  />
                                </div>
                              </>
                            )}

                            {blk.type === 'image' && (
                              <div>
                                <label className="block text-[11px] font-bold text-slate-700 mb-1">Block Image</label>
                                <ImageUploadInput
                                  label=""
                                  value={blk.imageUrl || ''}
                                  onChange={(url) => updateSelectedBlock(selectedSection, selectedBlockDesc, { imageUrl: url })}
                                  accept="image/*"
                                  resourceType="image"
                                  allowMediaLibrary={true}
                                />
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    )}

                    <div className="pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => deleteSelectedBlock(selectedSection, selectedBlockDesc)}
                        className="w-full py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-650 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors border border-rose-200 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove block</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            return (
            <div className="flex-1 flex flex-col overflow-hidden">
              
              {/* Top Settings Header */}
              <div className="p-3.5 px-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2 truncate">
                  <div className="p-1 rounded bg-slate-100 text-slate-700 shrink-0">
                    {getSectionIcon(selectedSection.type)}
                  </div>
                  <h3 className="font-serif text-sm font-semibold text-slate-900 truncate">
                    {getSectionLabel(selectedSection.type)}
                  </h3>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => duplicateSection(selectedSection.id)}
                    className="p-1.5 hover:bg-slate-100 rounded-md text-slate-500 hover:text-slate-800 transition-colors"
                    title="Duplicate section"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSection(selectedSection.id)}
                    className="p-1.5 hover:bg-rose-50 rounded-md text-slate-500 hover:text-rose-600 transition-colors"
                    title="Delete section"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedSectionId(null)}
                    className="p-1.5 hover:bg-slate-100 rounded-md text-slate-400 hover:text-slate-600 transition-colors"
                    title="Close settings"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Scrollable Settings Controls */}
              <div className="flex-1 overflow-y-auto p-4 space-y-6 text-xs divide-y divide-slate-100 scrollbar-thin">

                {/* 0. SECTION BLOCKS MANAGER */}
                <div className="space-y-2.5 pb-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500 font-mono tabular-nums">
                      Section Blocks ({activeSectionBlocks.length})
                    </span>
                    {nativeSpec ? (
                      <button
                        type="button"
                        onClick={() => handleAddNativeOrCustomBlock(selectedSection, '__native__')}
                        className="text-[11px] font-bold text-[#005bd3] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Add {nativeSpec.nativeLabel.split(' ')[0]}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAddNativeOrCustomBlock(selectedSection, 'text')}
                        className="text-[11px] font-bold text-[#005bd3] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Add block</span>
                      </button>
                    )}
                  </div>

                  {activeSectionBlocks.length > 0 && (
                    <div className="space-y-1 max-h-44 overflow-y-auto pr-0.5">
                      {activeSectionBlocks.map((blk) => (
                        <button
                          key={blk.id}
                          type="button"
                          onClick={() => setSelectedBlockId(blk.id)}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#005bd3]/40 hover:bg-[#f5f8ff] text-left transition-colors cursor-pointer group"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[9px] font-mono font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                              {blk.badge}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-700 truncate group-hover:text-[#005bd3]">
                              {blk.label}
                            </span>
                          </div>
                          <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Quick Block Type Buttons */}
                  <div className="pt-1 flex flex-wrap gap-1.5">
                    {CUSTOM_BLOCK_TYPES.map((bt) => (
                      <button
                        key={bt.type}
                        type="button"
                        onClick={() => handleAddNativeOrCustomBlock(selectedSection, bt.type)}
                        className="px-2 py-1 text-[10px] font-semibold bg-slate-50 hover:bg-[#eef4ff] text-slate-600 hover:text-[#005bd3] border border-slate-200 rounded-md transition-colors cursor-pointer"
                      >
                        + {bt.label}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* 1. MEDIA / IMAGE PICKER 1 & 2 */}
                <div className="space-y-4 pt-1">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="block text-[11px] font-bold text-slate-700">
                        {selectedSection.type === 'About Jade Tailor' ? 'First Image (Jade Portrait)' : 'Primary Media Image'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowStockImageModal(selectedSection.id)}
                        className="text-[10px] text-indigo-650 hover:text-indigo-800 font-bold hover:underline cursor-pointer"
                      >
                        Explore free images
                      </button>
                    </div>
                    <ImageUploadInput
                      label=""
                      value={selectedSection.settings.imageUrl || ''}
                      onChange={(url) => updateSectionSettings(selectedSection.id, { imageUrl: url })}
                      placeholder="Cloudinary CDN or image URL..."
                      accept="image/*"
                      resourceType="image"
                      allowMediaLibrary={true}
                    />
                  </div>

                  {/* Optional Image 2 */}
                  <div className="pt-1 border-t border-slate-100">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                      {selectedSection.type === 'About Jade Tailor' 
                        ? 'Second Image (Client Styling Photo)' 
                        : 'Secondary Image 2 (Optional)'}
                    </label>
                    <ImageUploadInput
                      label=""
                      value={selectedSection.settings.image2Url || selectedSection.settings.imageUrl2 || ''}
                      onChange={(url) => updateSectionSettings(selectedSection.id, { image2Url: url, imageUrl2: url })}
                      placeholder="Second image URL (e.g. client styling photo or side-by-side)..."
                      accept="image/*"
                      resourceType="image"
                      allowMediaLibrary={true}
                    />
                    {selectedSection.type === 'About Jade Tailor' && (
                      <p className="text-[10px] text-slate-400 mt-1">
                        This is the layered second photo appearing in the About Jade Tailor section.
                      </p>
                    )}
                  </div>
                </div>

                {/* 2. OVERLAY OPACITY SLIDER (FROM USER SCREENSHOT) */}
                <div className="pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-700">Overlay opacity</label>
                    <span className="text-[11px] font-mono font-bold text-slate-600">
                      {selectedSection.settings.overlayOpacity ?? 40}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={selectedSection.settings.overlayOpacity ?? 40}
                    onChange={(e) => updateSectionSettings(selectedSection.id, { overlayOpacity: Number(e.target.value) })}
                    className="w-full accent-[#005bd3] cursor-pointer"
                  />
                </div>

                {/* 3. HEIGHT & ANIMATION DROPDOWNS (FROM SCREENSHOT) */}
                <div className="pt-4 space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Height</label>
                    <select
                      value={selectedSection.settings.height || 'Large'}
                      onChange={(e) => updateSectionSettings(selectedSection.id, { height: e.target.value })}
                      className="w-full p-2 border border-slate-250 rounded-lg bg-white text-slate-800 font-medium focus:ring-2 focus:ring-[#005bd3] focus:outline-none"
                    >
                      <option value="Adapt to image">Adapt to image</option>
                      <option value="Small">Small</option>
                      <option value="Medium">Medium</option>
                      <option value="Large">Large</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Animation</label>
                    <select
                      value={selectedSection.settings.animation || 'None'}
                      onChange={(e) => updateSectionSettings(selectedSection.id, { animation: e.target.value })}
                      className="w-full p-2 border border-slate-250 rounded-lg bg-white text-slate-800 font-medium focus:ring-2 focus:ring-[#005bd3] focus:outline-none"
                    >
                      <option value="None">None</option>
                      <option value="Fade in">Fade in</option>
                      <option value="Ambient movement">Ambient movement</option>
                      <option value="Zoom in">Zoom in</option>
                    </select>
                  </div>
                </div>

                {/* 4. CONTENT ALIGNMENT & POSITION (FROM SCREENSHOT) */}
                <div className="pt-4 space-y-3">
                  <span className="text-[11px] font-semibold text-slate-500 block">Content</span>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Position</label>
                    <select
                      value={selectedSection.settings.position || 'Bottom Center'}
                      onChange={(e) => updateSectionSettings(selectedSection.id, { position: e.target.value })}
                      className="w-full p-2 border border-slate-250 rounded-lg bg-white text-slate-800 font-medium focus:ring-2 focus:ring-[#005bd3] focus:outline-none"
                    >
                      <option value="Top Left">Top Left</option>
                      <option value="Top Center">Top Center</option>
                      <option value="Top Right">Top Right</option>
                      <option value="Middle Left">Middle Left</option>
                      <option value="Middle Center">Middle Center</option>
                      <option value="Middle Right">Middle Right</option>
                      <option value="Bottom Left">Bottom Left</option>
                      <option value="Bottom Center">Bottom Center</option>
                      <option value="Bottom Right">Bottom Right</option>
                    </select>
                  </div>

                  {/* Alignment Segmented Buttons */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Alignment</label>
                    <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg border border-slate-250">
                      {['Left', 'Center', 'Right'].map((align) => (
                        <button
                          key={align}
                          type="button"
                          onClick={() => updateSectionSettings(selectedSection.id, { alignment: align })}
                          className={`py-1 text-xs font-semibold rounded-md transition-colors ${
                            (selectedSection.settings.alignment || 'Center') === align
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {align}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Container toggle */}
                  <div className="flex items-center justify-between pt-1">
                    <label className="text-[11px] font-bold text-slate-700 cursor-pointer">Show container</label>
                    <input
                      type="checkbox"
                      checked={!!selectedSection.settings.showContainer}
                      onChange={(e) => updateSectionSettings(selectedSection.id, { showContainer: e.target.checked })}
                      className="h-4 w-4 rounded accent-[#005bd3] cursor-pointer"
                    />
                  </div>

                  {/* Color Scheme Picker */}
                  <div className="pt-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5">Color scheme</label>
                    <div className="grid grid-cols-5 gap-2">
                      {[
                        { bg: '#FFFFFF', text: '#111827', label: 'Scheme 1' },
                        { bg: '#F9FAFB', text: '#1F2937', label: 'Scheme 2' },
                        { bg: '#111827', text: '#F9FAFB', label: 'Scheme 3' },
                        { bg: '#05164E', text: '#FFFFFF', label: 'Accent 1' },
                        { bg: '#1E1B4B', text: '#E0E7FF', label: 'Accent 2' }
                      ].map((scheme, sIdx) => (
                        <button
                          key={sIdx}
                          type="button"
                          onClick={() => updateSectionSettings(selectedSection.id, {
                            backgroundColor: scheme.bg,
                            headingColor: scheme.text,
                            textColor: scheme.text === '#FFFFFF' ? '#E5E7EB' : '#4B5563'
                          })}
                          className={`h-9 rounded-lg border-2 flex items-center justify-center font-bold text-xs transition-transform hover:scale-105 ${
                            selectedSection.settings.backgroundColor === scheme.bg ? 'border-[#005bd3] ring-2 ring-blue-300' : 'border-slate-250'
                          }`}
                          style={{ backgroundColor: scheme.bg, color: scheme.text }}
                        >
                          Aa
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 5. TEXT CONTENT & BUTTON CONTROLS */}
                <div className="pt-4 space-y-3">
                  <span className="text-[11px] font-semibold text-slate-500 block">Typography & Content</span>

                  {/* Eyebrow / Badge */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Badge / Eyebrow Tag</label>
                    <input
                      type="text"
                      value={selectedSection.settings.badge || ''}
                      onChange={(e) => updateSectionSettings(selectedSection.id, { badge: e.target.value })}
                      placeholder="e.g. ABOUT JADE TAILOR or WHAT I DO"
                      className="w-full p-2 border border-slate-250 rounded-lg text-slate-800 font-medium text-xs focus:ring-2 focus:ring-[#005bd3] focus:outline-none"
                    />
                  </div>

                  {/* Heading */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Heading</label>
                    <input
                      type="text"
                      value={selectedSection.settings.title || ''}
                      onChange={(e) => updateSectionSettings(selectedSection.id, { title: e.target.value })}
                      placeholder="e.g. Find Your Style or Elevate Your Style"
                      className="w-full p-2 border border-slate-250 rounded-lg text-slate-800 font-medium text-xs focus:ring-2 focus:ring-[#005bd3] focus:outline-none"
                    />
                  </div>

                  {/* Italic Accent Word / Subtitle */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Italic Editorial Accent Word</label>
                    <input
                      type="text"
                      value={selectedSection.settings.italicTitle || selectedSection.settings.italicWord || ''}
                      onChange={(e) => updateSectionSettings(selectedSection.id, { 
                        italicTitle: e.target.value,
                        italicWord: e.target.value
                      })}
                      placeholder="e.g. With Me or Services"
                      className="w-full p-2 border border-slate-250 rounded-lg text-slate-800 font-medium text-xs focus:ring-2 focus:ring-[#005bd3] focus:outline-none"
                    />
                  </div>

                  {/* Subtitle */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Subtitle / Tagline</label>
                    <input
                      type="text"
                      value={selectedSection.settings.subtitle || ''}
                      onChange={(e) => updateSectionSettings(selectedSection.id, { subtitle: e.target.value })}
                      placeholder="e.g. JADE TAILOR • PERSONAL STYLIST"
                      className="w-full p-2 border border-slate-250 rounded-lg text-slate-800 font-medium text-xs focus:ring-2 focus:ring-[#005bd3] focus:outline-none"
                    />
                  </div>

                  {/* Description Text */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Description Text</label>
                    <textarea
                      rows={3}
                      value={selectedSection.settings.description || ''}
                      onChange={(e) => updateSectionSettings(selectedSection.id, { description: e.target.value })}
                      placeholder="Section narrative, biography, or overview text..."
                      className="w-full p-2 border border-slate-250 rounded-lg text-slate-800 font-medium text-xs focus:ring-2 focus:ring-[#005bd3] focus:outline-none"
                    />
                  </div>

                  {/* Specific fields for About Jade Tailor */}
                  {selectedSection.type === 'About Jade Tailor' && (
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3.5">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-[#b58d59]" />
                          About Jade Tailor (Double Image & Bio)
                        </span>
                        <span className="text-[9px] text-slate-400 font-medium">Profile Settings</span>
                      </div>

                      {/* Second Image Direct Configuration */}
                      <div className="space-y-1.5 p-2.5 bg-white rounded-lg border border-slate-200">
                        <div className="flex items-center justify-between">
                          <label className="block text-[11px] font-bold text-slate-800">
                            Second Image (Client Styling Photo)
                          </label>
                          <span className="text-[9px] font-bold text-[#b58d59] bg-[#b58d59]/10 px-1.5 py-0.5 rounded">
                            Layered Image
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500">
                          This is the second overlapping photograph shown in the About section alongside Jade's portrait.
                        </p>
                        <ImageUploadInput
                          label=""
                          value={selectedSection.settings.image2Url || selectedSection.settings.imageUrl2 || ''}
                          onChange={(url) => updateSectionSettings(selectedSection.id, { image2Url: url, imageUrl2: url })}
                          placeholder="Second image URL or upload file..."
                          accept="image/*"
                          resourceType="image"
                          allowMediaLibrary={true}
                        />
                      </div>

                      {/* Second Bio Paragraph */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Bio Second Paragraph (Optional)</label>
                        <textarea
                          rows={2}
                          value={selectedSection.settings.description2 || ''}
                          onChange={(e) => updateSectionSettings(selectedSection.id, { description2: e.target.value })}
                          placeholder="Second paragraph of biography..."
                          className="w-full p-2 border border-slate-250 rounded bg-white text-xs"
                        />
                      </div>

                      {/* Bio Stat Callouts */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Bio Stat Callouts</label>
                        <p className="text-[9px] text-slate-400 mb-1">Comma-separated credentials shown with golden checkmarks</p>
                        <input
                          type="text"
                          value={Array.isArray(selectedSection.settings.stats) ? selectedSection.settings.stats.join(', ') : (selectedSection.settings.stats || '')}
                          onChange={(e) => {
                            const arr = e.target.value.split(',').map((s: string) => s.trim()).filter(Boolean);
                            updateSectionSettings(selectedSection.id, { stats: arr });
                          }}
                          placeholder="7+ years of work, 150+ free consultations, 90+ happy clients"
                          className="w-full p-2 border border-slate-250 rounded bg-white text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {/* Specific fields for Service / Card */}
                  {(selectedSection.type === 'My Services' || selectedSection.settings.cardTitle) && (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wide block">Featured Service Card</span>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Card Title</label>
                        <input
                          type="text"
                          value={selectedSection.settings.cardTitle || ''}
                          onChange={(e) => updateSectionSettings(selectedSection.id, { cardTitle: e.target.value })}
                          placeholder="e.g. Individual Consultation"
                          className="w-full p-1.5 border border-slate-250 rounded bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Card Description</label>
                        <textarea
                          rows={2}
                          value={selectedSection.settings.cardDescription || ''}
                          onChange={(e) => updateSectionSettings(selectedSection.id, { cardDescription: e.target.value })}
                          placeholder="Comprehensive deep dive into personal aesthetic..."
                          className="w-full p-1.5 border border-slate-250 rounded bg-white text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {/* Specific fields for Appointment / Contact */}
                  {(selectedSection.type === 'Make An Appointment' || selectedSection.settings.phone) && (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wide block">Direct Contact & Form</span>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Direct Phone</label>
                        <input
                          type="text"
                          value={selectedSection.settings.phone || ''}
                          onChange={(e) => updateSectionSettings(selectedSection.id, { phone: e.target.value })}
                          placeholder="800 123 4444"
                          className="w-full p-1.5 border border-slate-250 rounded bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Prompt Text</label>
                        <input
                          type="text"
                          value={selectedSection.settings.promptText || ''}
                          onChange={(e) => updateSectionSettings(selectedSection.id, { promptText: e.target.value })}
                          placeholder="To submit an enquiry or to arrange an appointment..."
                          className="w-full p-1.5 border border-slate-250 rounded bg-white text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {/* Specific fields for Video */}
                  {(selectedSection.type === 'Video banner' || selectedSection.settings.videoUrl || selectedSection.settings.videoMp4Url) && (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                          <Video className="h-3.5 w-3.5 text-indigo-600" />
                          Video Banner Settings
                        </span>
                        <span className="text-[8px] bg-indigo-100 text-indigo-800 font-bold px-1.5 py-0.5 rounded">
                          Cloudinary & Database
                        </span>
                      </div>

                      {/* Native / Cloudinary Video Upload */}
                      <ImageUploadInput
                        label="Upload Cloudinary MP4 Video"
                        value={selectedSection.settings.videoMp4Url || ''}
                        onChange={(url) => updateSectionSettings(selectedSection.id, { videoMp4Url: url })}
                        placeholder="MP4 video URL or upload file..."
                        accept="video/mp4,video/*"
                        resourceType="video"
                        allowMediaLibrary={true}
                      />

                      {/* YouTube Fallback / Alternative */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-0.5">YouTube Video ID / URL (Alternative)</label>
                        <input
                          type="text"
                          value={selectedSection.settings.videoUrl || ''}
                          onChange={(e) => updateSectionSettings(selectedSection.id, { videoUrl: e.target.value })}
                          placeholder="e.g. dQw4w9WgXcQ"
                          className="w-full p-1.5 border border-slate-250 rounded bg-white text-xs font-mono"
                        />
                        <p className="text-[9px] text-slate-400 mt-0.5">Used if no native MP4 video is provided.</p>
                      </div>

                      {/* Video Poster Image */}
                      <div>
                        <ImageUploadInput
                          label="Video Poster / Cover Image"
                          value={selectedSection.settings.imageUrl || ''}
                          onChange={(url) => updateSectionSettings(selectedSection.id, { imageUrl: url })}
                          placeholder="Poster image before video plays..."
                          accept="image/*"
                          resourceType="image"
                          allowMediaLibrary={true}
                        />
                      </div>
                    </div>
                  )}

                  {/* Specific fields for FAQs Accordion */}
                  {selectedSection.type === 'FAQs' && (() => {
                    const faqList = Array.isArray(selectedSection.settings.faqItems) && selectedSection.settings.faqItems.length > 0
                      ? selectedSection.settings.faqItems
                      : DEFAULT_FAQ_ITEMS;

                    return (
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                            <HelpCircle className="h-3.5 w-3.5 text-[#b58d59]" />
                            FAQ Accordion Questions
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const next = [
                                ...JSON.parse(JSON.stringify(faqList)),
                                { q: `New Question ${faqList.length + 1}`, a: 'Provide a clear answer here.' },
                              ];
                              updateSectionSettings(selectedSection.id, { faqItems: next });
                            }}
                            className="text-[10px] font-bold text-[#005bd3] hover:underline flex items-center gap-0.5 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                            <span>Add FAQ</span>
                          </button>
                        </div>

                        <div className="space-y-2.5">
                          {faqList.map((item: any, fIdx: number) => (
                            <div key={fIdx} className="p-2.5 bg-white border border-slate-200 rounded-lg space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Item #{fIdx + 1}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = [...JSON.parse(JSON.stringify(faqList))];
                                    next.splice(fIdx, 1);
                                    updateSectionSettings(selectedSection.id, { faqItems: next });
                                  }}
                                  className="text-slate-400 hover:text-rose-600 p-0.5 cursor-pointer"
                                  title="Remove question"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                              <input
                                type="text"
                                value={item.q || item.question || ''}
                                onChange={(e) => {
                                  const next = [...JSON.parse(JSON.stringify(faqList))];
                                  next[fIdx] = { ...next[fIdx], q: e.target.value };
                                  updateSectionSettings(selectedSection.id, { faqItems: next });
                                }}
                                placeholder="Question..."
                                className="w-full p-1.5 border border-slate-250 rounded text-xs font-semibold text-slate-800"
                              />
                              <textarea
                                rows={2}
                                value={item.a || item.answer || ''}
                                onChange={(e) => {
                                  const next = [...JSON.parse(JSON.stringify(faqList))];
                                  next[fIdx] = { ...next[fIdx], a: e.target.value };
                                  updateSectionSettings(selectedSection.id, { faqItems: next });
                                }}
                                placeholder="Answer..."
                                className="w-full p-1.5 border border-slate-250 rounded text-xs text-slate-700"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Specific fields for Client Review */}
                  {(selectedSection.type === 'Client Reviews' || (selectedSection.type !== 'FAQs' && selectedSection.settings.quote)) && (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wide block">Testimonial Data</span>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Quote Headline</label>
                        <input
                          type="text"
                          value={selectedSection.settings.quote || ''}
                          onChange={(e) => updateSectionSettings(selectedSection.id, { quote: e.target.value })}
                          placeholder="Highly recommend, thank you again!"
                          className="w-full p-1.5 border border-slate-250 rounded bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Author Name</label>
                        <input
                          type="text"
                          value={selectedSection.settings.author || ''}
                          onChange={(e) => updateSectionSettings(selectedSection.id, { author: e.target.value })}
                          placeholder="Emily Brown"
                          className="w-full p-1.5 border border-slate-250 rounded bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Role / Subtitle</label>
                        <input
                          type="text"
                          value={selectedSection.settings.role || ''}
                          onChange={(e) => updateSectionSettings(selectedSection.id, { role: e.target.value })}
                          placeholder="Customer Review"
                          className="w-full p-1.5 border border-slate-250 rounded bg-white text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {/* Button label & link */}
                  <div className="space-y-2 pt-1">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Button label</label>
                      <input
                        type="text"
                        value={selectedSection.settings.buttonText || ''}
                        onChange={(e) => updateSectionSettings(selectedSection.id, { buttonText: e.target.value })}
                        placeholder="e.g. WORK WITH JADE or LEARN MORE"
                        className="w-full p-2 border border-slate-250 rounded-lg text-slate-800 font-medium text-xs focus:ring-2 focus:ring-[#005bd3] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Button link</label>
                      <input
                        type="text"
                        value={selectedSection.settings.buttonLink || ''}
                        onChange={(e) => updateSectionSettings(selectedSection.id, { buttonLink: e.target.value })}
                        placeholder="#appointment-section or /collections/all"
                        className="w-full p-2 border border-slate-250 rounded-lg text-slate-800 font-medium text-xs focus:ring-2 focus:ring-[#005bd3] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 6. MOBILE LAYOUT CONTROLS (FROM SCREENSHOT) */}
                <div className="pt-4 space-y-3">
                  <span className="text-[11px] font-semibold text-slate-500 block">Mobile layout</span>

                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold text-slate-700 cursor-pointer">Stack images</label>
                    <input
                      type="checkbox"
                      checked={!!selectedSection.settings.stackImages}
                      onChange={(e) => updateSectionSettings(selectedSection.id, { stackImages: e.target.checked })}
                      className="h-4 w-4 rounded accent-[#005bd3] cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">Alignment</label>
                    <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg border border-slate-250">
                      {['Left', 'Center', 'Right'].map((align) => (
                        <button
                          key={align}
                          type="button"
                          onClick={() => updateSectionSettings(selectedSection.id, { mobileAlignment: align })}
                          className={`py-1 text-xs font-semibold rounded-md transition-colors ${
                            (selectedSection.settings.mobileAlignment || 'Center') === align
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {align}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 7. REMOVE SECTION (BOTTOM ACTION) */}
                <div className="pt-6">
                  <button
                    type="button"
                    onClick={() => removeSection(selectedSection.id)}
                    className="w-full py-2.5 px-4 bg-rose-50 hover:bg-rose-100 text-rose-650 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-rose-200 whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete section</span>
                  </button>
                </div>

              </div>
            </div>
            );
          })() : (
            /* If no section is selected: General Page settings */
            <div className="p-4 space-y-4 text-xs">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-serif font-semibold text-slate-900 text-base">Page Settings</h3>
                <p className="text-slate-500 text-xs mt-0.5">Select a section on the left or in the canvas to edit its properties.</p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Page Title</label>
                <input
                  type="text"
                  value={page.title}
                  onChange={(e) => {
                    onUpdatePage({ ...page, title: e.target.value });
                    if (onDirtyChange) onDirtyChange(true);
                  }}
                  className="w-full p-2 border border-slate-250 rounded-lg text-slate-800 font-medium text-xs focus:ring-2 focus:ring-[#005bd3] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Route URL Slug</label>
                <input
                  type="text"
                  value={page.slug}
                  disabled={page.isHomepage}
                  onChange={(e) => {
                    onUpdatePage({ ...page, slug: e.target.value });
                    if (onDirtyChange) onDirtyChange(true);
                  }}
                  className="w-full p-2 border border-slate-250 rounded-lg text-slate-800 font-medium text-xs disabled:bg-slate-100 disabled:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Visibility</label>
                <select
                  value={page.visibility}
                  onChange={(e) => {
                    onUpdatePage({ ...page, visibility: e.target.value as any });
                    if (onDirtyChange) onDirtyChange(true);
                  }}
                  className="w-full p-2 border border-slate-250 rounded-lg text-slate-800 font-medium text-xs"
                >
                  <option value="Visible">Visible</option>
                  <option value="Hidden">Hidden</option>
                </select>
              </div>
            </div>
          )}

        </aside>

      </div>

      {/* ========================================================================= */}
      {/* FREE STOCK PHOTO EXPLORER MODAL                                           */}
      {/* ========================================================================= */}
      {showStockImageModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-serif font-semibold text-slate-900 text-base">Explore Free Images</h3>
                <p className="text-slate-500 text-xs">High-resolution editorial and luxury fashion photography.</p>
              </div>
              <button 
                onClick={() => setShowStockImageModal(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 max-h-96 overflow-y-auto p-1">
              {stockImages.map((img, i) => (
                <div
                  key={i}
                  onClick={() => {
                    if (showStockImageModal) {
                      updateSectionSettings(showStockImageModal, { imageUrl: img.url });
                    }
                    setShowStockImageModal(null);
                  }}
                  className="group rounded-xl overflow-hidden aspect-4/3 relative bg-slate-100 cursor-pointer border hover:border-[#005bd3] transition-all"
                >
                  <img src={img.url} alt={img.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                    <span className="text-white text-[11px] font-semibold truncate">{img.label}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowStockImageModal(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADD SECTION MODAL (FULL VIEWPORT, UNCLIPPED SECTION PICKER)               */}
      {/* ========================================================================= */}
      {isAddSectionOpen && (() => {
        const filteredSections = AVAILABLE_SECTION_TEMPLATES.filter((item) => {
          const q = addSectionQuery.trim().toLowerCase();
          if (!q) return true;
          return (
            item.label.toLowerCase().includes(q) ||
            item.desc.toLowerCase().includes(q) ||
            item.type.toLowerCase().includes(q)
          );
        });

        return (
          <div
            onClick={() => setIsAddSectionOpen(false)}
            className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
            >
              {/* Modal Header */}
              <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between gap-4 shrink-0">
                <div>
                  <h3 className="font-serif text-base font-semibold text-slate-900">Add Section to Page</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select a section block to append to <span className="font-semibold text-slate-700">{page.title || 'this page'}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddSectionOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
                  aria-label="Close section picker"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Search Input Bar */}
              <div className="px-5 py-3 border-b border-slate-100 bg-white shrink-0">
                <div className="relative flex items-center">
                  <Search className="absolute left-3 h-4 w-4 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search sections by name or description..."
                    value={addSectionQuery}
                    onChange={(e) => setAddSectionQuery(e.target.value)}
                    className="w-full pl-9 pr-24 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#005bd3]/25 focus:border-[#005bd3] text-slate-800"
                    autoFocus
                  />
                  <span className="absolute right-3 text-[11px] font-mono font-semibold text-slate-400 tabular-nums">
                    {filteredSections.length} available
                  </span>
                </div>
              </div>

              {/* Scrollable Section Grid */}
              <div className="flex-1 overflow-y-auto p-4 bg-[#f8f9fb]">
                {filteredSections.length === 0 ? (
                  <div className="py-12 text-center space-y-2">
                    <p className="text-xs font-semibold text-slate-700">No sections match "{addSectionQuery}"</p>
                    <button
                      type="button"
                      onClick={() => setAddSectionQuery('')}
                      className="text-xs font-semibold text-[#005bd3] hover:underline cursor-pointer"
                    >
                      Clear search
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {filteredSections.map((t) => (
                      <button
                        key={t.type}
                        type="button"
                        onClick={() => handleAddNewSection(t.type)}
                        className="w-full text-left p-3.5 bg-white hover:bg-[#eef4ff] border border-slate-200/80 hover:border-[#005bd3]/40 rounded-xl transition-all flex items-start gap-3 cursor-pointer group shadow-2xs"
                      >
                        <div className="p-2 rounded-lg bg-slate-100 group-hover:bg-white text-slate-600 group-hover:text-[#005bd3] transition-colors shrink-0 mt-0.5">
                          {getSectionIcon(t.type)}
                        </div>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <span className="block text-xs font-semibold text-slate-900 group-hover:text-[#005bd3]">
                            {t.label}
                          </span>
                          <span className="block text-[11px] text-slate-500 leading-relaxed">
                            {t.desc}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="px-5 py-3 border-t border-slate-100 bg-white flex items-center justify-between shrink-0">
                <span className="text-[11px] text-slate-400">
                  Tip: Drag sections in the sidebar after adding to reorder them.
                </span>
                <button
                  type="button"
                  onClick={() => setIsAddSectionOpen(false)}
                  className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}

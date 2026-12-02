import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Product, Collection, Order, FileEntry, Customer, Discount, CustomPage, PageSection, BlogPost, LayoutSettings, MenuItem, RecycleBinItem } from '../types';
import { 
  TrendingUp, BarChart3, Package, Users, Tag, FileCode, HardDrive, Percent, 
  Search, Plus, Eye, CheckCircle2, Clipboard, ArrowUpDown, ChevronRight, 
  Trash2, Filter, Save, Sparkles, Building, Settings, Image as ImageIcon, 
  X, MoveUp, MoveDown, Layout, Globe, Mail, DollarSign, ShoppingBag, EyeOff, RefreshCw, AlertTriangle, GripVertical,
  Columns, Grid, Video, HelpCircle, FolderHeart, Layers, Award, PlaySquare, Compass, ShieldCheck, ChevronLeft,
  ChevronDown, ChevronUp, Star, Heart, FileText, BookOpen, LayoutGrid, Database, Server, Lock, Gift, Check, Clock, Truck, ArrowRight, Zap, Shield,
  Pencil, Copy, Bold, Italic, Underline, AlignLeft, Link, Calendar, ArrowLeft, MoreHorizontal, Code, FileEdit, LogOut, Download, Upload,
  User, MessageSquare, Phone, RotateCcw, Undo2, Cloud, Play, Film, List, ExternalLink, MapPin
} from 'lucide-react';
import ImageUploadInput from './ImageUploadInput';
import CollectionEditor from './CollectionEditor';
import ProductEditor from './ProductEditor';
import BlogContentEditor from './BlogContentEditor';
import DiscountEditor from './DiscountEditor';
import ShopifyPageBuilder from './ShopifyPageBuilder';
import PlansCanOverlay from './PlansCanOverlay';
import CloudinarySettingsCard from './CloudinarySettingsCard';
import DevelopmentModePanel from './DevelopmentModePanel';
import { Crown, Flame, Terminal } from 'lucide-react';
import { SUPPORTED_CURRENCIES, getActiveCurrency, setActiveCurrency, formatPrice } from '../utils/currency';
import { DEFAULT_PAGES } from '../initialData';

export const AVAILABLE_SECTION_TEMPLATES = [
  // 10 Live Homepage Stylist Editorial Sections
  { type: 'Hero banner', label: 'Hero Banner', desc: 'Luxury editorial hero banner with title, subtitle, CTA & background', icon: 'Sparkles' },
  { type: 'About Jade Tailor', label: 'About Jade Tailor', desc: 'Profile story with double images, signature stats & biography', icon: 'User' },
  { type: 'My Services', label: 'My Services', desc: 'Featured service showcase card with detailed description & CTA', icon: 'Layers' },
  { type: 'Service Pillars', label: 'Service Pillars', desc: 'Three numbered service pillars (Wardrobe, Cleanse, Shopping)', icon: 'Columns' },
  { type: 'Styling Packages', label: 'Styling Packages', desc: 'Three-tier pricing and service packages with feature checklists', icon: 'Award' },
  { type: 'Client Reviews', label: 'Client Reviews', desc: 'Editorial client testimonial showcase with photography & quote', icon: 'MessageSquare' },
  { type: 'My Portfolio', label: 'My Portfolio', desc: 'Curated 6-item editorial fashion lookbook & style portfolio grid', icon: 'LayoutGrid' },
  { type: 'News & Blog', label: 'News & Blog', desc: 'Dark luxury style journal & latest fashion articles carousel/grid', icon: 'BookOpen' },
  { type: 'Make An Appointment', label: 'Make An Appointment', desc: 'Interactive booking consultation form with direct phone CTA', icon: 'Calendar' },
  { type: 'Brand Logos', label: 'Brand Logos', desc: 'Minimalist luxury partner brand logo banner', icon: 'Award' },
  { type: 'Editorial Shop Banner', label: 'Editorial Shop Banner', desc: 'Luxury dark callout banner with direct link to Shop Page (/collections/all)', icon: 'ShoppingBag' },
  // Standard Store Templates
  { type: 'Image banner', label: 'Image Banner', desc: 'Hero banner with centered headline overlay & CTA buttons', icon: 'ImageIcon' },
  { type: 'Image with text', label: 'Image with Text', desc: 'Beautifully-aligned structural image with side description', icon: 'Columns' },
  { type: 'Text column with image', label: 'Text Column with Image', desc: 'Three-column display grid showing core brand standards', icon: 'Grid' },
  { type: 'Featured collection', label: 'Featured Collection', desc: 'Interactive storefront product card grid with live data', icon: 'ShoppingBag' },
  { type: 'Collection list', label: 'Collection List', desc: 'Display all seasonal ready-to-wear collections and capsules', icon: 'FolderHeart' },
  { type: 'Slideshow', label: 'Slideshow', desc: 'Smooth horizontal multi-slide sliding carousel banner', icon: 'PlaySquare' },
  { type: 'Video banner', label: 'Video Banner', desc: 'Cinematic video player showcasing runway and tailoring craftsmanship', icon: 'Video' },
  { type: 'Rich text', label: 'Rich Text', desc: 'Focussed header with spacious text for brand newsletters', icon: 'FileText' },
  { type: 'Marquee text', label: 'Marquee Text', desc: 'Fast, animated horizontal news marquee with key notices', icon: 'Sparkles' },
  { type: 'Marquee images', label: 'Marquee Images', desc: 'Dynamic ticker reel highlighting recent arrivals and lookbooks', icon: 'Layers' },
  { type: 'Logo list', label: 'Logo List', desc: 'Partnered design houses and textile suppliers', icon: 'Award' },
  { type: 'Images gallery', label: 'Images Gallery', desc: 'Scenic gallery of tailoring ateliers and fabric archives', icon: 'Layout' },
  { type: 'FAQs', label: 'FAQs', desc: 'Collapsible answered customer care questions', icon: 'HelpCircle' },
  { type: 'Blog post', label: 'Blog Post', desc: 'Display a curated grid of fashion editorial and style journal articles with columns control', icon: 'BookOpen' },
  { type: 'Brand list', label: 'Brand List', desc: 'Scenic brand logo matrix with interactive links to collections', icon: 'LayoutGrid' },
  { type: 'Icon with text', label: 'Icon with Text', desc: 'Six-item feature display grid with customizable icons and colors', icon: 'Sparkles' },
  { type: 'Brands we offer', label: 'Brands we offer', desc: 'Infinite running marquee of brand logo images with live upload option', icon: 'Layers' },
  { type: 'How it works', label: 'How it works', desc: 'Dynamic timeline workflow steps with custom images & layouts', icon: 'Compass' },
  { type: 'Trust badges', label: 'Trust Badges', desc: 'Elegant horizontal grid displaying core store guarantees like authenticity and premium quality', icon: 'Award' },
  { type: 'Plans', label: 'Subscription Plans', desc: 'Display the customizable 4-tier subscription plans grid', icon: 'LayoutGrid' },
  { type: 'Clearance Sale', label: 'Clearance Sale', desc: 'Display selected clearance products with layouts like shop now grid', icon: 'Flame' }
] as const;

export const getSectionLabel = (type: string): string => {
  const found = AVAILABLE_SECTION_TEMPLATES.find(t => t.type === type);
  return found ? found.label : type;
};

export const getSectionIcon = (type: string) => {
  switch (type) {
    case 'Hero banner': return <Sparkles className="h-4 w-4 text-[#b58d59]" />;
    case 'About Jade Tailor': return <User className="h-4 w-4 text-emerald-600" />;
    case 'My Services': return <Layers className="h-4 w-4 text-amber-600" />;
    case 'Service Pillars': return <Columns className="h-4 w-4 text-blue-600" />;
    case 'Styling Packages': return <Award className="h-4 w-4 text-purple-600" />;
    case 'Client Reviews': return <MessageSquare className="h-4 w-4 text-rose-500" />;
    case 'My Portfolio': return <LayoutGrid className="h-4 w-4 text-indigo-600" />;
    case 'News & Blog': return <BookOpen className="h-4 w-4 text-amber-600" />;
    case 'Make An Appointment': return <Calendar className="h-4 w-4 text-teal-600" />;
    case 'Brand Logos': return <Award className="h-4 w-4 text-slate-700" />;
    case 'Editorial Shop Banner': return <ShoppingBag className="h-4 w-4 text-[#b58d59]" />;
    case 'Image banner': return <ImageIcon className="h-4 w-4 text-teal-600" />;
    case 'Image with text': return <Columns className="h-4 w-4 text-emerald-500" />;
    case 'Text column with image': return <Grid className="h-4 w-4 text-sky-500" />;
    case 'Featured collection': return <ShoppingBag className="h-4 w-4 text-indigo-650" />;
    case 'Collection list': return <FolderHeart className="h-4 w-4 text-purple-600" />;
    case 'Slideshow': return <PlaySquare className="h-4 w-4 text-blue-500" />;
    case 'Video banner': return <Video className="h-4 w-4 text-rose-500" />;
    case 'Rich text': return <FileText className="h-4 w-4 text-slate-500" />;
    case 'Marquee text': return <Sparkles className="h-4 w-4 text-amber-500 animate-pulse" />;
    case 'Marquee images': return <Layers className="h-4 w-4 text-indigo-500" />;
    case 'Logo list': return <Award className="h-4 w-4 text-cyan-500" />;
    case 'Images gallery': return <Layout className="h-4 w-4 text-sky-600" />;
    case 'FAQs': return <HelpCircle className="h-4 w-4 text-violet-500" />;
    case 'Blog post': return <BookOpen className="h-4 w-4 text-orange-600" />;
    case 'Brand list': return <LayoutGrid className="h-4 w-4 text-pink-500" />;
    case 'Icon with text': return <Sparkles className="h-4 w-4 text-indigo-650 animate-pulse" />;
    case 'Brands we offer': return <Layers className="h-4 w-4 text-amber-600 animate-bounce" />;
    case 'How it works': return <Compass className="h-4 w-4 text-blue-600 animate-spin" style={{ animationDuration: '6s' }} />;
    case 'Trust badges': return <Award className="h-4 w-4 text-yellow-600 animate-pulse" />;
    case 'Plans': return <LayoutGrid className="h-4 w-4 text-amber-500 animate-pulse" />;
    case 'Clearance Sale': return <Flame className="h-4 w-4 text-red-500 animate-pulse" />;
    default: return <FileCode className="h-4 w-4 text-slate-400" />;
  }
};

interface AdminDashboardProps {
  products: Product[];
  onUpdateProducts: (newProds: Product[]) => void;
  collections: Collection[];
  onUpdateCollections: (newColls: Collection[]) => void;
  orders: Order[];
  onUpdateOrders: (newOrders: Order[]) => void;
  files: FileEntry[];
  onUpdateFiles: (newFiles: FileEntry[]) => void;
  customers: Customer[];
  onUpdateCustomers: (newCusts: Customer[]) => void;
  discounts: Discount[];
  onUpdateDiscounts: (newDiscs: Discount[]) => void;
  customPages: CustomPage[];
  onUpdateCustomPages: (newPages: CustomPage[]) => void;
  blogs: BlogPost[];
  onUpdateBlogs: (newBlogs: BlogPost[]) => void;
  layoutSettings?: LayoutSettings;
  onUpdateLayoutSettings?: (newSettings: LayoutSettings | ((prev: LayoutSettings) => LayoutSettings)) => void;
  recycleBin?: RecycleBinItem[];
  onMoveToRecycleBin?: (items: Array<{ type: RecycleBinItem['type']; originalId: string; title: string; subtitle?: string; data: any }>) => void;
  onRestoreFromRecycleBin?: (ids: string[]) => void;
  onDeleteFromRecycleBin?: (ids: string[]) => void;
  onClearRecycleBin?: () => void;
  onDirtyChange?: (dirty: boolean) => void;
  adminActionTrigger?: { action: 'save' | 'discard'; timestamp: number } | null;
  onAdminActionComplete?: (action: 'save' | 'discard') => void;
  onExitAdmin?: () => void;
  onNavigateToPage?: (slug?: string) => void;
  onLogoutAdmin?: () => void;
}

interface BrandsWeOfferSectionAdminProps {
  sec: PageSection;
}

function BrandsWeOfferSectionAdmin({ sec }: BrandsWeOfferSectionAdminProps) {
  const items = (sec.settings.brandItems || []).filter(b => b.imageUrl && b.imageUrl.trim() !== '');
  const [activeDot, setActiveDot] = useState(0);
  const sliderRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (!sliderRef.current) return;
    const { scrollLeft, clientWidth, scrollWidth } = sliderRef.current;
    const totalWidth = scrollWidth - clientWidth;
    if (totalWidth <= 0) return;
    const percentage = Math.max(0, Math.min(1, scrollLeft / totalWidth));
    const dotCount = Math.min(items.length, 6);
    const idx = Math.min(Math.floor(percentage * dotCount), dotCount - 1);
    setActiveDot(idx);
  };

  const scrollToDot = (idx: number) => {
    if (!sliderRef.current) return;
    const { scrollWidth, clientWidth } = sliderRef.current;
    const totalWidth = scrollWidth - clientWidth;
    if (totalWidth <= 0) return;
    const dotCount = Math.min(items.length, 6);
    const targetScrollLeft = (idx / (dotCount - 1)) * totalWidth;
    sliderRef.current.scrollTo({ left: targetScrollLeft, behavior: 'smooth' });
    setActiveDot(idx);
  };

  const scrollLeft = () => {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({ left: -200, behavior: 'smooth' });
  };

  const scrollRight = () => {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({ left: 200, behavior: 'smooth' });
  };

  return (
    <div className="py-4 bg-white w-full overflow-hidden border border-slate-100 rounded-2xl shadow-xs my-2 text-center animate-fade-in">
      <div className="max-w-2xl mx-auto px-4 text-center space-y-1.5 mb-6">
        <div className="flex items-center justify-center gap-3">
          <div className="w-8 h-[1px] bg-[#D4AF37]" />
          <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4AF37]">
            THE BRANDS YOU LOVE
          </span>
          <div className="w-8 h-[1px] bg-[#D4AF37]" />
        </div>
        <h3 
          className="text-lg font-black uppercase tracking-tight text-slate-900 leading-none animate-fade-in"
          style={{ color: sec.settings.headingColor || '#0C1017' }}
        >
          {sec.settings.title || 'Brands we offer'}
        </h3>
        {sec.settings.description && (
          <p 
            className="text-[10px] max-w-md mx-auto leading-relaxed text-slate-400 font-medium opacity-85"
            style={{ color: sec.settings.textColor || '#64748B' }}
          >
            {sec.settings.description}
          </p>
        )}
      </div>

      <div className="relative px-8">
        {/* Left Arrow Button */}
        {items.length > 0 && (
          <button 
            type="button"
            onClick={scrollLeft} 
            className="absolute left-1 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full border border-[#D4AF37] bg-white flex items-center justify-center text-[#D4AF37] hover:bg-amber-50/50 shadow-xs transition-all cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4 stroke-[2.5]" />
          </button>
        )}

        {/* Brand Slider Container */}
        <div 
          ref={sliderRef}
          onScroll={handleScroll}
          className="flex gap-4 overflow-x-auto scrollbar-none py-4 px-2 scroll-smooth"
        >
          {items.map((b, idx) => (
            <div 
              key={idx} 
              className="group flex flex-col items-center justify-center shrink-0 w-32 aspect-square bg-white rounded-2xl p-4 shadow-[0_6px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_25px_rgba(0,0,0,0.08)] border border-slate-50/50 transition-all duration-300 transform hover:-translate-y-1 select-none cursor-pointer"
            >
              {b.imageUrl ? (
                <img 
                  src={b.imageUrl} 
                  className="max-h-16 max-w-[90px] object-contain transition-transform duration-300 group-hover:scale-105" 
                  alt={b.title || 'Brand'} 
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="text-xs font-black text-slate-800 uppercase tracking-tight truncate max-w-full group-hover:scale-105 transition-transform duration-300">
                  {b.title || 'Brand'}
                </span>
              )}
            </div>
          ))}
          {items.length === 0 && (
            <div className="text-slate-400 italic text-center py-4 w-full text-[10px]">
              No brands found. Go to sidebar settings to upload brands!
            </div>
          )}
        </div>

        {/* Right Arrow Button */}
        {items.length > 0 && (
          <button 
            type="button"
            onClick={scrollRight} 
            className="absolute right-1 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full border border-[#D4AF37] bg-white flex items-center justify-center text-[#D4AF37] hover:bg-amber-50/50 shadow-xs transition-all cursor-pointer"
          >
            <ChevronRight className="h-4 w-4 stroke-[2.5]" />
          </button>
        )}
      </div>

      {/* Dot Indicators */}
      {items.length > 1 && (
        <div className="flex justify-center items-center gap-1.5 mt-4">
          {Array.from({ length: Math.min(items.length, 6) }).map((_, dIdx) => (
            <button
              key={dIdx}
              type="button"
              onClick={() => scrollToDot(dIdx)}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                dIdx === activeDot ? 'bg-[#D4AF37] w-3' : 'bg-slate-200 hover:bg-slate-300'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface HowItWorksSectionAdminProps {
  sec: PageSection;
}

function HowItWorksSectionAdmin({ sec }: HowItWorksSectionAdminProps) {
  const steps = (sec.settings.stepItems && sec.settings.stepItems.length > 0) 
    ? sec.settings.stepItems 
    : [
        { number: 1, title: 'Choose Your Plan', description: 'Pick the plan that suits you best. Flexible. Simple. No commitment.' },
        { number: 2, title: 'Pick Your Favourite Brands', description: 'Mix and match from 20+ premium brands, flavours and strengths.' },
        { number: 3, title: 'Relax, We Handle The Rest', description: 'We pack and deliver to your door, automatically. You focus on life.' }
      ];

  const renderStepVisualMockup = (sidx: number, step: any) => {
    if (step.imageUrl && step.imageUrl !== '/placeholder.png' && step.imageUrl !== '') {
      return (
        <div className="w-full my-4 flex items-center justify-center overflow-hidden rounded-xl">
          <img 
            src={step.imageUrl} 
            className="w-full max-h-48 object-contain filter drop-shadow-md" 
            alt={step.title} 
            referrerPolicy="no-referrer"
          />
        </div>
      );
    }

    if (sidx === 0) {
      return (
        <div className="w-full bg-slate-50/50 rounded-2xl p-4 border border-slate-100 flex flex-col items-center my-4">
          <div className="grid grid-cols-4 gap-1 w-full">
            {/* LITE */}
            <div className="bg-white rounded-lg border border-slate-200/60 p-1 flex flex-col items-center justify-between text-center shadow-2xs h-24">
              <span className="text-[6px] font-black tracking-wider text-slate-400">LITE</span>
              <div className="my-0.5 text-center">
                <span className="block text-[8px] font-black text-slate-800 leading-tight">5 Cans</span>
                <span className="block text-[7px] font-bold text-[#D4AF37] leading-tight">£27.99</span>
                <span className="text-[5px] text-slate-400 block -mt-0.5">per month</span>
              </div>
            </div>
            
            {/* CORE */}
            <div className="bg-white rounded-lg border border-slate-200/60 p-1 flex flex-col items-center justify-between text-center shadow-2xs h-24">
              <span className="text-[6px] font-black tracking-wider text-slate-450">CORE</span>
              <div className="my-0.5 text-center">
                <span className="block text-[8px] font-black text-slate-800 leading-tight">8 Cans</span>
                <span className="block text-[7px] font-bold text-[#D4AF37] leading-tight">£35.99</span>
                <span className="text-[5px] text-slate-400 block -mt-0.5">per month</span>
              </div>
            </div>

            {/* PRO */}
            <div className="bg-[#0C1017] rounded-lg border border-[#D4AF37] p-1 flex flex-col items-center justify-between text-center shadow-sm h-24 relative overflow-hidden transform scale-105 z-10">
              <div className="absolute top-0 left-0 right-0 bg-[#D4AF37] text-[4px] font-black text-slate-950 py-0.5 uppercase tracking-wider text-center">
                MOST POPULAR
              </div>
              <span className="text-[6px] font-black tracking-wider text-white mt-1">PRO</span>
              <div className="my-0.5 text-center">
                <span className="block text-[8px] font-black text-white leading-tight">10 Cans</span>
                <span className="block text-[7px] font-bold text-[#D4AF37] leading-tight">£40.99</span>
                <span className="text-[5px] text-slate-350 block -mt-0.5">per month</span>
              </div>
            </div>

            {/* ULTIMATE */}
            <div className="bg-white rounded-lg border border-[#D4AF37]/50 p-1 flex flex-col items-center justify-between text-center shadow-2xs h-24">
              <span className="text-[6px] font-black tracking-wider text-slate-450">ULTIMATE</span>
              <div className="my-0.5 text-center">
                <span className="block text-[8px] font-black text-slate-800 leading-tight">12 Cans</span>
                <span className="block text-[7px] font-bold text-[#D4AF37] leading-tight">£46.99</span>
                <span className="text-[5px] text-slate-400 block -mt-0.5">per month</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (sidx === 1) {
      return (
        <div className="w-full h-32 relative my-4 flex items-center justify-center overflow-hidden">
          <div className="relative w-full max-w-[200px] h-full flex items-center justify-center">
            {/* CAN 1: ZYN */}
            <div className="absolute left-1 top-2 w-[48px] h-[48px] rounded-full bg-white border border-slate-200 shadow-md flex flex-col items-center justify-center p-0.5 transform -rotate-12 z-10">
              <div className="w-[42px] h-[42px] rounded-full border border-sky-400/30 flex flex-col items-center justify-center bg-sky-50/20">
                <span className="text-[7px] font-extrabold text-sky-600 tracking-tight leading-none">ZYN</span>
              </div>
            </div>

            {/* CAN 2: VELO */}
            <div className="absolute right-1 top-2 w-[48px] h-[48px] rounded-full bg-white border border-slate-200 shadow-md flex flex-col items-center justify-center p-0.5 transform rotate-12 z-10">
              <div className="w-[42px] h-[42px] rounded-full border border-blue-500/30 flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 to-blue-600">
                <span className="text-[7px] font-extrabold text-white tracking-tight leading-none">VELO</span>
              </div>
            </div>

            {/* CAN 5: 77 */}
            <div className="absolute left-[50%] top-1 w-[52px] h-[52px] rounded-full bg-white border border-slate-200 shadow-lg flex flex-col items-center justify-center p-0.5 transform -translate-x-1/2 -rotate-3 z-30">
              <div className="w-[46px] h-[46px] rounded-full border border-slate-900 flex flex-col items-center justify-center bg-[#0C1017]">
                <span className="text-[10px] font-black text-white tracking-tighter leading-none">77</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (sidx === 2) {
      return (
        <div className="w-full h-32 relative my-4 flex items-center justify-center">
          <div className="w-36 h-20 bg-[#0C1017] rounded-xl border border-slate-800 shadow-md relative overflow-hidden flex flex-col justify-between p-2 select-none">
            <div className="mt-1 space-y-0.5 text-left">
              <span className="block text-[8px] font-black tracking-[0.12em] text-[#D4AF37] leading-none">ATELIER</span>
              <span className="block text-[8px] font-black tracking-[0.12em] text-[#D4AF37] leading-none">STUDIO</span>
            </div>
            <div className="border-t border-slate-800/65 pt-1 flex items-center justify-between">
              <span className="text-[3px] font-bold text-slate-450 uppercase tracking-[0.18em]">LUXURY READY-TO-WEAR</span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="mt-4 w-24 h-24 flex items-center justify-center bg-slate-50 rounded-xl p-2 shrink-0 border border-slate-100">
        {step.imageUrl ? (
          <img 
            src={step.imageUrl} 
            className="max-h-20 max-w-full object-contain" 
            alt={step.title} 
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="text-[10px] font-bold text-slate-450">No Image</span>
        )}
      </div>
    );
  };

  const renderStepCheckmarks = (sidx: number) => {
    const checkmarks = sidx === 0 
      ? ["Weekly, Fortnightly or Monthly", "Change anytime"]
      : sidx === 1 
      ? ["Change brands or flavours anytime"]
      : ["Automatic deliveries", "Skip or pause anytime"];

    return (
      <div className="mt-2 space-y-1 w-full text-left">
        {checkmarks.map((text, cidx) => (
          <div key={cidx} className="flex items-center gap-1.5 text-[10px] font-bold text-slate-850 justify-center">
            <div className="w-3 h-3 rounded-full bg-amber-50 border border-amber-250 text-[#D4AF37] flex items-center justify-center shrink-0">
              <Check className="h-2 w-2 stroke-[3]" />
            </div>
            <span className="text-[10px] text-slate-650 font-extrabold">{text}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div 
      className="py-8 w-full font-sans transition-all duration-300 overflow-hidden"
      style={{ backgroundColor: sec.settings.backgroundColor || '#F8FAFC' }}
    >
      <div className="max-w-7xl mx-auto px-4 space-y-10 relative">
        {/* Section Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto flex flex-col items-center">
          <div className="flex items-center justify-center gap-3">
            <div className="w-8 h-[1px] bg-[#D4AF37]" />
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#D4AF37]">
              HOW IT WORKS
            </span>
            <div className="w-8 h-[1px] bg-[#D4AF37]" />
          </div>
          
          <h2 
            className="text-2xl md:text-3xl font-black uppercase tracking-tight text-[#0C1017] leading-none"
            style={{ color: sec.settings.headingColor || '#0C1017' }}
          >
            {sec.settings.title || 'Get Started In Under 60 Seconds'}
          </h2>
          
          {sec.settings.description && (
            <p className="text-[10px] leading-relaxed text-slate-500 font-semibold opacity-90">
              {sec.settings.description}
            </p>
          )}

          {/* Reassuring timing badge */}
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50/75 border border-amber-100 text-[#D4AF37] text-[10px] font-black">
            <Clock className="h-3 w-3 stroke-[2.5]" />
            <span>Takes less than 60 seconds</span>
          </div>
        </div>

        {/* Steps Grid */}
        <div className="relative max-w-6xl mx-auto pt-4">
          {/* Gold Connecting Dotted Line */}
          <div className="absolute top-[140px] left-[15%] right-[15%] h-[2px] border-t-2 border-dashed border-[#D4AF37]/45 hidden md:block z-0" />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            {steps.map((step, sidx) => (
              <div 
                key={sidx}
                className="bg-white rounded-[20px] border border-slate-100 p-6 flex flex-col items-center justify-between text-center shadow-[0_10px_30px_rgba(147,197,253,0.08)] min-h-[360px] group relative"
              >
                {/* Gold step circle overlapping border */}
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#D4AF37] text-white font-black text-xs flex items-center justify-center shadow-md border-2 border-white">
                  {step.number || (sidx + 1)}
                </div>

                <div className="space-y-3 flex-1 flex flex-col items-center pt-2 w-full">
                  <h3 className="text-base font-black text-slate-900 tracking-tight leading-snug">
                    {step.title || 'Step Title'}
                  </h3>
                  
                  <p className="text-[10px] text-slate-500 leading-relaxed max-w-[200px] font-semibold">
                    {step.description || 'Step description details.'}
                  </p>

                  {/* Render High-Fidelity Custom Visual Mockups */}
                  {renderStepVisualMockup(sidx, step)}
                </div>

                {/* Render corresponding green checkmarks */}
                {renderStepCheckmarks(sidx)}
              </div>
            ))}
          </div>
        </div>

        {/* Reassurance Objections Grid */}
        <div className="max-w-6xl mx-auto pt-2">
          <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-[0_10px_30px_rgba(147,197,253,0.03)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 divide-y sm:divide-y-0 lg:divide-y-0 lg:divide-x divide-slate-100">
            {/* CANCEL ANYTIME */}
            <div className="flex items-center gap-3 py-2 justify-center lg:justify-start">
              <div className="shrink-0 p-2 rounded-lg bg-slate-50 flex items-center justify-center text-slate-800">
                <ShieldCheck className="h-5 w-5 text-slate-800" />
              </div>
              <div className="text-left">
                <h4 className="text-[9px] font-black tracking-wider text-slate-900 uppercase">
                  CANCEL ANYTIME
                </h4>
                <p className="text-[9px] text-slate-400 font-bold leading-none">
                  No ties, no fuss.
                </p>
              </div>
            </div>

            {/* CHANGE ANYTIME */}
            <div className="flex items-center gap-3 py-2 justify-center lg:justify-start">
              <div className="shrink-0 p-2 rounded-lg bg-slate-50 flex items-center justify-center text-slate-850">
                <RefreshCw className="h-5 w-5 text-slate-850 animate-spin" style={{ animationDuration: '8s' }} />
              </div>
              <div className="text-left">
                <h4 className="text-[9px] font-black tracking-wider text-slate-900 uppercase">
                  CHANGE ANYTIME
                </h4>
                <p className="text-[9px] text-slate-400 font-bold leading-none">
                  Swap plans or brands.
                </p>
              </div>
            </div>

            {/* SKIP DELIVERIES */}
            <div className="flex items-center gap-3 py-2 justify-center lg:justify-start">
              <div className="shrink-0 p-2 rounded-lg bg-slate-50 flex items-center justify-center text-slate-800">
                <Truck className="h-5 w-5 text-slate-800" />
              </div>
              <div className="text-left">
                <h4 className="text-[9px] font-black tracking-wider text-slate-900 uppercase">
                  SKIP DELIVERIES
                </h4>
                <p className="text-[9px] text-slate-400 font-bold leading-none">
                  Skip or delay anytime.
                </p>
              </div>
            </div>

            {/* NO CONTRACTS */}
            <div className="flex items-center gap-3 py-2 justify-center lg:justify-start">
              <div className="shrink-0 p-2 rounded-lg bg-slate-50 flex items-center justify-center text-slate-800">
                <Lock className="h-5 w-5 text-slate-800" />
              </div>
              <div className="text-left">
                <h4 className="text-[9px] font-black tracking-wider text-slate-900 uppercase">
                  NO CONTRACTS
                </h4>
                <p className="text-[9px] text-slate-400 font-bold leading-none">
                  No commitments, 1-click.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Conversion Area */}
        <div className="mt-8 flex flex-col items-center justify-center space-y-3 text-center pb-4">
          <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Ready to get started?</h4>
          <button
            type="button"
            className="px-6 py-3 bg-[#D4AF37] text-white font-extrabold uppercase tracking-[0.2em] text-[10px] rounded-lg shadow-md cursor-pointer flex items-center gap-1.5"
          >
            Start your subscription
            <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </div>
  );
}

type SidebarTab = 'analytics' | 'orders' | 'collections' | 'products' | 'pages' | 'blogs' | 'files' | 'customers' | 'discounts' | 'layout' | 'settings' | 'recyclebin' | 'development';

export default function AdminDashboard({
  products: parentProducts,
  onUpdateProducts: parentOnUpdateProducts,
  collections: parentCollections,
  onUpdateCollections: parentOnUpdateCollections,
  orders: parentOrders,
  onUpdateOrders: parentOnUpdateOrders,
  files: parentFiles,
  onUpdateFiles: parentOnUpdateFiles,
  customers: parentCustomers,
  onUpdateCustomers: parentOnUpdateCustomers,
  discounts: parentDiscounts,
  onUpdateDiscounts: parentOnUpdateDiscounts,
  customPages: parentCustomPages,
  onUpdateCustomPages: parentOnUpdateCustomPages,
  blogs: parentBlogs,
  onUpdateBlogs: parentOnUpdateBlogs,
  layoutSettings,
  onUpdateLayoutSettings,
  recycleBin = [],
  onMoveToRecycleBin,
  onRestoreFromRecycleBin,
  onDeleteFromRecycleBin,
  onClearRecycleBin,
  onDirtyChange,
  adminActionTrigger,
  onAdminActionComplete,
  onExitAdmin,
  onNavigateToPage,
  onLogoutAdmin
}: AdminDashboardProps) {
  const tabToPathMap: Record<SidebarTab, string> = {
    analytics: 'analytics',
    orders: 'orders',
    collections: 'collections',
    products: 'products',
    pages: 'pages',
    blogs: 'blog-post',
    files: 'files',
    customers: 'customers',
    discounts: 'discounts',
    layout: 'layout',
    settings: 'settings',
    recyclebin: 'recycle-bin',
    development: 'devlopment-mode',
  };

  const pathToTabMap: Record<string, SidebarTab> = {
    analytics: 'analytics',
    orders: 'orders',
    collections: 'collections',
    products: 'products',
    pages: 'pages',
    'blog-post': 'blogs',
    'blog-posts': 'blogs',
    'blogs': 'blogs',
    files: 'files',
    customers: 'customers',
    discounts: 'discounts',
    layout: 'layout',
    settings: 'settings',
    'recycle-bin': 'recyclebin',
    'recyclebin': 'recyclebin',
    'devlopment-mode': 'development',
    'development-mode': 'development',
    'development': 'development',
  };

  const getInitialTab = (): SidebarTab => {
    try {
      const path = window.location.pathname.replace(/\/+$/, '');
      if (path.startsWith('/admin-dashboard/')) {
        const sub = path.replace('/admin-dashboard/', '').split('/')[0].toLowerCase();
        if (pathToTabMap[sub]) {
          return pathToTabMap[sub];
        }
      }
    } catch (e) {
      console.warn('[AdminDashboard] Failed to read initial path:', e);
    }
    return 'analytics';
  };

  const [activeTab, setActiveTab] = useState<SidebarTab>(getInitialTab);

  // Sync state to URL without clobbering nested sub-routes, route aliases, or query params on initial load
  useEffect(() => {
    try {
      const path = window.location.pathname.replace(/\/+$/, '');
      const subPath = tabToPathMap[activeTab];
      const targetUrl = `/admin-dashboard/${subPath}`;
      const currentSub = path.startsWith('/admin-dashboard/')
        ? path.replace('/admin-dashboard/', '').split('/')[0].toLowerCase()
        : '';

      if (path === '/admin-dashboard') {
        window.history.replaceState({}, '', targetUrl);
      } else if (pathToTabMap[currentSub] !== activeTab) {
        window.history.pushState({}, '', targetUrl);
      }
    } catch (e) {
      console.warn('[AdminDashboard] Failed to sync dashboard URL:', e);
    }
  }, [activeTab]);

  // Sync URL to state (Popstate for back/forward support)
  useEffect(() => {
    const handlePopState = () => {
      try {
        const path = window.location.pathname.replace(/\/+$/, '');
        if (path.startsWith('/admin-dashboard/')) {
          const sub = path.replace('/admin-dashboard/', '').split('/')[0].toLowerCase();
          const matchedTab = pathToTabMap[sub];
          if (matchedTab) {
            setActiveTab(prev => (prev !== matchedTab ? matchedTab : prev));
          }
        } else if (path === '/admin-dashboard') {
          setActiveTab(prev => (prev !== 'analytics' ? 'analytics' : prev));
        }
      } catch (e) {
        console.warn('[AdminDashboard] Failed to handle popstate:', e);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  
  const [dbStatus, setDbStatus] = useState<{
    status: 'connected' | 'error' | 'not-configured' | 'pending';
    error?: string;
    isSslAlert?: boolean;
    isDnsError?: boolean;
    uriHost?: string;
  } | null>(null);

  // Database details modal state
  const [showDbDetailsModal, setShowDbDetailsModal] = useState(false);
  const [dbDetailsLoading, setDbDetailsLoading] = useState(false);
  const [dbDetailsData, setDbDetailsData] = useState<any | null>(null);
  const [dbDetailsError, setDbDetailsError] = useState<string | null>(null);

  // Custom confirmation dialog state to replace blocked window.confirm in sandboxed iframe
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const triggerConfirm = (message: string, onConfirm: () => void, title = "Confirm Action") => {
    setConfirmDialog({
      isOpen: true,
      title,
      message,
      onConfirm: () => {
        onConfirm();
        setConfirmDialog(null);
      }
    });
  };

  const fetchDbDetails = async () => {
    setDbDetailsLoading(true);
    setDbDetailsError(null);
    try {
      const res = await fetch('/api/db-details');
      if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
      const data = await res.json();
      setDbDetailsData(data);
    } catch (err: any) {
      setDbDetailsError(err.message || 'Failed to connect to backend api');
    } finally {
      setDbDetailsLoading(false);
    }
  };

  const [customUriInput, setCustomUriInput] = useState('');
  const [uriUpdating, setUriUpdating] = useState(false);
  const [uriUpdateResult, setUriUpdateResult] = useState<{ success: boolean; message: string } | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleUpdateUriSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUriInput.trim()) return;
    setUriUpdating(true);
    setUriUpdateResult(null);
    try {
      const response = await fetch('/api/update-db-uri', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ uri: customUriInput.trim() }),
      });
      const data = await response.json();
      if (response.ok) {
        setDbStatus(data);
        if (data.status === 'connected') {
          setUriUpdateResult({ success: true, message: 'Successfully connected to Neon Postgres database!' });
          setTimeout(() => {
            window.location.reload();
          }, 1500);
        } else if (data.status === 'error') {
          setUriUpdateResult({ 
            success: false, 
            message: data.isSslAlert 
              ? 'SSL Handshake blocked. Ensure sslmode=require is configured and connection URL is valid.'
              : 'Connection attempt failed: ' + (data.error || 'Check connection string format.') 
          });
        } else {
          setUriUpdateResult({ success: false, message: 'Connection string changed, status ' + data.status });
        }
      } else {
        setUriUpdateResult({ success: false, message: data.error || 'Could not map configuration.' });
      }
    } catch (err: any) {
      setUriUpdateResult({ success: false, message: 'Communication fault: ' + err.message });
    } finally {
      setUriUpdating(false);
    }
  };

  useEffect(() => {
    fetch('/api/db-status')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data) setDbStatus(data);
      })
      .catch(err => console.error("Error asking DB status:", err));
  }, []);

  // --- Draft State Hooks for unified safe saves ---
  const [localProducts, setLocalProducts] = useState<Product[]>(parentProducts);
  const [localCollections, setLocalCollections] = useState<Collection[]>(parentCollections);
  const [localPages, setLocalPages] = useState<CustomPage[]>(parentCustomPages);
  const [localDiscounts, setLocalDiscounts] = useState<Discount[]>(parentDiscounts);
  const [localOrders, setLocalOrders] = useState<Order[]>(parentOrders);
  const [localFiles, setLocalFiles] = useState<FileEntry[]>(parentFiles);
  const [localCustomers, setLocalCustomers] = useState<Customer[]>(parentCustomers);
  const [localBlogs, setLocalBlogs] = useState<BlogPost[]>(parentBlogs);

  const [localLayoutSettings, setLocalLayoutSettings] = useState<LayoutSettings>(() => {
    return layoutSettings || {
      headerLogoText: 'Atelier Studio',
      headerLogoSubtext: 'Ready-To-Wear',
      headerLogoImage: '',
      footerLogoText: 'ATELIER STUDIO',
      footerLogoDescription: 'Contemporary fashion house dedicated to premium craftsmanship, bespoke tailoring, and timeless capsule wardrobes. Hand-finished garments delivered worldwide.',
      footerLogoImage: '',
      klaviyoPublicKey: '',
      currency: 'INR',
      currencySymbol: '₹',
      country: 'India',
      timezone: 'Asia/Kolkata (IST)',
      storeName: 'Atelier Studio India',
      address: 'Atelier Studio, Bandra West, Mumbai, Maharashtra 400050, India',
      phone: '+91 98200 12345',
      menuItems: [
        { id: '1', label: 'Home', tab: 'frontend-home', type: 'tab' },
        { id: '2', label: 'Subscribe', tab: 'frontend-subscribe', type: 'tab' },
        { id: '3', label: 'Shop Now', tab: 'frontend-shop', type: 'tab' },
        { id: '4', label: 'All Brands', tab: 'frontend-brands', type: 'tab' },
        { id: '5', label: 'About', tab: 'about', type: 'tab' },
      ]
    };
  });

  const currentCurrency = useMemo(() => {
    const code = localLayoutSettings.currency || getActiveCurrency().code;
    return SUPPORTED_CURRENCIES.find(c => c.code === code) || SUPPORTED_CURRENCIES[0];
  }, [localLayoutSettings.currency]);

  const [settingsCurrency, setSettingsCurrency] = useState<string>(() => localLayoutSettings.currency || getActiveCurrency().code);
  const [settingsCountry, setSettingsCountry] = useState<string>(() => localLayoutSettings.country || 'India');
  const [settingsTimezone, setSettingsTimezone] = useState<string>(() => localLayoutSettings.timezone || 'Asia/Kolkata (IST)');
  const [settingsStoreName, setSettingsStoreName] = useState<string>(() => localLayoutSettings.storeName || 'Atelier Studio India');
  const [settingsAddress, setSettingsAddress] = useState<string>(() => localLayoutSettings.address || 'Atelier Studio, Bandra West, Mumbai 400050, India');
  const [settingsPhone, setSettingsPhone] = useState<string>(() => localLayoutSettings.phone || '+91 98200 12345');
  const [settingsShippingThreshold, setSettingsShippingThreshold] = useState<number>(999);
  const [settingsSavedToast, setSettingsSavedToast] = useState(false);

  useEffect(() => {
    if (layoutSettings) {
      setLocalLayoutSettings(layoutSettings);
      if (layoutSettings.currency) {
        setSettingsCurrency(layoutSettings.currency);
      }
    }
  }, [layoutSettings]);

  const [layoutSavedToast, setLayoutSavedToast] = useState(false);
  const [isAddingMenuItem, setIsAddingMenuItem] = useState(false);
  const [newMenuItemLabel, setNewMenuItemLabel] = useState('');
  const [newMenuItemTarget, setNewMenuItemTarget] = useState('frontend-home');
  const [newMenuItemType, setNewMenuItemType] = useState<'tab' | 'external'>('tab');
  const [newMenuItemUrl, setNewMenuItemUrl] = useState('');

  const moveMenuItem = (index: number, direction: 'up' | 'down') => {
    const items = [...localLayoutSettings.menuItems];
    if (direction === 'up' && index > 0) {
      const temp = items[index];
      items[index] = items[index - 1];
      items[index - 1] = temp;
    } else if (direction === 'down' && index < items.length - 1) {
      const temp = items[index];
      items[index] = items[index + 1];
      items[index + 1] = temp;
    }
    const updated = { ...localLayoutSettings, menuItems: items };
    setLocalLayoutSettings(updated);
    if (onUpdateLayoutSettings) onUpdateLayoutSettings(updated);
  };

  const addMenuItem = () => {
    if (!newMenuItemLabel.trim()) return;
    const newItem: MenuItem = {
      id: Date.now().toString(),
      label: newMenuItemLabel.trim(),
      tab: newMenuItemType === 'tab' ? newMenuItemTarget : '',
      type: newMenuItemType,
      url: newMenuItemType === 'external' ? newMenuItemUrl : undefined
    };
    const updated = {
      ...localLayoutSettings,
      menuItems: [...localLayoutSettings.menuItems, newItem]
    };
    setLocalLayoutSettings(updated);
    if (onUpdateLayoutSettings) onUpdateLayoutSettings(updated);
    setNewMenuItemLabel('');
    setNewMenuItemUrl('');
    setIsAddingMenuItem(false);
  };

  const removeMenuItem = (id: string) => {
    const itemToDelete = localLayoutSettings.menuItems.find(item => item.id === id);
    if (itemToDelete) {
      onMoveToRecycleBin?.([{
        type: 'header_footer',
        originalId: itemToDelete.id,
        title: `Header Link: ${itemToDelete.label}`,
        subtitle: itemToDelete.tab || itemToDelete.url || 'Navigation Target',
        data: itemToDelete
      }]);
    }
    const items = localLayoutSettings.menuItems.filter(item => item.id !== id);
    const updated = { ...localLayoutSettings, menuItems: items };
    setLocalLayoutSettings(updated);
    if (onUpdateLayoutSettings) onUpdateLayoutSettings(updated);
  };

  const editMenuItemLabel = (id: string, newLabel: string) => {
    const items = localLayoutSettings.menuItems.map(item => 
      item.id === id ? { ...item, label: newLabel } : item
    );
    const updated = { ...localLayoutSettings, menuItems: items };
    setLocalLayoutSettings(updated);
    if (onUpdateLayoutSettings) onUpdateLayoutSettings(updated);
  };

  const editMenuItemTarget = (id: string, newTarget: string) => {
    const items = localLayoutSettings.menuItems.map(item => 
      item.id === id ? { ...item, tab: newTarget, url: undefined, type: 'tab' as const } : item
    );
    const updated = { ...localLayoutSettings, menuItems: items };
    setLocalLayoutSettings(updated);
    if (onUpdateLayoutSettings) onUpdateLayoutSettings(updated);
  };

  const editMenuItemUrl = (id: string, newUrl: string) => {
    const items = localLayoutSettings.menuItems.map(item => 
      item.id === id ? { ...item, tab: '', url: newUrl, type: 'external' as const } : item
    );
    const updated = { ...localLayoutSettings, menuItems: items };
    setLocalLayoutSettings(updated);
    if (onUpdateLayoutSettings) onUpdateLayoutSettings(updated);
  };

  const handleLogoUpload = (file: File, target: 'header' | 'footer') => {
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        try {
          const res = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ data: reader.result })
          });
          if (res.ok) {
            const info = await res.json();
            if (info.url) {
              setLocalLayoutSettings(prev => ({
                ...prev,
                [target === 'header' ? 'headerLogoImage' : 'footerLogoImage']: info.url
              }));
              return;
            }
          }
          setLocalLayoutSettings(prev => ({
            ...prev,
            [target === 'header' ? 'headerLogoImage' : 'footerLogoImage']: reader.result as string
          }));
        } catch (err) {
          console.warn('[LogoUpload] API upload failed, falling back to base64:', err);
          setLocalLayoutSettings(prev => ({
            ...prev,
            [target === 'header' ? 'headerLogoImage' : 'footerLogoImage']: reader.result as string
          }));
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);

  // Sync edits wrapper overrides so existing handlers automatically write to drafts and sync to the parent App context immediately
  const onUpdateProducts = (updatedProds: Product[]) => {
    setLocalProducts(updatedProds);
    parentOnUpdateProducts(updatedProds);
    setHasUnsavedChanges(false);
    if (onDirtyChange) onDirtyChange(false);
  };

  const onUpdateCollections = (updatedColls: Collection[]) => {
    setLocalCollections(updatedColls);
    parentOnUpdateCollections(updatedColls);
    setHasUnsavedChanges(false);
    if (onDirtyChange) onDirtyChange(false);
  };

  const onUpdateCustomPages = (updatedPages: CustomPage[]) => {
    setLocalPages(updatedPages);
    parentOnUpdateCustomPages(updatedPages);
    setHasUnsavedChanges(false);
    if (onDirtyChange) onDirtyChange(false);
  };

  const onUpdateDiscounts = (updatedDiscs: Discount[]) => {
    setLocalDiscounts(updatedDiscs);
    parentOnUpdateDiscounts(updatedDiscs);
    setHasUnsavedChanges(false);
    if (onDirtyChange) onDirtyChange(false);
  };

  const onUpdateOrders = (updatedOrders: Order[]) => {
    setLocalOrders(updatedOrders);
    parentOnUpdateOrders(updatedOrders);
    setHasUnsavedChanges(false);
    if (onDirtyChange) onDirtyChange(false);
  };

  const onUpdateFiles = (updatedFiles: FileEntry[]) => {
    setLocalFiles(updatedFiles);
    parentOnUpdateFiles(updatedFiles);
    setHasUnsavedChanges(false);
    if (onDirtyChange) onDirtyChange(false);
  };

  const onUpdateCustomers = (updatedCusts: Customer[]) => {
    setLocalCustomers(updatedCusts);
    parentOnUpdateCustomers(updatedCusts);
    setHasUnsavedChanges(false);
    if (onDirtyChange) onDirtyChange(false);
  };

  const onUpdateBlogs = (updatedBlogs: BlogPost[]) => {
    setLocalBlogs(updatedBlogs);
    parentOnUpdateBlogs(updatedBlogs);
    setHasUnsavedChanges(false);
    if (onDirtyChange) onDirtyChange(false);
  };

  // Global Save & Discard triggers
  const handleGlobalSave = () => {
    setIsSaving(true);
    setShowSaveSuccess(false);

    // Simulate saving process for realistic high-quality feedback
    setTimeout(() => {
      parentOnUpdateProducts(localProducts);
      parentOnUpdateCollections(localCollections);
      parentOnUpdateCustomPages(localPages);
      parentOnUpdateDiscounts(localDiscounts);
      parentOnUpdateOrders(localOrders);
      parentOnUpdateFiles(localFiles);
      parentOnUpdateCustomers(localCustomers);
      parentOnUpdateBlogs(localBlogs);

      setHasUnsavedChanges(false);
      setIsSaving(false);
      setShowSaveSuccess(true);
      
      if (onDirtyChange) onDirtyChange(false);
      if (onAdminActionComplete) onAdminActionComplete('save');

      // Hide the success toast after 3.5 seconds
      setTimeout(() => {
        setShowSaveSuccess(false);
      }, 3500);
    }, 850);
  };

  const handleGlobalDiscard = () => {
    setLocalProducts(parentProducts);
    setLocalCollections(parentCollections);
    setLocalPages(parentCustomPages);
    setLocalDiscounts(parentDiscounts);
    setLocalOrders(parentOrders);
    setLocalFiles(parentFiles);
    setLocalCustomers(parentCustomers);
    setLocalBlogs(parentBlogs);

    setHasUnsavedChanges(false);
    if (onDirtyChange) onDirtyChange(false);
    if (onAdminActionComplete) onAdminActionComplete('discard');
  };

  // Sync files state unconditionally so uploads instantly appear in the File Manager bypassing draft locks
  React.useEffect(() => {
    setLocalFiles(parentFiles);
  }, [parentFiles]);

  // Sync draft states when external database updates occur (when not dirty)
  React.useEffect(() => {
    if (!hasUnsavedChanges) {
      setLocalProducts(parentProducts);
      setLocalCollections(parentCollections);
      setLocalPages(parentCustomPages);
      setLocalDiscounts(parentDiscounts);
      setLocalOrders(parentOrders);
      setLocalCustomers(parentCustomers);
      setLocalBlogs(parentBlogs);
    }
  }, [parentProducts, parentCollections, parentCustomPages, parentDiscounts, parentOrders, parentCustomers, parentBlogs, hasUnsavedChanges]);

  // Ensure the localPages homepage always has all 12 live sections matching live storefront
  React.useEffect(() => {
    const defaultHome = DEFAULT_PAGES.find(p => p.isHomepage);
    if (!defaultHome) return;
    const home = localPages.find(p => p.isHomepage);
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
    const isComplete = home && home.sections &&
      home.sections.length === 12 &&
      liveTypes.every(t => home.sections.some(s => s.type === t));
    
    if (!isComplete) {
      const updated = localPages.map(p => p.isHomepage ? {
        ...p,
        title: 'Home Page',
        slug: '',
        visibility: 'Visible' as const,
        sections: JSON.parse(JSON.stringify(defaultHome.sections))
      } : p);
      if (!home) {
        updated.unshift(JSON.parse(JSON.stringify(defaultHome)));
      }
      setLocalPages(updated);
      parentOnUpdateCustomPages(updated);
    }
  }, []);

  // Listen to external modal command requests (from App.tsx confirm triggers)
  React.useEffect(() => {
    if (adminActionTrigger) {
      if (adminActionTrigger.action === 'save') {
        handleGlobalSave();
      } else if (adminActionTrigger.action === 'discard') {
        handleGlobalDiscard();
      }
    }
  }, [adminActionTrigger]);

  // Expose standard namespace variables to keep all existing loops intact
  const products = localProducts;
  const collections = localCollections;
  const customPages = localPages;
  const discounts = localDiscounts;
  const orders = localOrders;
  const files = localFiles;
  const customers = localCustomers;
  const blogs = localBlogs;

  // Search, filter, edit states
  const [orderQuery, setOrderQuery] = useState('');

  // Blog Post management states
  const [blogQuery, setBlogQuery] = useState('');
  const [blogStatusFilter, setBlogStatusFilter] = useState<'All' | 'Active' | 'Draft' | 'Archived'>('All');
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(null);
  const [showAddBlog, setShowAddBlog] = useState(false);
  const [blogFormError, setBlogFormError] = useState<string | null>(null);
  const [newBlogForm, setNewBlogForm] = useState<Partial<BlogPost>>({
    title: '', excerpt: '', content: '', image: '',
    author: 'Jade Tailor', category: 'Fashion Style', status: 'Active',
    publishedAt: '', readTime: '5 min read', tags: []
  });
  const [blogTagsInput, setBlogTagsInput] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | 'Unfulfilled' | 'Fulfilled'>('All');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showTrackingModal, setShowTrackingModal] = useState(false);
  const [trackingNumberInput, setTrackingNumberInput] = useState('');
  const [carrierInput, setCarrierInput] = useState('Royal Mail');
  const [timelineComment, setTimelineComment] = useState('');
  const [timelineComments, setTimelineComments] = useState<Record<string, {text: string, date: string}[]>>({});

  const [productQuery, setProductQuery] = useState('');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProductForm, setNewProductForm] = useState<Partial<Product>>({
    title: '', description: '', price: 4.99, compareAtPrice: 5.99,
    inventory: 50, sku: '', category: 'Vitamins & Supplements',
    vendor: '77', status: 'Active', image: '', weight: 12, tags: []
  });
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [showAddCollection, setShowAddCollection] = useState(false);
  const [collectionQuery, setCollectionQuery] = useState('');
  const [selectedCollectionIds, setSelectedCollectionIds] = useState<string[]>([]);
  const [newCollectionForm, setNewCollectionForm] = useState<Partial<Collection>>({
    title: '', description: '', type: 'Manual', image: '', productIds: []
  });

  const [showAddPage, setShowAddPage] = useState(false);
  const [newPageForm, setNewPageForm] = useState({ title: '', slug: '' });
  const [selectedBuilderPageId, setSelectedBuilderPageId] = useState<string | null>(null);
  const [selectedBuilderSectionId, setSelectedBuilderSectionId] = useState<string | null>(null);
  const [activeSlideEditIndex, setActiveSlideEditIndex] = useState<number>(0);
  const [openPreviewFaqIndex, setOpenPreviewFaqIndex] = useState<string | null>(null);
  const [moduleSearchQuery, setModuleSearchQuery] = useState('');

  // Draft page & collection builder custom states
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);

  // Clean title-to-slug utility
  const slugify = (text: string) => {
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')           // Replace spaces with -
      .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
      .replace(/\-\-+/g, '-');        // Replace multiple - with single -
  };

  // Pages management handlers
  const handleDuplicatePage = (page: CustomPage) => {
    let count = 1;
    let baseSlug = page.slug || 'slug';
    if (baseSlug.match(/-\d+$/)) {
      baseSlug = baseSlug.replace(/-\d+$/, '');
    }
    let newSlug = `${baseSlug}-${count}`;
    while (localPages.some(p => p.slug === newSlug)) {
      count++;
      newSlug = `${baseSlug}-${count}`;
    }
    const duplicated: CustomPage = {
      ...JSON.parse(JSON.stringify(page)),
      id: `page-${Date.now()}`,
      title: `${page.title} (Copy)`,
      slug: newSlug,
      isHomepage: false,
      updatedAt: 'Just Now'
    };
    const updated = [...localPages, duplicated];
    setLocalPages(updated);
    onUpdateCustomPages(updated);
  };

  const handleSetPageAsHomepage = (id: string) => {
    const updated = localPages.map(p => {
      if (p.id === id) {
        return { ...p, isHomepage: true, slug: '' };
      }
      return { ...p, isHomepage: false };
    });
    setLocalPages(updated);
    onUpdateCustomPages(updated);
  };

  const handlePreviewPage = (page: CustomPage) => {
    const freshPage = localPages.find(p => p.id === page.id) || page;
    parentOnUpdateCustomPages(localPages);
    try {
      localStorage.setItem('ps_custom_pages', JSON.stringify(localPages));
      localStorage.setItem('ps_page_preview_draft', JSON.stringify({ page: freshPage, pages: localPages, ts: Date.now() }));
    } catch (e) {}
  };

  const [fileQuery, setFileQuery] = useState('');
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  const [showAddFile, setShowAddFile] = useState(false);
  const [showCloudinaryConfigModal, setShowCloudinaryConfigModal] = useState(false);
  const [newFileForm, setNewFileForm] = useState({ fileName: '', altText: '', url: '', resourceType: 'image' as 'image' | 'video' });
  const [fileViewMode, setFileViewMode] = useState<'grid' | 'list'>('grid');
  const [fileTypeFilter, setFileTypeFilter] = useState<'all' | 'image' | 'video'>('all');
  const [previewFileModal, setPreviewFileModal] = useState<FileEntry | null>(null);
  const [copiedFileId, setCopiedFileId] = useState<string | null>(null);

  const [collectionTypeFilter, setCollectionTypeFilter] = useState<'All' | 'Manual' | 'Smart'>('All');
  const [collectionViewMode, setCollectionViewMode] = useState<'table' | 'grid'>('table');
  const [productStatusFilter, setProductStatusFilter] = useState<'All' | 'Active' | 'Draft' | 'LowStock'>('All');
  const [productViewMode, setProductViewMode] = useState<'table' | 'grid'>('table');
  const [blogCategoryFilter, setBlogCategoryFilter] = useState<string>('All');
  const [blogViewMode, setBlogViewMode] = useState<'table' | 'grid'>('table');

  const [customerQuery, setCustomerQuery] = useState('');
  const [customerSubFilter, setCustomerSubFilter] = useState<'All' | 'Subscribed' | 'Not subscribed'>('All');
  const [customerSortBy, setCustomerSortBy] = useState<'default' | 'spent' | 'orders' | 'name'>('default');
  const [selectedCustomerDetail, setSelectedCustomerDetail] = useState<Customer | null>(null);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [newCustomerForm, setNewCustomerForm] = useState({ name: '', email: '', location: '', subscriptionStatus: 'Subscribed' as any });

  const [discountQuery, setDiscountQuery] = useState('');
  const [showAddDiscount, setShowAddDiscount] = useState(false);
  const [newDiscountForm, setNewDiscountForm] = useState<Partial<Discount>>({
    title: '', type: 'Amount off order', details: '', eligibility: 'All customers', status: 'Active'
  });
  const [showDiscountTypeSelector, setShowDiscountTypeSelector] = useState(false);
  const [selectedDiscountType, setSelectedDiscountType] = useState<'Amount off products' | 'Buy X get Y' | 'Amount off order' | 'Free shipping' | 'Loyalty Reward' | null>(null);
  const [editingDiscount, setEditingDiscount] = useState<Discount | null>(null);
  const [isDiscountEditorOpen, setIsDiscountEditorOpen] = useState(false);

  // Calculate high-fidelity admin dashboard metrics
  const stats = useMemo(() => {
    const totalSales = orders.reduce((sum, o) => sum + o.total, 0);
    const completedOrders = orders.length;
    const avgOrderValue = completedOrders > 0 ? totalSales / completedOrders : 0;
    const productsInDraft = products.filter(p => p.status === 'Draft').length;
    const lowStockCount = products.filter(p => p.status === 'Active' && p.inventory <= 15).length;
    
    // 1. Calculate dynamic conversion rate based on visits vs checkouts.
    const simulatedVisits = completedOrders * 12 + 150;
    const conversionRate = simulatedVisits > 0 ? (completedOrders / simulatedVisits) * 100 : 0;

    // Calculate today's sales
    const todaySales = orders.filter(o => o.date && o.date.startsWith('Today')).reduce((sum, o) => sum + o.total, 0);

    // 2. Geographic breakdown derived from real order destinations or real customer locations!
    const geoCounts: Record<string, number> = {};
    const locationsToCount = orders.map(o => o.destination).concat(customers.map(c => c.location));
    locationsToCount.forEach(loc => {
      if (!loc) return;
      const cleanLoc = loc.toLowerCase();
      if (cleanLoc.includes('india') || cleanLoc.includes('mumbai') || cleanLoc.includes('delhi') || cleanLoc.includes('bangalore') || cleanLoc.includes('bengaluru')) {
        geoCounts['India 🇮🇳'] = (geoCounts['India 🇮🇳'] || 0) + 1;
      } else if (cleanLoc.includes('uk') || cleanLoc.includes('united kingdom') || cleanLoc.includes('britain') || cleanLoc.includes('england') || cleanLoc.includes('london')) {
        geoCounts['United Kingdom 🇬🇧'] = (geoCounts['United Kingdom 🇬🇧'] || 0) + 1;
      } else if (cleanLoc.includes('us') || cleanLoc.includes('united states') || cleanLoc.includes('america') || cleanLoc.includes('usa')) {
        geoCounts['United States 🇺🇸'] = (geoCounts['United States 🇺🇸'] || 0) + 1;
      } else if (cleanLoc.includes('germany') || cleanLoc.includes('deutschland') || cleanLoc.includes('de')) {
        geoCounts['Germany 🇩🇪'] = (geoCounts['Germany 🇩🇪'] || 0) + 1;
      } else if (cleanLoc.includes('poland') || cleanLoc.includes('pl')) {
        geoCounts['Poland 🇵🇱'] = (geoCounts['Poland 🇵🇱'] || 0) + 1;
      } else {
        const titleCaseLoc = loc.trim().split(' ').map(w => w.charAt(0).toUpperCase() + w.substring(1).toLowerCase()).join(' ');
        const key = titleCaseLoc.length > 20 ? titleCaseLoc.substring(0, 17) + '...' : titleCaseLoc;
        geoCounts[key] = (geoCounts[key] || 0) + 1;
      }
    });

    const totalGeosCount = Object.values(geoCounts).reduce((a, b) => a + b, 0);
    let finalGeos = Object.entries(geoCounts).map(([country, count]) => {
      const percentage = totalGeosCount > 0 ? Math.round((count / totalGeosCount) * 100) : 0;
      return { country, percentage, sessionCount: count * 12 + 3 };
    });

    if (finalGeos.length === 0) {
      finalGeos = [
        { country: 'India 🇮🇳', percentage: 78, sessionCount: 380 },
        { country: 'United States 🇺🇸', percentage: 12, sessionCount: 60 },
        { country: 'United Arab Emirates 🇦🇪', percentage: 6, sessionCount: 30 },
        { country: 'United Kingdom 🇬🇧', percentage: 4, sessionCount: 18 }
      ];
    } else {
      finalGeos.sort((a, b) => b.sessionCount - a.sessionCount);
    }

    // 3. Dynamic Revenue Trend Graph
    const sortedOrders = [...orders].reverse();
    let pathD = "M 0 95 Q 20 60 40 40 T 80 15 T 100 2";
    let graphPoints: { x: number; y: number; label: string; value: number }[] = [];
    
    if (sortedOrders.length > 0) {
      let cumulativeRevenue = 0;
      const dataPoints = sortedOrders.map((o, idx) => {
        cumulativeRevenue += o.total;
        return {
          idx,
          cumulativeRevenue,
          dateLabel: o.date.replace('Today at ', '')
        };
      });

      const maxCumulative = cumulativeRevenue || 100;
      const stepX = 100 / Math.max(1, dataPoints.length - 1);
      
      const coordinates = dataPoints.map((dp, i) => {
        const x = Math.round(i * stepX);
        const y = Math.round(95 - (dp.cumulativeRevenue / maxCumulative) * 90);
        return { x, y, label: dp.dateLabel, value: dp.cumulativeRevenue };
      });

      if (coordinates.length === 1) {
        pathD = `M 0 95 L 50 ${coordinates[0].y} L 100 ${coordinates[0].y}`;
      } else {
        pathD = `M 0 95 ` + coordinates.map(c => `L ${c.x} ${c.y}`).join(' ');
      }
      graphPoints = coordinates;
    }

    return {
      totalSales,
      completedOrders,
      avgOrderValue,
      productsInDraft,
      lowStockCount,
      conversionRate,
      simulatedVisits,
      todaySales,
      finalGeos,
      pathD,
      graphPoints
    };
  }, [orders, products, customers]);

  // Handle Order fulfillment
  const handleFulfillOrder = (orderId: string) => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        return { ...o, fulfillmentStatus: 'Fulfilled' as const };
      }
      return o;
    });
    onUpdateOrders(updated);
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({ ...selectedOrder, fulfillmentStatus: 'Fulfilled' });
    }
  };

  // Add/Edit Product handlers
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductForm.title) return;

    if (editingProduct) {
      const updated = products.map(p => {
        if (p.id === editingProduct.id) {
          return { ...p, ...newProductForm } as Product;
        }
        return p;
      });
      onUpdateProducts(updated);
      setEditingProduct(null);
    } else {
      const item: Product = {
        id: `prod-${Date.now()}`,
        title: newProductForm.title,
        description: newProductForm.description || '',
        price: Number(newProductForm.price) || 0,
        compareAtPrice: Number(newProductForm.compareAtPrice) || 0,
        inventory: Number(newProductForm.inventory) || 0,
        sku: newProductForm.sku || `SKU-${Math.floor(Math.random() * 10000)}`,
        category: newProductForm.category || 'Vitamins & Supplements',
        vendor: newProductForm.vendor || '77',
        status: (newProductForm.status as any) || 'Active',
        image: newProductForm.image || '/placeholder.png',
        weight: Number(newProductForm.weight) || 12,
        tags: newProductForm.tags || []
      };
      onUpdateProducts([item, ...products]);
    }

    // Reset forms
    setShowAddProduct(false);
    setNewProductForm({
      title: '', description: '', price: 4.99, compareAtPrice: 5.99,
      inventory: 50, sku: '', category: 'Vitamins & Supplements',
      vendor: '77', status: 'Active', image: '', weight: 12, tags: []
    });
  };

  const handleEditProductClick = (prod: Product) => {
    setEditingProduct(prod);
    setNewProductForm(prod);
    setShowAddProduct(true);
  };

  const handleDuplicateProduct = (prod: Product) => {
    let count = 1;
    let baseId = prod.id;
    if (baseId.match(/-\d+$/)) {
      baseId = baseId.replace(/-\d+$/, '');
    }
    let newId = `${baseId}-${count}`;
    while (products.some(p => p.id === newId)) {
      count++;
      newId = `${baseId}-${count}`;
    }
    const duplicated: Product = {
      ...JSON.parse(JSON.stringify(prod)),
      id: newId,
      sku: prod.sku ? `${prod.sku}-COPY` : '',
      title: `${prod.title} (Copy)`
    };
    onUpdateProducts([...products, duplicated]);
  };

  const handlePreviewProduct = (prod: Product) => {
    window.open(`/products/${prod.id}`, '_blank');
  };

  const handleDeleteProduct = (pId: string) => {
    triggerConfirm("Move this product to the Recycle Bin?", () => {
      const prod = products.find(p => p.id === pId);
      if (prod) {
        onMoveToRecycleBin?.([{
          type: 'product',
          originalId: prod.id,
          title: prod.title,
          subtitle: `£${prod.price?.toFixed(2) || '0.00'}`,
          data: prod
        }]);
      }
      const updated = products.filter(p => p.id !== pId);
      onUpdateProducts(updated);

      // Clean up collection references
      const updatedColls = collections.map(c => ({
        ...c,
        productIds: c.productIds.filter(id => id !== pId)
      }));
      onUpdateCollections(updatedColls);

      // Remove from selected list
      setSelectedProductIds(prev => prev.filter(id => id !== pId));
    }, "Delete Product");
  };

  const handleSelectAllProducts = (checked: boolean) => {
    if (checked) {
      const visibleIds = filteredProductsAdmin.map(p => p.id);
      setSelectedProductIds(visibleIds);
    } else {
      setSelectedProductIds([]);
    }
  };

  const handleSelectProduct = (productId: string, checked: boolean) => {
    if (checked) {
      setSelectedProductIds(prev => {
        if (prev.includes(productId)) return prev;
        return [...prev, productId];
      });
    } else {
      setSelectedProductIds(prev => prev.filter(id => id !== productId));
    }
  };

  const handleBulkDeleteProducts = () => {
    if (selectedProductIds.length === 0) return;
    triggerConfirm(`Move the ${selectedProductIds.length} selected products to the Recycle Bin?`, () => {
      const toMove = products.filter(p => selectedProductIds.includes(p.id));
      if (toMove.length > 0) {
        onMoveToRecycleBin?.(toMove.map(p => ({
          type: 'product',
          originalId: p.id,
          title: p.title,
          subtitle: `£${p.price?.toFixed(2) || '0.00'}`,
          data: p
        })));
      }
      const updated = products.filter(p => !selectedProductIds.includes(p.id));
      onUpdateProducts(updated);

      // Clean up collection references
      const updatedColls = collections.map(c => ({
        ...c,
        productIds: c.productIds.filter(id => !selectedProductIds.includes(id))
      }));
      onUpdateCollections(updatedColls);

      setSelectedProductIds([]);
    }, "Bulk Delete Products");
  };

  const handleBulkStatusProducts = (status: 'Active' | 'Draft') => {
    if (selectedProductIds.length === 0) return;
    const updated = products.map(p => 
      selectedProductIds.includes(p.id) ? { ...p, status } : p
    );
    onUpdateProducts(updated);
    setSelectedProductIds([]);
  };

  const handleExportProducts = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(products, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `atelier_studio_products_backup_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e: any) {
      console.error("Export failed:", e);
      alert("Failed to export products: " + e.message);
    }
  };

  const handleImportProducts = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        let importedList: any[] = [];

        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(text);
          importedList = Array.isArray(parsed) ? parsed : [parsed];
        } else if (file.name.endsWith('.csv')) {
          const lines = text.split(/\r?\n/);
          if (lines.length < 2) throw new Error("CSV file is empty or lacks headers");
          
          const headerLine = lines[0];
          const separator = headerLine.includes(';') ? ';' : ',';
          const headers = headerLine.split(separator).map(h => h.trim().replace(/^["']|["']$/g, '').toLowerCase());
          
          for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            
            let values: string[] = [];
            let currentVal = '';
            let inQuotes = false;
            for (let charIndex = 0; charIndex < line.length; charIndex++) {
              const char = line[charIndex];
              if (char === '"' || char === "'") {
                inQuotes = !inQuotes;
              } else if (char === separator && !inQuotes) {
                values.push(currentVal.trim().replace(/^["']|["']$/g, ''));
                currentVal = '';
              } else {
                currentVal += char;
              }
            }
            values.push(currentVal.trim().replace(/^["']|["']$/g, ''));

            const rowObj: any = {};
            headers.forEach((header, index) => {
              rowObj[header] = values[index] || '';
            });

            if (rowObj.title || rowObj.id) {
              const id = rowObj.id || `prod-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
              const title = rowObj.title || "Untitled Product";
              const price = parseFloat(rowObj.price) || 4.99;
              const compareAtPrice = rowObj.compareatprice ? parseFloat(rowObj.compareatprice) : undefined;
              const inventory = parseInt(rowObj.inventory, 10) || 100;
              const sku = rowObj.sku || `SKU-${id.toUpperCase()}`;
              const category = rowObj.category || "Clothing";
              const vendor = rowObj.vendor || "Premium Brand";
              const status = (rowObj.status && ['Active', 'Draft'].includes(rowObj.status)) ? rowObj.status : 'Active';
              const image = rowObj.image || "/placeholder.png";
              const description = rowObj.description || `Premium compounding high-grade portion from ${vendor}.`;
              const weight = parseFloat(rowObj.weight) || 15;
              const weightUnit = rowObj.weightunit || "g";
              const strength = rowObj.strength || "10 mg";
              const flavour = rowObj.flavour || "Original";
              
              importedList.push({
                id,
                title,
                description,
                price,
                compareAtPrice,
                inventory,
                sku,
                category,
                vendor,
                status,
                image,
                weight,
                weightUnit,
                tags: rowObj.tags ? rowObj.tags.split('|').map((t: string) => t.trim()) : [vendor, flavour],
                slug: rowObj.slug || id,
                strength,
                flavour,
                variants: rowObj.variants ? JSON.parse(rowObj.variants) : [{ id: `var-opt-${id}`, name: "Strength", values: [strength] }],
                concreteVariants: rowObj.concretevariants ? JSON.parse(rowObj.concretevariants) : [{ id: `var-det-${id}`, name: `${flavour} (${strength})`, price, inventory, description, images: [image], flavour }]
              });
            }
          }
        } else {
          throw new Error("Unsupported file extension. Please select a .json or .csv file.");
        }

        if (importedList.length === 0) {
          throw new Error("No products could be parsed from the file.");
        }

        triggerConfirm(`Do you want to MERGE these ${importedList.length} products with your existing catalog? (Clicking 'OK' merges them. To replace your entire catalog, click cancel first and empty your catalog, or contact support.)`, () => {
          const existingIds = new Set(products.map(p => p.id));
          const merged = [...products];
          importedList.forEach(item => {
            if (existingIds.has(item.id)) {
              const idx = merged.findIndex(p => p.id === item.id);
              if (idx !== -1) merged[idx] = item;
            } else {
              merged.push(item);
            }
          });
          onUpdateProducts(merged);
        }, `Import ${importedList.length} Products`);

      } catch (err: any) {
        console.error("Import failed:", err);
        alert("Failed to import products: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportCollections = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(collections, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `atelier_studio_collections_backup_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e: any) {
      console.error("Export failed:", e);
      alert("Failed to export collections: " + e.message);
    }
  };

  const handleImportCollections = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        const importedList = Array.isArray(parsed) ? parsed : [parsed];

        if (importedList.length === 0) {
          throw new Error("No collections could be parsed from the file.");
        }

        triggerConfirm(`Do you want to MERGE these ${importedList.length} collections with your existing lists?`, () => {
          const existingIds = new Set(collections.map(c => c.id));
          const merged = [...collections];
          importedList.forEach(item => {
            if (item && item.id) {
              if (existingIds.has(item.id)) {
                const idx = merged.findIndex(c => c.id === item.id);
                if (idx !== -1) merged[idx] = item;
              } else {
                merged.push(item);
              }
            }
          });
          onUpdateCollections(merged);
        }, "Import Collections Backup");

      } catch (err: any) {
        console.error("Import failed:", err);
        alert("Failed to import collections: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportPages = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(customPages, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `atelier_studio_pages_backup_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e: any) {
      console.error("Export failed:", e);
      alert("Failed to export pages: " + e.message);
    }
  };

  const handleImportPages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        const importedList = Array.isArray(parsed) ? parsed : [parsed];

        if (importedList.length === 0) {
          throw new Error("No pages could be parsed from the file.");
        }

        triggerConfirm(`Do you want to MERGE these ${importedList.length} custom pages with your existing pages?`, () => {
          const existingIds = new Set(customPages.map(p => p.id));
          const merged = [...customPages];
          importedList.forEach(item => {
            if (item && item.id) {
              if (existingIds.has(item.id)) {
                const idx = merged.findIndex(p => p.id === item.id);
                if (idx !== -1) merged[idx] = item;
              } else {
                merged.push(item);
              }
            }
          });
          onUpdateCustomPages(merged);
        }, "Import Pages Backup");

      } catch (err: any) {
        console.error("Import failed:", err);
        alert("Failed to import pages: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportOrders = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(orders, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `atelier_studio_orders_backup_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e: any) {
      console.error("Export failed:", e);
      alert("Failed to export orders: " + e.message);
    }
  };

  const handleImportOrders = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        const importedList = Array.isArray(parsed) ? parsed : [parsed];

        if (importedList.length === 0) {
          throw new Error("No orders could be parsed from the file.");
        }

        triggerConfirm(`Do you want to MERGE these ${importedList.length} orders with your existing orders?`, () => {
          const existingIds = new Set(orders.map(o => o.id));
          const merged = [...orders];
          importedList.forEach(item => {
            if (item && item.id) {
              if (existingIds.has(item.id)) {
                const idx = merged.findIndex(o => o.id === item.id);
                if (idx !== -1) merged[idx] = item;
              } else {
                merged.push(item);
              }
            }
          });
          onUpdateOrders(merged);
        }, "Import Orders Backup");

      } catch (err: any) {
        console.error("Import failed:", err);
        alert("Failed to import orders: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportCustomers = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(customers, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `atelier_studio_customers_backup_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e: any) {
      console.error("Export failed:", e);
      alert("Failed to export customers: " + e.message);
    }
  };

  const handleImportCustomers = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        const importedList = Array.isArray(parsed) ? parsed : [parsed];

        if (importedList.length === 0) {
          throw new Error("No customers could be parsed from the file.");
        }

        triggerConfirm(`Do you want to MERGE these ${importedList.length} customers with your existing customers list?`, () => {
          const existingIds = new Set(customers.map(c => c.id));
          const merged = [...customers];
          importedList.forEach(item => {
            if (item && item.id) {
              if (existingIds.has(item.id)) {
                const idx = merged.findIndex(c => c.id === item.id);
                if (idx !== -1) merged[idx] = item;
              } else {
                merged.push(item);
              }
            }
          });
          onUpdateCustomers(merged);
        }, "Import Customers Backup");

      } catch (err: any) {
        console.error("Import failed:", err);
        alert("Failed to import customers: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportDiscounts = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(discounts, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `atelier_studio_discounts_backup_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e: any) {
      console.error("Export failed:", e);
      alert("Failed to export discounts: " + e.message);
    }
  };

  const handleImportDiscounts = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        const importedList = Array.isArray(parsed) ? parsed : [parsed];

        if (importedList.length === 0) {
          throw new Error("No discounts could be parsed from the file.");
        }

        triggerConfirm(`Do you want to MERGE these ${importedList.length} discounts with your existing discounts list?`, () => {
          const existingIds = new Set(discounts.map(d => d.id));
          const merged = [...discounts];
          importedList.forEach(item => {
            if (item && item.id) {
              if (existingIds.has(item.id)) {
                const idx = merged.findIndex(d => d.id === item.id);
                if (idx !== -1) merged[idx] = item;
              } else {
                merged.push(item);
              }
            }
          });
          onUpdateDiscounts(merged);
        }, "Import Discounts Backup");

      } catch (err: any) {
        console.error("Import failed:", err);
        alert("Failed to import discounts: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportBlogs = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(blogs, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `atelier_studio_blogs_backup_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e: any) {
      console.error("Export failed:", e);
      alert("Failed to export blogs: " + e.message);
    }
  };

  const handleImportBlogs = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        const importedList = Array.isArray(parsed) ? parsed : [parsed];

        if (importedList.length === 0) {
          throw new Error("No blog posts could be parsed from the file.");
        }

        triggerConfirm(`Do you want to MERGE these ${importedList.length} blog posts with your existing blog posts list?`, () => {
          const existingIds = new Set(blogs.map(b => b.id));
          const merged = [...blogs];
          importedList.forEach(raw => {
            if (raw && raw.id) {
              const item: BlogPost = {
                ...raw,
                title: raw.title || 'Untitled Post',
                slug: raw.slug || slugify(raw.title || raw.id),
                excerpt: raw.excerpt || '',
                content: raw.content || '',
                image: raw.image || 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=800&q=80',
                author: raw.author || 'Jade Tailor',
                category: raw.category || 'General',
                status: raw.status || 'Active',
                publishedAt: raw.publishedAt || raw.date || new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
                readTime: raw.readTime || '4 min read',
                tags: Array.isArray(raw.tags) ? raw.tags : (raw.category ? [raw.category] : ['General'])
              };
              if (existingIds.has(item.id)) {
                const idx = merged.findIndex(b => b.id === item.id);
                if (idx !== -1) merged[idx] = item;
              } else {
                merged.push(item);
              }
            }
          });
          onUpdateBlogs(merged);
        }, "Import Blogs Backup");

      } catch (err: any) {
        console.error("Import failed:", err);
        alert("Failed to import blogs: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportFiles = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(localFiles, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `atelier_studio_files_backup_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e: any) {
      console.error("Export failed:", e);
      alert("Failed to export files: " + e.message);
    }
  };

  const handleImportFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        const importedList = Array.isArray(parsed) ? parsed : [parsed];

        if (importedList.length === 0) {
          throw new Error("No files could be parsed from the backup file.");
        }

        const isValid = importedList.every(item => item && item.id && item.url && item.fileName);
        if (!isValid) {
          throw new Error("Invalid file backup format. Each item must have an id, url, and fileName.");
        }

        triggerConfirm(`Do you want to MERGE these ${importedList.length} files with your existing files list?`, () => {
          const existingIds = new Set(localFiles.map(f => f.id));
          const merged = [...localFiles];
          importedList.forEach(item => {
            if (item && item.id) {
              if (existingIds.has(item.id)) {
                const idx = merged.findIndex(f => f.id === item.id);
                if (idx !== -1) merged[idx] = item;
              } else {
                merged.push(item);
              }
            }
          });
          onUpdateFiles(merged);
        }, "Import Files Backup");

      } catch (err: any) {
        console.error("Import failed:", err);
        alert("Failed to import files: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Create & Edit Collection
  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCollectionForm.title) return;

    if (editingCollection) {
      const updated = collections.map(c => 
        c.id === editingCollection.id 
          ? { 
              ...c, 
              title: newCollectionForm.title!, 
              description: newCollectionForm.description || '', 
              type: newCollectionForm.type || 'Manual',
              image: newCollectionForm.image || c.image
            } 
          : c
      );
      onUpdateCollections(updated);
      setEditingCollection(null);
    } else {
      const item: Collection = {
        id: slugify(newCollectionForm.title),
        title: newCollectionForm.title,
        description: newCollectionForm.description || '',
        type: (newCollectionForm.type as any) || 'Manual',
        image: newCollectionForm.image || '/placeholder.png',
        productIds: []
      };
      onUpdateCollections([...collections, item]);
    }

    setShowAddCollection(false);
    setNewCollectionForm({ title: '', description: '', type: 'Manual', image: '', productIds: [] });
  };

  const handleDuplicateCollection = (col: Collection) => {
    let count = 1;
    let baseId = col.id;
    if (baseId.match(/-\d+$/)) {
      baseId = baseId.replace(/-\d+$/, '');
    }
    let newId = `${baseId}-${count}`;
    while (collections.some(c => c.id === newId)) {
      count++;
      newId = `${baseId}-${count}`;
    }
    const duplicated: Collection = {
      ...JSON.parse(JSON.stringify(col)),
      id: newId,
      title: `${col.title} (Copy)`
    };
    onUpdateCollections([...collections, duplicated]);
  };

  const handlePreviewCollection = (col: Collection) => {
    window.open(`/collections/${col.id}`, '_blank');
  };

  const handleDeleteCollection = (id: string) => {
    triggerConfirm("Move this collection to the Recycle Bin?", () => {
      const col = collections.find(c => c.id === id);
      if (col) {
        onMoveToRecycleBin?.([{
          type: 'collection',
          originalId: col.id,
          title: col.title,
          subtitle: `${col.productIds?.length || 0} products`,
          data: col
        }]);
      }
      onUpdateCollections(collections.filter(c => c.id !== id));
      setSelectedCollectionIds(prev => prev.filter(item => item !== id));
    }, "Delete Collection");
  };

  const handleSelectAllCollections = (checked: boolean) => {
    if (checked) {
      const visibleIds = filteredCollections.filter(c => c.id !== 'all').map(c => c.id);
      setSelectedCollectionIds(visibleIds);
    } else {
      setSelectedCollectionIds([]);
    }
  };

  const handleSelectCollection = (colId: string, checked: boolean) => {
    if (checked) {
      setSelectedCollectionIds(prev => {
        if (prev.includes(colId)) return prev;
        return [...prev, colId];
      });
    } else {
      setSelectedCollectionIds(prev => prev.filter(id => id !== colId));
    }
  };

  const handleBulkDeleteCollections = () => {
    if (selectedCollectionIds.length === 0) return;
    triggerConfirm(`Move the ${selectedCollectionIds.length} selected collections to the Recycle Bin?`, () => {
      const toMove = collections.filter(c => selectedCollectionIds.includes(c.id));
      if (toMove.length > 0) {
        onMoveToRecycleBin?.(toMove.map(c => ({
          type: 'collection',
          originalId: c.id,
          title: c.title,
          subtitle: `${c.productIds?.length || 0} products`,
          data: c
        })));
      }
      onUpdateCollections(collections.filter(c => !selectedCollectionIds.includes(c.id)));
      setSelectedCollectionIds([]);
    }, "Bulk Delete Collections");
  };

  // Pages & Section Builder Handlers
  const handleAddPageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPageForm.title) return;

    const slug = newPageForm.slug.trim() ? slugify(newPageForm.slug) : slugify(newPageForm.title);
    const page: CustomPage = {
      id: `page-${Date.now()}`,
      title: newPageForm.title,
      slug,
      visibility: 'Visible',
      updatedAt: 'Just now',
      sections: [
        {
          id: `sec-${Date.now()}`,
          type: 'Rich text',
          settings: {
            fullWidth: false,
            backgroundColor: '#FFFFFF',
            headingColor: '#1E293B',
            textColor: '#64748B',
            title: newPageForm.title,
            description: 'Custom sections will display below here.'
          }
        }
      ]
    };

    const updatedPages = [...localPages, page];
    setLocalPages(updatedPages);
    parentOnUpdateCustomPages(updatedPages);
    try {
      localStorage.setItem('ps_custom_pages', JSON.stringify(updatedPages));
    } catch (e) {}
    setShowAddPage(false);
    setNewPageForm({ title: '', slug: '' });
  };

  // Section builder editing
  const currentlyEditingPage = localPages.find(p => p.id === selectedBuilderPageId);
  const currentlyEditingSection = currentlyEditingPage?.sections.find(s => s.id === selectedBuilderSectionId);

  const handleAddSectionToPage = (sectionType: PageSection['type']) => {
    if (!selectedBuilderPageId) return;
    
    // Check if there is a live homepage template for this sectionType
    const liveTemplateSec = DEFAULT_PAGES[0]?.sections.find(s => s.type === sectionType);
    if (liveTemplateSec) {
      const newSection: PageSection = {
        id: `sec-${Date.now()}`,
        type: sectionType,
        settings: JSON.parse(JSON.stringify(liveTemplateSec.settings))
      };
      const updated = localPages.map(page => {
        if (page.id === selectedBuilderPageId) {
          return {
            ...page,
            sections: [...page.sections, newSection]
          };
        }
        return page;
      });
      setLocalPages(updated);
      parentOnUpdateCustomPages(updated);
      try {
        localStorage.setItem('ps_custom_pages', JSON.stringify(updated));
      } catch (e) {}
      setSelectedBuilderSectionId(newSection.id);
      setHasUnsavedChanges(true);
      if (onDirtyChange) onDirtyChange(true);
      return;
    }

    // Banner, Slideshow and Marquee text should be full width by default!
    const isFullWidthByDefault = sectionType === 'Image banner' || sectionType === 'Slideshow' || sectionType === 'Marquee text' || sectionType === 'Video banner';
    
    const newSection: PageSection = {
      id: `sec-${Date.now()}`,
      type: sectionType,
      settings: {
        fullWidth: isFullWidthByDefault,
        backgroundColor: sectionType === 'Marquee text' ? '#E8BE74' : '#FFFFFF',
        headingColor: '#1E293B',
        textColor: sectionType === 'Marquee text' ? '#1A1C1D' : '#64748B',
        title: sectionType === 'Image banner' ? 'Exclusive Capsule Drop' 
             : sectionType === 'Image with text' ? 'Curate Your Wardrobe Capsule'
             : sectionType === 'Text column with image' ? 'Our Bespoke Tailoring Foundations'
             : sectionType === 'Featured collection' ? 'Featured Collection Highlights'
             : sectionType === 'Collection list' ? 'Explore Wardrobe Collections'
             : sectionType === 'Images gallery' ? 'Tailoring Atelier & Fabric Archives'
             : sectionType === 'Marquee text' ? 'COMPLIMENTARY SHIPPING // CURATED CAPSULES // BESPOKE TAILORING // ORGANIC MATERIALS // TIMELESS SILHOUETTES // ETHICAL CRAFTSMANSHIP'
             : sectionType === 'Marquee images' ? 'Seasonal Lookbook Reel'
             : sectionType === 'Logo list' ? 'Official Partner Design Houses'
             : sectionType === 'FAQs' ? 'Frequently Answered Questions'
             : sectionType === 'Blog post' ? 'Latest From Our Journal'
             : sectionType === 'Brand list' ? 'Shop Partner Ateliers'
             : sectionType === 'Brands we offer' ? 'Brands we offer'
             : sectionType === 'Icon with text' ? 'Why subscribe to Atelier Studio?'
             : sectionType === 'Video banner' ? 'Watch Our Tailoring & Runway Showcase'
             : sectionType === 'Clearance Sale' ? 'Archive Sale Event'
             : `Custom ${sectionType}`,
        description: sectionType === 'Image with text' ? 'Each garment is crafted with meticulous attention to detail, utilizing organic textiles and bespoke finishing.'
                 : sectionType === 'Text column with image' ? 'Every seasonal piece is precision-cut from heavyweight organic cotton and virgin wool for an enduring silhouette.'
                 : sectionType === 'Featured collection' ? 'Curated selections crafted by European master tailors with international express delivery.'
                 : sectionType === 'Collection list' ? 'Select from your favorite silhouettes, tailoring cuts, and capsule drops.'
                 : sectionType === 'FAQs' ? 'Find answers regarding sizing, complimentary returns, garment care, and materials.'
                 : sectionType === 'Blog post' ? 'Sartorial essays, fabric breakdowns, and seasonal lookbook features.'
                 : sectionType === 'Brand list' ? 'Check our collection of verified fashion ateliers and designer labels.'
                 : sectionType === 'Brands we offer' ? 'Explore our curated roster of contemporary labels and ready-to-wear designers.'
                 : sectionType === 'Icon with text' ? 'Explore exclusive member benefits, seasonal tailoring allocations, and seamless logistics.'
                  : sectionType === 'Video banner' ? 'Witness the bespoke pattern-making and tailoring process behind our seasonal capsules.'
                  : sectionType === 'Clearance Sale' ? 'Acquire select archival pieces and seasonal overstock at exclusive member pricing.'
                 : 'Edit option elements inside options sidebar',
        columnsDesktop: sectionType === 'Blog post' ? 3 : undefined,
        columnsMobile: sectionType === 'Blog post' ? 1 : undefined,
        brandItems: (sectionType === 'Brand list' || sectionType === 'Brands we offer') ? [
          { imageUrl: '/placeholder.png', linkUrl: 'frontend-shop', title: 'Atelier Minimal' },
          { imageUrl: '/placeholder.png', linkUrl: 'frontend-shop', title: 'Studio Noir' },
          { imageUrl: '/placeholder.png', linkUrl: 'frontend-shop', title: 'Maison Luxe' },
          { imageUrl: '/placeholder.png', linkUrl: 'frontend-shop', title: 'Nordic Drape' },
          { imageUrl: '/placeholder.png', linkUrl: 'frontend-shop', title: 'Sartorial Form' },
          { imageUrl: '/placeholder.png', linkUrl: 'frontend-shop', title: 'Pure Cotton' }
        ] : undefined,
        buttonText: (sectionType === 'Image banner' || sectionType === 'Image with text' || sectionType === 'Rich text' || sectionType === 'Video banner') ? 'Shop Collection' : undefined,
        buttonLink: (sectionType === 'Image banner' || sectionType === 'Image with text' || sectionType === 'Rich text' || sectionType === 'Video banner') ? 'frontend-shop' : undefined,
        marqueeSpeed: 3,
        itemsCount: (sectionType === 'Featured collection' || sectionType === 'Marquee images' || sectionType === 'Collection list') ? 4 : undefined,
        selectedProductIds: sectionType === 'Clearance Sale' ? localProducts.filter(p => p.status === 'Active').slice(0, 4).map(p => p.id) : undefined,
        videoUrl: sectionType === 'Video banner' ? '' : undefined,
        videoMp4Url: sectionType === 'Video banner' ? 'https://assets.mixkit.co/videos/preview/mixkit-fashion-model-in-a-black-jacket-walking-41487-large.mp4' : undefined,
        imageUrl: (sectionType === 'Image banner' || sectionType === 'Image with text') ? '/placeholder.png' : undefined,
        slides: sectionType === 'Slideshow' ? [
          {
            title: 'Precision Sartorial Tailoring',
            description: 'Cut from certified organic long-staple cotton and structured virgin wool for effortless elegance.',
            imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=80',
            buttonText: 'View Fashion Journal',
            buttonLink: 'blogs'
          },
          {
            title: 'The Autumn Capsule Collection',
            description: 'Minimalist coats, cashmere essentials, and hand-finished garments built to endure.',
            imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1800&q=80',
            buttonText: 'Explore Capsule',
            buttonLink: 'frontend-shop'
          }
        ] : undefined,
        iconColor: sectionType === 'Icon with text' ? '#4F46E5' : undefined,
        iconItems: sectionType === 'Icon with text' ? [
          { iconName: 'Truck', title: 'Delivered on your schedule', description: 'Flexible delivery, when you need it.', linkUrl: 'frontend-shop' },
          { iconName: 'Zap', title: 'Direct atelier pricing', description: 'Exceptional value without luxury markup.', linkUrl: 'frontend-shop' },
          { iconName: 'Shield', title: 'Discreet luxury delivery', description: 'Custom canvas garment bags and secure dispatch.', linkUrl: 'frontend-shop' },
          { iconName: 'Clock', title: 'Cancel or pause anytime', description: 'No commitments, full wardrobe control.', linkUrl: 'frontend-shop' },
          { iconName: 'Award', title: 'Private member perks', description: 'Exclusive allocations on seasonal drops.', linkUrl: 'frontend-shop' },
          { iconName: 'Package', title: 'Guaranteed sizing allocation', description: 'Priority reserve slots on core sizes.', linkUrl: 'frontend-shop' }
        ] : undefined,
        stepItems: sectionType === 'How it works' ? [
          { number: '1', title: 'Choose your plan', description: 'Select one of our flexible capsule subscription tiers', imageUrl: '/placeholder.png' },
          { number: '2', title: 'Choose your garments', description: 'Mix and match your favourite silhouettes, fabrics and sizes.', imageUrl: '/placeholder.png' },
          { number: '3', title: 'We handle the rest', description: 'Delivered directly to your door with pre-paid return options', imageUrl: '/placeholder.png' }
        ] : undefined,
        trustBadges: sectionType === 'Trust badges' ? [
          { iconType: 'badge', title: '100% AUTHENTIC', description: 'Direct from official designers & ateliers.' },
          { iconType: 'shield', title: 'PREMIUM MATERIALS', description: 'Only long-staple cotton & virgin wool.' },
          { iconType: 'globe', title: 'WORLDWIDE SHIPPING', description: 'Complimentary tracked global courier dispatch.' },
          { iconType: 'tag', title: 'MEMBER PRICING', description: 'Sub-retail atelier rates for subscribers.' }
        ] : undefined,
        faqItems: sectionType === 'FAQs' ? [
          { q: 'Is delivery fully tracked?', a: 'Yes, all orders generate functional, real-time tracking codes emailed instantly upon dispatch.' },
          { q: 'What materials are used?', a: 'Crafted exclusively from organic long-staple cotton, virgin wool, and sustainable certified textiles.' },
          { q: 'How do size exchanges work?', a: 'We offer complimentary pre-paid return slips for quick exchanges within 30 days.' }
        ] : undefined,
        alertBadgeText: sectionType === 'Plans' ? 'Most customers save up to £55/month' : undefined,
        promoBannerText: sectionType === 'Plans' ? '★ FIRST 50 SUBSCRIBERS - Get 10% OFF FOR LIFE >' : undefined,
        planItems: sectionType === 'Plans' ? [
          {
            slug: 'lite',
            name: 'LITE',
            subtitle: 'Best for getting started',
            price: 27.99,
            limit: 6,
            saveAmountText: 'Save £5.00/month',
            imageUrl: '',
            features: ['6 premium cans', 'Flexible delivery', 'Change flavours anytime', 'Skip or pause anytime'],
            isPopular: false
          },
          {
            slug: 'core',
            name: 'CORE',
            subtitle: 'Most flexible',
            price: 35.99,
            limit: 8,
            saveAmountText: 'Save £10.00/month',
            imageUrl: '',
            features: ['8 premium cans', 'Lower price per can', 'Change or swap brands', 'Skip or pause anytime'],
            isPopular: false
          },
          {
            slug: 'pro',
            name: 'PRO',
            subtitle: 'Best value',
            price: 40.99,
            limit: 10,
            saveAmountText: 'Save £14.00/month',
            imageUrl: '',
            features: ['10 premium cans', 'FREE delivery 📦', 'Best price per can', 'Loyalty rewards boost', 'Skip or pause anytime'],
            isPopular: true
          },
          {
            slug: 'ultimate',
            name: 'ULTIMATE',
            subtitle: 'Maximum savings',
            price: 46.99,
            limit: 12,
            saveAmountText: 'Save £19.00/month',
            imageUrl: '',
            features: ['12 premium cans', 'FREE delivery 📦', 'Lowest price per can', '£3.80 for any extra can', 'Skip or pause anytime'],
            extraText: '£3.80 FOR ANY ADDITIONAL CAN',
            isPopular: false
          }
        ] : undefined
      }
    };

    const updated = localPages.map(page => {
      if (page.id === selectedBuilderPageId) {
        return {
          ...page,
          sections: [...page.sections, newSection]
        };
      }
      return page;
    });
    setLocalPages(updated);
    parentOnUpdateCustomPages(updated);
    try {
      localStorage.setItem('ps_custom_pages', JSON.stringify(updated));
    } catch (e) {}
    setHasUnsavedChanges(true);
    setSelectedBuilderSectionId(newSection.id);
  };

  const handleRemoveSectionFromPage = (sectionId: string) => {
    if (!selectedBuilderPageId) return;
    const updated = localPages.map(page => {
      if (page.id === selectedBuilderPageId) {
        return {
          ...page,
          sections: page.sections.filter(s => s.id !== sectionId)
        };
      }
      return page;
    });
    setLocalPages(updated);
    parentOnUpdateCustomPages(updated);
    try {
      localStorage.setItem('ps_custom_pages', JSON.stringify(updated));
    } catch (e) {}
    setHasUnsavedChanges(true);
    if (selectedBuilderSectionId === sectionId) {
      setSelectedBuilderSectionId(null);
    }
  };

  const handleUpdateSectionSettings = (settingsKey: string, val: any) => {
    if (!selectedBuilderPageId || !selectedBuilderSectionId) return;
    const updated = localPages.map(page => {
      if (page.id === selectedBuilderPageId) {
        return {
          ...page,
          sections: page.sections.map(s => {
            if (s.id === selectedBuilderSectionId) {
              return {
                ...s,
                settings: {
                  ...s.settings,
                  [settingsKey]: val
                }
              };
            }
            return s;
          })
        };
      }
      return page;
    });
    setLocalPages(updated);
    setHasUnsavedChanges(true);
  };

  const handleUpdatePageProperties = (updates: Partial<CustomPage>) => {
    if (!selectedBuilderPageId) return;
    const updated = localPages.map(p => {
      if (p.id === selectedBuilderPageId) {
        return {
          ...p,
          ...updates,
          updatedAt: new Date().toLocaleDateString('en-GB', {
            day: 'numeric', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
          })
        };
      }
      return p;
    });
    setLocalPages(updated);
    setHasUnsavedChanges(true);
    if (onDirtyChange) onDirtyChange(true);
  };

  // Move Section Up/Down
  const handleMoveSection = (idx: number, direction: 'up' | 'down') => {
    if (!selectedBuilderPageId) return;
    const page = localPages.find(p => p.id === selectedBuilderPageId);
    if (!page) return;
    const sections = [...page.sections];
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= sections.length) return;

    // Swap
    const temp = sections[idx];
    sections[idx] = sections[targetIdx];
    sections[targetIdx] = temp;

    const updated = localPages.map(p => {
      if (p.id === selectedBuilderPageId) {
        return { ...p, sections };
      }
      return p;
    });
    setLocalPages(updated);
    setHasUnsavedChanges(true);
  };

  // Move Section to index (drag and drop)
  const handleMoveSectionTo = (fromIdx: number, toIdx: number) => {
    if (!selectedBuilderPageId) return;
    const page = localPages.find(p => p.id === selectedBuilderPageId);
    if (!page) return;
    const sections = [...page.sections];
    if (fromIdx < 0 || fromIdx >= sections.length || toIdx < 0 || toIdx >= sections.length || fromIdx === toIdx) return;

    const [movedSection] = sections.splice(fromIdx, 1);
    sections.splice(toIdx, 0, movedSection);

    const updated = localPages.map(p => {
      if (p.id === selectedBuilderPageId) {
        return { ...p, sections };
      }
      return p;
    });
    setLocalPages(updated);
    setHasUnsavedChanges(true);
    if (onDirtyChange) onDirtyChange(true);
  };

  // Add File Upload (Cloudinary CDN & Database)
  const handleAddFileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileForm.url) return;

    const isVid = newFileForm.url.toLowerCase().includes('.mp4') || 
                  newFileForm.url.toLowerCase().includes('.webm') || 
                  newFileForm.url.toLowerCase().includes('.mov') || 
                  newFileForm.url.toLowerCase().includes('/video/upload/');

    const cleanName = newFileForm.fileName.trim() || (isVid ? `video-${Date.now()}.mp4` : `asset-${Date.now()}.png`);
    const file: FileEntry = {
      id: `file-${Date.now()}`,
      fileName: cleanName,
      altText: newFileForm.altText || (isVid ? 'Runway / Video Banner' : 'Storefront Media Asset'),
      dateAdded: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      size: isVid ? '15.2 MB' : `${(Math.random() * 400 + 40).toFixed(2)} KB`,
      references: isVid ? 'Video Section' : 'Storefront Media',
      url: newFileForm.url,
      resourceType: isVid ? 'video' : 'image',
      isCloudinary: newFileForm.url.includes('cloudinary')
    };

    onUpdateFiles([file, ...files]);
    setShowAddFile(false);
    setNewFileForm({ fileName: '', altText: '', url: '', resourceType: 'image' });
  };

  const handleDeleteFile = (id: string) => {
    triggerConfirm("Are you sure you want to delete this media file?", () => {
      onUpdateFiles(files.filter(f => f.id !== id));
      setSelectedFileIds(prev => prev.filter(fid => fid !== id));
    }, "Delete Media File");
  };

  const handleSelectAllFiles = (checked: boolean) => {
    if (checked) {
      setSelectedFileIds(filteredFiles.map(f => f.id));
    } else {
      setSelectedFileIds([]);
    }
  };

  const handleSelectFile = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedFileIds(prev => [...prev, id]);
    } else {
      setSelectedFileIds(prev => prev.filter(fid => fid !== id));
    }
  };

  const handleBulkDeleteFiles = () => {
    if (selectedFileIds.length === 0) return;
    triggerConfirm(`Are you sure you want to bulk delete the ${selectedFileIds.length} selected media files?`, () => {
      const updated = files.filter(f => !selectedFileIds.includes(f.id));
      onUpdateFiles(updated);
      setSelectedFileIds([]);
    }, "Bulk Delete Media Files");
  };

  // Add Customer
  const handleAddCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerForm.name || !newCustomerForm.email) return;

    const cust: Customer = {
      id: `cust-${Date.now()}`,
      name: newCustomerForm.name,
      email: newCustomerForm.email,
      subscriptionStatus: newCustomerForm.subscriptionStatus,
      location: newCustomerForm.location || 'India',
      ordersCount: 0,
      amountSpent: 0.00,
      addresses: [newCustomerForm.location || 'India'],
      wishlist: []
    };

    onUpdateCustomers([cust, ...customers]);
    setShowAddCustomer(false);
    setNewCustomerForm({ name: '', email: '', location: '', subscriptionStatus: 'Subscribed' });
  };

  // Create discount code
  const handleCreateDiscountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDiscountForm.title) return;

    const disc: Discount = {
      id: `disc-${Date.now()}`,
      title: newDiscountForm.title.toUpperCase().replace(/\s+/g, ''),
      status: 'Active',
      method: 'Code',
      eligibility: newDiscountForm.eligibility || 'All customers',
      type: (newDiscountForm.type as any) || 'Amount off order',
      used: 0,
      details: newDiscountForm.details || '15% off standard purchases'
    };

    onUpdateDiscounts([...discounts, disc]);
    setShowAddDiscount(false);
    setNewDiscountForm({ title: '', type: 'Amount off order', details: '', eligibility: 'All customers' });
  };

  const handleToggleDiscountStatus = (id: string) => {
    const updated = discounts.map(d => {
      if (d.id === id) {
        return { ...d, status: d.status === 'Active' ? 'Expired' as const : 'Active' as const };
      }
      return d;
    });
    onUpdateDiscounts(updated);
  };

  const handleDeleteDiscount = (id: string) => {
    triggerConfirm("Move this promotional code to the Recycle Bin?", () => {
      const disc = discounts.find(d => d.id === id);
      if (disc) {
        onMoveToRecycleBin?.([{
          type: 'discount',
          originalId: disc.id,
          title: `Code: ${disc.title}`,
          subtitle: disc.details || 'Discount',
          data: disc
        }]);
      }
      onUpdateDiscounts(discounts.filter(d => d.id !== id));
    }, "Delete Discount");
  };

  const computeReadTime = (htmlOrText: string) => {
    const plain = (htmlOrText || '').replace(/<[^>]+>/g, ' ').trim();
    const words = plain ? plain.split(/\s+/).length : 0;
    const mins = Math.max(1, Math.ceil(words / 200));
    return `${mins} min read`;
  };

  const handleCreateBlog = (e: React.FormEvent) => {
    e.preventDefault();
    setBlogFormError(null);
    if (!newBlogForm.title || !newBlogForm.title.trim()) {
      setBlogFormError("Please enter a title for your blog post.");
      return;
    }
    const baseSlug = slugify(newBlogForm.slug || newBlogForm.title) || `post-${Date.now()}`;
    
    if (blogs.some(b => b.slug === baseSlug)) {
      setBlogFormError("A blog post with this URL handle (slug) already exists. Please customize the slug below.");
      return;
    }

    const tags = blogTagsInput.split(',').map(t => t.trim()).filter(Boolean);
    const contentText = newBlogForm.content || '';
    const autoReadTime = newBlogForm.readTime && newBlogForm.readTime.trim() && newBlogForm.readTime !== '5 min read'
      ? newBlogForm.readTime.trim()
      : computeReadTime(contentText);

    const createdBlog: BlogPost = {
      id: 'blog-' + Date.now(),
      title: newBlogForm.title.trim(),
      slug: baseSlug,
      excerpt: (newBlogForm.excerpt || '').trim(),
      content: contentText,
      image: (newBlogForm.image || '').trim() || 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=800&q=80',
      author: (newBlogForm.author || '').trim() || 'Jade Tailor',
      category: (newBlogForm.category || '').trim() || 'Fashion Style',
      status: (newBlogForm.status as 'Active' | 'Draft' | 'Archived') || 'Active',
      publishedAt: (newBlogForm.publishedAt || '').trim() || new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      readTime: autoReadTime,
      tags: tags.length > 0 ? tags : ['General']
    };

    onUpdateBlogs([createdBlog, ...blogs]);
    setShowAddBlog(false);
    setBlogFormError(null);
    setNewBlogForm({
      title: '', excerpt: '', content: '', image: '',
      author: 'Jade Tailor', category: 'Fashion Style', status: 'Active',
      publishedAt: '', readTime: '5 min read', tags: []
    });
    setBlogTagsInput('');
  };

  const handleUpdateBlog = (e: React.FormEvent) => {
    e.preventDefault();
    setBlogFormError(null);
    if (!selectedBlog) return;
    if (!selectedBlog.title || !selectedBlog.title.trim()) {
      setBlogFormError("Please enter a title for your blog post.");
      return;
    }
    const updatedSlug = slugify(selectedBlog.slug || selectedBlog.title) || `post-${Date.now()}`;
    
    if (blogs.some(b => b.slug === updatedSlug && b.id !== selectedBlog.id)) {
      setBlogFormError("A blog post with this URL handle (slug) already exists. Please use a unique slug.");
      return;
    }

    const tags = blogTagsInput.split(',').map(t => t.trim()).filter(Boolean);

    const updatedBlog: BlogPost = {
      ...selectedBlog,
      title: selectedBlog.title.trim(),
      slug: updatedSlug,
      image: (selectedBlog.image || '').trim() || 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=800&q=80',
      readTime: (selectedBlog.readTime || '').trim() || computeReadTime(selectedBlog.content),
      tags: tags.length > 0 ? tags : ['General']
    };

    onUpdateBlogs(blogs.map(b => b.id === selectedBlog.id ? updatedBlog : b));
    setSelectedBlog(null);
    setBlogFormError(null);
    setBlogTagsInput('');
  };

  const handleDeleteBlog = (blogId: string) => {
    triggerConfirm("Move this blog post to the Recycle Bin?", () => {
      const b = blogs.find(item => item.id === blogId);
      if (b) {
        onMoveToRecycleBin?.([{
          type: 'blog',
          originalId: b.id,
          title: b.title,
          subtitle: b.author || 'Author',
          data: b
        }]);
      }
      onUpdateBlogs(blogs.filter(b => b.id !== blogId));
    }, "Delete Blog Post");
  };


  // Filters listings
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchQuery = o.id.toLowerCase().includes(orderQuery.toLowerCase()) || 
                         o.customerName.toLowerCase().includes(orderQuery.toLowerCase()) ||
                         o.customerEmail.toLowerCase().includes(orderQuery.toLowerCase());
      
      if (orderStatusFilter === 'All') return matchQuery;
      return matchQuery && o.fulfillmentStatus === orderStatusFilter;
    });
  }, [orders, orderQuery, orderStatusFilter]);

  const filteredProductsAdmin = useMemo(() => {
    const q = productQuery.toLowerCase();
    return products.filter(p => {
      const matchesSearch = !q ||
        p.title.toLowerCase().includes(q) ||
        (p.vendor || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (productStatusFilter === 'Active') return p.status === 'Active';
      if (productStatusFilter === 'Draft') return p.status !== 'Active';
      if (productStatusFilter === 'LowStock') return (p.inventory ?? 0) <= 15;
      return true;
    });
  }, [products, productQuery, productStatusFilter]);

  const filteredCollections = useMemo(() => {
    const q = collectionQuery.toLowerCase();
    return collections.filter(c => {
      const matchesSearch = !q ||
        c.title.toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q) ||
        (c.type || '').toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (collectionTypeFilter === 'Manual') return (c.type || 'Manual') === 'Manual';
      if (collectionTypeFilter === 'Smart') return c.type === 'Smart' || (c.type as string) === 'Automated';
      return true;
    });
  }, [collections, collectionQuery, collectionTypeFilter]);

  const isVideoAsset = (file: FileEntry) =>
    file.resourceType === 'video' ||
    file.fileName?.toLowerCase().endsWith('.mp4') ||
    file.fileName?.toLowerCase().endsWith('.webm') ||
    file.url?.toLowerCase().includes('.mp4') ||
    file.url?.toLowerCase().includes('/video/upload/');

  const filteredFiles = useMemo(() => {
    const q = fileQuery.toLowerCase();
    return files.filter(f => {
      const matchesSearch = !q ||
        f.fileName.toLowerCase().includes(q) ||
        (f.altText || '').toLowerCase().includes(q) ||
        (f.references || '').toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (fileTypeFilter === 'video') return isVideoAsset(f);
      if (fileTypeFilter === 'image') return !isVideoAsset(f);
      return true;
    });
  }, [files, fileQuery, fileTypeFilter]);

  const handleCopyFileUrl = (file: FileEntry) => {
    if (!file.url) return;
    try {
      navigator.clipboard?.writeText(file.url);
    } catch (_) {}
    setCopiedFileId(file.id);
    setTimeout(() => {
      setCopiedFileId(prev => (prev === file.id ? null : prev));
    }, 1800);
  };

  const filteredCustomers = useMemo(() => {
    const q = customerQuery.toLowerCase();
    const list = customers.filter(c => {
      const matchesSearch = !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.location || '').toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (customerSubFilter === 'Subscribed') return c.subscriptionStatus === 'Subscribed';
      if (customerSubFilter === 'Not subscribed') return c.subscriptionStatus !== 'Subscribed';
      return true;
    });

    if (customerSortBy === 'spent') {
      return [...list].sort((a, b) => (b.amountSpent || 0) - (a.amountSpent || 0));
    }
    if (customerSortBy === 'orders') {
      return [...list].sort((a, b) => (b.ordersCount || 0) - (a.ordersCount || 0));
    }
    if (customerSortBy === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [customers, customerQuery, customerSubFilter, customerSortBy]);

  const filteredDiscounts = useMemo(() => {
    return discounts.filter(d => 
      d.title.toLowerCase().includes(discountQuery.toLowerCase()) ||
      d.details.toLowerCase().includes(discountQuery.toLowerCase())
    );
  }, [discounts, discountQuery]);

  const filteredBlogs = useMemo(() => {
    const q = (blogQuery || '').toLowerCase();
    return (Array.isArray(blogs) ? blogs : []).filter(b => {
      if (!b) return false;
      const safeTags = Array.isArray(b.tags) ? b.tags : [];
      const matchesSearch = !q ||
        (b.title || '').toLowerCase().includes(q) ||
        (b.excerpt || '').toLowerCase().includes(q) ||
        (b.author || '').toLowerCase().includes(q) ||
        safeTags.some(t => (t || '').toLowerCase().includes(q));
      const matchesStatus = blogStatusFilter === 'All' || b.status === blogStatusFilter;
      const matchesCategory = blogCategoryFilter === 'All' || (b.category || 'General') === blogCategoryFilter;
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [blogs, blogQuery, blogStatusFilter, blogCategoryFilter]);

  // Recycle Bin states & filtered items
  const [recycleBinFilter, setRecycleBinFilter] = useState<'all' | 'product' | 'collection' | 'page' | 'blog' | 'discount' | 'header_footer'>('all');
  const [recycleBinSearch, setRecycleBinSearch] = useState('');
  const [selectedRbIds, setSelectedRbIds] = useState<string[]>([]);

  const filteredRbItems = useMemo(() => {
    return (recycleBin || []).filter(item => {
      const matchType = recycleBinFilter === 'all' || item.type === recycleBinFilter;
      const matchSearch = !recycleBinSearch.trim() || 
        item.title.toLowerCase().includes(recycleBinSearch.toLowerCase()) ||
        item.originalId.toLowerCase().includes(recycleBinSearch.toLowerCase()) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(recycleBinSearch.toLowerCase()));
      return matchType && matchSearch;
    });
  }, [recycleBin, recycleBinFilter, recycleBinSearch]);

  const handleRestoreRbItem = (item: RecycleBinItem) => {
    onRestoreFromRecycleBin?.([item.id]);
  };

  const handleDeleteRbItem = (id: string) => {
    triggerConfirm("Permanently remove this item from the database? This cannot be undone.", () => {
      onDeleteFromRecycleBin?.([id]);
      setSelectedRbIds(prev => prev.filter(i => i !== id));
    }, "Delete Permanently");
  };

  const handleBulkRestoreRb = () => {
    if (selectedRbIds.length === 0) return;
    onRestoreFromRecycleBin?.(selectedRbIds);
    setSelectedRbIds([]);
  };

  const handleBulkDeleteRb = () => {
    if (selectedRbIds.length === 0) return;
    triggerConfirm(`Permanently delete ${selectedRbIds.length} items from the database? This cannot be undone.`, () => {
      onDeleteFromRecycleBin?.(selectedRbIds);
      setSelectedRbIds([]);
    }, "Delete Selected Permanently");
  };

  const handleClearAllRb = () => {
    triggerConfirm("Are you sure you want to permanently clear the Recycle Bin? All deleted products, collections, pages, blogs, discounts, and navigation links will be purged forever from the database.", () => {
      onClearRecycleBin?.();
      setSelectedRbIds([]);
    }, "Clear Recycle Bin");
  };

  // IF PAGE BUILDER IS ACTIVE, RENDER THE SHOPIFY 3-PANEL THEME BUILDER FULLSCREEN
  if (selectedBuilderPageId) {
    let pageToEdit = localPages.find(p => p.id === selectedBuilderPageId || (selectedBuilderPageId === 'homepage' && p.isHomepage));
    if (pageToEdit) {
      // If editing Homepage, ensure all 12 live sections exist and match live storefront design
      if (pageToEdit.isHomepage) {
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
          const isComplete = pageToEdit.sections &&
            pageToEdit.sections.length === 12 &&
            liveTypes.every(t => pageToEdit!.sections.some(s => s.type === t));
          
          if (!isComplete) {
            const syncedHome: CustomPage = {
              ...pageToEdit,
              title: 'Home Page',
              slug: '',
              isHomepage: true,
              visibility: 'Visible' as const,
              sections: JSON.parse(JSON.stringify(defaultHome.sections))
            };
            pageToEdit = syncedHome;
            const nextPages = localPages.map(p => p.isHomepage ? syncedHome : p);
            setLocalPages(nextPages);
            onUpdateCustomPages(nextPages);
            try {
              localStorage.setItem('ps_custom_pages', JSON.stringify(nextPages));
            } catch (e) {}
          }
        }
      }

      return (
        <ShopifyPageBuilder
          page={pageToEdit}
          allPages={localPages}
          onSelectPage={(pageId) => {
            setSelectedBuilderPageId(pageId);
          }}
          onUpdatePage={(updated) => {
            const nextPages = localPages.map(p => p.id === updated.id ? updated : p);
            setLocalPages(nextPages);
            parentOnUpdateCustomPages(nextPages);
            try {
              localStorage.setItem('ps_custom_pages', JSON.stringify(nextPages));
            } catch (e) {}
            setHasUnsavedChanges(true);
            if (onDirtyChange) onDirtyChange(true);
          }}
          onExit={() => {
            setSelectedBuilderPageId(null);
          }}
          products={products}
          collections={collections}
          blogs={blogs}
          layoutSettings={localLayoutSettings}
          onSave={handleGlobalSave}
          isSaving={isSaving}
          hasUnsavedChanges={hasUnsavedChanges}
          onDirtyChange={onDirtyChange}
          onPreviewLive={() => {
            const nextPages = localPages;
            parentOnUpdateCustomPages(nextPages);
            const latestPage = localPages.find(p => p.id === pageToEdit.id) || pageToEdit;
            try {
              localStorage.setItem('ps_custom_pages', JSON.stringify(nextPages));
              localStorage.setItem('ps_page_preview_draft', JSON.stringify({ page: latestPage, pages: nextPages, ts: Date.now() }));
            } catch (e) {}
          }}
        />
      );
    }
  }

  return (
    <div id="admin-dashboard-scaffold" className="flex flex-col lg:flex-row min-h-screen bg-[#f6f6f7] text-slate-800 font-sans">
      
      {/* Left sidebar Navigation */}
      {!selectedBuilderPageId && (
        <aside className="w-full lg:w-60 bg-[#ebebeb] text-[#4a4d50] shrink-0 border-r border-[#e1e3e5] p-3.5 flex flex-col justify-between">
          <div className="space-y-6">
            
            {/* Dashboard Head */}
            <div className="flex items-center gap-3 pb-4 border-b border-[#e1e3e5]">
              <div className="w-8 h-8 bg-[#05164e] rounded flex items-center justify-center shadow-xs">
                <div className="w-4 h-4 border-2 border-white rounded-sm"></div>
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#1a1c1d]">Admin Dashboard</h2>
                <span className="bg-gray-100 text-[9px] px-1.5 py-0.5 rounded border border-gray-200 text-gray-500 uppercase font-bold tracking-tighter">India Edition</span>
              </div>
            </div>

            {/* Nav Links */}
            <nav className="space-y-1 block">
              {[
                { id: 'analytics', label: 'Analytics', icon: BarChart3 },
                { id: 'orders', label: 'Orders', icon: Package, badge: orders.filter(o => o.fulfillmentStatus === 'Unfulfilled').length },
                { id: 'collections', label: 'Collections', icon: Building },
                { id: 'products', label: 'Products', icon: ShoppingBag },
                { id: 'pages', label: 'Page Builder', icon: FileCode },
                { id: 'blogs', label: 'Blog Post', icon: BookOpen, badge: blogs.length },
                { id: 'files', label: 'Files Manager', icon: HardDrive },
                { id: 'customers', label: 'Customers', icon: Users },
                { id: 'discounts', label: 'Discounts', icon: Percent },
                { id: 'layout', label: 'Header & Footer', icon: LayoutGrid },
                { id: 'recyclebin', label: 'Recycle Bin', icon: Trash2, badge: (recycleBin || []).length },
                { id: 'settings', label: 'Settings', icon: Settings },
                { id: 'development', label: 'Development Mode', icon: Terminal },
              ].map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id as SidebarTab);
                      setSelectedBuilderPageId(null);
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded-md text-[13px] font-medium transition-all cursor-pointer ${
                      isActive 
                        ? 'bg-[#edeeef] text-[#1a1c1d] font-semibold shadow-xs' 
                        : 'hover:bg-[#edeeef] text-[#4a4d50]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 rounded select-none">
                      <Icon className={`h-4 w-4 ${isActive ? 'text-[#05164e]' : 'text-slate-500'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="bg-[#e8ecf8] text-[#05164e] font-bold text-[10px] py-0.5 px-2 rounded-full border border-[#c5d0f1]">
                        {item.badge}
                      </span>
                    )}
                    {(item as any).customBadge && (
                      <span className="bg-indigo-100 text-indigo-700 font-extrabold text-[9px] py-0.5 px-1.5 rounded uppercase border border-indigo-200">
                        {(item as any).customBadge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Neon Postgres Connection Button */}
            <div className="pt-2 border-t border-[#e1e3e5]/65 mt-2">
              <button
                type="button"
                onClick={() => {
                  setShowDbDetailsModal(true);
                  fetchDbDetails();
                }}
                className="w-full flex items-center justify-between p-2 rounded-md text-[12px] font-bold text-teal-800 hover:bg-teal-50 hover:text-teal-900 transition-all cursor-pointer bg-white border border-teal-200/80 shadow-xs"
              >
                <div className="flex items-center gap-2 rounded select-none text-left">
                  <Database className="h-3.5 w-3.5 text-teal-600 shrink-0 animate-pulse" />
                  <span>Neon Postgres Connection</span>
                </div>
                <span className="w-2 h-2 rounded-full bg-emerald-500 block shrink-0 animate-pulse ml-1" />
              </button>
            </div>

            {/* View Online Store main button */}
            <button
              type="button"
              onClick={() => {
                if (onExitAdmin) {
                  onExitAdmin();
                } else if (onNavigateToPage) {
                  onNavigateToPage('');
                }
              }}
              className="mt-4 w-full flex items-center justify-center gap-2 bg-[#05164e] hover:bg-[#092275] px-3.5 py-2.5 rounded-xl text-white font-black text-[11px] uppercase tracking-wider shadow-sm transition-colors cursor-pointer select-none text-center"
            >
              <Globe className="h-4 w-4 shrink-0" />
              <span>View Online Store</span>
            </button>

            {onLogoutAdmin && (
              <button
                type="button"
                onClick={onLogoutAdmin}
                className="mt-2 w-full flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3.5 py-2 rounded-xl text-rose-700 font-bold text-[11px] uppercase tracking-wider shadow-2xs transition-colors cursor-pointer select-none text-center"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Sign Out Admin</span>
              </button>
            )}
          </div>

          {/* Foot of sidebar */}
          <div className="pt-4 border-t border-[#e1e3e5] text-[10px] text-[#707579]">
            <p>Running: Merchant v4.12</p>
            <p className="mt-1">Cloud Engine Active</p>
          </div>
        </aside>
      )}

      {/* Main Panel space */}
      <main className={selectedBuilderPageId ? "w-full p-4 lg:p-6" : "flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full space-y-6 overflow-x-hidden"}>
        
        {/* Global panel header with stats glance info */}
        {!selectedBuilderPageId && !(activeTab === 'products' && (editingProduct || showAddProduct)) && !(activeTab === 'collections' && editingCollection) && (
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-200">
            <div>
              <span className="text-[11px] text-slate-500 font-medium block">Admin Workspace</span>
              <h1 className="font-serif text-2xl sm:text-[26px] font-semibold text-slate-900 mt-0.5 capitalize tracking-tight flex items-center gap-2">
                {activeTab === 'blogs' ? 'Blog Post' : activeTab === 'development' ? 'Development' : activeTab} Management Panel
              </h1>
            </div>
            
            {/* Quick Metrics display */}
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {/* Draft Status Indicator */}
              <div className="flex items-center gap-2 bg-white border border-slate-250 px-4 py-2.5 rounded-xl shadow-xs">
                <span className={`h-2.5 w-2.5 rounded-full ${hasUnsavedChanges ? 'bg-[#5674d5] animate-pulse' : 'bg-emerald-500'}`} />
                <span className="font-extrabold text-[10px] text-slate-700 uppercase tracking-widest whitespace-nowrap">
                  {hasUnsavedChanges ? 'Unsaved Edits Present' : 'All Changes Saved'}
                </span>
              </div>

              {/* Save changes button */}
              <button
                onClick={handleGlobalSave}
                disabled={!hasUnsavedChanges || isSaving}
                className={`py-2.5 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 transition-all shadow-xs border ${
                  isSaving
                    ? 'bg-slate-700 text-white border-slate-700 cursor-wait'
                    : hasUnsavedChanges
                    ? 'bg-[#05164e] hover:bg-[#092275] text-white border-[#05164e] cursor-pointer ring-4 ring-blue-400/30 animate-pulse font-extrabold shadow-md shadow-indigo-100'
                    : 'bg-slate-100 text-slate-350 border-slate-200 cursor-not-allowed select-none'
                }`}
              >
                {isSaving ? (
                  <RefreshCw className="h-4 w-4 shrink-0 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 shrink-0" />
                )}
                <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
              </button>

              {/* Discard button */}
              {hasUnsavedChanges && (
                <button
                  onClick={() => {
                    if (confirm("Are you sure you want to discard all unsaved edits made during this session? This action cannot be undone.")) {
                      handleGlobalDiscard();
                    }
                  }}
                  className="py-2.5 px-3.5 bg-red-50 text-red-700 hover:bg-red-100 border border-red-150 rounded-xl text-[10px] uppercase font-black tracking-widest transition-all cursor-pointer"
                  title="Discard All Draft Changes"
                >
                  Discard
                </button>
              )}

              {/* View Online Store Button */}
              <button
                type="button"
                onClick={() => {
                  if (onExitAdmin) {
                    onExitAdmin();
                  } else if (onNavigateToPage) {
                    onNavigateToPage('');
                  }
                }}
                className="py-2.5 px-4 bg-white hover:bg-slate-150 text-[#05164e] border border-slate-250 hover:border-slate-350 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 transition-all shadow-xs cursor-pointer select-none"
                title="Open Customer Online Store"
              >
                <Globe className="h-4 w-4 shrink-0 text-[#05164e]" />
                <span>View Online Store</span>
              </button>

              <div className="bg-white border border-slate-250 px-4 py-2.5 rounded-xl shadow-xs">
                <span className="text-slate-400 block text-[9px] font-bold uppercase tracking-wider">Gross Sales</span>
                <span className="font-extrabold text-slate-950 text-sm">{currentCurrency.symbol}{stats.totalSales.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="bg-white border border-slate-250 px-4 py-2.5 rounded-xl shadow-xs">
                <span className="text-slate-400 block text-[9px] font-bold uppercase tracking-wider">Unfulfilled</span>
                <span className="font-extrabold text-[#5674d5] text-sm">{orders.filter(o => o.fulfillmentStatus === 'Unfulfilled').length} Orders</span>
              </div>
            </div>
          </div>
        )}

        {/* Database Integration & IP Whitelisting Diagnosis Banner */}
        {dbStatus && (
          <div className="w-full space-y-4">
            {dbStatus.status === 'not-configured' && (
              <div className="bg-amber-50/40 border border-amber-200 rounded-xl p-5 shadow-xs space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-amber-100/30">
                  <div className="space-y-1">
                    <p className="text-xs font-black text-amber-950 uppercase tracking-wide flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-amber-600 animate-pulse" />
                      Offline-Safe Mode Enabled (Memory Cache & LocalStorage)
                    </p>
                    <p className="text-[10px] text-amber-800 leading-relaxed max-w-3xl">
                      Configure a <code className="font-mono bg-amber-100/60 px-1 py-0.5 rounded font-bold text-amber-950">DATABASE_URL</code> below to persist layout, images, categories, and inventory securely in your own Neon Postgres database.
                    </p>
                  </div>
                  <div className="shrink-0">
                    <span className="text-[9px] font-mono font-black border border-amber-200 bg-amber-50 text-amber-800 px-2.5 py-1 rounded-lg uppercase tracking-wider">
                      Fallback Cache Online
                    </span>
                  </div>
                </div>

                {/* Secure Configuration Input Form */}
                <div className="bg-white/80 border border-amber-200 rounded-xl p-4 space-y-3 shadow-3xs">
                  <div>
                    <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider block mb-1">Enter your Neon Postgres Connection String:</span>
                    <form onSubmit={handleUpdateUriSubmit} className="flex flex-col sm:flex-row gap-2">
                      <div className="relative flex-1 flex items-center">
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder="postgresql://<user>:<password>@ep-xyz.us-east-2.aws.neon.tech/neondb?sslmode=require"
                          value={customUriInput}
                          onChange={(e) => setCustomUriInput(e.target.value)}
                          className="w-full text-xs font-mono border border-slate-200 p-2.5 pr-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-505 bg-white font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 text-slate-400 hover:text-slate-600 p-1"
                          title={showPassword ? "Hide Connection String" : "Show Connection String"}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      <button
                        type="submit"
                        disabled={uriUpdating}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white text-[10px] font-bold uppercase tracking-wider px-4 py-2.5 rounded-lg cursor-pointer transition-colors shrink-0 flex items-center justify-center gap-1"
                      >
                        {uriUpdating ? (
                          <>
                            <RefreshCw className="h-3 w-3 animate-spin" />
                            Connecting...
                          </>
                        ) : (
                          "Save & Connect"
                        )}
                      </button>
                    </form>
                    {uriUpdateResult && (
                      <p className={`text-[11px] font-bold mt-2 ${uriUpdateResult.success ? 'text-emerald-600' : 'text-pink-600'}`}>
                        {uriUpdateResult.message}
                      </p>
                    )}

                    {/* Environment Variable Guide Callout */}
                    <div className="mt-3 p-3 bg-indigo-50 border border-indigo-150 rounded-lg text-[10.5px] leading-relaxed text-indigo-950 font-semibold flex items-start gap-2.5">
                      <div className="mt-0.5 text-xs text-indigo-600 font-bold select-none">💡</div>
                      <div>
                        <span className="font-extrabold text-indigo-905 block uppercase tracking-wider text-[9px] mb-0.5">Production Deployments note:</span>
                        To persist your database permanently across environments, set <code className="font-mono bg-indigo-100/80 text-indigo-900 px-1 py-0.5 rounded text-[9.5px]">DATABASE_URL</code> in your environment variables, and restart or redeploy the project!
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {dbStatus.status === 'error' && (
              <div className="space-y-4">
                {/* Clean, compact, non-intrusive status alert */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-3xs">
                  <div className="flex items-center gap-3">
                    <div className="h-6 w-6 rounded-full bg-[#5674d5]/15 flex items-center justify-center shrink-0">
                      <AlertTriangle className="h-3.5 w-3.5 text-[#5674d5]" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-slate-800">
                        Neon Postgres Connection Inactive (Local fallback cache active)
                      </p>
                      <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">
                        Your database is offline or unable to resolve. Data will be saved locally so you don't lose anything: <code className="font-mono text-slate-600 bg-slate-100/80 px-1 py-0.5 rounded text-[9.5px] select-all">{dbStatus.error ? dbStatus.error.slice(0, 150) + '...' : 'Connection Error'}</code>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("Are you sure you want to clear the custom database URI?")) {
                        setCustomUriInput('');
                        fetch('/api/update-db-uri', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ uri: '' })
                        }).then(() => {
                          setDbStatus({ status: 'not-configured' });
                        });
                      }
                    }}
                    className="text-[9px] hover:bg-rose-50 text-rose-600 border border-rose-200 px-2 py-1 rounded font-bold uppercase tracking-wider transition-colors whitespace-nowrap self-start sm:self-center cursor-pointer"
                  >
                    Clear URI
                  </button>
                </div>

                {/* Neon Postgres diagnostic manual */}
                <div className="bg-gradient-to-r from-indigo-50/50 to-purple-50/50 border border-indigo-150 rounded-xl p-5 space-y-4 shadow-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-indigo-600 flex items-center justify-center select-none shrink-0 text-white font-bold text-xs ring-4 ring-indigo-100">
                      ?
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wide">Neon Postgres Connection Diagnostic</h4>
                      <p className="text-[10px] text-indigo-700 font-semibold">Serverless connection with Neon Postgres ensures low latency and automatic pooling.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                    <div className="bg-white/90 border border-slate-150 p-3.5 rounded-lg space-y-2">
                      <span className="text-[9px] font-black uppercase text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">Diagnosis</span>
                      <p className="text-[10.5px] text-slate-700 leading-relaxed font-medium">
                        This web app connects to your serverless <strong>Neon Postgres Database</strong> using standard PostgreSQL connection strings.
                      </p>
                    </div>
                    <div className="bg-white/90 border border-slate-150 p-3.5 rounded-lg space-y-2">
                      <span className="text-[9px] font-black uppercase text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">Setup Tip</span>
                      <p className="text-[10.5px] text-slate-700 leading-relaxed font-medium">
                        Neon Postgres provides instant serverless connection pooling with automatic SSL. Copy your connection URL from the Neon Console.
                      </p>
                    </div>
                    <div className="bg-white/90 border border-slate-150 p-3.5 rounded-lg space-y-2">
                      <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">Connection URL</span>
                      <p className="text-[10.5px] text-slate-700 leading-relaxed font-semibold">
                        In your <strong>Neon Console</strong> dashboard, copy your pooled connection string (e.g. <code className="font-mono text-slate-900 bg-slate-100 px-1 text-[9.5px] rounded">postgresql://user:pass@ep-xyz.region.aws.neon.tech/neondb?sslmode=require</code>).
                      </p>
                    </div>
                  </div>
                </div>

                {/* Secure Configuration Input Form */}
                <div className="bg-white/80 border border-slate-205 rounded-xl p-4 space-y-3 shadow-3xs">
                  <span className="text-[10px] font-extrabold text-slate-605 uppercase tracking-wider block">Update Neon Postgres Connection URI string:</span>
                  <form onSubmit={handleUpdateUriSubmit} className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1 flex items-center">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter new Neon Postgres URI (postgresql://...)"
                        value={customUriInput}
                        onChange={(e) => setCustomUriInput(e.target.value)}
                        className="w-full text-xs font-mono border border-slate-202 p-2.5 pr-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-505 bg-white font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 text-slate-400 hover:text-slate-650 p-1"
                        title={showPassword ? "Hide Connection String" : "Show Connection String"}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <button
                      type="submit"
                      disabled={uriUpdating}
                      className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white text-[10px] font-bold uppercase tracking-wider px-4 py-2.5 rounded-lg cursor-pointer transition-colors shrink-0 flex items-center justify-center gap-1"
                    >
                      {uriUpdating ? (
                        <>
                          <RefreshCw className="h-3 w-3 animate-spin" />
                          Testing Connection...
                        </>
                      ) : (
                        "Save & Retry"
                      )}
                    </button>
                  </form>
                  {uriUpdateResult && (
                    <p className={`text-[11px] font-bold mt-2 ${uriUpdateResult.success ? 'text-emerald-600' : 'text-pink-600'}`}>
                      {uriUpdateResult.message}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      window.location.reload();
                    }}
                    className="flex items-center gap-2 bg-indigo-650 hover:bg-indigo-750 transition-colors text-white text-[10px] font-black uppercase tracking-wider py-2.5 px-4 rounded-xl shadow-xs cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Retry Sync Connection</span>
                  </button>
                  <span className="text-[10px] text-slate-500 font-semibold italic">
                    (Currently operating safely on full-fidelity backup Server Mode memory cache)
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab content conditionals */}
        
        {/* 1. ANALYTICS BLOCK */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Metric sales card */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs relative">
                <TrendingUp className="absolute top-5 right-5 text-indigo-600 h-5 w-5" />
                <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Total Revenue (All-Time)</span>
                <h3 className="text-2xl font-black text-slate-900 mt-2">£{(stats.totalSales).toFixed(2)}</h3>
                <div className="text-[11px] text-emerald-600 font-bold mt-2 flex items-center gap-0.5">
                  <span>£{(stats.todaySales).toFixed(2)}</span> <span className="text-slate-400 font-medium">gross sales received today</span>
                </div>
              </div>

              {/* Metric conversion card */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs relative">
                <Users className="absolute top-5 right-5 text-indigo-600 h-5 w-5" />
                <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Conversion rate</span>
                <h3 className="text-2xl font-black text-slate-900 mt-2">{stats.conversionRate.toFixed(1)}%</h3>
                <p className="text-[10px] text-slate-400 mt-1">
                  {stats.completedOrders} orders from {stats.simulatedVisits} sessions
                </p>
                <div className="w-full bg-slate-100 h-1.5 mt-3 rounded-full overflow-hidden">
                  <div className="bg-indigo-600 h-full transition-all duration-500" style={{ width: `${Math.min(100, stats.conversionRate || 3.2)}%` }} />
                </div>
              </div>

              {/* Metric AOV card */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs relative">
                <HardDrive className="absolute top-5 right-5 text-indigo-600 h-5 w-5" />
                <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Average Order Value</span>
                <h3 className="text-2xl font-black text-slate-900 mt-2">£{stats.avgOrderValue.toFixed(2)}</h3>
                <p className="text-[10px] text-slate-400 mt-1">Average cart check size across all sales</p>
              </div>

            </div>

            {/* Pure SVG Animated High contrast charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Chart 1: Revenue Trends */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                <h4 className="font-extrabold text-slate-800 text-sm mb-4">Gross Revenue Chart over Time</h4>
                <div className="relative h-60 bg-slate-50 rounded-lg border border-slate-100 p-4 flex items-end">
                  <div className="absolute inset-x-0 bottom-0 top-10 flex flex-col justify-between py-2 text-[9px] text-slate-400 pointer-events-none px-4">
                    <div className="border-b border-dashed border-slate-200/80 w-full pt-1">£{(stats.totalSales || 800).toFixed(2)}</div>
                    <div className="border-b border-dashed border-slate-200/80 w-full pt-1">£{((stats.totalSales || 800) * 0.66).toFixed(2)}</div>
                    <div className="border-b border-dashed border-slate-200/80 w-full pt-1">£{((stats.totalSales || 800) * 0.33).toFixed(2)}</div>
                    <div className="border-b border-dashed border-slate-200/80 w-full pt-1">£(0.00)</div>
                  </div>

                  {/* SVG Line path for high aesthetic fidelity */}
                  <svg className="absolute inset-0 h-full w-full p-10 overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <path 
                      d={stats.pathD} 
                      fill="none" 
                      stroke="#4f46e5" 
                      strokeWidth="3.5" 
                      strokeLinecap="round"
                    />
                    <path 
                      d={`${stats.pathD} L 100 100 L 0 100 Z`} 
                      fill="url(#rev-grad)" 
                      opacity="0.08"
                    />
                    <defs>
                      <linearGradient id="rev-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#4f46e5" />
                        <stop offset="100%" stopColor="#ffffff" />
                      </linearGradient>
                    </defs>
                  </svg>

                  {/* SVG chart dots */}
                  <div className="relative z-10 w-full flex justify-between px-6 text-[8px] text-slate-400 font-bold uppercase tracking-widest leading-none pt-4">
                    {stats.graphPoints.length > 0 ? (
                      stats.graphPoints.map((gp, gIdx) => {
                        // Display up to 4 labels maximum to avoid clutter
                        if (
                          stats.graphPoints.length <= 4 || 
                          gIdx === 0 || 
                          gIdx === stats.graphPoints.length - 1 || 
                          gIdx === Math.floor(stats.graphPoints.length / 3) ||
                          gIdx === Math.floor(stats.graphPoints.length * 2 / 3)
                        ) {
                          return <span key={gIdx}>{gp.label}</span>;
                        }
                        return null;
                      })
                    ) : (
                      <>
                        <span>9:00 am</span>
                        <span>1:00 pm</span>
                        <span>5:00 pm</span>
                        <span>9:00 pm</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex justify-between items-center mt-3 text-[10px] text-slate-500">
                  <span>Metric source: Secure checkout logs</span>
                  <span>Trend State: <span className="text-emerald-600 font-bold">{stats.completedOrders > 0 ? 'Dynamic Live Graph' : 'Awaiting checkouts'}</span></span>
                </div>
              </div>

              {/* Chart 2: Regional Sessions Breakdown */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                <h4 className="font-extrabold text-slate-800 text-sm mb-4">Top Geographic Customer Locations</h4>
                <div className="space-y-4">
                  {stats.finalGeos.map((loc, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between items-center text-xs font-semibold text-slate-700">
                        <span>{loc.country}</span>
                        <span>{loc.sessionCount} sessions ({loc.percentage}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div className="bg-slate-900 h-full rounded-full transition-all duration-500" style={{ width: `${loc.percentage}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 2. ORDERS BLOCK */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            
            {/* Table actions header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
              <div className="flex flex-wrap gap-1">
                {(['All', 'Unfulfilled', 'Fulfilled'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setOrderStatusFilter(tab)}
                    className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      orderStatusFilter === tab 
                        ? 'bg-slate-900 border-slate-900 text-white' 
                        : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {tab} ({tab === 'All' ? orders.length : orders.filter(o => o.fulfillmentStatus === tab).length})
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={handleExportOrders}
                  className="bg-white hover:bg-slate-50 border border-slate-200 font-bold p-2 px-2.5 rounded-lg text-xs text-slate-700 flex items-center gap-1 transition cursor-pointer shadow-2xs"
                  title="Export all orders to JSON backup file"
                >
                  <Download className="h-3 w-3 text-slate-500" /> Export Backup
                </button>

                <label
                  className="bg-white hover:bg-slate-50 border border-slate-200 font-bold p-2 px-2.5 rounded-lg text-xs text-slate-700 flex items-center gap-1 transition cursor-pointer shadow-2xs cursor-pointer"
                  title="Import orders from JSON backup"
                >
                  <Upload className="h-3 w-3 text-slate-500" /> Import Backup
                  <input
                    type="file"
                    accept=".json"
                    className="hidden"
                    onChange={handleImportOrders}
                  />
                </label>

                {/* Query filter input */}
                <div className="relative w-full sm:w-64">
                  <input
                    type="text"
                    placeholder="Filter ID, customers..."
                    value={orderQuery}
                    onChange={(e) => setOrderQuery(e.target.value)}
                    className="w-full text-xs p-2 pb-2 pl-8 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-500 bg-slate-50"
                  />
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                </div>
              </div>
            </div>

            {/* Orders list Table */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50/75 border-b border-slate-200 text-[10px] text-slate-450 font-black uppercase tracking-widest">
                      <th className="p-4">Order ID</th>
                      <th className="p-4">Created Date</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4 text-center">Fulfillment Status</th>
                      <th className="p-4 text-right">Invoice Total</th>
                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-12 text-slate-400">No matching orders found.</td>
                      </tr>
                    ) : (
                      filteredOrders.map(order => (
                        <tr key={order.id} className="hover:bg-slate-50/50">
                          <td className="p-4 font-extrabold text-slate-900">
                            <div>{order.id}</div>
                          </td>
                          <td className="p-4 text-slate-500">{order.date}</td>
                          <td className="p-4">
                            <p className="font-bold text-slate-850">{order.customerName}</p>
                            <p className="text-[10px] text-slate-400">{order.customerEmail}</p>
                          </td>
                          <td className="p-4 text-center">
                            <span className={`inline-block text-[10px] uppercase font-bold py-0.5 px-2 rounded-full tracking-wider ${
                              order.fulfillmentStatus === 'Fulfilled' 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' 
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}>
                              {order.fulfillmentStatus}
                            </span>
                          </td>
                          <td className="p-4 text-right font-extrabold text-slate-900">{currentCurrency.symbol}{order.total.toFixed(2)}</td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="text-xs bg-slate-100 hover:bg-slate-200 border border-slate-250 hover:text-slate-900 text-slate-600 py-1 px-2.5 rounded-lg font-bold flex items-center gap-1 mx-auto cursor-pointer"
                            >
                              <Eye className="h-3 w-3" /> View Details
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Selected Order Detailed Shopify-Style Full Overlay Page */}
            {selectedOrder && (
              <div className="fixed inset-0 z-50 bg-[#F6F6F7] overflow-y-auto font-sans text-slate-800">
                
                {/* Header Top Bar */}
                <div className="border-b border-slate-200 bg-white sticky top-0 z-10 shadow-3xs">
                  <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setSelectedOrder(null)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-700 cursor-pointer select-none transition-all border border-slate-200 bg-white shadow-3xs"
                        title="Back to Orders"
                      >
                        <ArrowLeft className="h-4 w-4 stroke-[2.5]" />
                      </button>
                      
                      <div className="flex items-center gap-2 flex-wrap">
                        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">#{selectedOrder.id}</h1>
                        <span className="text-[10px] font-black uppercase py-1 px-3.5 bg-slate-100 border border-slate-200 text-slate-700 rounded-full tracking-wider shadow-3xs select-none">
                          {selectedOrder.paymentStatus || 'Paid'}
                        </span>
                        <span className="text-[10px] font-black uppercase py-1 px-3.5 bg-slate-100 border border-slate-200 text-slate-700 rounded-full tracking-wider shadow-3xs select-none">
                          {selectedOrder.fulfillmentStatus}
                        </span>
                        <span className="text-[10px] font-black uppercase py-1 px-3.5 bg-slate-100 border border-slate-200 text-slate-700 rounded-full tracking-wider shadow-3xs select-none">
                          Archived
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const updated = parentOrders.map(o => {
                            if (o.id === selectedOrder.id) {
                              return { ...o, paymentStatus: 'Refunded' as const };
                            }
                            return o;
                          });
                          parentOnUpdateOrders(updated);
                          setSelectedOrder({ ...selectedOrder, paymentStatus: 'Refunded' });
                          
                          // Log refund event to simulated emails / timeline
                          const refundComment = "Order was fully refunded.";
                          setTimelineComments(prev => ({
                            ...prev,
                            [selectedOrder.id]: [{ text: refundComment, date: 'Just now' }, ...(prev[selectedOrder.id] || [])]
                          }));
                        }}
                        className="py-1.5 px-3 bg-white hover:bg-slate-50 border border-slate-300 hover:border-slate-400 text-slate-700 rounded-lg text-xs font-bold transition-all shadow-3xs cursor-pointer"
                      >
                        Refund
                      </button>
                      
                      <button
                        onClick={() => {
                          // Simple Return notification
                          const returnComment = "Customer initiated a return for items.";
                          setTimelineComments(prev => ({
                            ...prev,
                            [selectedOrder.id]: [{ text: returnComment, date: 'Just now' }, ...(prev[selectedOrder.id] || [])]
                          }));
                        }}
                        className="py-1.5 px-3 bg-white hover:bg-slate-50 border border-slate-300 hover:border-slate-400 text-slate-700 rounded-lg text-xs font-bold transition-all shadow-3xs cursor-pointer"
                      >
                        Return
                      </button>
                      
                      <div className="relative group">
                        <button className="py-1.5 px-3 bg-white hover:bg-slate-50 border border-slate-300 hover:border-slate-400 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1 transition-all shadow-3xs cursor-pointer">
                          <span>More actions</span>
                          <ChevronDown className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="flex border border-slate-300 rounded-lg overflow-hidden divide-x divide-slate-300 shadow-3xs">
                        <button disabled className="p-1.5 bg-white text-slate-400 cursor-not-allowed">
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                        <button disabled className="p-1.5 bg-white text-slate-400 cursor-not-allowed">
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                  </div>
                </div>

                <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2">
                  <p className="text-xs text-slate-500 font-medium pl-10">
                    {selectedOrder.date || 'July 7, 2026 at 6:08 am'} from Draft Orders
                  </p>
                </div>

                {/* Main 2-Column Grid */}
                <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Column (Fulfillments, Payments, Timeline) */}
                  <div className="lg:col-span-2 space-y-6">

                    {/* FULFILLMENT CARD (Identical to Shopify #1001-F1) */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-md bg-slate-100 text-slate-500 flex items-center justify-center text-xs border border-slate-200">
                            📦
                          </span>
                          <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wide">Fulfilled</span>
                          <span className="text-xs text-slate-400 font-semibold">#{selectedOrder.id}-F1</span>
                        </div>
                        <button className="text-slate-400 hover:text-slate-650 cursor-pointer">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="p-5 space-y-4">
                        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span>{selectedOrder.date || 'July 7, 2026'}</span>
                        </div>

                        {/* Order Items List */}
                        <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
                          {selectedOrder.items.map((item, idx) => {
                            const isKupanac = item.productTitle.toLowerCase().includes('kupanac');
                            const variantLabel = isKupanac ? 'M / Green' : 'Default Title';
                            const skuLabel = isKupanac ? '010401015' : `SKU-00${idx + 1}928`;
                            return (
                              <div key={idx} className="py-4 flex justify-between items-center gap-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center p-1 relative shrink-0">
                                    <img
                                      src={item.image || 'https://images.unsplash.com/photo-1589984662646-e7b2e4962f18?auto=format&fit=crop&w=80&q=80'}
                                      alt={item.productTitle}
                                      className="h-full object-contain filter drop-shadow-sm"
                                      referrerPolicy="no-referrer"
                                    />
                                  </div>
                                  <div>
                                    <p className="font-extrabold text-xs text-slate-900 uppercase tracking-tight hover:text-indigo-600 transition-colors">
                                      {item.productTitle}
                                    </p>
                                    <div className="flex items-center gap-2 text-[10px] text-slate-405 font-bold mt-0.5">
                                      <span>{variantLabel}</span>
                                      <span>•</span>
                                      <span>{skuLabel}</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right whitespace-nowrap">
                                  <div className="text-xs font-semibold text-slate-500">
                                    £{item.price.toFixed(2)} × {item.quantity}
                                  </div>
                                  <div className="text-xs font-black text-slate-900 font-mono mt-0.5">
                                    £{(item.price * item.quantity).toFixed(2)}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Optional Tracking details displayed inside fulfillment container */}
                        {selectedOrder.trackingId && (
                          <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-3.5 flex items-center justify-between text-xs font-medium text-left">
                            <div>
                              <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-bold">Simulated Carrier & Tracking</span>
                              <span className="font-extrabold text-slate-800">{selectedOrder.carrier || 'Royal Mail'}</span>
                              <span className="text-slate-300 mx-2">•</span>
                              <span className="font-mono font-bold text-indigo-600 underline cursor-pointer">{selectedOrder.trackingId}</span>
                            </div>
                            <span className="text-[9px] bg-emerald-150 border border-emerald-200 text-emerald-800 font-extrabold uppercase py-0.5 px-2 rounded">
                              Dispatched
                            </span>
                          </div>
                        )}

                        {/* Action buttons */}
                        <div className="flex justify-end gap-3 pt-2">
                          <button
                            onClick={() => {
                              const updated = parentOrders.map(o => {
                                if (o.id === selectedOrder.id) {
                                  return { ...o, fulfillmentStatus: 'Delivered' as const };
                                }
                                return o;
                              });
                              parentOnUpdateOrders(updated);
                              setSelectedOrder({ ...selectedOrder, fulfillmentStatus: 'Delivered' });

                              // Add system notification to comments
                              setTimelineComments(prev => ({
                                ...prev,
                                [selectedOrder.id]: [{ text: "Package status updated to: Delivered.", date: 'Just now' }, ...(prev[selectedOrder.id] || [])]
                              }));
                            }}
                            className="py-2 px-4 bg-white hover:bg-slate-50 border border-slate-300 hover:border-slate-400 text-slate-700 text-xs font-bold rounded-lg transition-all shadow-3xs cursor-pointer select-none"
                          >
                            Mark as delivered
                          </button>
                          
                          <button
                            onClick={() => {
                              setTrackingNumberInput(selectedOrder.trackingId || '');
                              setCarrierInput(selectedOrder.carrier || 'Royal Mail');
                              setShowTrackingModal(true);
                            }}
                            className="py-2 px-4 bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-black rounded-lg transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer select-none"
                          >
                            <span>+ Add tracking</span>
                          </button>
                        </div>

                      </div>
                    </div>

                    {/* PAYMENT DETAILS CARD (Identical to Shopify Paid section) */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
                      <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] bg-emerald-50 border border-emerald-200 text-emerald-800 font-extrabold py-0.5 px-2.5 rounded uppercase tracking-wider select-none">
                            Paid
                          </span>
                        </div>
                        <span className="text-[10px] font-black tracking-widest text-indigo-600 block uppercase font-mono">
                          Razorpay Gateway {selectedOrder.razorpayPaymentId ? `(${selectedOrder.razorpayPaymentId})` : ''}
                        </span>
                      </div>

                      <div className="space-y-3.5 text-xs text-left">
                        <div className="flex justify-between text-slate-500 font-semibold">
                          <span>Subtotal ({selectedOrder.items.reduce((sum, item) => sum + item.quantity, 0)} item)</span>
                          <span className="font-mono text-slate-800">£{selectedOrder.total.toFixed(2)}</span>
                        </div>
                        
                        <div className="flex justify-between font-extrabold text-slate-900 text-sm border-t border-slate-100 pt-3">
                          <span>Total</span>
                          <span className="font-mono">£{selectedOrder.total.toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between text-slate-600 font-bold border-t border-slate-100 pt-3">
                          <span>Paid by customer</span>
                          <span className="font-mono text-slate-900">£{selectedOrder.total.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    {/* TIMELINE FEED CARD */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-6 text-left">
                      <h3 className="font-black text-sm text-slate-900 uppercase tracking-wider">Timeline</h3>
                      
                      {/* Leave a comment Input panel */}
                      <div className="flex gap-3 items-start">
                        <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-extrabold text-xs flex items-center justify-center shadow-3xs select-none shrink-0">
                          NB
                        </div>
                        <div className="w-full relative">
                          <textarea
                            value={timelineComment}
                            onChange={(e) => setTimelineComment(e.target.value)}
                            placeholder="Leave a comment..."
                            className="w-full text-xs p-3 pb-12 border border-slate-200 focus:border-slate-350 focus:outline-none rounded-xl bg-slate-50/50 resize-none h-20 transition-all focus:bg-white text-slate-800"
                          />
                          <div className="absolute bottom-2.5 left-3.5 right-3.5 flex justify-between items-center">
                            <div className="flex items-center gap-2.5 text-slate-400 select-none">
                              <span className="hover:text-slate-650 cursor-pointer text-sm">😊</span>
                              <span className="hover:text-slate-650 cursor-pointer font-bold text-sm">@</span>
                              <span className="hover:text-slate-650 cursor-pointer font-bold text-sm">#</span>
                              <span className="hover:text-slate-650 cursor-pointer text-sm">📎</span>
                            </div>
                            <button
                              onClick={() => {
                                if (timelineComment.trim()) {
                                  const newComment = {
                                    text: timelineComment,
                                    date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                  };
                                  setTimelineComments(prev => ({
                                    ...prev,
                                    [selectedOrder.id]: [newComment, ...(prev[selectedOrder.id] || [])]
                                  }));
                                  setTimelineComment('');
                                }
                              }}
                              disabled={!timelineComment.trim()}
                              className="py-1 px-3 bg-[#0F172A] hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none text-white text-[10px] font-black rounded-lg transition-all shadow-3xs cursor-pointer select-none uppercase tracking-widest"
                            >
                              Post
                            </button>
                          </div>
                        </div>
                      </div>

                      <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest text-center block border-b border-slate-100 pb-3">
                        Only you and other staff can see comments
                      </span>

                      {/* Event logs / feed */}
                      <div className="space-y-4">
                        {/* Custom posted comments */}
                        {(timelineComments[selectedOrder.id] || []).map((comment, cIdx) => (
                          <div key={cIdx} className="flex justify-between items-start text-xs relative pl-6 pb-2">
                            <div className="absolute left-2.5 top-1.5 bottom-0 border-l border-slate-200 -z-10" />
                            <div className="absolute left-1.5 top-1.5 w-2.5 h-2.5 rounded-full bg-indigo-600 border border-white" />
                            <div className="space-y-0.5 pr-4">
                              <p className="font-extrabold text-slate-800">You posted a comment:</p>
                              <p className="text-slate-600 font-medium leading-relaxed bg-slate-50 border border-slate-200/60 p-2 rounded-lg mt-1 italic">
                                "{comment.text}"
                              </p>
                            </div>
                            <span className="text-[10px] text-slate-400 font-semibold whitespace-nowrap">{comment.date}</span>
                          </div>
                        ))}

                        {/* Default activity log item 1 */}
                        <div className="flex justify-between items-center text-xs relative pl-6">
                          <div className="absolute left-2.5 top-1.5 bottom-0 border-l border-slate-200 -z-10" />
                          <div className="absolute left-1.5 top-1.5 w-2.5 h-2.5 rounded-full bg-slate-400 border border-white" />
                          <div>
                            <span className="font-extrabold text-slate-800">You updated the customer for this order.</span>
                            <span className="text-slate-400 font-normal ml-1.5 select-none text-[10px] cursor-pointer">▼</span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-semibold whitespace-nowrap">Just now</span>
                        </div>

                        {/* Default activity log item 2 */}
                        <div className="flex justify-between items-center text-xs relative pl-6 pb-2">
                          <div className="absolute left-2.5 top-1.5 bottom-0 border-l border-slate-100 -z-10" />
                          <div className="absolute left-1.5 top-1.5 w-2.5 h-2.5 rounded-full bg-slate-350 border border-white" />
                          <span className="text-slate-550 font-medium">Order placed from Online Store</span>
                          <span className="text-[10px] text-slate-400 font-semibold whitespace-nowrap">
                            {selectedOrder.date || 'July 7, 2026'}
                          </span>
                        </div>
                      </div>

                    </div>

                  </div>

                  {/* Right Column (Notes, Channel, Customer information) */}
                  <div className="space-y-6 text-left">

                    {/* CUSTOMER NOTES CARD */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Notes</span>
                        <button className="text-slate-400 hover:text-slate-600 cursor-pointer">
                          <Pencil className="h-3.5 w-3.5 stroke-[2.5]" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 mt-3 font-medium">
                        No notes from customer
                      </p>
                    </div>

                    {/* CHANNEL CARD */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
                      <div className="pb-2 border-b border-slate-100">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Channel Information</span>
                      </div>
                      <p className="text-xs font-black text-slate-700 mt-3 uppercase tracking-tight">
                        Channel: Draft Orders
                      </p>
                    </div>

                    {/* CUSTOMER PROFILE CARD */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Customer</span>
                        <button className="text-slate-400 hover:text-slate-650 cursor-pointer">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="space-y-4 text-xs">
                        <div>
                          <span className="font-extrabold text-[#05164e] hover:underline cursor-pointer block text-[13px]">
                            {selectedOrder.customerName || 'Rahul Dhiman'}
                          </span>
                          <span className="text-slate-500 font-bold mt-0.5 block hover:underline cursor-pointer">
                            1 order
                          </span>
                        </div>

                        <div>
                          <span className="text-[9.5px] font-extrabold text-slate-405 block uppercase tracking-wider">Contact Information</span>
                          <span className="font-semibold text-slate-700 mt-1 block break-all">
                            {selectedOrder.customerEmail || 'No email provided'}
                          </span>
                          <span className="text-slate-450 font-medium mt-0.5 block">
                            No phone number
                          </span>
                        </div>

                        <div>
                          <span className="text-[9.5px] font-extrabold text-slate-405 block uppercase tracking-wider">Shipping Address</span>
                          <span className="font-medium text-slate-600 mt-1 block leading-relaxed">
                            {selectedOrder.destination || 'No shipping address provided'}
                          </span>
                        </div>

                        <div>
                          <span className="text-[9.5px] font-extrabold text-slate-405 block uppercase tracking-wider">Billing Address</span>
                          <span className="font-medium text-slate-455 mt-1 block">
                            No billing address provided
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* CONVERSION CARD */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-2">
                      <div className="pb-2 border-b border-slate-100">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Conversion summary</span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed pt-1">
                        There aren't any conversion details available for this order.
                      </p>
                      <span className="text-xs text-[#05164e] font-black hover:underline cursor-pointer flex items-center gap-0.5 select-none">
                        Learn more
                      </span>
                    </div>

                    {/* RISK CARD */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
                      <div className="pb-2 border-b border-slate-100">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Order Risk</span>
                      </div>
                      <div className="flex items-center gap-2 mt-3 text-xs text-emerald-600 font-bold">
                        <span className="text-emerald-500">✔</span>
                        <span>Low Risk</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-semibold mt-1 block">
                        All simulated checkout checks passed.
                      </span>
                    </div>

                  </div>

                </div>

                {/* MODAL OVERLAY: ADD TRACKING DIALOG (Matches screenshot 1) */}
                {showTrackingModal && (
                  <div className="fixed inset-0 z-55 bg-slate-950/60 flex items-center justify-center p-4 backdrop-blur-3xs">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-fade-in text-slate-800">
                      
                      {/* Modal Header */}
                      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <span className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">Add tracking</span>
                        <button
                          onClick={() => setShowTrackingModal(false)}
                          className="p-1 bg-slate-200 hover:bg-slate-300 rounded-full text-slate-600 cursor-pointer select-none transition-colors"
                        >
                          <X className="h-3.5 w-3.5 stroke-[2.5]" />
                        </button>
                      </div>

                      {/* Modal Body */}
                      <div className="p-5 space-y-4 text-xs text-left">
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] font-black uppercase text-slate-450 block mb-1 tracking-wider">
                              Tracking number
                            </label>
                            <input
                              type="text"
                              value={trackingNumberInput}
                              onChange={(e) => setTrackingNumberInput(e.target.value)}
                              placeholder="e.g. 1Z9999999999999999"
                              className="w-full p-2.5 border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none rounded-lg bg-slate-50/50 font-medium"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] font-black uppercase text-slate-450 block mb-1 tracking-wider">
                              Shipping carrier
                            </label>
                            <select
                              value={carrierInput}
                              onChange={(e) => setCarrierInput(e.target.value)}
                              className="w-full p-2.5 border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none rounded-lg bg-slate-50 font-bold text-slate-705 cursor-pointer"
                            >
                              <option value="BlueDart Express">BlueDart Express (India)</option>
                              <option value="Delhivery">Delhivery (Pan-India)</option>
                              <option value="DTDC Express">DTDC Express</option>
                              <option value="India Post">India Post Speed Post</option>
                              <option value="FedEx India">FedEx India</option>
                              <option value="DHL Express">DHL Express</option>
                            </select>
                          </div>
                        </div>

                        <button className="text-[#05164e] hover:text-[#092275] font-black text-xs flex items-center gap-1 hover:underline cursor-pointer py-1 mt-1 select-none">
                          <span className="text-sm">+</span>
                          <span>Add another tracking number</span>
                        </button>

                      </div>

                      {/* Modal Footer */}
                      <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
                        <button
                          onClick={() => setShowTrackingModal(false)}
                          className="py-2 px-4 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold rounded-lg cursor-pointer transition-all shadow-3xs"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            if (selectedOrder) {
                              const updated = {
                                ...selectedOrder,
                                trackingId: trackingNumberInput,
                                carrier: carrierInput,
                                fulfillmentStatus: 'Fulfilled' as const
                              };
                              const updatedOrders = parentOrders.map(o => o.id === selectedOrder.id ? updated : o);
                              parentOnUpdateOrders(updatedOrders);
                              setSelectedOrder(updated);
                              setShowTrackingModal(false);

                              // Log comment
                              const trackingComment = `Added tracking details: ${carrierInput} (${trackingNumberInput}).`;
                              setTimelineComments(prev => ({
                                ...prev,
                                [selectedOrder.id]: [{ text: trackingComment, date: 'Just now' }, ...(prev[selectedOrder.id] || [])]
                              }));
                            }
                          }}
                          className="py-2 px-4 bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-black rounded-lg cursor-pointer transition-all shadow-2xs uppercase tracking-widest"
                        >
                          Save
                        </button>
                      </div>

                    </div>
                  </div>
                )}

              </div>
            )}

          </div>
        )}

        {/* 3. COLLECTIONS BLOCK */}
        {activeTab === 'collections' && (
          <div className="space-y-6">
            {editingCollection ? (
              <CollectionEditor
                collection={editingCollection.id === 'new_temp_draft_col' ? null : editingCollection}
                allProducts={products}
                onSave={(savedCol) => {
                  const cleanedCol: Collection = {
                    ...savedCol,
                    id: editingCollection.id === 'new_temp_draft_col' ? savedCol.id : editingCollection.id
                  };
                  const exists = collections.some(c => c.id === cleanedCol.id);
                  let updatedColls;
                  if (exists) {
                    updatedColls = collections.map(c => c.id === cleanedCol.id ? cleanedCol : c);
                  } else {
                    let finalId = cleanedCol.id;
                    while (collections.some(c => c.id === finalId)) {
                      finalId = `${finalId}-${Math.floor(Math.random() * 100)}`;
                    }
                    updatedColls = [...collections, { ...cleanedCol, id: finalId }];
                  }
                  onUpdateCollections(updatedColls);
                  setEditingCollection(null);
                }}
                onCancel={() => {
                  setEditingCollection(null);
                }}
                onDelete={(deletedId) => {
                  const updatedColls = collections.filter(c => c.id !== deletedId);
                  onUpdateCollections(updatedColls);
                  setEditingCollection(null);
                }}
              />
            ) : (() => {
              const totalCols = collections.length;
              const smartCols = collections.filter(c => c.type === 'Smart' || (c.type as string) === 'Automated').length;
              const manualCols = totalCols - smartCols;
              const totalAssignments = collections.reduce((acc, c) => acc + (c.id === 'all' ? products.length : (c.productIds?.length || 0)), 0);

              return (
                <>
                  {/* Summary Strip */}
                  <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                    <div className="p-4">
                      <span className="text-[11px] font-medium text-slate-500 block">Total Collections</span>
                      <span className="text-xl font-bold text-slate-900 tabular-nums mt-1 block">{totalCols}</span>
                    </div>
                    <div className="p-4">
                      <span className="text-[11px] font-medium text-slate-500 block">Manual Curations</span>
                      <span className="text-xl font-bold text-slate-900 tabular-nums mt-1 block">{manualCols}</span>
                    </div>
                    <div className="p-4">
                      <span className="text-[11px] font-medium text-slate-500 block">Smart / Automated</span>
                      <span className="text-xl font-bold text-slate-900 tabular-nums mt-1 block">{smartCols}</span>
                    </div>
                    <div className="p-4">
                      <span className="text-[11px] font-medium text-slate-500 block">Linked Product Slots</span>
                      <span className="text-xl font-bold text-slate-900 tabular-nums mt-1 block">{totalAssignments}</span>
                    </div>
                  </div>

                  {/* Filter & Control Bar */}
                  <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3 bg-white border border-slate-200 p-3.5 rounded-xl">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
                      <div className="relative w-full sm:w-64">
                        <input
                          type="text"
                          placeholder="Search collections..."
                          value={collectionQuery}
                          onChange={(e) => setCollectionQuery(e.target.value)}
                          className="w-full text-xs py-2 pr-3 pl-8 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400 bg-slate-50/70 text-slate-800"
                        />
                        <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      </div>

                      {/* Segmented Type Filter */}
                      <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70 self-start">
                        {(['All', 'Manual', 'Smart'] as const).map((tab) => (
                          <button
                            key={tab}
                            type="button"
                            onClick={() => setCollectionTypeFilter(tab)}
                            className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                              collectionTypeFilter === tab
                                ? 'bg-white text-slate-900 shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {tab}
                          </button>
                        ))}
                      </div>

                      {/* View Toggle */}
                      <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70 self-start">
                        <button
                          type="button"
                          onClick={() => setCollectionViewMode('table')}
                          className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                            collectionViewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                          }`}
                          title="Table view"
                        >
                          <List className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCollectionViewMode('grid')}
                          className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                            collectionViewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                          }`}
                          title="Card grid view"
                        >
                          <LayoutGrid className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleExportCollections}
                        className="bg-white hover:bg-slate-50 border border-slate-200 font-semibold py-2 px-3 rounded-lg text-xs text-slate-700 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                        title="Export all collections to JSON backup file"
                      >
                        <Download className="h-3.5 w-3.5 text-slate-500" /> Export
                      </button>

                      <label
                        className="bg-white hover:bg-slate-50 border border-slate-200 font-semibold py-2 px-3 rounded-lg text-xs text-slate-700 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                        title="Import collections from JSON backup"
                      >
                        <Upload className="h-3.5 w-3.5 text-slate-500" /> Import
                        <input
                          type="file"
                          accept=".json"
                          className="hidden"
                          onChange={handleImportCollections}
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => setEditingCollection({
                          id: 'new_temp_draft_col',
                          title: '',
                          description: '',
                          type: 'Manual',
                          image: '/placeholder.png',
                          productIds: []
                        })}
                        className="bg-slate-900 hover:bg-slate-800 font-semibold py-2 px-4 rounded-lg text-xs text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                      >
                        <Plus className="h-3.5 w-3.5" /> Create Collection
                      </button>
                    </div>
                  </div>

                  {/* Collections List / Grid Container */}
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    {selectedCollectionIds.length > 0 && (
                      <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            className="rounded border-slate-300 text-slate-900 focus:ring-slate-500 h-4 w-4 cursor-pointer"
                            checked={filteredCollections.filter(c => c.id !== 'all').length > 0 && filteredCollections.filter(c => c.id !== 'all').every(c => selectedCollectionIds.includes(c.id))}
                            onChange={(e) => handleSelectAllCollections(e.target.checked)}
                          />
                          <span className="text-xs font-semibold text-slate-800 tabular-nums">
                            {selectedCollectionIds.length} selected
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleBulkDeleteCollections}
                          className="px-3 py-1.5 bg-white hover:bg-rose-50 border border-rose-200 rounded-lg text-xs font-semibold text-rose-700 transition cursor-pointer flex items-center gap-1.5"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete Selected
                        </button>
                      </div>
                    )}

                    {filteredCollections.length === 0 ? (
                      <div className="py-14 px-6 text-center space-y-3">
                        <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                          <FolderHeart className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">No collections match your filters</p>
                          <p className="text-xs text-slate-500 mt-0.5">Try clearing your search or create a new storefront curation.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => { setCollectionQuery(''); setCollectionTypeFilter('All'); }}
                          className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                        >
                          Reset Filters
                        </button>
                      </div>
                    ) : collectionViewMode === 'grid' ? (
                      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredCollections.map((col) => {
                          const itemCount = col.id === 'all' ? products.length : (col.productIds?.length || 0);
                          const hasImg = col.image && col.image !== '/placeholder.png';
                          return (
                            <div
                              key={col.id}
                              onClick={() => { setEditingCollection(col); setNewCollectionForm(col); }}
                              className="group border border-slate-200 hover:border-slate-300 rounded-xl overflow-hidden bg-white transition-all cursor-pointer flex flex-col"
                            >
                              <div className="relative aspect-16/10 bg-slate-100 overflow-hidden">
                                {hasImg ? (
                                  <img
                                    src={col.image}
                                    alt={col.title}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                                    <FolderHeart className="h-8 w-8" />
                                  </div>
                                )}
                                {col.id !== 'all' && (
                                  <div
                                    className="absolute top-2.5 left-2.5"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={selectedCollectionIds.includes(col.id)}
                                      onChange={(e) => handleSelectCollection(col.id, e.target.checked)}
                                      className="h-4 w-4 rounded border-slate-300 bg-white text-slate-900 cursor-pointer shadow-xs"
                                    />
                                  </div>
                                )}
                              </div>
                              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
                                    <span>{col.type || 'Manual'}</span>
                                    <span aria-hidden="true">·</span>
                                    <span className="tabular-nums">{itemCount} products</span>
                                    {col.image?.includes('res.cloudinary.com') && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="text-sky-600">CDN</span>
                                      </>
                                    )}
                                  </div>
                                  <h4 className="font-serif text-base font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors line-clamp-1">
                                    {col.title}
                                  </h4>
                                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                                    {col.description || `Storefront URL: /collections/${col.slug || col.id}`}
                                  </p>
                                </div>
                                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                                  <span className="font-mono text-[10px] text-slate-400 truncate max-w-[140px]">
                                    /collections/{col.slug || col.id}
                                  </span>
                                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                    <button
                                      type="button"
                                      onClick={() => { setEditingCollection(col); setNewCollectionForm(col); }}
                                      className="p-1.5 text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 rounded-md transition-colors cursor-pointer"
                                      title="Edit collection"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDuplicateCollection(col)}
                                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                                      title="Duplicate"
                                    >
                                      <Copy className="h-3.5 w-3.5" />
                                    </button>
                                    <a
                                      href={`/collections/${encodeURIComponent(col.slug || col.id)}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="p-1.5 text-slate-500 hover:text-sky-700 hover:bg-sky-50 rounded-md transition-colors"
                                      title="Preview in new tab"
                                    >
                                      <ExternalLink className="h-3.5 w-3.5" />
                                    </a>
                                    {col.id !== 'all' && (
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteCollection(col.id)}
                                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                                        title="Delete collection"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] text-slate-500 font-semibold">
                              <th className="py-3 px-4 w-11 text-center">
                                <input
                                  type="checkbox"
                                  className="rounded border-slate-300 text-slate-900 focus:ring-slate-500 h-4 w-4 cursor-pointer"
                                  checked={filteredCollections.filter(c => c.id !== 'all').length > 0 && filteredCollections.filter(c => c.id !== 'all').every(c => selectedCollectionIds.includes(c.id))}
                                  onChange={(e) => handleSelectAllCollections(e.target.checked)}
                                />
                              </th>
                              <th className="py-3 px-4">Collection</th>
                              <th className="py-3 px-4">Handle</th>
                              <th className="py-3 px-4">Curation Type</th>
                              <th className="py-3 px-4 text-right">Products</th>
                              <th className="py-3 px-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {filteredCollections.map((col) => {
                              const itemCount = col.id === 'all' ? products.length : (col.productIds?.length || 0);
                              const hasImg = col.image && col.image !== '/placeholder.png';
                              return (
                                <tr
                                  key={col.id}
                                  className="hover:bg-slate-50/70 cursor-pointer transition-colors group"
                                  onClick={() => {
                                    setEditingCollection(col);
                                    setNewCollectionForm(col);
                                  }}
                                >
                                  <td className="py-3 px-4 w-11 text-center" onClick={(e) => e.stopPropagation()}>
                                    {col.id !== 'all' ? (
                                      <input
                                        type="checkbox"
                                        className="rounded border-slate-300 text-slate-900 focus:ring-slate-500 h-4 w-4 cursor-pointer"
                                        checked={selectedCollectionIds.includes(col.id)}
                                        onChange={(e) => handleSelectCollection(col.id, e.target.checked)}
                                      />
                                    ) : (
                                      <span className="text-[10px] text-slate-400 font-medium">Core</span>
                                    )}
                                  </td>
                                  <td className="py-3 px-4">
                                    <div className="flex items-center gap-3 min-w-[240px]">
                                      <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-slate-100 border border-slate-200/80 shrink-0 flex items-center justify-center">
                                        {hasImg ? (
                                          <img
                                            src={col.image}
                                            alt={col.title}
                                            className="w-full h-full object-cover"
                                            referrerPolicy="no-referrer"
                                          />
                                        ) : (
                                          <FolderHeart className="h-4 w-4 text-slate-400" />
                                        )}
                                      </div>
                                      <div className="min-w-0">
                                        <span className="font-serif text-[13.5px] font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors block truncate">
                                          {col.title}
                                        </span>
                                        <span className="text-[11px] text-slate-500 line-clamp-1 max-w-sm block">
                                          {col.description || 'Curated collection container'}
                                        </span>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                                    /collections/{col.slug || col.id}
                                  </td>
                                  <td className="py-3 px-4 whitespace-nowrap">
                                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                                      col.type === 'Smart' || (col.type as string) === 'Automated' ? 'text-indigo-700' : 'text-slate-600'
                                    }`}>
                                      <span className={`w-1.5 h-1.5 rounded-full ${
                                        col.type === 'Smart' || (col.type as string) === 'Automated' ? 'bg-indigo-600' : 'bg-slate-400'
                                      }`} />
                                      <span>{col.type || 'Manual'}</span>
                                    </span>
                                  </td>
                                  <td className="py-3 px-4 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                                    {itemCount} items
                                  </td>
                                  <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                    <div className="inline-flex items-center justify-end gap-1">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingCollection(col);
                                          setNewCollectionForm(col);
                                        }}
                                        className="p-1.5 text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 rounded-md transition-colors cursor-pointer"
                                        title="Edit collection"
                                      >
                                        <Pencil className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDuplicateCollection(col)}
                                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                                        title="Duplicate collection"
                                      >
                                        <Copy className="h-3.5 w-3.5" />
                                      </button>
                                      <a
                                        href={`/collections/${encodeURIComponent(col.slug || col.id)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="p-1.5 text-slate-500 hover:text-sky-700 hover:bg-sky-50 rounded-md transition-colors inline-flex items-center justify-center"
                                        title="Preview collection in new tab"
                                      >
                                        <ExternalLink className="h-3.5 w-3.5" />
                                      </a>
                                      {col.id !== 'all' && (
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteCollection(col.id)}
                                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                                          title="Delete collection"
                                        >
                                          <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* 4. PRODUCTS BLOCK */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            {editingProduct || showAddProduct ? (
              <ProductEditor
                product={editingProduct}
                allCollections={collections}
                onCancel={() => {
                  setEditingProduct(null);
                  setShowAddProduct(false);
                }}
                onSave={(savedProduct, selectedCollectionIds) => {
                  const isNew = !products.some(p => p.id === savedProduct.id);
                  let updatedProducts;
                  if (isNew) {
                    updatedProducts = [savedProduct, ...products];
                  } else {
                    updatedProducts = products.map(p => p.id === savedProduct.id ? savedProduct : p);
                  }
                  onUpdateProducts(updatedProducts);

                  // Synchronize Collection Memberships
                  const updatedCollections = collections.map(col => {
                    const belongs = selectedCollectionIds.includes(col.id);
                    const alreadyHas = col.productIds.includes(savedProduct.id);

                    if (belongs && !alreadyHas) {
                      return { ...col, productIds: [...col.productIds, savedProduct.id] };
                    } else if (!belongs && alreadyHas) {
                      return { ...col, productIds: col.productIds.filter(id => id !== savedProduct.id) };
                    }
                    return col;
                  });
                  onUpdateCollections(updatedCollections);

                  setEditingProduct(null);
                  setShowAddProduct(false);
                }}
                onDelete={(productId) => {
                  const updated = products.filter(p => p.id !== productId);
                  onUpdateProducts(updated);

                  // Clean up collection references
                  const updatedColls = collections.map(c => ({
                    ...c,
                    productIds: c.productIds.filter(id => id !== productId)
                  }));
                  onUpdateCollections(updatedColls);

                  setEditingProduct(null);
                  setShowAddProduct(false);
                }}
              />
            ) : (() => {
              const totalProds = products.length;
              const activeProds = products.filter(p => p.status === 'Active').length;
              const draftProds = totalProds - activeProds;
              const lowStockProds = products.filter(p => (p.inventory ?? 0) <= 15).length;

              return (
                <>
                  {/* Catalog Summary Strip */}
                  <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                    <button
                      type="button"
                      onClick={() => setProductStatusFilter('All')}
                      className="p-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                    >
                      <span className="text-[11px] font-medium text-slate-500 block">Total Catalog</span>
                      <span className="text-xl font-bold text-slate-900 tabular-nums mt-1 block">{totalProds}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductStatusFilter('Active')}
                      className="p-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                    >
                      <span className="text-[11px] font-medium text-slate-500 block">Published Active</span>
                      <span className="text-xl font-bold text-emerald-700 tabular-nums mt-1 block">{activeProds}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductStatusFilter('Draft')}
                      className="p-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                    >
                      <span className="text-[11px] font-medium text-slate-500 block">Draft / Unlisted</span>
                      <span className="text-xl font-bold text-slate-700 tabular-nums mt-1 block">{draftProds}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductStatusFilter('LowStock')}
                      className="p-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                    >
                      <span className="text-[11px] font-medium text-slate-500 block">Low Stock Alerts</span>
                      <span className={`text-xl font-bold tabular-nums mt-1 block ${lowStockProds > 0 ? 'text-amber-600' : 'text-slate-900'}`}>
                        {lowStockProds}
                      </span>
                    </button>
                  </div>

                  {/* Toolbar */}
                  <div className="flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-3 bg-white border border-slate-200 p-3.5 rounded-xl">
                    <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
                      <div className="relative w-full sm:w-64">
                        <input
                          type="text"
                          placeholder="Search title, SKU, brand..."
                          value={productQuery}
                          onChange={(e) => setProductQuery(e.target.value)}
                          className="w-full text-xs py-2 pr-3 pl-8 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400 bg-slate-50/70 text-slate-800"
                        />
                        <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      </div>

                      <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70 self-start">
                        {([
                          { id: 'All', label: 'All' },
                          { id: 'Active', label: 'Active' },
                          { id: 'Draft', label: 'Drafts' },
                          { id: 'LowStock', label: 'Low Stock' },
                        ] as const).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setProductStatusFilter(tab.id)}
                            className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                              productStatusFilter === tab.id
                                ? 'bg-white text-slate-900 shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70 self-start">
                        <button
                          type="button"
                          onClick={() => setProductViewMode('table')}
                          className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                            productViewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                          }`}
                          title="Table view"
                        >
                          <List className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setProductViewMode('grid')}
                          className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                            productViewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                          }`}
                          title="Grid view"
                        >
                          <LayoutGrid className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleExportProducts}
                        className="bg-white hover:bg-slate-50 border border-slate-200 font-semibold py-2 px-3 rounded-lg text-xs text-slate-700 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                        title="Export all products to JSON backup file"
                      >
                        <Download className="h-3.5 w-3.5 text-slate-500" /> Export
                      </button>

                      <label
                        className="bg-white hover:bg-slate-50 border border-slate-200 font-semibold py-2 px-3 rounded-lg text-xs text-slate-700 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                        title="Import products from JSON or CSV backup"
                      >
                        <Upload className="h-3.5 w-3.5 text-slate-500" /> Import
                        <input
                          type="file"
                          accept=".json,.csv"
                          className="hidden"
                          onChange={handleImportProducts}
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(null);
                          setShowAddProduct(true);
                        }}
                        className="bg-slate-900 hover:bg-slate-800 font-semibold py-2 px-4 rounded-lg text-xs text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Product
                      </button>
                    </div>
                  </div>

                  {/* Products Container */}
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    {selectedProductIds.length > 0 && (
                      <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            className="rounded border-slate-300 text-slate-900 focus:ring-slate-500 h-4 w-4 cursor-pointer"
                            checked={filteredProductsAdmin.length > 0 && filteredProductsAdmin.every(p => selectedProductIds.includes(p.id))}
                            onChange={(e) => handleSelectAllProducts(e.target.checked)}
                          />
                          <span className="text-xs font-semibold text-slate-800 tabular-nums">
                            {selectedProductIds.length} selected
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleBulkStatusProducts('Active')}
                            className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition cursor-pointer flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            Set Active
                          </button>
                          <button
                            type="button"
                            onClick={() => handleBulkStatusProducts('Draft')}
                            className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition cursor-pointer flex items-center gap-1.5"
                          >
                            <EyeOff className="h-3.5 w-3.5 text-slate-500" />
                            Set Draft
                          </button>
                          <button
                            type="button"
                            onClick={handleBulkDeleteProducts}
                            className="px-3 py-1.5 bg-white hover:bg-rose-50 border border-rose-200 rounded-lg text-xs font-semibold text-rose-700 transition cursor-pointer flex items-center gap-1.5"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    )}

                    {filteredProductsAdmin.length === 0 ? (
                      <div className="py-14 px-6 text-center space-y-3">
                        <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                          <Package className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">No products found</p>
                          <p className="text-xs text-slate-500 mt-0.5">Adjust your search filters or add a new item to your catalog.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => { setProductQuery(''); setProductStatusFilter('All'); }}
                          className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                        >
                          Reset Filters
                        </button>
                      </div>
                    ) : productViewMode === 'grid' ? (
                      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {filteredProductsAdmin.map((prod) => {
                          const inv = prod.inventory ?? 0;
                          const isLow = inv <= 15;
                          return (
                            <div
                              key={prod.id}
                              onClick={() => handleEditProductClick(prod)}
                              className="group border border-slate-200 hover:border-slate-300 rounded-xl overflow-hidden bg-white transition-all cursor-pointer flex flex-col"
                            >
                              <div className="relative aspect-4/3 bg-slate-100 overflow-hidden">
                                {prod.image ? (
                                  <img
                                    src={prod.image}
                                    alt={prod.title}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                                    <Package className="h-8 w-8" />
                                  </div>
                                )}
                                <div className="absolute top-2.5 left-2.5" onClick={(e) => e.stopPropagation()}>
                                  <input
                                    type="checkbox"
                                    checked={selectedProductIds.includes(prod.id)}
                                    onChange={(e) => handleSelectProduct(prod.id, e.target.checked)}
                                    className="h-4 w-4 rounded border-slate-300 bg-white text-slate-900 cursor-pointer shadow-xs"
                                  />
                                </div>
                              </div>
                              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                                    <span className="truncate">{prod.vendor || 'Atelier'}</span>
                                    <span className={`font-semibold shrink-0 ${prod.status === 'Active' ? 'text-emerald-700' : 'text-slate-500'}`}>
                                      {prod.status}
                                    </span>
                                  </div>
                                  <h4 className="font-serif text-sm font-semibold text-slate-900 group-hover:text-indigo-700 line-clamp-1">
                                    {prod.title}
                                  </h4>
                                  <div className="flex items-center justify-between pt-1">
                                    <span className="text-sm font-bold text-slate-900 tabular-nums">
                                      {formatPrice(prod.price, settingsCurrency)}
                                    </span>
                                    <span className={`text-[11px] font-medium tabular-nums ${isLow ? 'text-amber-600' : 'text-slate-500'}`}>
                                      {inv} in stock
                                    </span>
                                  </div>
                                </div>
                                <div className="pt-2 border-t border-slate-100 flex items-center justify-between" onClick={(e) => e.stopPropagation()}>
                                  <span className="font-mono text-[10px] text-slate-400 truncate max-w-[100px]">
                                    {prod.sku || 'No SKU'}
                                  </span>
                                  <div className="flex items-center gap-0.5">
                                    <button
                                      type="button"
                                      onClick={() => handleEditProductClick(prod)}
                                      className="p-1.5 text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 rounded-md cursor-pointer"
                                      title="Edit"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDuplicateProduct(prod)}
                                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md cursor-pointer"
                                      title="Duplicate"
                                    >
                                      <Copy className="h-3.5 w-3.5" />
                                    </button>
                                    <a
                                      href={`/products/${encodeURIComponent(prod.slug || prod.id)}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="p-1.5 text-slate-500 hover:text-sky-700 hover:bg-sky-50 rounded-md"
                                      title="Preview in new tab"
                                    >
                                      <ExternalLink className="h-3.5 w-3.5" />
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteProduct(prod.id)}
                                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md cursor-pointer"
                                      title="Delete"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] text-slate-500 font-semibold">
                              <th className="py-3 px-4 w-11 text-center">
                                <input
                                  type="checkbox"
                                  className="rounded border-slate-300 text-slate-900 focus:ring-slate-500 h-4 w-4 cursor-pointer"
                                  checked={filteredProductsAdmin.length > 0 && filteredProductsAdmin.every(p => selectedProductIds.includes(p.id))}
                                  onChange={(e) => handleSelectAllProducts(e.target.checked)}
                                />
                              </th>
                              <th className="py-3 px-4">Product</th>
                              <th className="py-3 px-4">Brand</th>
                              <th className="py-3 px-4">Status</th>
                              <th className="py-3 px-4 text-right">Inventory</th>
                              <th className="py-3 px-4 text-right">Price</th>
                              <th className="py-3 px-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {filteredProductsAdmin.map(prod => {
                              const inv = prod.inventory ?? 0;
                              const isLow = inv <= 15;
                              const variantsCount = prod.concreteVariants?.length || 0;
                              return (
                                <tr
                                  key={prod.id}
                                  className="hover:bg-slate-50/70 cursor-pointer transition-colors group"
                                  onClick={() => handleEditProductClick(prod)}
                                >
                                  <td className="py-3 px-4 w-11 text-center" onClick={(e) => e.stopPropagation()}>
                                    <input
                                      type="checkbox"
                                      className="rounded border-slate-300 text-slate-900 focus:ring-slate-500 h-4 w-4 cursor-pointer"
                                      checked={selectedProductIds.includes(prod.id)}
                                      onChange={(e) => handleSelectProduct(prod.id, e.target.checked)}
                                    />
                                  </td>
                                  <td className="py-3 px-4">
                                    <div className="flex items-center gap-3 min-w-[240px]">
                                      <div className="w-11 h-11 rounded-lg overflow-hidden bg-slate-100 border border-slate-200/80 shrink-0 flex items-center justify-center">
                                        {prod.image ? (
                                          <img
                                            src={prod.image}
                                            alt={prod.title}
                                            className="w-full h-full object-cover"
                                            referrerPolicy="no-referrer"
                                          />
                                        ) : (
                                          <Package className="h-4 w-4 text-slate-400" />
                                        )}
                                      </div>
                                      <div className="min-w-0">
                                        <span className="font-serif text-[13.5px] font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors block truncate max-w-xs">
                                          {prod.title}
                                        </span>
                                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                                          <span>{prod.category || 'Catalog'}</span>
                                          {prod.sku && (
                                            <>
                                              <span aria-hidden="true">·</span>
                                              <span className="font-mono text-[10px]">{prod.sku}</span>
                                            </>
                                          )}
                                          {variantsCount > 0 && (
                                            <>
                                              <span aria-hidden="true">·</span>
                                              <span className="tabular-nums">{variantsCount} variants</span>
                                            </>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-3 px-4 font-medium text-slate-700 whitespace-nowrap">{prod.vendor || 'Atelier'}</td>
                                  <td className="py-3 px-4 whitespace-nowrap">
                                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                                      prod.status === 'Active' ? 'text-emerald-700' : 'text-slate-500'
                                    }`}>
                                      <span className={`w-1.5 h-1.5 rounded-full ${
                                        prod.status === 'Active' ? 'bg-emerald-600' : 'bg-slate-400'
                                      }`} />
                                      <span>{prod.status}</span>
                                    </span>
                                  </td>
                                  <td className="py-3 px-4 text-right whitespace-nowrap tabular-nums">
                                    <span className={`font-semibold ${isLow ? 'text-amber-600' : 'text-slate-800'}`}>
                                      {inv} units
                                    </span>
                                    {isLow && (
                                      <span className="block text-[10px] text-amber-600 font-medium">Low stock</span>
                                    )}
                                  </td>
                                  <td className="py-3 px-4 text-right whitespace-nowrap tabular-nums">
                                    <span className="font-semibold text-slate-900 block">
                                      {formatPrice(prod.price, settingsCurrency)}
                                    </span>
                                    {prod.compareAtPrice > prod.price && (
                                      <span className="text-[10px] text-slate-400 line-through block">
                                        {formatPrice(prod.compareAtPrice, settingsCurrency)}
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                    <div className="inline-flex items-center justify-end gap-1">
                                      <button
                                        type="button"
                                        onClick={() => handleEditProductClick(prod)}
                                        className="p-1.5 text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 rounded-md transition-colors cursor-pointer"
                                        title="Edit product"
                                      >
                                        <Pencil className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDuplicateProduct(prod)}
                                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                                        title="Duplicate product"
                                      >
                                        <Copy className="h-3.5 w-3.5" />
                                      </button>
                                      <a
                                        href={`/products/${encodeURIComponent(prod.slug || prod.id)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="p-1.5 text-slate-500 hover:text-sky-700 hover:bg-sky-50 rounded-md transition-colors inline-flex items-center justify-center"
                                        title="Preview product in new tab"
                                      >
                                        <ExternalLink className="h-3.5 w-3.5" />
                                      </a>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteProduct(prod.id)}
                                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                                        title="Delete product"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* 5. PAGES & SECTION BUILDER BLOCK */}
        {activeTab === 'pages' && (
          <div className="space-y-6">
            
            {/* If no page is selected for editing/building, list customizable pages */}
            {!selectedBuilderPageId ? (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
                  <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider">List of customizable templates ({localPages.length})</span>
                  
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={handleExportPages}
                      className="bg-white hover:bg-slate-50 border border-slate-200 font-bold p-2.5 px-3 rounded-xl text-xs text-slate-700 flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
                      title="Export all pages to JSON backup file"
                    >
                      <Download className="h-3.5 w-3.5 text-slate-500" /> Export Backup
                    </button>

                    <label
                      className="bg-white hover:bg-slate-50 border border-slate-200 font-bold p-2.5 px-3 rounded-xl text-xs text-slate-700 flex items-center gap-1.5 transition cursor-pointer shadow-2xs cursor-pointer"
                      title="Import pages from JSON backup"
                    >
                      <Upload className="h-3.5 w-3.5 text-slate-500" /> Import Backup
                      <input
                        type="file"
                        accept=".json"
                        className="hidden"
                        onChange={handleImportPages}
                      />
                    </label>

                    <button
                      onClick={() => setShowAddPage(true)}
                      className="bg-slate-900 hover:bg-slate-850 text-white font-bold text-xs p-2.5 px-4 rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Plus className="h-4 w-4" /> Add Page Template
                    </button>
                  </div>
                </div>

                <div className="bg-white border rounded-xl divide-y divide-slate-100 shadow-xs">
                  {localPages.map(page => (
                    <div key={page.id} className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 hover:bg-slate-50/50">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                            {page.title}
                          </h4>
                          <span className={`text-[8px] py-0.5 px-1.5 font-bold uppercase tracking-widest rounded ${
                            page.visibility === 'Visible' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'
                          }`}>
                            {page.visibility}
                          </span>
                          {page.isHomepage && (
                            <span className="text-[8px] py-0.5 px-2 font-black uppercase tracking-widest rounded bg-[#5674d5] text-white flex items-center gap-1 shadow-2xs">
                              🏠 Active Homepage ({page.sections?.length || DEFAULT_PAGES[0]?.sections.length || 12} Sections)
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">
                          Route URL: <span className="font-mono bg-slate-100 px-1 rounded">{page.isHomepage ? '/' : `/pages/${page.slug}`}</span> • Last updated {page.updatedAt || 'Just Now'} • <span className="font-semibold text-slate-600">{page.sections?.length || 0} Layout Modules</span>
                        </p>
                        {page.isHomepage && (
                          <div className="flex flex-wrap gap-1 mt-1.5 max-w-xl">
                            {(page.sections || []).map((sec, sIdx) => (
                              <span key={sec.id || sIdx} className="text-[8px] bg-slate-100 text-slate-700 font-medium px-1.5 py-0.5 rounded border border-slate-200/60 flex items-center gap-1">
                                <span className="font-mono text-slate-400 text-[7px]">{sIdx + 1}</span> {sec.type}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        {page.isHomepage && (
                          <button
                            type="button"
                            onClick={() => {
                              const defaultHome = DEFAULT_PAGES.find(p => p.isHomepage);
                              if (defaultHome) {
                                const updated = localPages.map(p => p.id === page.id ? {
                                  ...p,
                                  title: 'Home Page',
                                  sections: JSON.parse(JSON.stringify(defaultHome.sections))
                                } : p);
                                setLocalPages(updated);
                                onUpdateCustomPages(updated);
                                setHasUnsavedChanges(true);
                                if (onDirtyChange) onDirtyChange(true);
                                try {
                                  localStorage.setItem('ps_custom_pages', JSON.stringify(updated));
                                } catch (e) {}
                              }
                            }}
                            className="bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold py-1.5 px-2.5 rounded-lg border border-amber-200 flex items-center gap-1 cursor-pointer transition text-[10px] shadow-2xs"
                            title="Reset homepage sections to match the exact 12 live sections"
                          >
                            <RefreshCw className="h-3 w-3 text-amber-600" />
                            Sync Live Sections ({DEFAULT_PAGES[0]?.sections.length || 12})
                          </button>
                        )}
                        {!page.isHomepage && (
                          <button
                            onClick={() => handleSetPageAsHomepage(page.id)}
                            className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-extrabold py-1.5 px-3 rounded-lg border border-indigo-100 cursor-pointer"
                          >
                            Set as Homepage
                          </button>
                        )}
                        {/* Customize Layout (Settings Icon) */}
                        <div className="relative group/tooltip">
                          <button
                            onClick={() => setSelectedBuilderPageId(page.id)}
                            className="p-1.5 bg-teal-50 hover:bg-teal-150 text-teal-700 rounded-md transition-all cursor-pointer hover:scale-105"
                            aria-label="Customize Layout"
                          >
                            <Settings className="h-3.5 w-3.5" />
                          </button>
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-0.5 bg-slate-900 text-white text-[9px] font-black rounded shadow-lg opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
                            Customize Layout
                          </div>
                        </div>

                        {/* Duplicate (Duplicate Icon) */}
                        <div className="relative group/tooltip">
                          <button
                            onClick={() => handleDuplicatePage(page)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-all cursor-pointer hover:scale-105"
                            aria-label="Duplicate"
                          >
                            <Clipboard className="h-3.5 w-3.5" />
                          </button>
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-0.5 bg-[#1a1c1d] text-white text-[9px] font-black rounded shadow-lg opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
                            Duplicate Page
                          </div>
                        </div>

                        {/* Preview (Eye/Preview Icon - Opens in New Tab) */}
                        <div className="relative group/tooltip">
                          <a
                            href={page.isHomepage ? '/' : `/pages/${encodeURIComponent((page.slug ? page.slug.replace(/^\/+/, '').replace(/\/+$/, '') : '') || page.id)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => handlePreviewPage(page)}
                            className="p-1.5 bg-sky-50 hover:bg-sky-150 text-sky-700 rounded-md transition-all cursor-pointer hover:scale-105 inline-flex items-center justify-center"
                            aria-label="Preview"
                            title="Preview page in new tab"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </a>
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-0.5 bg-slate-900 text-white text-[9px] font-black rounded shadow-lg opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
                            Preview Page
                          </div>
                        </div>

                        {/* Delete (Trash Icon - disable if active homepage for safety) */}
                        <div className="relative group/tooltip">
                          <button
                            disabled={page.isHomepage}
                            onClick={() => {
                              if (confirm(`Move "${page.title}" to the Recycle Bin?`)) {
                                const pageToMove = localPages.find(p => p.id === page.id);
                                if (pageToMove) {
                                  onMoveToRecycleBin?.([{
                                    type: 'page',
                                    originalId: pageToMove.id,
                                    title: pageToMove.title,
                                    subtitle: pageToMove.slug ? `/${pageToMove.slug}` : '/',
                                    data: pageToMove
                                  }]);
                                }
                                const updated = localPages.filter(p => p.id !== page.id);
                                setLocalPages(updated);
                                onUpdateCustomPages(updated);
                              }
                            }}
                            className={`p-1.5 rounded-md transition-all flex items-center justify-center ${
                              page.isHomepage
                                ? 'bg-slate-100 text-slate-300 cursor-not-allowed opacity-50'
                                : 'bg-red-50 hover:bg-red-150 text-red-650 cursor-pointer hover:scale-105'
                            }`}
                            aria-label="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-0.5 bg-slate-900 text-white text-[9px] font-black rounded shadow-lg opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
                            {page.isHomepage ? 'Homepage Cannot Be Deleted' : 'Move to Recycle Bin'}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Page Modal */}
                {showAddPage && (
                  <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-sm w-full shadow-2xl">
                      <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
                        <h3 className="font-extrabold text-slate-800 text-sm">Create Customizable Page</h3>
                        <button onClick={() => setShowAddPage(false)} className="text-slate-400 cursor-pointer text-xs font-bold">Close</button>
                      </div>

                      <form onSubmit={handleAddPageSubmit} className="space-y-4 text-xs">
                        <div>
                          <label className="block font-bold text-slate-600 uppercase tracking-widest text-[9px] mb-1">Page Name</label>
                          <input
                            id="page-form-title"
                            type="text"
                            required
                            placeholder="e.g. Summer Promos"
                            value={newPageForm.title}
                            onChange={(e) => setNewPageForm({ ...newPageForm, title: e.target.value })}
                            className="w-full border p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-500"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-600 uppercase tracking-widest text-[9px] mb-1">Route Slug parameter</label>
                          <input
                            id="page-form-slug"
                            type="text"
                            placeholder="e.g. summer-promotions"
                            value={newPageForm.slug}
                            onChange={(e) => setNewPageForm({ ...newPageForm, slug: e.target.value })}
                            className="w-full border p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-500"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-slate-900 text-white font-bold py-2 rounded-lg cursor-pointer"
                        >
                          Create Page Container
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              // ----------------------------------------------------
              // THE EXQUISITE VISUAL SECTION LAYOUT BUILDER SCREEN
              // ----------------------------------------------------
              <div className="space-y-4">
                {/* Save Options Action Bar */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-900 text-white p-3.5 px-4 rounded-xl shadow-md border border-slate-800 gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        if (hasUnsavedChanges && !confirm("You have unsaved adjustments! Exit anyway and discard modifications?")) {
                          return;
                        }
                        setSelectedBuilderPageId(null);
                        setSelectedBuilderSectionId(null);
                        setHasUnsavedChanges(false);
                      }}
                      className="text-white hover:text-slate-300 cursor-pointer text-xs font-bold flex items-center gap-1.5 bg-slate-800 hover:bg-slate-750 p-2 py-1 rounded-lg border border-slate-700 transition"
                    >
                      ← Exit Builder
                    </button>
                    <div>
                      <span className="text-xs font-black uppercase tracking-widest block">{currentlyEditingPage?.title}</span>
                      <div className="flex items-center gap-1.5 mt-0.5 select-none">
                        <span className={`h-2 w-2 rounded-full ${hasUnsavedChanges ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500'}`} />
                        <span className="text-[9px] text-slate-300 font-bold">
                          {hasUnsavedChanges ? 'Unsaved Customizations' : 'All Changes Saved & Live'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    {currentlyEditingPage?.isHomepage && (
                      <button
                        type="button"
                        onClick={() => {
                          const defaultHome = DEFAULT_PAGES.find(p => p.isHomepage);
                          if (defaultHome) {
                            const updated = localPages.map(p => p.id === currentlyEditingPage.id ? {
                              ...p,
                              title: 'Home Page',
                              sections: JSON.parse(JSON.stringify(defaultHome.sections))
                            } : p);
                            setLocalPages(updated);
                            onUpdateCustomPages(updated);
                            setHasUnsavedChanges(true);
                            if (onDirtyChange) onDirtyChange(true);
                            try {
                              localStorage.setItem('ps_custom_pages', JSON.stringify(updated));
                            } catch (e) {}
                          }
                        }}
                        className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-[10px] py-1.5 px-3 rounded-lg border border-amber-400/40 cursor-pointer transition flex items-center gap-1.5 shadow-xs"
                        title="Sync sections to the 12 live homepage sections"
                      >
                        <RefreshCw className="h-3 w-3 text-amber-300" />
                        Sync Live Sections ({DEFAULT_PAGES[0]?.sections.length || 12})
                      </button>
                    )}
                    {hasUnsavedChanges && (
                      <button
                        onClick={() => {
                          if (confirm("Revert layout to the last saved state?")) {
                            handleGlobalDiscard();
                            setSelectedBuilderSectionId(null);
                          }
                        }}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[10px] py-1.5 px-3 rounded-lg border border-slate-700 cursor-pointer transition"
                      >
                        Revert Draft
                      </button>
                    )}
                    <button
                      onClick={handleGlobalSave}
                      disabled={!hasUnsavedChanges || isSaving}
                      className={`font-extrabold text-[10px] py-1.5 px-4 rounded-lg flex items-center gap-1.5 uppercase tracking-wider transition-all duration-300 shadow-sm border ${
                        isSaving
                          ? 'bg-slate-700 text-slate-300 border-slate-700 cursor-wait'
                          : hasUnsavedChanges
                          ? 'bg-[#05164e] hover:bg-[#092275] text-white border-[#05164e] cursor-pointer ring-4 ring-blue-400/40 animate-pulse shadow-md shadow-blue-900/30 font-black'
                          : 'bg-slate-800 text-slate-400 border-slate-700 cursor-not-allowed select-none'
                      }`}
                    >
                      {isSaving ? (
                        <RefreshCw className="h-3.5 w-3.5 animate-spin text-slate-300" />
                      ) : !hasUnsavedChanges ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      <span>{isSaving ? 'Saving...' : !hasUnsavedChanges ? 'All Saved & Live' : 'Save Changes'}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 bg-slate-100 p-5 rounded-2xl border border-slate-250">
                  
                  {/* 1. Left controls column: Section stacking */}
                  <div className="lg:col-span-1 space-y-4">
                    <div className="bg-white border rounded-xl p-4 shadow-xs space-y-4">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <div>
                          <h4 className="font-black text-slate-700 uppercase tracking-wide text-xs">Page Sections</h4>
                          {currentlyEditingPage?.isHomepage && (
                            <span className="text-[8.5px] font-bold text-[#b58d59] block mt-0.5">
                              Live Homepage ({currentlyEditingPage.sections.length} Sections)
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => {
                            if (hasUnsavedChanges && !confirm("You have unsaved adjustments! Exit anyway and discard modifications?")) {
                              return;
                            }
                            setSelectedBuilderPageId(null);
                            setSelectedBuilderSectionId(null);
                            setHasUnsavedChanges(false);
                          }}
                          className="text-[10px] text-slate-400 font-semibold hover:text-slate-600"
                        >
                          ← Exit
                        </button>
                      </div>

                      {currentlyEditingPage?.isHomepage && (
                        <button
                          type="button"
                          onClick={() => {
                            const defaultHome = DEFAULT_PAGES.find(p => p.isHomepage);
                            if (defaultHome) {
                              const updated = localPages.map(p => p.id === currentlyEditingPage.id ? {
                                ...p,
                                title: 'Home Page',
                                sections: JSON.parse(JSON.stringify(defaultHome.sections))
                              } : p);
                              setLocalPages(updated);
                              onUpdateCustomPages(updated);
                              setHasUnsavedChanges(true);
                              if (onDirtyChange) onDirtyChange(true);
                            }
                          }}
                          className="w-full text-center py-1.5 px-3 bg-amber-50 hover:bg-amber-100 text-amber-800 text-[10px] font-bold rounded-lg border border-amber-200 flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs transition"
                          title="Ensure sections match the 11 live homepage sections"
                        >
                          <RefreshCw className="h-3 w-3 text-amber-600" />
                          Sync 11 Live Sections
                        </button>
                      )}

                    {/* Section stacking list */}
                    <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1 scrollbar-thin">
                      {currentlyEditingPage?.sections.map((sec, idx) => (
                        <div 
                          key={sec.id}
                          onClick={() => setSelectedBuilderSectionId(sec.id)}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('text/plain', idx.toString());
                            e.dataTransfer.effectAllowed = 'move';
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            const dragIdxStr = e.dataTransfer.getData('text/plain');
                            if (dragIdxStr !== '') {
                              const dragIdx = parseInt(dragIdxStr, 10);
                              handleMoveSectionTo(dragIdx, idx);
                            }
                          }}
                          className={`p-2 rounded-xl border text-xs flex justify-between items-center transition-all cursor-grab active:cursor-grabbing ${
                            selectedBuilderSectionId === sec.id 
                              ? 'border-indigo-600 bg-indigo-50/30 text-slate-900 shadow-sm' 
                              : 'bg-slate-50 border-slate-200/70 hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 truncate pr-1">
                            <GripVertical className="h-3 w-3 text-slate-400 shrink-0 cursor-grab" />
                            <div className="shrink-0 p-1 bg-white border border-slate-200 rounded-lg shadow-2xs">
                              {getSectionIcon(sec.type)}
                            </div>
                            <div className="truncate text-left font-bold text-slate-800">
                              <span className="text-[8px] text-slate-400 block font-mono uppercase leading-none mb-0.5">Sec {idx + 1}</span>
                              <span className="truncate block leading-tight">{getSectionLabel(sec.type)}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              disabled={idx === 0}
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleMoveSection(idx, 'up'); }}
                              className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-755 cursor-pointer disabled:opacity-30"
                            >
                              <MoveUp className="h-3 w-3" />
                            </button>
                            <button
                              disabled={idx === (currentlyEditingPage.sections.length - 1)}
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleMoveSection(idx, 'down'); }}
                              className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-755 cursor-pointer disabled:opacity-30"
                            >
                              <MoveDown className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleRemoveSectionFromPage(sec.id); }}
                              className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {(!currentlyEditingPage?.sections || currentlyEditingPage.sections.length === 0) && (
                        <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl bg-slate-50">
                          <p className="text-[10px] text-slate-400">No layout modules created yet.</p>
                        </div>
                      )}
                    </div>

                    {/* Add Section toolbar dropdown */}
                    <div className="border-t border-slate-100 pt-4 space-y-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wide mb-1.5">Add Layout Module</label>
                        <div className="relative">
                          <input 
                            type="text"
                            placeholder="Search layout modules..."
                            value={moduleSearchQuery}
                            onChange={(e) => setModuleSearchQuery(e.target.value)}
                            className="w-full text-[11px] p-1.5 pb-2 pl-7 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-650 font-medium"
                          />
                          <Search className="absolute left-2.5 top-2.5 h-3 w-3 text-slate-400" />
                          {moduleSearchQuery && (
                            <button 
                              type="button"
                              onClick={() => setModuleSearchQuery('')}
                              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-605"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="max-h-[260px] overflow-y-auto pr-1 space-y-1.5 scrollbar-thin">
                        {AVAILABLE_SECTION_TEMPLATES.filter(item => 
                          item.label.toLowerCase().includes(moduleSearchQuery.toLowerCase()) ||
                          item.desc.toLowerCase().includes(moduleSearchQuery.toLowerCase()) ||
                          item.type.toLowerCase().includes(moduleSearchQuery.toLowerCase())
                        ).map(item => (
                          <button
                            key={item.type}
                            type="button"
                            onClick={() => handleAddSectionToPage(item.type as any)}
                            className="w-full text-left p-1.5 border border-slate-200 bg-slate-50 hover:bg-indigo-50/40 hover:border-indigo-250 hover:shadow-2xs rounded-xl cursor-pointer flex items-start gap-2.5 transition-all group"
                          >
                            <div className="shrink-0 p-1 rounded-lg bg-white border border-slate-200 group-hover:border-indigo-200 transition-colors shadow-2xs">
                              {getSectionIcon(item.type)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-extrabold text-slate-800 group-hover:text-indigo-650 transition-colors uppercase tracking-tight">{item.label}</span>
                                <Plus className="h-3.5 w-3.5 text-slate-400 group-hover:text-indigo-600 shrink-0" />
                              </div>
                              <p className="text-[9px] text-slate-450 leading-tight mt-0.5 line-clamp-1">{item.desc}</p>
                            </div>
                          </button>
                        ))}
                        {AVAILABLE_SECTION_TEMPLATES.filter(item => 
                          item.label.toLowerCase().includes(moduleSearchQuery.toLowerCase()) ||
                          item.desc.toLowerCase().includes(moduleSearchQuery.toLowerCase()) ||
                          item.type.toLowerCase().includes(moduleSearchQuery.toLowerCase())
                        ).length === 0 && (
                          <p className="text-[10px] text-slate-400 text-center py-4">No matching modules found.</p>
                        )}
                      </div>
                    </div>

                  </div>
                </div>

                {/* 2. Middle Visual Template Previewer (Interactive Sandbox canvas!) */}
                <div className="lg:col-span-2">
                  <div className="bg-white border rounded-xl shadow-md min-h-[60vh] overflow-hidden">
                    
                    {/* Simulator browser Header Mockup */}
                    <div className="bg-slate-100 border-b border-slate-200 p-3 px-4 flex justify-between items-center text-[10px] text-slate-400 font-bold tracking-wider">
                      <div className="flex gap-1.5 items-center">
                        <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                      </div>
                      <div className="bg-white border rounded py-1 px-8 text-center text-slate-500 w-64 truncate">
                        atelier-studio.com/pages/{currentlyEditingPage?.slug}
                      </div>
                      <Globe className="h-3.5 w-3.5" />
                    </div>

                    {/* Rendering the Page builder canvas content directly */}
                    <div className="p-4 space-y-6">
                      
                      {currentlyEditingPage?.sections.length === 0 ? (
                        <div className="text-center py-24 text-slate-400">
                          <p>Empty page template. Add section blocks on the left menu.</p>
                        </div>
                      ) : (
                        currentlyEditingPage?.sections.map((sec, sIdx) => {
                          const sStyle = {
                            backgroundColor: sec.settings.backgroundColor || '#FFFFFF',
                            color: sec.settings.textColor || '#64748B'
                          };
                          const isFocused = selectedBuilderSectionId === sec.id;

                          const customStyles = `
                            #sec-${sec.id} {
                              ${sec.settings.paddingTop !== undefined ? `padding-top: ${sec.settings.paddingTop}px !important;` : ''}
                              ${sec.settings.paddingBottom !== undefined ? `padding-bottom: ${sec.settings.paddingBottom}px !important;` : ''}
                              ${sec.settings.paddingSide !== undefined ? `padding-left: ${sec.settings.paddingSide}px !important; padding-right: ${sec.settings.paddingSide}px !important;` : ''}
                              ${sec.settings.alignment ? `text-align: ${sec.settings.alignment} !important;` : ''}
                            }
                            #sec-${sec.id} h1, #sec-${sec.id} h2, #sec-${sec.id} h3, #sec-${sec.id} h4, #sec-${sec.id} .section-title {
                              ${sec.settings.titleFontSize ? `font-size: ${sec.settings.titleFontSize}px !important;` : ''}
                              ${sec.settings.headingColor ? `color: ${sec.settings.headingColor} !important;` : ''}
                              ${sec.settings.alignment ? `text-align: ${sec.settings.alignment} !important;` : ''}
                            }
                            #sec-${sec.id} p, #sec-${sec.id} .section-desc, #sec-${sec.id} li {
                              ${sec.settings.bodyFontSize ? `font-size: ${sec.settings.bodyFontSize}px !important;` : ''}
                              ${sec.settings.textColor ? `color: ${sec.settings.textColor} !important;` : ''}
                              ${sec.settings.alignment ? `text-align: ${sec.settings.alignment} !important;` : ''}
                            }
                            #sec-${sec.id} button, #sec-${sec.id} .section-btn {
                              ${sec.settings.buttonBgColor ? `background-color: ${sec.settings.buttonBgColor} !important;` : ''}
                              ${sec.settings.buttonTextColor ? `color: ${sec.settings.buttonTextColor} !important;` : ''}
                            }
                            #sec-${sec.id} button {
                              ${sec.settings.buttonRoundness === 'rounded-none' ? 'border-radius: 0px !important;' : ''}
                              ${sec.settings.buttonRoundness === 'rounded' ? 'border-radius: 4px !important;' : ''}
                              ${sec.settings.buttonRoundness === 'rounded-lg' ? 'border-radius: 8px !important;' : ''}
                              ${sec.settings.buttonRoundness === 'rounded-xl' ? 'border-radius: 12px !important;' : ''}
                              ${sec.settings.buttonRoundness === 'rounded-full' ? 'border-radius: 9999px !important;' : ''}
                            }
                          `;

                          return (
                            <div 
                              id={`sec-${sec.id}`}
                              key={sec.id}
                              onClick={() => setSelectedBuilderSectionId(sec.id)}
                              draggable
                              onDragStart={(e) => {
                                e.dataTransfer.setData('text/plain', sIdx.toString());
                                e.dataTransfer.effectAllowed = 'move';
                              }}
                              onDragOver={(e) => {
                                e.preventDefault();
                              }}
                              onDrop={(e) => {
                                e.preventDefault();
                                const dragIdxStr = e.dataTransfer.getData('text/plain');
                                if (dragIdxStr !== '') {
                                  const dragIdx = parseInt(dragIdxStr, 10);
                                  handleMoveSectionTo(dragIdx, sIdx);
                                }
                              }}
                              className={`relative group p-6 rounded-2xl border transition-all cursor-grab active:cursor-grabbing ${
                                isFocused 
                                  ? 'ring-2 ring-indigo-600 border-indigo-600 bg-white shadow-md scale-[1.01]' 
                                  : 'border-slate-200/55 hover:border-slate-400 bg-slate-50/20 hover:bg-white shadow-2xs'
                              }`}
                              style={sStyle}
                            >
                              <style dangerouslySetInnerHTML={{ __html: customStyles }} />
                              {/* Floating action tools overlay */}
                              <div className="absolute right-3 top-2.5 z-30 opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity bg-slate-900/90 backdrop-blur-md p-1 px-1.5 rounded-lg shadow-lg border border-slate-700">
                                <button
                                  disabled={sIdx === 0}
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); handleMoveSection(sIdx, 'up'); }}
                                  className="p-1 hover:bg-slate-800 rounded-md text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                                  title="Move Section Up"
                                >
                                  <MoveUp className="h-3 w-3" />
                                </button>
                                <button
                                  disabled={sIdx === (currentlyEditingPage.sections.length - 1)}
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); handleMoveSection(sIdx, 'down'); }}
                                  className="p-1 hover:bg-slate-800 rounded-md text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                                  title="Move Section Down"
                                >
                                  <MoveDown className="h-3 w-3" />
                                </button>
                                <div className="w-px h-3 bg-slate-700 mx-0.5" />
                                <button
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); handleRemoveSectionFromPage(sec.id); }}
                                  className="p-1 hover:bg-red-950 rounded-md text-slate-400 hover:text-red-500 cursor-pointer"
                                  title="Remove Section"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>

                              {/* Overlay tag indicator */}
                              <span className="absolute top-2.5 left-3 bg-slate-900 text-white text-[8px] font-black tracking-widest uppercase py-0.5 px-1.5 rounded-md pointer-events-none opacity-80">
                                {getSectionLabel(sec.type)} {isFocused ? '• EDITING' : ''}
                              </span>

                              {/* Different visual layouts */}
                              <div className="pt-3">
                                
                                {/* 0A. HERO BANNER (LIVE JADE TAILOR) */}
                                {sec.type === 'Hero banner' && (
                                  <div className="relative rounded-xl overflow-hidden py-8 px-4 text-center bg-[#111111] text-white">
                                    {sec.settings.imageUrl && (
                                      <div 
                                        className="absolute inset-0 bg-cover bg-center opacity-30" 
                                        style={{ backgroundImage: `url(${sec.settings.imageUrl})` }}
                                      />
                                    )}
                                    <div className="relative z-10 space-y-2 max-w-md mx-auto">
                                      <span className="text-[7.5px] uppercase tracking-[0.25em] text-[#b58d59] font-bold block">
                                        {sec.settings.subtitle || 'JADE TAILOR • PERSONAL STYLIST'}
                                      </span>
                                      <h3 className="font-serif text-lg font-normal text-white">
                                        {sec.settings.title || 'Elevate Your Style'}
                                      </h3>
                                      <p className="text-[9px] text-white/80 line-clamp-2 font-light">
                                        {sec.settings.description || 'Bespoke silhouettes, signature color palettes, and effortless everyday elegance.'}
                                      </p>
                                      {sec.settings.buttonText && (
                                        <span className="inline-block mt-2 px-3 py-1 bg-[#b58d59] text-white text-[8px] font-bold uppercase tracking-wider rounded">
                                          {sec.settings.buttonText}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {/* 0B. ABOUT JADE TAILOR */}
                                {sec.type === 'About Jade Tailor' && (
                                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center p-3 text-left">
                                    <div className="md:col-span-7 space-y-1.5">
                                      <span className="text-[7.5px] uppercase tracking-[0.2em] font-bold text-slate-400 block">
                                        {sec.settings.badge || 'ABOUT JADE TAILOR'}
                                      </span>
                                      <h4 className="font-serif text-sm font-normal text-[#1a1a1a]">
                                        {sec.settings.title || 'Find Your Style'} <span className="italic text-[#b58d59]">{sec.settings.italicTitle || 'With Me'}</span>
                                      </h4>
                                      <p className="text-[8.5px] text-slate-500 leading-relaxed line-clamp-2">
                                        {sec.settings.description}
                                      </p>
                                      <div className="flex flex-wrap gap-2 pt-1">
                                        {(sec.settings.stats || ['7+ years of work', '150+ consultations', '90+ clients']).map((st: string, idx: number) => (
                                          <span key={idx} className="text-[7.5px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-medium flex items-center gap-1">
                                            <Check className="h-2 w-2 text-[#b58d59]" /> {st}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                    <div className="md:col-span-5 flex justify-center gap-2">
                                      <div className="w-16 h-20 rounded bg-slate-200 overflow-hidden shadow">
                                        <img src={sec.settings.imageUrl || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80'} alt="" className="w-full h-full object-cover" />
                                      </div>
                                      <div className="w-14 h-18 rounded bg-slate-200 overflow-hidden shadow mt-3">
                                        <img src={sec.settings.image2Url || sec.settings.imageUrl2 || 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80'} alt="" className="w-full h-full object-cover" />
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {/* 0C. MY SERVICES */}
                                {sec.type === 'My Services' && (
                                  <div className="p-3 text-center space-y-2 bg-[#f9f7f4] rounded-xl border border-[#ece7de]">
                                    <span className="text-[7.5px] uppercase tracking-[0.2em] font-bold text-slate-400 block">
                                      {sec.settings.badge || 'WHAT I DO'}
                                    </span>
                                    <h4 className="font-serif text-sm font-normal text-[#1a1a1a]">
                                      {sec.settings.title || 'My'} <span className="italic text-[#b58d59]">{sec.settings.italicTitle || 'Services'}</span>
                                    </h4>
                                    <div className="bg-white rounded-lg p-2.5 flex items-center gap-3 max-w-sm mx-auto shadow-xs text-left">
                                      <div className="w-16 h-16 rounded overflow-hidden bg-slate-100 shrink-0">
                                        <img src={sec.settings.imageUrl || 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=400&q=80'} alt="" className="w-full h-full object-cover" />
                                      </div>
                                      <div className="min-w-0 flex-1">
                                        <h5 className="font-serif text-xs font-semibold text-slate-800">{sec.settings.cardTitle || 'Individual Consultation'}</h5>
                                        <p className="text-[8px] text-slate-500 line-clamp-2 mt-0.5">{sec.settings.cardDescription}</p>
                                        <span className="inline-block mt-1 text-[7px] font-bold text-[#b58d59] uppercase tracking-wider">{sec.settings.cardButtonText || 'LEARN MORE'} →</span>
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {/* 0D. SERVICE PILLARS */}
                                {sec.type === 'Service Pillars' && (
                                  <div className="p-3 bg-[#f9f7f4] rounded-xl border border-[#ece7de]">
                                    <div className="grid grid-cols-3 gap-2 text-left">
                                      {(sec.settings.pillars || [
                                        { num: '01', title: 'Wardrobe Styling', desc: 'Personalized closet audit & aesthetic mapping.' },
                                        { num: '02', title: 'Closet Cleanse', desc: 'Purge & reorganize existing capsule items.' },
                                        { num: '03', title: 'Shopping Tour', desc: 'Pre-pulled boutique curated VIP sessions.' }
                                      ]).map((pil: any, idx: number) => (
                                        <div key={idx} className="bg-white p-2 rounded-lg border border-slate-200/60 shadow-2xs">
                                          <span className="font-serif text-sm font-light text-[#b58d59] block">{pil.num || `0${idx + 1}`}</span>
                                          <h5 className="font-serif text-[10px] font-bold text-slate-800 mt-0.5 truncate">{pil.title}</h5>
                                          <p className="text-[7.5px] text-slate-500 line-clamp-2 mt-0.5">{pil.desc}</p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 0E. STYLING PACKAGES */}
                                {sec.type === 'Styling Packages' && (
                                  <div className="p-3 text-center space-y-2">
                                    <span className="text-[7.5px] uppercase tracking-[0.2em] font-bold text-slate-400 block">
                                      {sec.settings.badge || 'PRICING PLAN'}
                                    </span>
                                    <h4 className="font-serif text-sm font-normal text-[#1a1a1a]">
                                      {sec.settings.title || 'Styling'} <span className="italic text-[#b58d59]">{sec.settings.italicTitle || 'Packages'}</span>
                                    </h4>
                                    <div className="grid grid-cols-3 gap-2 pt-1 text-left">
                                      {(sec.settings.packages || [
                                        { title: 'In-Home Styling', price: '$300', isFeatured: false, btnText: 'WORK WITH ME' },
                                        { title: 'Half Day Shopping', price: '$450', isFeatured: true, btnText: 'WORK WITH ME' },
                                        { title: 'Full Day Overhaul', price: '$600', isFeatured: false, btnText: 'WORK WITH ME' }
                                      ]).map((pkg: any, idx: number) => (
                                        <div key={idx} className={`p-2 rounded-lg border text-center ${pkg.isFeatured ? 'border-[#b58d59] bg-[#b58d59]/5' : 'border-slate-200 bg-white'}`}>
                                          <h5 className="font-serif text-[10px] font-bold text-slate-800 truncate">{pkg.title}</h5>
                                          <span className="font-serif text-xs font-semibold text-[#b58d59] block mt-0.5">{pkg.price}</span>
                                          <span className="inline-block mt-1 text-[7px] px-1.5 py-0.5 bg-slate-900 text-white rounded font-bold uppercase">{pkg.btnText || 'WORK WITH ME'}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 0F. CLIENT REVIEWS */}
                                {sec.type === 'Client Reviews' && (
                                  <div className="p-3 bg-[#fbf9f6] rounded-xl border border-[#ece7de] text-center space-y-2">
                                    <span className="text-[7.5px] uppercase tracking-[0.2em] font-bold text-slate-400 block">
                                      {sec.settings.badge || 'CLIENTS REVIEWS'}
                                    </span>
                                    <h4 className="font-serif text-sm font-normal text-[#1a1a1a]">
                                      {sec.settings.title || 'What Clients Say'} <span className="italic text-[#b58d59]">{sec.settings.italicTitle || 'About Me'}</span>
                                    </h4>
                                    <div className="bg-white p-3 rounded-lg border border-[#eee9df] max-w-sm mx-auto shadow-xs text-left flex gap-3 items-center">
                                      <div className="w-12 h-14 rounded overflow-hidden bg-slate-100 shrink-0">
                                        <img src={sec.settings.imageUrl || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=400&q=80'} alt="" className="w-full h-full object-cover" />
                                      </div>
                                      <div className="min-w-0 flex-1">
                                        <p className="font-serif text-[9.5px] text-slate-700 italic line-clamp-2">"{sec.settings.quote || 'Highly recommend, thank you again!'}"</p>
                                        <div className="flex items-center gap-1.5 mt-1.5">
                                          <span className="text-[8px] font-bold text-slate-800">{sec.settings.author || 'Emily Brown'}</span>
                                          <span className="text-[7.5px] text-slate-400">• {sec.settings.role || 'Customer Review'}</span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {/* 0G. MY PORTFOLIO */}
                                {sec.type === 'My Portfolio' && (
                                  <div className="p-3 text-center space-y-2">
                                    <span className="text-[7.5px] uppercase tracking-[0.2em] font-bold text-slate-400 block">
                                      {sec.settings.badge || 'MY PORTFOLIO'}
                                    </span>
                                    <h4 className="font-serif text-sm font-normal text-[#1a1a1a]">
                                      {sec.settings.title || 'Find Your Ideal Style and Look?'}
                                    </h4>
                                    <div className="grid grid-cols-6 gap-1 pt-1">
                                      {(sec.settings.items || [
                                        { image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=300&q=80' },
                                        { image: 'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=300&q=80' },
                                        { image: 'https://images.unsplash.com/photo-1516762689617-e1cffcef479d?auto=format&fit=crop&w=300&q=80' },
                                        { image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=300&q=80' },
                                        { image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=300&q=80' },
                                        { image: 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=300&q=80' }
                                      ]).map((it: any, idx: number) => (
                                        <div key={idx} className="aspect-[3/4] rounded bg-slate-100 overflow-hidden shadow-2xs">
                                          <img src={it.image} alt="" className="w-full h-full object-cover" />
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 0H. NEWS & BLOG */}
                                {sec.type === 'News & Blog' && (
                                  <div className="p-3 bg-[#0F0F10] text-white rounded-xl text-center space-y-2">
                                    <span className="text-[7.5px] uppercase tracking-[0.2em] font-bold text-slate-400 block">
                                      {sec.settings.badge || 'LATEST NEWS'}
                                    </span>
                                    <h4 className="font-serif text-sm font-normal text-white">
                                      {sec.settings.title || 'News'} <span className="italic text-[#caa26c]">{sec.settings.italicTitle || '& Blog'}</span>
                                    </h4>
                                    <div className="grid grid-cols-2 gap-2 pt-1 text-left">
                                      {(blogs.filter(b => b.status === 'Active').length > 0
                                        ? blogs.filter(b => b.status === 'Active').slice(0, 2)
                                        : [
                                            { id: 'b1', category: 'FASHION STYLE', title: 'How To Elevate Your Whimsical Wardrobe' },
                                            { id: 'b2', category: 'BUSINESS STYLE', title: "Women's Business Formal Attire" }
                                          ]
                                      ).map((b: any, idx: number) => (
                                        <div key={b.id || idx} className="bg-[#18181a] p-2 rounded border border-white/10 space-y-1">
                                          <span className="text-[7px] text-[#caa26c] font-bold uppercase tracking-wider">{b.category || 'STYLE'}</span>
                                          <h5 className="font-serif text-[9px] text-white truncate">{b.title}</h5>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 0I. MAKE AN APPOINTMENT */}
                                {sec.type === 'Make An Appointment' && (
                                  <div className="p-4 bg-[#111111] text-white rounded-xl grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                                    <div className="space-y-1 text-left">
                                      <p className="font-serif italic text-xs text-white/90 line-clamp-2">
                                        {sec.settings.promptText || 'To submit an enquiry or arrange an appointment please call me.'}
                                      </p>
                                      <div className="flex items-center gap-2 pt-1">
                                        <div className="w-6 h-6 rounded-full bg-[#b58d59] flex items-center justify-center text-white shrink-0">
                                          <Phone className="h-3 w-3" />
                                        </div>
                                        <span className="font-serif text-xs text-white font-medium">{sec.settings.phone || '800 123 4444'}</span>
                                      </div>
                                    </div>
                                    <div className="bg-white text-slate-900 p-2.5 rounded-lg shadow-sm space-y-1.5 text-center">
                                      <h5 className="font-serif text-[10px] font-bold text-slate-800">{sec.settings.formTitle || 'Make An Appointment'}</h5>
                                      <div className="grid grid-cols-2 gap-1 text-[8px]">
                                        <div className="bg-slate-100 p-1 rounded text-slate-400 text-left">Name</div>
                                        <div className="bg-slate-100 p-1 rounded text-slate-400 text-left">Phone</div>
                                      </div>
                                      <span className="block w-full py-1 bg-[#b58d59] text-white text-[7.5px] font-bold uppercase rounded tracking-wider">
                                        {sec.settings.buttonText || 'MAKE APPOINTMENT'}
                                      </span>
                                    </div>
                                  </div>
                                )}

                                {/* 0J. BRAND LOGOS */}
                                {sec.type === 'Brand Logos' && (
                                  <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                                    <div className="flex flex-wrap items-center justify-around gap-2 text-[8px] font-serif tracking-wider text-slate-500 uppercase font-bold opacity-80">
                                      {(sec.settings.logos || ["CHIPPY'S", "FASTLANE", "SWEETY.", "MIGHTY FURNITURES", "CARA INDOORS", "GOLDEN NET 109", "avant garde"]).map((logo: string, idx: number) => (
                                        <span key={idx} className="hover:text-slate-900 transition-colors">{logo}</span>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 1. IMAGE BANNER */}
                                {sec.type === 'Image banner' && (
                                  <div className="text-center space-y-3 py-4">
                                    <div className="relative h-28 w-full rounded-xl bg-slate-100 overflow-hidden border">
                                      <img 
                                        src={sec.settings.imageUrl || '/placeholder.png'} 
                                        className="h-full w-full object-cover" 
                                        alt="" 
                                        referrerPolicy="no-referrer"
                                      />
                                      <div className="absolute inset-0 bg-black/40" />
                                    </div>
                                    <h3 className="text-sm font-black uppercase" style={{ color: sec.settings.headingColor || '#1E293B' }}>
                                      {sec.settings.title || 'Exclusive Capsule Drop'}
                                    </h3>
                                    <p className="text-[10px] leading-relaxed max-w-sm mx-auto text-slate-500">{sec.settings.description || 'Banner details...'}</p>
                                    {sec.settings.buttonText && (
                                      <button type="button" className="bg-slate-900 text-white font-extrabold text-[8px] py-1 px-3.5 rounded-md uppercase tracking-wider">
                                        {sec.settings.buttonText}
                                      </button>
                                    )}
                                  </div>
                                )}

                                {/* 2. IMAGE WITH TEXT */}
                                {sec.type === 'Image with text' && (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center py-4 text-left">
                                    <div className="h-28 w-full rounded-xl bg-slate-50 border overflow-hidden relative shadow-inner">
                                      <img 
                                        src={sec.settings.imageUrl || '/placeholder.png'} 
                                        className="h-full w-full object-cover" 
                                        alt="" 
                                        referrerPolicy="no-referrer"
                                      />
                                    </div>
                                    <div className="space-y-1.5">
                                      <h4 className="font-extrabold text-xs" style={{ color: sec.settings.headingColor || '#1E293B' }}>
                                        {sec.settings.title || 'Curate Your Premium Package'}
                                      </h4>
                                      <p className="text-[9.5px] text-slate-500 leading-snug line-clamp-3">{sec.settings.description}</p>
                                      {sec.settings.buttonText && (
                                        <span className="inline-block bg-slate-950 text-white font-black text-[8px] py-1 px-3 rounded-lg uppercase tracking-wide">
                                          {sec.settings.buttonText}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {/* 3. TEXT COLUMN WITH IMAGE */}
                                {sec.type === 'Text column with image' && (
                                  <div className="space-y-3 py-4 text-center">
                                    <h4 className="font-extrabold text-xs uppercase tracking-tight" style={{ color: sec.settings.headingColor || '#1E293B' }}>
                                      {sec.settings.title || 'Our Laboratory Certified Foundations'}
                                    </h4>
                                    <p className="text-[9.5px] text-slate-450 max-w-md mx-auto leading-snug">{sec.settings.description}</p>
                                    <div className="grid grid-cols-3 gap-2 pt-2">
                                      {[
                                        { label: 'Global Testing', badge: 'LAB VERIFIED', img: '/placeholder.png' },
                                        { label: 'Aroma Boost', badge: '100% FREE', img: '/placeholder.png' },
                                        { label: 'Vacuum Sealed', badge: 'FRESH LOCK', img: '/placeholder.png' }
                                      ].map((col, cIdx) => (
                                        <div key={cIdx} className="bg-slate-50 border border-slate-200/60 rounded-xl p-2 text-center text-[9px] hover:shadow-2xs transition-shadow">
                                          <div className="h-10 bg-slate-200 min-w-full rounded-md mb-1 bg-cover bg-center overflow-hidden">
                                            <img src={col.img} className="h-full w-full object-cover" alt="" referrerPolicy="no-referrer" />
                                          </div>
                                          <span className="font-extrabold text-slate-800 leading-tight block truncate text-[8.5px]">{col.label}</span>
                                          <span className="text-[7px] text-indigo-700 bg-indigo-50 border border-indigo-100 rounded px-1 inline-block mt-0.5 tracking-wider font-extrabold font-mono uppercase">{col.badge}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 4. VIDEO BANNER */}
                                {sec.type === 'Video banner' && (
                                  <div className="text-center space-y-2 py-3">
                                    <div className="relative h-28 w-full rounded-xl bg-slate-900 flex flex-col items-center justify-center border text-white font-mono text-[9px] uppercase tracking-widest gap-1 p-4 shadow-inner">
                                      <PlaySquare className="h-6 w-6 text-indigo-400 animate-pulse" />
                                      <span className="text-white font-extrabold">Active YouTube Video Simulated</span>
                                      {sec.settings.videoUrl ? (
                                        <span className="text-slate-400 font-normal text-[8px] max-w-xs truncate">Source: Youtube (ID: {sec.settings.videoUrl})</span>
                                      ) : (
                                        <span className="text-slate-500 font-normal text-[8px]">Using standard laboratory playlist loop template</span>
                                      )}
                                    </div>
                                    <p className="font-extrabold text-xs text-slate-700" style={{ color: sec.settings.headingColor || '#1E293B' }}>
                                      {sec.settings.title || 'Laboratory Showcase Highlights'}
                                    </p>
                                  </div>
                                )}

                                {/* 5. RICH TEXT */}
                                {sec.type === 'Rich text' && (
                                  <div className="text-center space-y-2 py-4">
                                    <h3 className="text-sm font-black uppercase" style={{ color: sec.settings.headingColor || '#1E293B' }}>
                                      {sec.settings.title || 'Editorial Showcase'}
                                    </h3>
                                    <p className="text-[10px] leading-relaxed max-w-sm mx-auto text-slate-500 font-medium">{sec.settings.description || 'Craft premium experiences under your own terms.'}</p>
                                  </div>
                                )}

                                {/* 6. MARQUEE TEXT */}
                                {sec.type === 'Marquee text' && (() => {
                                  const rawText = sec.settings.title || 'DELIVERY // CANCEL ANYTIME // LOYALTY SCHEME // NEVER RUN OUT // DELIVERED ON YOUR SCHEDULE // SAVE VS. SHOP PRICES // DISCREET DELIVERY';
                                  const items = rawText.includes('//') 
                                    ? rawText.split('//').map(item => item.trim()).filter(Boolean)
                                    : rawText.includes('•')
                                    ? rawText.split('•').map(item => item.trim()).filter(Boolean)
                                    : [rawText];
                                  return (
                                    <div 
                                      className="overflow-hidden p-2.5 rounded-lg border border-amber-500/10 text-center relative shadow-xs"
                                      style={{ backgroundColor: sec.settings.backgroundColor || '#E8BE74' }}
                                    >
                                      <p 
                                        className="font-bold text-[9px] uppercase tracking-wider font-sans truncate flex items-center justify-center gap-1.5"
                                        style={{ color: sec.settings.textColor || '#1A1C1D' }}
                                      >
                                        {items.map((item, index) => (
                                          <span key={index} className="flex items-center gap-1.5 shrink-0">
                                            <span>{item}</span>
                                            {index < items.length - 1 && <span className="opacity-75">•</span>}
                                          </span>
                                        ))}
                                      </p>
                                    </div>
                                  );
                                })()}

                                {/* 7. MARQUEE IMAGES */}
                                {sec.type === 'Marquee images' && (
                                  <div className="space-y-2 py-3 text-center">
                                    <p className="text-[9.5px] font-black tracking-widest uppercase text-slate-400">
                                      🎬 {sec.settings.title || 'Fresh Stock Dispatch Reel'} 🎬
                                    </p>
                                    <div className="flex gap-2 overflow-x-auto py-2 justify-center">
                                      {localProducts.slice(0, Math.min(sec.settings.itemsCount || 5, 5)).map(prod => (
                                        <div key={prod.id} className="w-14 shrink-0 bg-white border border-slate-200/70 p-1.5 rounded-lg text-[8px] text-center shadow-3xs flex flex-col justify-between">
                                          <img src={prod.image} className="h-8 w-8 object-cover mx-auto rounded-md shadow-inner" alt="" referrerPolicy="no-referrer" />
                                          <p className="truncate font-extrabold text-slate-700 mt-1">{prod.title.split(' ')[0]}</p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 8. LOGO LIST */}
                                {sec.type === 'Logo list' && (
                                  <div className="py-4 text-center space-y-3">
                                    <p className="text-[9px] font-bold uppercase tracking-widest text-[#94A3B8]" style={{ color: sec.settings.headingColor || '#94A3B8' }}>
                                      {sec.settings.title || 'OFFICIAL LAB PARTNER REGISTER'}
                                    </p>
                                    <div className="flex gap-2 justify-center flex-wrap">
                                      {['77', 'clew', 'cuba', 'maggie', 'nordic spirit', 'xqs', 'zyn', 'pablo', 'killa', 'fumi', 'velo', 'white fox', 'snu'].map(logo => (
                                        <span key={logo} className="border border-slate-200 bg-white text-slate-700 font-extrabold text-[8.5px] py-1 px-2.5 rounded-lg shadow-3xs flex items-center gap-1 leading-none">
                                          <span className="text-indigo-600">●</span>
                                          <span>{logo}</span>
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 9. COLLECTION LIST */}
                                {sec.type === 'Collection list' && (() => {
                                  const filteredLocal = sec.settings.selectedCollectionIds && sec.settings.selectedCollectionIds.length > 0
                                    ? localCollections.filter(c => sec.settings.selectedCollectionIds!.includes(c.id))
                                    : localCollections.slice(0, Math.min(sec.settings.itemsCount || 4, 4));

                                  return (
                                    <div className="py-4 space-y-3">
                                      <div className="text-center font-black uppercase text-[10px] text-slate-700 border-b pb-1">
                                        {sec.settings.title || 'Explore Brand Collections'}
                                      </div>
                                      {filteredLocal.length === 0 ? (
                                        <div className="text-center py-4 text-[10px] text-slate-400 border border-dashed rounded-xl bg-slate-50">
                                          No collections selected. Use layout editor to choose.
                                        </div>
                                      ) : (
                                        <div className="grid grid-cols-4 gap-2">
                                          {filteredLocal.map(c => (
                                            <div key={c.id} className="bg-white border text-center p-2 rounded-xl shadow-3xs overflow-hidden">
                                              <div className="h-10 bg-slate-50 rounded-lg flex items-center justify-center text-sm mb-1 overflow-hidden relative border border-slate-100">
                                                {c.image ? (
                                                  <img 
                                                    src={c.image} 
                                                    className="h-full w-full object-cover" 
                                                    alt={c.title} 
                                                    referrerPolicy="no-referrer"
                                                  />
                                                ) : (
                                                  <span>🥫</span>
                                                )}
                                              </div>
                                              <h5 className="text-[8.5px] font-black uppercase text-slate-800 truncate leading-none">{c.title}</h5>
                                              <span className="text-[7px] font-bold text-indigo-600 tracking-wider block mt-1 uppercase leading-none font-mono">{c.productIds.length} FLAVORS</span>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })()}

                                {/* 10. FEATURED COLLECTION (Fully interactive template preview grid) */}
                                {sec.type === 'Featured collection' && (() => {
                                  const selectedColl = localCollections.find(c => c.id === sec.settings.selectedCollectionId);
                                  const displayedProducts = localProducts
                                    .filter(p => !sec.settings.selectedCollectionId || selectedColl?.productIds.includes(p.id))
                                    .slice(0, Math.min(sec.settings.itemsCount || 3, 3));

                                  return (
                                    <div className="py-4 space-y-3 text-center">
                                      <div className="flex justify-between items-end border-b border-slate-100 pb-1">
                                        <div className="text-left">
                                          <span className="text-[7.5px] font-bold uppercase text-slate-400">Live Storefront Grid Demonstration</span>
                                          <h4 className="text-[10px] font-black uppercase text-slate-800" style={{ color: sec.settings.headingColor || '#1E293B' }}>
                                            {sec.settings.title || 'Featured Collection Highlights'}
                                          </h4>
                                        </div>
                                        <span className="text-[8px] text-indigo-700 font-extrabold uppercase font-mono bg-indigo-50/70 border border-indigo-100 rounded px-1.5 py-0.5 max-w-[120px] truncate">
                                          Series: {selectedColl?.title || 'All Active'}
                                        </span>
                                      </div>

                                      {displayedProducts.length === 0 ? (
                                        <div className="bg-slate-50 border border-dashed rounded-lg p-5 text-center text-[9px] text-slate-400">
                                          No active products are categorized in selected collection profile. Create products inside product tab first.
                                        </div>
                                      ) : (
                                        <div className="grid grid-cols-3 gap-2">
                                          {displayedProducts.map(p => (
                                            <div key={p.id} className="bg-white border text-left p-2 rounded-xl space-y-1 block relative overflow-hidden shadow-3xs flex flex-col justify-between">
                                              <div>
                                                <div className="h-14 bg-transparent overflow-hidden relative flex items-center justify-center p-1">
                                                  <img src={p.image} className="h-full w-full object-contain" alt="" referrerPolicy="no-referrer" />
                                                </div>
                                                <p className="text-[9px] text-slate-800 font-extrabold truncate mt-1 leading-snug">{p.title}</p>
                                                <div className="flex gap-0.5 text-amber-500 text-[6px]">★★★★★</div>
                                              </div>
                                              <div className="flex justify-between items-center pt-1 border-t border-slate-100 mt-1 leading-none">
                                                <span className="text-[9px] font-extrabold text-slate-900 font-mono">£{p.price.toFixed(2)}</span>
                                                <span className="text-[6.5px] font-black text-indigo-700 tracking-wider">ADD</span>
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })()}

                                {/* 10.5. CLEARANCE SALE (Interactive template preview grid) */}
                                {sec.type === 'Clearance Sale' && (() => {
                                  const selectedIds = sec.settings.selectedProductIds || [];
                                  const displayedProducts = localProducts.filter(p => selectedIds.includes(p.id));

                                  return (
                                    <div className="py-4 space-y-3 text-center">
                                      <div className="flex justify-between items-end border-b border-slate-100 pb-1">
                                        <div className="text-left">
                                          <span className="text-[7.5px] font-bold uppercase text-red-500 flex items-center gap-1">
                                            <span className="h-1.5 w-1.5 bg-red-500 rounded-full animate-pulse" />
                                            Clearance Flash Sale
                                          </span>
                                          <h4 className="text-[10px] font-black uppercase text-slate-800" style={{ color: sec.settings.headingColor || '#1E293B' }}>
                                            {sec.settings.title || 'Clearance Sale Event'}
                                          </h4>
                                        </div>
                                        <span className="text-[8px] text-red-700 font-extrabold uppercase font-mono bg-red-50 border border-red-100 rounded px-1.5 py-0.5">
                                          {displayedProducts.length} Items Selected
                                        </span>
                                      </div>

                                      {displayedProducts.length === 0 ? (
                                        <div className="bg-slate-50 border border-dashed rounded-lg p-5 text-center text-[9px] text-slate-400">
                                          No products are selected for clearance sale. Edit the settings in the sidebar to choose products.
                                        </div>
                                      ) : (
                                        <div className="grid grid-cols-3 gap-2">
                                          {displayedProducts.map(p => (
                                            <div key={p.id} className="bg-white border border-red-150 text-left p-2 rounded-xl space-y-1 block relative overflow-hidden shadow-3xs flex flex-col justify-between">
                                              <div>
                                                <span className="absolute top-1 left-1 bg-red-600 text-white text-[5.5px] font-black tracking-widest uppercase py-0.5 px-1 rounded z-10">
                                                  CLEARANCE
                                                </span>
                                                <div className="h-14 bg-transparent overflow-hidden relative flex items-center justify-center p-1">
                                                  <img src={p.image} className="h-full w-full object-contain" alt="" referrerPolicy="no-referrer" />
                                                </div>
                                                <p className="text-[9px] text-slate-800 font-extrabold truncate mt-1 leading-snug">{p.title}</p>
                                                <div className="flex gap-0.5 text-amber-500 text-[6px]">★★★★★</div>
                                              </div>
                                              <div className="flex justify-between items-center pt-1 border-t border-slate-100 mt-1 leading-none">
                                                <div className="flex flex-col">
                                                  <span className="text-[9px] font-extrabold text-red-600 font-mono">£{(p.price * 0.8).toFixed(2)}</span>
                                                  <span className="text-[6px] line-through text-slate-400 font-mono">£{p.price.toFixed(2)}</span>
                                                </div>
                                                <span className="text-[6.5px] font-black text-red-650 tracking-wider">CLAIM</span>
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })()}

                                {/* 11. IMAGES GALLERY */}
                                {sec.type === 'Images gallery' && (
                                  <div className="space-y-3 py-4 text-center">
                                    <h4 className="font-extrabold text-xs uppercase" style={{ color: sec.settings.headingColor || '#1E293B' }}>
                                      {sec.settings.title || 'Laboratory & Dispatch Facility Gallery'}
                                    </h4>
                                    <div className="grid grid-cols-4 gap-2">
                                      {[
                                        'https://images.unsplash.com/photo-1543257580-7269da773bf5?auto=format&fit=crop&w=200&q=80',
                                        'https://images.unsplash.com/photo-1589984662646-e7b2e4962f18?auto=format&fit=crop&w=200&q=80',
                                        'https://images.unsplash.com/photo-1576186726115-4d51596775d1?auto=format&fit=crop&w=200&q=80',
                                        'https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?auto=format&fit=crop&w=200&q=80'
                                      ].map((url, galIdx) => (
                                        <div key={galIdx} className="h-10 rounded-lg bg-slate-50 border overflow-hidden">
                                          <img src={url} className="h-full w-full object-cover" alt="" referrerPolicy="no-referrer" />
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 12. FAQS */}
                                {sec.type === 'FAQs' && (
                                  <div className="space-y-2 py-3 font-sans">
                                    <h3 className="text-xs font-black uppercase text-center mb-1.5" style={{ color: sec.settings.headingColor || '#1E293B' }}>
                                      {sec.settings.title || 'Frequently Answered Questions'}
                                    </h3>
                                    <div className="space-y-1.5 text-[9.5px]">
                                      {(sec.settings.faqItems || [
                                        { q: 'Is delivery fully tracked?', a: 'Yes, royal mail tracking lines generate instantly email alerts.' },
                                        { q: 'What materials are used?', a: 'Crafted exclusively from organic long-staple cotton, virgin wool, and sustainable fibers.' }
                                      ]).map((faq: any, fIdx: number) => {
                                        const isChosen = openPreviewFaqIndex === `${sec.id}-${fIdx}`;
                                        return (
                                          <div 
                                            key={fIdx} 
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setSelectedBuilderSectionId(sec.id);
                                              const key = `${sec.id}-${fIdx}`;
                                              setOpenPreviewFaqIndex(openPreviewFaqIndex === key ? null : key);
                                            }}
                                            className="bg-white hover:bg-slate-50 p-2.5 rounded-xl border border-slate-200/90 leading-snug cursor-pointer transition-all text-left"
                                          >
                                            <div className="font-extrabold text-slate-800 flex justify-between items-center gap-2">
                                              <span>Q: {faq.q}</span>
                                              <div className="shrink-0 flex items-center justify-center h-4.5 w-4.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold text-[9px] select-none transition-colors border border-slate-200">
                                                {isChosen ? '-' : '+'}
                                              </div>
                                            </div>
                                            
                                            {/* Collapsible Answer */}
                                            <div className={`transition-all duration-300 overflow-hidden ${isChosen ? 'max-h-32 mt-2 pt-2 border-t border-slate-100 opacity-100' : 'max-h-0 opacity-0'}`}>
                                              <p className="text-slate-500 text-[8.5px] leading-relaxed">
                                                A: {faq.a}
                                              </p>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}

                                {/* 13. SLIDESHOW */}
                                {sec.type === 'Slideshow' && (
                                  <div className="py-5 text-center space-y-3 relative overflow-hidden rounded-xl bg-slate-900 border min-h-[140px] flex flex-col justify-center items-center select-none text-white shadow-md">
                                    {/* background cover Image */}
                                    <div className="absolute inset-0 z-0">
                                      <img 
                                        src={sec.settings.slides?.[activeSlideEditIndex]?.imageUrl || sec.settings.imageUrl || '/placeholder.png'} 
                                        className="w-full h-full object-cover opacity-50" 
                                        alt="" 
                                        referrerPolicy="no-referrer"
                                      />
                                      <div className="absolute inset-0 bg-black/45" />
                                    </div>

                                    {/* Content inside slide */}
                                    <div className="relative z-10 p-2 space-y-1.5 w-full">
                                      {/* Visual Arrow toggles synced */}
                                      <div className="flex justify-between items-center px-2.5 absolute top-1/2 left-0 right-0 -translate-y-1/2 z-20">
                                        <button 
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            const count = (sec.settings.slides || []).length;
                                            if (count > 0) {
                                              setActiveSlideEditIndex((activeSlideEditIndex - 1 + count) % count);
                                            }
                                          }}
                                          className="p-1 bg-white/10 hover:bg-white/30 text-white rounded-full text-[9px] font-extrabold cursor-pointer border border-white/10 shadow"
                                        >
                                          ←
                                        </button>
                                        <button 
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            const count = (sec.settings.slides || []).length;
                                            if (count > 0) {
                                              setActiveSlideEditIndex((activeSlideEditIndex + 1) % count);
                                            }
                                          }}
                                          className="p-1 bg-white/10 hover:bg-white/30 text-white rounded-full text-[9px] font-extrabold cursor-pointer border border-white/10 shadow"
                                        >
                                          →
                                        </button>
                                      </div>

                                      <span className="text-[7.5px] tracking-widest font-black uppercase bg-indigo-600/95 text-white py-0.5 px-2 rounded-full inline-block leading-none">Slideshow [Active Slide {activeSlideEditIndex + 1}]</span>
                                      <h4 className="text-xs font-black uppercase text-white px-5 leading-tight">
                                        {sec.settings.slides?.[activeSlideEditIndex]?.title || sec.settings.title || 'Precision-Engineered Purity'}
                                      </h4>
                                      <p className="text-[9.5px] text-slate-350 max-w-xs mx-auto truncate px-5">
                                        {sec.settings.slides?.[activeSlideEditIndex]?.description || 'Direct laboratory dispatch. Sourced from certified facilities.'}
                                      </p>
                                      <div className="flex gap-1.5 justify-center pt-1 z-10 relative">
                                        {(sec.settings.slides || [1, 2]).map((_, slId) => (
                                          <button
                                            key={slId}
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setActiveSlideEditIndex(slId);
                                            }}
                                            className={`h-2 w-2 rounded-full transition-all border ${slId === activeSlideEditIndex ? 'bg-white border-white scale-110 shadow-sm' : 'bg-white/30 border-transparent'}`}
                                          />
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {/* 14. BLOG POST */}
                                {sec.type === 'Blog post' && (
                                  <div className="py-4 space-y-3 font-sans">
                                    <div className="text-center">
                                      <h3 className="text-xs font-black uppercase tracking-tight text-slate-850" style={{ color: sec.settings.headingColor || '#1E293B' }}>
                                        {sec.settings.title || 'Latest From Our Journal'}
                                      </h3>
                                      {sec.settings.description && (
                                        <p className="text-[9px] text-slate-400 mt-0.5">{sec.settings.description}</p>
                                      )}
                                    </div>
                                    <div className="grid gap-2" style={{
                                      gridTemplateColumns: `repeat(${sec.settings.columnsDesktop || 3}, minmax(0, 1fr))`
                                    }}>
                                      {(blogs && blogs.filter(b => b.status === 'Active').length > 0 ? blogs.filter(b => b.status === 'Active').slice(0, sec.settings.columnsDesktop || 3) : [
                                        { id: '1', title: 'The Anatomy of 450GSM Organic Heavyweight Fleece', category: 'Materials', date: 'June 19, 2026', image: 'https://images.unsplash.com/photo-1543257580-7269da773bf5?auto=format&fit=crop&w=200&q=80' },
                                        { id: '2', title: 'Why Hand-Cut Tailoring Outlasts Fast Trends', category: 'Craftsmanship', date: 'June 18, 2026', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=200&q=80' },
                                        { id: '3', title: 'Building an Enduring Capsule: 7 Core Silhouettes', category: 'Wardrobe', date: 'June 17, 2026', image: 'https://images.unsplash.com/photo-1576186726115-4d51596775d1?auto=format&fit=crop&w=200&q=80' }
                                      ].slice(0, sec.settings.columnsDesktop || 3)).map((item, bidx) => (
                                        <div key={item.id || bidx} className="bg-white border rounded-lg p-2 flex flex-col justify-between shadow-xs text-left">
                                          {item.image && (
                                            <img src={item.image} className="h-16 w-full object-cover rounded-md mb-1.5" alt="" referrerPolicy="no-referrer" />
                                          )}
                                          <div>
                                            <span className="text-[7.5px] uppercase text-indigo-650 font-extrabold tracking-widest">{item.category || 'Article'}</span>
                                            <h4 className="font-extrabold text-[9.5px] leading-tight text-slate-850 line-clamp-2 mt-0.5">{item.title}</h4>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 15. BRAND LIST */}
                                {sec.type === 'Brand list' && (
                                  <div className="py-6 space-y-4 font-sans">
                                    <div className="text-center">
                                      <h3 className="text-sm font-extrabold uppercase tracking-tight text-slate-850" style={{ color: sec.settings.headingColor || '#1E293B' }}>
                                        {sec.settings.title || 'Shop Premium Brands'}
                                      </h3>
                                      {sec.settings.description && (
                                        <p className="text-[10px] text-slate-400 mt-0.5 max-w-md mx-auto">{sec.settings.description}</p>
                                      )}
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                      {(sec.settings.brandItems || []).map((b, bidx) => (
                                        <div key={bidx} className="aspect-square relative rounded-xl overflow-hidden group shadow-xs cursor-pointer border border-slate-100 flex flex-col justify-end">
                                          {b.imageUrl ? (
                                            <img src={b.imageUrl} className="absolute inset-0 w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                                          ) : (
                                            <div className="absolute inset-0 bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-[10px]">No Image</div>
                                          )}
                                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                                          <div className="p-2 relative z-10">
                                            <span className="block text-[7px] font-bold text-indigo-400 leading-none mb-0.5">BRAND #{bidx + 1}</span>
                                            <span className="block text-[10px] font-black uppercase text-white truncate max-w-full leading-tight">{b.title || 'Brand'}</span>
                                          </div>
                                        </div>
                                      ))}
                                      {(sec.settings.brandItems || []).length === 0 && (
                                        <p className="text-[10px] text-slate-400 text-center py-4 col-span-full italic">No brand items added yet.</p>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {/* 17. BRANDS WE OFFER */}
                                {sec.type === 'Brands we offer' && (
                                   <BrandsWeOfferSectionAdmin sec={sec} />
                                 )}

                                 {false && sec.type === 'Brands we offer' && (() => {
                                  const items = (sec.settings.brandItems || []).filter(b => b.imageUrl && b.imageUrl.trim() !== '');
                                  // Duplicate items for seamless scrolling loop
                                  const doubledItems = items.length > 0 ? [...items, ...items, ...items] : [];
                                  return (
                                    <div className="py-6 space-y-4 font-sans text-center bg-white border border-slate-100 rounded-2xl overflow-hidden relative shadow-xs">
                                      <div className="px-4 space-y-1">
                                        <span className="block text-[9px] font-bold uppercase tracking-[0.15em] text-[#D4AF37]">
                                          THE BRANDS YOU KNOW & TRUST
                                        </span>
                                        <h3 className="text-sm font-extrabold uppercase tracking-tight text-slate-800" style={{ color: sec.settings.headingColor || '#1E293B' }}>
                                          {sec.settings.title || 'Brands we offer'}
                                        </h3>
                                        {sec.settings.description && (
                                          <p className="text-[10px] text-slate-400 mt-0.5 max-w-md mx-auto leading-relaxed">{sec.settings.description}</p>
                                        )}
                                      </div>
                                      
                                      <div className="marquee-container py-4 bg-white border-y border-slate-50/50 relative">
                                        <div className="animate-marquee-slow whitespace-nowrap flex gap-10 items-center">
                                          {doubledItems.map((b, bidx) => (
                                            <div 
                                              key={bidx} 
                                              className="group inline-flex flex-col items-center justify-center shrink-0 w-32 h-20 bg-white rounded-lg p-2 border border-slate-150 hover:border-slate-300 hover:shadow-md transition-all duration-300 transform hover:-translate-y-1.5 select-none"
                                            >
                                              {b.imageUrl ? (
                                                <img 
                                                  src={b.imageUrl} 
                                                  className="max-h-14 max-w-[100px] object-contain transition-transform duration-300 group-hover:scale-105" 
                                                  alt={b.title} 
                                                  referrerPolicy="no-referrer"
                                                />
                                              ) : (
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight truncate max-w-full group-hover:scale-105 transition-transform duration-300">{b.title || 'Brand'}</span>
                                              )}
                                            </div>
                                          ))}
                                          {items.length === 0 && (
                                            <span className="text-[10px] text-slate-400 italic py-2">No brand logos added. Click "+ Add Brand" in sidebar.</span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })()}

                                {/* 18. HOW IT WORKS */}
                                {sec.type === 'How it works' && (
                                  <HowItWorksSectionAdmin sec={sec} />
                                )}

                                {/* 18. TRUST BADGES */}
                                {sec.type === 'Trust badges' && (() => {
                                  const badges = sec.settings.trustBadges || [
                                    { iconType: 'badge', title: '100% AUTHENTIC', description: 'Direct from official suppliers.' },
                                    { iconType: 'shield', title: 'PREMIUM QUALITY', description: 'Only trusted, proven brands.' },
                                    { iconType: 'globe', title: 'GLOBAL SELECTION', description: 'The best from around the world.' },
                                    { iconType: 'tag', title: 'MEMBER PRICING', description: 'Better prices, always.' }
                                  ];

                                  return (
                                    <div className="py-6 bg-white w-full border border-slate-100 rounded-xl my-2">
                                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 px-4 divide-y md:divide-y-0 md:divide-x divide-slate-150">
                                        {badges.map((b, bIdx) => (
                                          <div 
                                            key={bIdx} 
                                            className="flex items-center gap-3 py-2 md:py-0 md:px-3 first:pl-0 last:pr-0 justify-center md:justify-start"
                                          >
                                            <div className="shrink-0">
                                              {b.iconType === 'badge' ? (
                                                <Award className="h-7 w-7 text-[#D4AF37]" />
                                              ) : b.iconType === 'shield' ? (
                                                <ShieldCheck className="h-7 w-7 text-slate-800" />
                                              ) : b.iconType === 'globe' ? (
                                                <Globe className="h-7 w-7 text-slate-800" />
                                              ) : (
                                                <Tag className="h-7 w-7 text-[#D4AF37]" />
                                              )}
                                            </div>
                                            <div className="text-left">
                                              <h4 className="text-[11px] font-black tracking-wide text-slate-900 uppercase">
                                                {b.title}
                                              </h4>
                                              <p className="text-[9.5px] text-slate-400 font-medium leading-tight">
                                                {b.description}
                                              </p>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })()}

                                {/* 16. ICON WITH TEXT */}
                                {sec.type === 'Icon with text' && (() => {
                                  const previewItems = sec.settings.iconItems || [
                                    { iconName: 'Truck', title: 'Delivered on your schedule', description: 'Flexible delivery, when you need it.' },
                                    { iconName: 'Zap', title: 'Save vs. shop prices', description: 'Better prices than retail stores.' },
                                    { iconName: 'Shield', title: 'Discreet delivery', description: 'Plain, private, and secure packaging.' },
                                    { iconName: 'Clock', title: 'Cancel anytime', description: 'No commitments, full control.' },
                                    { iconName: 'Award', title: 'Loyalty scheme', description: 'Earn rewards on every order.' },
                                    { iconName: 'Package', title: 'Never run out', description: 'Auto-refill and easy reordering.' }
                                  ];

                                  const getPremiumCardDetails = (iconName: string, title: string, description: string) => {
                                    const normIcon = (iconName || '').toLowerCase();
                                    const normTitle = (title || '').toLowerCase();

                                    if (normIcon.includes('truck') || normTitle.includes('delivery') || normTitle.includes('schedule')) {
                                      return {
                                        title: 'FLEXIBLE DELIVERY',
                                        desc: 'Delivered on your schedule. Weekly, fortnightly or monthly.',
                                        benefits: ['Change anytime', 'Skip or delay', 'Full control'],
                                        iconName: 'Truck'
                                      };
                                    }
                                    if (normIcon.includes('zap') || normTitle.includes('save') || normTitle.includes('price') || normTitle.includes('month')) {
                                      return {
                                        title: 'SAVE EVERY MONTH',
                                        desc: 'Save up to £55/month compared to buying in-store.',
                                        benefits: ['Better prices', 'Big savings', 'More value'],
                                        iconName: 'Zap'
                                      };
                                    }
                                    if (normIcon.includes('shield') || normTitle.includes('discreet') || normTitle.includes('packaging') || normTitle.includes('private')) {
                                      return {
                                        title: 'DISCREET PACKAGING',
                                        desc: 'Plain and private secure packaging for ultimate peace of mind.',
                                        benefits: ['No outer branding', 'Secure seal', 'Private delivery'],
                                        iconName: 'Shield'
                                      };
                                    }
                                    if (normIcon.includes('clock') || normTitle.includes('cancel') || normTitle.includes('commitment') || normTitle.includes('anytime')) {
                                      return {
                                        title: 'CANCEL ANYTIME',
                                        desc: 'Pause, speed up, slow down, or end your plan anytime in one click.',
                                        benefits: ['Zero commitment', 'No hidden fees', 'Instant update'],
                                        iconName: 'Clock'
                                      };
                                    }
                                    if (normIcon.includes('award') || normTitle.includes('loyalty') || normTitle.includes('reward') || normTitle.includes('scheme')) {
                                      return {
                                        title: 'LOYALTY REWARDS',
                                        desc: 'Earn loyalty points on every cycle to redeem exclusive store benefits.',
                                        benefits: ['Free accessories', 'Double points', 'Exclusive status'],
                                        iconName: 'Award'
                                      };
                                    }
                                    if (normIcon.includes('package') || normTitle.includes('never run out') || normTitle.includes('auto')) {
                                      return {
                                        title: 'ALWAYS PREPARED',
                                        desc: 'Seasonal capsule members receive guaranteed access to limited production runs and priority reserve slots.',
                                        benefits: ['Guaranteed sizing', 'Priority allocations', 'Complimentary tailoring'],
                                        iconName: 'Package'
                                      };
                                    }
                                    return {
                                      title: title.toUpperCase(),
                                      desc: description,
                                      benefits: ['Premium quality', 'Reliable service', 'Best selection'],
                                      iconName: iconName
                                    };
                                  };

                                  return (
                                    <div className="py-6 px-2 space-y-5 font-sans text-center bg-slate-50/50 rounded-2xl border border-slate-100">
                                      <div>
                                        <h3 className="text-sm font-extrabold uppercase tracking-tight text-[#071529]" style={{ color: sec.settings.headingColor || '#1E293B' }}>
                                          {sec.settings.title || 'Why subscribe to Atelier?'}
                                        </h3>
                                        {sec.settings.description && (
                                          <p className="text-[10px] text-slate-400 mt-0.5 max-w-md mx-auto leading-relaxed">{sec.settings.description}</p>
                                        )}
                                      </div>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                                        {previewItems.map((item, pidx) => {
                                          const details = getPremiumCardDetails(item.iconName, item.title, item.description);
                                          
                                          const IconComp = (() => {
                                            const iconClass = "h-6 w-6 text-[#071529] transition-transform duration-300 group-hover:scale-110";
                                            switch (details.iconName) {
                                              case 'Truck': return <Truck className={iconClass} />;
                                              case 'Zap': return <Zap className={iconClass} />;
                                              case 'Shield': return <ShieldCheck className={iconClass} />;
                                              case 'Clock': return <Clock className={iconClass} />;
                                              case 'Award': return <Award className={iconClass} />;
                                              case 'Package': return <Package className={iconClass} />;
                                              case 'Star': return <Star className={iconClass} />;
                                              default: return <Sparkles className={iconClass} />;
                                            }
                                          })();

                                          return (
                                            <div key={pidx} className="bg-white border border-slate-150 p-4 rounded-xl flex flex-col justify-between hover:border-[#dfa047]/40 transition-all duration-300 shadow-xs text-left group">
                                              <div className="space-y-3">
                                                <div className="flex items-start justify-between gap-2">
                                                  <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-full bg-[#faf0e1] flex items-center justify-center shrink-0 border border-[#dfa047]/10 transition-transform group-hover:scale-105">
                                                      {IconComp}
                                                    </div>
                                                    <div>
                                                      <h4 className="font-extrabold text-[11px] leading-tight text-[#071529] group-hover:text-[#dfa047] transition-colors uppercase tracking-wider">{details.title}</h4>
                                                      <p className="text-[9.5px] text-slate-400 font-semibold mt-0.5 leading-relaxed">{details.desc}</p>
                                                    </div>
                                                  </div>
                                                  
                                                  <div className="w-5 h-5 rounded-full border border-[#dfa047]/30 flex items-center justify-center text-[#dfa047] shrink-0">
                                                    <ArrowRight className="h-2.5 w-2.5" />
                                                  </div>
                                                </div>

                                                <div className="pt-2 border-t border-slate-50 flex flex-wrap gap-x-3 gap-y-1">
                                                  {details.benefits.map((b, bIdx) => (
                                                    <div key={bIdx} className="flex items-center gap-1">
                                                      <Check className="h-2.5 w-2.5 text-[#dfa047] stroke-[3px]" />
                                                      <span className="text-[8.5px] font-black text-slate-500 uppercase tracking-wide">{b}</span>
                                                    </div>
                                                  ))}
                                                </div>
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  );
                                })()}

                                {/* 17. SUBSCRIPTION PLANS */}
                                {sec.type === 'Plans' && (() => {
                                  const title = sec.settings.title || 'CHOOSE YOUR PLAN';
                                  const description = sec.settings.description || 'Flexible subscriptions. Premium brands. Serious savings.';
                                  const alertBadgeText = sec.settings.alertBadgeText;
                                  const promoBannerText = sec.settings.promoBannerText;
                                  const planItems = sec.settings.planItems || [
                                    { slug: 'lite', name: 'LITE', subtitle: 'Best for getting started', price: 27.99, limit: 6, saveAmountText: 'Save £5.00/month', imageUrl: '', features: ['6 premium cans', 'Flexible delivery', 'Change flavours anytime', 'Skip or pause anytime'], isPopular: false },
                                    { slug: 'core', name: 'CORE', subtitle: 'Most flexible', price: 35.99, limit: 8, saveAmountText: 'Save £10.00/month', imageUrl: '', features: ['8 premium cans', 'Lower price per can', 'Change or swap brands', 'Skip or pause anytime'], isPopular: false },
                                    { slug: 'pro', name: 'PRO', subtitle: 'Best value', price: 40.99, limit: 10, saveAmountText: 'Save £14.00/month', imageUrl: '', features: ['10 premium cans', 'FREE delivery 📦', 'Best price per can', 'Loyalty rewards boost', 'Skip or pause anytime'], isPopular: true },
                                    { slug: 'ultimate', name: 'ULTIMATE', subtitle: 'Maximum savings', price: 46.99, limit: 12, saveAmountText: 'Save £19.00/month', imageUrl: '', features: ['12 premium cans', 'FREE delivery 📦', 'Lowest price per can', '£3.80 for any extra can', 'Skip or pause anytime'], extraText: '£3.80 FOR ANY ADDITIONAL CAN', isPopular: false }
                                  ];

                                  return (
                                    <div className="py-6 px-3 space-y-4 font-sans text-center rounded-2xl transition-all" style={{ backgroundColor: sec.settings.backgroundColor || '#061229', color: '#FFFFFF' }}>
                                      {promoBannerText && (
                                        <div className="bg-[#D4AF37] text-slate-950 text-[8px] font-black tracking-widest py-1.5 px-3 uppercase rounded">
                                          {promoBannerText}
                                        </div>
                                      )}
                                      
                                      <div className="space-y-1 max-w-md mx-auto pt-2">
                                        {alertBadgeText && (
                                          <div className="inline-flex items-center gap-1 bg-[#D4AF37]/10 text-[#E5C158] border border-[#D4AF37]/30 text-[8px] font-black tracking-wide uppercase px-2 py-0.5 rounded-full mb-1">
                                            <Flame className="h-2.5 w-2.5 fill-[#D4AF37]" />
                                            {alertBadgeText}
                                          </div>
                                        )}
                                        <h3 className="text-xs font-black uppercase tracking-wider text-white">
                                          {title}
                                        </h3>
                                        <p className="text-[9px] text-slate-300 leading-normal font-medium">
                                          {description}
                                        </p>
                                      </div>

                                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-3">
                                        {planItems.map((plan: any) => {
                                          return (
                                            <div 
                                              key={plan.slug} 
                                              className={`relative rounded-xl border p-2.5 flex flex-col justify-between text-left transition-all ${
                                                plan.isPopular 
                                                  ? 'border-[#D4AF37] bg-slate-900/90 shadow-md ring-1 ring-[#D4AF37]/40' 
                                                  : 'border-slate-800 bg-slate-950/60'
                                              }`}
                                            >
                                              {plan.isPopular && (
                                                <span className="absolute -top-2 right-2 bg-[#D4AF37] text-slate-955 text-[6.5px] font-extrabold tracking-widest px-1.5 py-0.5 rounded uppercase flex items-center gap-0.5 shadow-sm z-10">
                                                  <Crown className="h-2 w-2 fill-slate-955" />
                                                  POPULAR
                                                </span>
                                              )}
                                              
                                              <div className="space-y-1.5 font-sans">
                                                <div>
                                                  <span className="text-[9px] font-black uppercase text-slate-455 tracking-wider">
                                                    {plan.name || plan.slug.toUpperCase()}
                                                  </span>
                                                  <h4 className="text-[7.5px] font-bold text-slate-500 leading-tight">
                                                    {plan.subtitle}
                                                  </h4>
                                                </div>

                                                <div className="relative h-14 w-full bg-slate-900/80 rounded-lg flex items-center justify-center overflow-hidden border border-slate-850">
                                                  {plan.imageUrl ? (
                                                    <img 
                                                      src={plan.imageUrl} 
                                                      className="h-full w-full object-contain pointer-events-none rounded-xl" 
                                                      alt={plan.name} 
                                                      referrerPolicy="no-referrer"
                                                    />
                                                  ) : (
                                                    <div className="relative scale-50">
                                                      <PlansCanOverlay type={plan.slug} />
                                                    </div>
                                                  )}
                                                  <div className="absolute bottom-1 right-1 bg-slate-950/85 text-[6px] font-mono font-bold text-slate-400 px-1 py-0.5 rounded">
                                                    {plan.limit} cans
                                                  </div>
                                                </div>

                                                <div className="flex items-baseline gap-0.5 pt-1">
                                                  <span className="text-[12px] font-black text-white">
                                                    £{(parseFloat(plan.price) || 0).toFixed(2)}
                                                  </span>
                                                  <span className="text-[6.5px] text-slate-455 font-bold uppercase tracking-wider">
                                                    / MONTH
                                                  </span>
                                                </div>

                                                {plan.saveAmountText && (
                                                  <div className="text-[7.5px] font-extrabold text-[#E5C158] uppercase tracking-wide">
                                                    {plan.saveAmountText}
                                                  </div>
                                                )}

                                                <ul className="space-y-1 pt-1.5 border-t border-slate-900">
                                                  {(plan.features || []).slice(0, 3).map((f: string, fidx: number) => (
                                                    <li key={fidx} className="flex items-center gap-1 text-[7.5px] text-slate-350 font-medium">
                                                      <span className="text-emerald-500 text-[8px]">✓</span>
                                                      <span className="truncate">{f}</span>
                                                    </li>
                                                  ))}
                                                </ul>
                                              </div>

                                              <button
                                                type="button"
                                                className={`w-full mt-3 py-1.5 text-[7px] font-black uppercase tracking-widest rounded-lg transition-all ${
                                                  plan.isPopular 
                                                    ? 'bg-[#D4AF37] text-slate-950 hover:bg-[#E5C158]' 
                                                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                                                }`}
                                              >
                                                SELECT
                                              </button>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  );
                                })()}

                              </div>

                            </div>
                          );
                        })
                      )}

                    </div>
                  </div>
                </div>

                {/* 3. Right properties column: Content Customizer Sidebar */}
                <div className="lg:col-span-1 space-y-4">
                  {/* Page settings Card */}
                  <div className="bg-white border rounded-xl p-4 shadow-xs">
                    <div className="border-b border-slate-100 pb-2 mb-3 flex justify-between items-center">
                      <div>
                        <h4 className="font-extrabold text-slate-800 text-xs">Page Settings</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Title, Visibility & SEO URL Slug</p>
                      </div>
                      <FileText className="h-4 w-4 text-indigo-650" />
                    </div>
                    
                    <div className="space-y-3.5 text-xs">
                      <div>
                        <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8.5px] mb-1">Page Name (Title)</label>
                        <input
                          type="text"
                          value={currentlyEditingPage?.title || ''}
                          onChange={(e) => {
                            const newTitle = e.target.value;
                            const oldTitle = currentlyEditingPage?.title || '';
                            const oldSlug = currentlyEditingPage?.slug || '';
                            const expectedOldSlug = slugify(oldTitle);
                            
                            const updates: Partial<CustomPage> = { title: newTitle };
                            if (!oldSlug || oldSlug === expectedOldSlug) {
                              updates.slug = slugify(newTitle);
                            }
                            handleUpdatePageProperties(updates);
                          }}
                          className="w-full text-xs font-semibold border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-650"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8.5px]">Route URL Slug</label>
                          <button
                            type="button"
                            onClick={() => {
                              if (currentlyEditingPage) {
                                handleUpdatePageProperties({ slug: slugify(currentlyEditingPage.title) });
                              }
                            }}
                            className="text-[8px] text-indigo-600 hover:underline font-extrabold uppercase cursor-pointer"
                          >
                            Reset to Match Title
                          </button>
                        </div>
                        <div className="relative">
                          <span className="absolute left-2.5 top-2 text-[11px] text-slate-400 font-medium select-none">/pages/</span>
                          <input
                            type="text"
                            value={currentlyEditingPage?.slug || ''}
                            onChange={(e) => {
                              handleUpdatePageProperties({ slug: slugify(e.target.value) });
                            }}
                            className="w-full text-xs font-semibold border p-2 pl-14 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-650"
                          />
                        </div>
                        <p className="text-[8px] text-slate-400 mt-1 leading-normal">
                          Active live route: <span className="font-mono bg-slate-50 border px-1 py-0.5 rounded">/pages/{currentlyEditingPage?.slug || ''}</span>
                        </p>
                      </div>

                      <div>
                        <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8.5px] mb-1">Page Visibility</label>
                        <select
                          value={currentlyEditingPage?.visibility || 'Visible'}
                          onChange={(e) => handleUpdatePageProperties({ visibility: e.target.value as 'Visible' | 'Hidden' })}
                          className="w-full text-xs font-semibold border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-650"
                        >
                          <option value="Visible">Visible (Published in headers/menus)</option>
                          <option value="Hidden">Hidden (Draft / Unpublished)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Section Customizer Card */}
                  <div className="bg-white border rounded-xl p-4 shadow-xs sticky top-4">
                    <div className="border-b border-slate-100 pb-2 mb-3">
                      <h4 className="font-extrabold text-slate-800 text-xs">Section customizer option</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">Settings for selected module</p>
                    </div>

                    {currentlyEditingSection ? (
                      <div className="space-y-4 text-[11px] leading-normal font-sans">
                        
                        <div className="bg-slate-50 p-2.5 rounded border border-slate-200/55 mb-2 flex items-center justify-between">
                          <span className="font-bold text-indigo-700">{getSectionLabel(currentlyEditingSection.type)}</span>
                          <span className="text-[9px] text-slate-400 font-mono">ID: {currentlyEditingSection.id.substring(4, 8)}</span>
                        </div>

                        {/* If it is a Slideshow section */}
                        {currentlyEditingSection.type === 'Slideshow' && (
                          <div className="space-y-4 border-b border-dashed border-slate-100 pb-3">
                            <span className="block text-slate-600 font-bold uppercase tracking-wider text-[9px]">Slides list ({(currentlyEditingSection.settings.slides || []).length})</span>
                            <div className="flex flex-wrap gap-1">
                              {(currentlyEditingSection.settings.slides || []).map((_, sIdx) => (
                                <button
                                  key={sIdx}
                                  onClick={() => setActiveSlideEditIndex(sIdx)}
                                  className={`text-[9.5px] font-black px-2 py-1 rounded cursor-pointer transition-all ${
                                    activeSlideEditIndex === sIdx
                                      ? 'bg-indigo-600 text-white shadow-xs'
                                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                  }`}
                                >
                                  Slide {sIdx + 1}
                                </button>
                              ))}
                              <button
                                onClick={() => {
                                  const list = currentlyEditingSection.settings.slides || [];
                                  const newSlide = {
                                    title: 'Precision-Engineered Purity',
                                    description: 'Direct laboratory dispatch. Clinically tested 100% tobacco-free.',
                                    imageUrl: '/placeholder.png',
                                    buttonText: 'Purchase Packs',
                                    buttonLink: 'frontend-shop'
                                  };
                                  handleUpdateSectionSettings('slides', [...list, newSlide]);
                                  setActiveSlideEditIndex(list.length);
                                }}
                                className="text-[9.5px] font-black px-2 py-1 rounded bg-teal-50 border border-teal-200 text-teal-700 hover:bg-teal-100 cursor-pointer"
                              >
                                + Add Slide
                              </button>
                            </div>

                            {/* Active Slide Form Fields */}
                            {(currentlyEditingSection.settings.slides || []).length > 0 && (
                              <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-200/60 space-y-3 mt-2">
                                <div className="flex justify-between items-center">
                                  <span className="text-[9px] font-black text-slate-500 uppercase">Editing Slide {activeSlideEditIndex + 1} Settings</span>
                                  {(currentlyEditingSection.settings.slides || []).length > 1 && (
                                    <button
                                      onClick={() => {
                                        const list = currentlyEditingSection.settings.slides || [];
                                        const updatedList = list.filter((_, idx) => idx !== activeSlideEditIndex);
                                        handleUpdateSectionSettings('slides', updatedList);
                                        setActiveSlideEditIndex(0);
                                      }}
                                      className="text-[8px] text-red-600 hover:underline cursor-pointer font-bold uppercase"
                                    >
                                      Delete Slide
                                    </button>
                                  )}
                                </div>

                                <div className="space-y-2.5">
                                  <div>
                                    <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8px] mb-0.5">Slide Title</label>
                                    <input
                                      type="text"
                                      value={currentlyEditingSection.settings.slides?.[activeSlideEditIndex]?.title || ''}
                                      onChange={(e) => {
                                        const list = currentlyEditingSection.settings.slides || [];
                                        const updatedList = list.map((sl, index) => index === activeSlideEditIndex ? { ...sl, title: e.target.value } : sl);
                                        handleUpdateSectionSettings('slides', updatedList);
                                      }}
                                      className="w-full text-[10px] font-semibold border p-1.5 rounded bg-white focus:outline-none"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8px] mb-0.5">Slide Subtext Description</label>
                                    <textarea
                                      rows={2}
                                      value={currentlyEditingSection.settings.slides?.[activeSlideEditIndex]?.description || ''}
                                      onChange={(e) => {
                                        const list = currentlyEditingSection.settings.slides || [];
                                        const updatedList = list.map((sl, index) => index === activeSlideEditIndex ? { ...sl, description: e.target.value } : sl);
                                        handleUpdateSectionSettings('slides', updatedList);
                                      }}
                                      className="w-full text-[10px] border p-1.5 rounded bg-white focus:outline-none resize-none"
                                    />
                                  </div>

                                  <ImageUploadInput
                                    label="Slide Image asset"
                                    value={currentlyEditingSection.settings.slides?.[activeSlideEditIndex]?.imageUrl || ''}
                                    onChange={(base64) => {
                                      const list = currentlyEditingSection.settings.slides || [];
                                      const updatedList = list.map((sl, index) => index === activeSlideEditIndex ? { ...sl, imageUrl: base64 } : sl);
                                      handleUpdateSectionSettings('slides', updatedList);
                                    }}
                                  />

                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8px] mb-0.5">Button text</label>
                                      <input
                                        type="text"
                                        value={currentlyEditingSection.settings.slides?.[activeSlideEditIndex]?.buttonText || ''}
                                        onChange={(e) => {
                                          const list = currentlyEditingSection.settings.slides || [];
                                          const updatedList = list.map((sl, index) => index === activeSlideEditIndex ? { ...sl, buttonText: e.target.value } : sl);
                                          handleUpdateSectionSettings('slides', updatedList);
                                        }}
                                        className="w-full text-[10px] border p-1.5 rounded bg-white focus:outline-none"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8px] mb-0.5">button action link</label>
                                      <input
                                        type="text"
                                        value={currentlyEditingSection.settings.slides?.[activeSlideEditIndex]?.buttonLink || ''}
                                        onChange={(e) => {
                                          const list = currentlyEditingSection.settings.slides || [];
                                          const updatedList = list.map((sl, index) => index === activeSlideEditIndex ? { ...sl, buttonLink: e.target.value } : sl);
                                          handleUpdateSectionSettings('slides', updatedList);
                                        }}
                                        className="w-full text-[10px] border p-1.5 rounded bg-white focus:outline-none"
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Title text input options */}
                        {currentlyEditingSection.settings.title !== undefined && currentlyEditingSection.type !== 'Slideshow' && (
                          <div>
                            <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px] mb-1">Heading Title Text</label>
                            <input
                              type="text"
                              value={currentlyEditingSection.settings.title}
                              onChange={(e) => handleUpdateSectionSettings('title', e.target.value)}
                              className="w-full text-xs font-semibold border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-650"
                            />
                          </div>
                        )}

                        {/* Description paragraphs input */}
                        {currentlyEditingSection.settings.description !== undefined && currentlyEditingSection.type !== 'Slideshow' && (
                          <div>
                            <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px] mb-1">Body/Info Text</label>
                            <textarea
                              rows={3}
                              value={currentlyEditingSection.settings.description}
                              onChange={(e) => handleUpdateSectionSettings('description', e.target.value)}
                              className="w-full text-xs border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-650 resize-none leading-relaxed"
                            />
                          </div>
                        )}

                        {/* Button text option */}
                        {currentlyEditingSection.settings.buttonText !== undefined && currentlyEditingSection.type !== 'Slideshow' && (
                          <div>
                            <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px] mb-1">Banner Button Text</label>
                            <input
                              type="text"
                              value={currentlyEditingSection.settings.buttonText}
                              onChange={(e) => handleUpdateSectionSettings('buttonText', e.target.value)}
                              className="w-full text-xs border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1"
                            />
                          </div>
                        )}

                        {/* Action link */}
                        {currentlyEditingSection.settings.buttonLink !== undefined && currentlyEditingSection.type !== 'Slideshow' && (
                          <div>
                            <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px] mb-1">Button redirect link</label>
                            <input
                              type="text"
                              value={currentlyEditingSection.settings.buttonLink}
                              onChange={(e) => handleUpdateSectionSettings('buttonLink', e.target.value)}
                              className="w-full text-xs border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1"
                            />
                          </div>
                        )}

                        {/* Subtitle / Top Tagline */}
                        {currentlyEditingSection.settings.subtitle !== undefined && currentlyEditingSection.type !== 'Slideshow' && (
                          <div>
                            <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px] mb-1">Subtitle / Top Tagline</label>
                            <input
                              type="text"
                              value={currentlyEditingSection.settings.subtitle}
                              onChange={(e) => handleUpdateSectionSettings('subtitle', e.target.value)}
                              className="w-full text-xs font-semibold border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-650"
                            />
                          </div>
                        )}

                        {/* Badge Tagline */}
                        {currentlyEditingSection.settings.badge !== undefined && (
                          <div>
                            <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px] mb-1">Badge Tagline</label>
                            <input
                              type="text"
                              value={currentlyEditingSection.settings.badge}
                              onChange={(e) => handleUpdateSectionSettings('badge', e.target.value)}
                              className="w-full text-xs font-semibold border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-650"
                            />
                          </div>
                        )}

                        {/* Italic Accent Title */}
                        {currentlyEditingSection.settings.italicTitle !== undefined && (
                          <div>
                            <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px] mb-1">Italic Accent Title Word(s)</label>
                            <input
                              type="text"
                              value={currentlyEditingSection.settings.italicTitle}
                              onChange={(e) => handleUpdateSectionSettings('italicTitle', e.target.value)}
                              className="w-full text-xs font-semibold border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-650"
                            />
                          </div>
                        )}

                        {/* Secondary Paragraph */}
                        {currentlyEditingSection.settings.description2 !== undefined && (
                          <div>
                            <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px] mb-1">Secondary Paragraph Text</label>
                            <textarea
                              rows={3}
                              value={currentlyEditingSection.settings.description2}
                              onChange={(e) => handleUpdateSectionSettings('description2', e.target.value)}
                              className="w-full text-xs border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-650 resize-none leading-relaxed"
                            />
                          </div>
                        )}

                        {/* Card Title & Description (My Services) */}
                        {currentlyEditingSection.settings.cardTitle !== undefined && (
                          <div className="space-y-2 pt-1 border-t border-slate-100">
                            <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px]">Featured Service Card</label>
                            <div>
                              <label className="text-[8px] text-slate-400 block uppercase mb-0.5">Card Title</label>
                              <input
                                type="text"
                                value={currentlyEditingSection.settings.cardTitle}
                                onChange={(e) => handleUpdateSectionSettings('cardTitle', e.target.value)}
                                className="w-full text-xs font-semibold border p-1.5 rounded bg-slate-50"
                              />
                            </div>
                            <div>
                              <label className="text-[8px] text-slate-400 block uppercase mb-0.5">Card Description</label>
                              <textarea
                                rows={2}
                                value={currentlyEditingSection.settings.cardDescription || ''}
                                onChange={(e) => handleUpdateSectionSettings('cardDescription', e.target.value)}
                                className="w-full text-xs border p-1.5 rounded bg-slate-50 resize-none"
                              />
                            </div>
                            <div>
                              <label className="text-[8px] text-slate-400 block uppercase mb-0.5">Card Button Text</label>
                              <input
                                type="text"
                                value={currentlyEditingSection.settings.cardButtonText || ''}
                                onChange={(e) => handleUpdateSectionSettings('cardButtonText', e.target.value)}
                                className="w-full text-xs border p-1.5 rounded bg-slate-50"
                              />
                            </div>
                          </div>
                        )}

                        {/* Testimonial Quote & Author (Client Reviews) */}
                        {currentlyEditingSection.settings.quote !== undefined && (
                          <div className="space-y-2 pt-1 border-t border-slate-100">
                            <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px]">Client Testimonial Details</label>
                            <div>
                              <label className="text-[8px] text-slate-400 block uppercase mb-0.5">Quote Headline</label>
                              <input
                                type="text"
                                value={currentlyEditingSection.settings.quote}
                                onChange={(e) => handleUpdateSectionSettings('quote', e.target.value)}
                                className="w-full text-xs font-semibold border p-1.5 rounded bg-slate-50"
                              />
                            </div>
                            <div>
                              <label className="text-[8px] text-slate-400 block uppercase mb-0.5">Full Review Content</label>
                              <textarea
                                rows={3}
                                value={currentlyEditingSection.settings.content || ''}
                                onChange={(e) => handleUpdateSectionSettings('content', e.target.value)}
                                className="w-full text-xs border p-1.5 rounded bg-slate-50 resize-none"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="text-[8px] text-slate-400 block uppercase mb-0.5">Author Name</label>
                                <input
                                  type="text"
                                  value={currentlyEditingSection.settings.author || ''}
                                  onChange={(e) => handleUpdateSectionSettings('author', e.target.value)}
                                  className="w-full text-xs border p-1.5 rounded bg-slate-50"
                                />
                              </div>
                              <div>
                                <label className="text-[8px] text-slate-400 block uppercase mb-0.5">Author Role</label>
                                <input
                                  type="text"
                                  value={currentlyEditingSection.settings.role || ''}
                                  onChange={(e) => handleUpdateSectionSettings('role', e.target.value)}
                                  className="w-full text-xs border p-1.5 rounded bg-slate-50"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Appointment Phone & Prompt */}
                        {currentlyEditingSection.settings.phone !== undefined && (
                          <div className="space-y-2 pt-1 border-t border-slate-100">
                            <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px]">Appointment Call & Form Settings</label>
                            <div>
                              <label className="text-[8px] text-slate-400 block uppercase mb-0.5">Call Prompt Description</label>
                              <textarea
                                rows={2}
                                value={currentlyEditingSection.settings.promptText || ''}
                                onChange={(e) => handleUpdateSectionSettings('promptText', e.target.value)}
                                className="w-full text-xs border p-1.5 rounded bg-slate-50 resize-none"
                              />
                            </div>
                            <div>
                              <label className="text-[8px] text-slate-400 block uppercase mb-0.5">Direct Phone Number</label>
                              <input
                                type="text"
                                value={currentlyEditingSection.settings.phone || ''}
                                onChange={(e) => handleUpdateSectionSettings('phone', e.target.value)}
                                className="w-full text-xs border p-1.5 rounded bg-slate-50 font-mono"
                              />
                            </div>
                            <div>
                              <label className="text-[8px] text-slate-400 block uppercase mb-0.5">Form Title</label>
                              <input
                                type="text"
                                value={currentlyEditingSection.settings.formTitle || ''}
                                onChange={(e) => handleUpdateSectionSettings('formTitle', e.target.value)}
                                className="w-full text-xs border p-1.5 rounded bg-slate-50"
                              />
                            </div>
                          </div>
                        )}

                        {/* Image Upload for sections with imageUrl or About Jade Tailor */}
                        {(currentlyEditingSection.settings.imageUrl !== undefined || currentlyEditingSection.type === 'About Jade Tailor') && currentlyEditingSection.type !== 'Slideshow' && (
                          <div className="pt-2 border-t border-slate-100">
                            <ImageUploadInput
                              label={currentlyEditingSection.type === 'About Jade Tailor' ? "First Image (Jade Portrait)" : "Section Main Image"}
                              value={currentlyEditingSection.settings.imageUrl || ''}
                              onChange={(val) => handleUpdateSectionSettings('imageUrl', val)}
                            />
                          </div>
                        )}

                        {/* Image 2 Upload for About Jade Tailor and multi-image sections */}
                        {(currentlyEditingSection.type === 'About Jade Tailor' || currentlyEditingSection.settings.image2Url !== undefined || currentlyEditingSection.settings.imageUrl2 !== undefined) && (
                          <div className="pt-2 border-t border-slate-100">
                            <ImageUploadInput
                              label={currentlyEditingSection.type === 'About Jade Tailor' ? "Second Image (Client Styling Photo)" : "Section Secondary Image"}
                              value={currentlyEditingSection.settings.image2Url || currentlyEditingSection.settings.imageUrl2 || ''}
                              onChange={(val) => {
                                handleUpdateSectionSettings('image2Url', val);
                                handleUpdateSectionSettings('imageUrl2', val);
                              }}
                            />
                            {currentlyEditingSection.type === 'About Jade Tailor' && (
                              <p className="text-[8.5px] text-slate-400 mt-1">
                                Overlapping second photo shown next to Jade's main portrait.
                              </p>
                            )}
                          </div>
                        )}

                        {/* Video Banner specific controls */}
                        {currentlyEditingSection.type === 'Video banner' && (
                          <div className="space-y-2 pt-2 border-t border-slate-100">
                            <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px]">Video Banner Settings</label>
                            <div>
                              <label className="text-[8px] text-slate-400 block uppercase mb-0.5">Italic Highlight Word</label>
                              <input
                                type="text"
                                value={currentlyEditingSection.settings.italicWord || ''}
                                onChange={(e) => handleUpdateSectionSettings('italicWord', e.target.value)}
                                className="w-full text-xs border p-1.5 rounded bg-slate-50 font-serif italic"
                                placeholder="Discover"
                              />
                            </div>
                            <div>
                              <label className="text-[8px] text-slate-400 block uppercase mb-0.5">YouTube Video ID / Embed Key</label>
                              <input
                                type="text"
                                value={currentlyEditingSection.settings.videoUrl || ''}
                                onChange={(e) => handleUpdateSectionSettings('videoUrl', e.target.value)}
                                className="w-full text-xs border p-1.5 rounded bg-slate-50 font-mono"
                                placeholder="dQw4w9WgXcQ"
                              />
                            </div>
                          </div>
                        )}

                        {/* About Jade Tailor stats & bio paragraph 2 editor */}
                        {currentlyEditingSection.type === 'About Jade Tailor' && (
                          <>
                            <div className="space-y-1.5 pt-2 border-t border-slate-100">
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px]">Bio Second Paragraph (Optional)</label>
                              <textarea
                                rows={2}
                                value={currentlyEditingSection.settings.description2 || ''}
                                onChange={(e) => handleUpdateSectionSettings('description2', e.target.value)}
                                className="w-full text-xs border p-1.5 rounded bg-slate-50 font-medium"
                                placeholder="Second paragraph of biography..."
                              />
                            </div>
                            <div className="space-y-1.5 pt-2 border-t border-slate-100">
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px]">Bio Stat Callouts</label>
                              <p className="text-[8px] text-slate-400">Comma-separated credentials shown with checkmarks</p>
                              <input
                                type="text"
                                value={Array.isArray(currentlyEditingSection.settings.stats) ? currentlyEditingSection.settings.stats.join(', ') : (currentlyEditingSection.settings.stats || '')}
                                onChange={(e) => {
                                  const arr = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                                  handleUpdateSectionSettings('stats', arr);
                                }}
                                className="w-full text-xs border p-1.5 rounded bg-slate-50 font-medium"
                                placeholder="7+ years of work, 150+ free consultations, 90+ happy clients"
                              />
                            </div>
                          </>
                        )}

                        {/* Service Pillars editor */}
                        {currentlyEditingSection.type === 'Service Pillars' && (
                          <div className="space-y-3 pt-2 border-t border-slate-100">
                            <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px]">Service Pillars (3 Steps)</label>
                            {(currentlyEditingSection.settings.pillars || [
                              { num: '01', title: 'Wardrobe Styling', desc: 'Lorem ipsum nisl quam nestibulum drana odio elementum scesue the monte.' },
                              { num: '02', title: 'Closet Cleanse', desc: 'Lorem ipsum nisl quam nestibulum drana odio elementum monte.' },
                              { num: '03', title: 'Shopping Tour', desc: 'Lorem ipsum nisl quam nestibulum drana odio elementum scesue the can.' }
                            ]).map((pil: any, pIdx: number) => (
                              <div key={pIdx} className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/70 space-y-1.5">
                                <div className="flex justify-between items-center">
                                  <span className="text-[8.5px] font-bold text-slate-600 uppercase">Pillar {pIdx + 1} ({pil.num})</span>
                                </div>
                                <div className="grid grid-cols-4 gap-1.5">
                                  <input
                                    type="text"
                                    placeholder="Num"
                                    value={pil.num || ''}
                                    onChange={(e) => {
                                      const list = [...(currentlyEditingSection.settings.pillars || [])];
                                      list[pIdx] = { ...list[pIdx], num: e.target.value };
                                      handleUpdateSectionSettings('pillars', list);
                                    }}
                                    className="col-span-1 text-xs font-mono border p-1 rounded bg-white"
                                  />
                                  <input
                                    type="text"
                                    placeholder="Title"
                                    value={pil.title || ''}
                                    onChange={(e) => {
                                      const list = [...(currentlyEditingSection.settings.pillars || [])];
                                      list[pIdx] = { ...list[pIdx], title: e.target.value };
                                      handleUpdateSectionSettings('pillars', list);
                                    }}
                                    className="col-span-3 text-xs font-semibold border p-1 rounded bg-white"
                                  />
                                </div>
                                <textarea
                                  rows={2}
                                  placeholder="Description..."
                                  value={pil.desc || ''}
                                  onChange={(e) => {
                                    const list = [...(currentlyEditingSection.settings.pillars || [])];
                                    list[pIdx] = { ...list[pIdx], desc: e.target.value };
                                    handleUpdateSectionSettings('pillars', list);
                                  }}
                                  className="w-full text-xs border p-1 rounded bg-white resize-none"
                                />
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Styling Packages editor */}
                        {currentlyEditingSection.type === 'Styling Packages' && (
                          <div className="space-y-3 pt-2 border-t border-slate-100">
                            <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px]">Styling Packages (3 Tiers)</label>
                            {(currentlyEditingSection.settings.packages || [
                              { title: 'In-Home Styling', price: '$300', isFeatured: false, btnText: 'WORK WITH ME' },
                              { title: 'Half Day Shopping', price: '$450', isFeatured: true, btnText: 'WORK WITH ME' },
                              { title: 'Full Day Shopping', price: '$600', isFeatured: false, btnText: 'WORK WITH ME' }
                            ]).map((pkg: any, kIdx: number) => (
                              <div key={kIdx} className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/70 space-y-1.5">
                                <div className="flex justify-between items-center">
                                  <span className="text-[8.5px] font-bold text-slate-600 uppercase">Package {kIdx + 1}</span>
                                  <label className="flex items-center gap-1 text-[8px] text-slate-500 font-bold cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={Boolean(pkg.isFeatured)}
                                      onChange={(e) => {
                                        const list = [...(currentlyEditingSection.settings.packages || [])];
                                        list[kIdx] = { ...list[kIdx], isFeatured: e.target.checked };
                                        handleUpdateSectionSettings('packages', list);
                                      }}
                                      className="rounded h-3 w-3"
                                    />
                                    Featured Badge
                                  </label>
                                </div>
                                <div className="grid grid-cols-2 gap-1.5">
                                  <div>
                                    <label className="text-[7.5px] text-slate-400 block uppercase">Title</label>
                                    <input
                                      type="text"
                                      value={pkg.title || ''}
                                      onChange={(e) => {
                                        const list = [...(currentlyEditingSection.settings.packages || [])];
                                        list[kIdx] = { ...list[kIdx], title: e.target.value };
                                        handleUpdateSectionSettings('packages', list);
                                      }}
                                      className="w-full text-xs font-semibold border p-1 rounded bg-white"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-[7.5px] text-slate-400 block uppercase">Price</label>
                                    <input
                                      type="text"
                                      value={pkg.price || ''}
                                      onChange={(e) => {
                                        const list = [...(currentlyEditingSection.settings.packages || [])];
                                        list[kIdx] = { ...list[kIdx], price: e.target.value };
                                        handleUpdateSectionSettings('packages', list);
                                      }}
                                      className="w-full text-xs font-semibold border p-1 rounded bg-white"
                                    />
                                  </div>
                                </div>
                                <div>
                                  <label className="text-[7.5px] text-slate-400 block uppercase">Button Text</label>
                                  <input
                                    type="text"
                                    value={pkg.btnText || ''}
                                    onChange={(e) => {
                                      const list = [...(currentlyEditingSection.settings.packages || [])];
                                      list[kIdx] = { ...list[kIdx], btnText: e.target.value };
                                      handleUpdateSectionSettings('packages', list);
                                    }}
                                    className="w-full text-xs border p-1 rounded bg-white"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* My Portfolio lookbook photo list */}
                        {currentlyEditingSection.type === 'My Portfolio' && (
                          <div className="space-y-2 pt-2 border-t border-slate-100">
                            <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px]">Lookbook Portfolio ({(currentlyEditingSection.settings.items || []).length} Photos)</label>
                            <div className="max-h-[160px] overflow-y-auto space-y-1.5 scrollbar-thin border border-slate-200 p-2 rounded-lg bg-slate-50">
                              {(currentlyEditingSection.settings.items || []).map((it: any, iIdx: number) => (
                                <div key={iIdx} className="bg-white p-1.5 rounded border border-slate-200 flex items-center gap-2">
                                  <img src={it.image} alt="" className="w-8 h-8 rounded object-cover shrink-0 border" />
                                  <div className="min-w-0 flex-1">
                                    <input
                                      type="text"
                                      value={it.title || ''}
                                      onChange={(e) => {
                                        const list = [...(currentlyEditingSection.settings.items || [])];
                                        list[iIdx] = { ...list[iIdx], title: e.target.value };
                                        handleUpdateSectionSettings('items', list);
                                      }}
                                      className="w-full text-[10px] font-semibold border-b pb-0.5"
                                      placeholder="Outfit title"
                                    />
                                    <input
                                      type="text"
                                      value={it.category || ''}
                                      onChange={(e) => {
                                        const list = [...(currentlyEditingSection.settings.items || [])];
                                        list[iIdx] = { ...list[iIdx], category: e.target.value };
                                        handleUpdateSectionSettings('items', list);
                                      }}
                                      className="w-full text-[9px] text-slate-500 mt-0.5"
                                      placeholder="Category"
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Brand Logos editor */}
                        {currentlyEditingSection.type === 'Brand Logos' && (
                          <div className="space-y-1.5 pt-2 border-t border-slate-100">
                            <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px]">Brand Partner Names</label>
                            <p className="text-[8px] text-slate-400">Comma-separated luxury brand labels</p>
                            <textarea
                              rows={3}
                              value={Array.isArray(currentlyEditingSection.settings.logos) ? currentlyEditingSection.settings.logos.join(', ') : (currentlyEditingSection.settings.logos || '')}
                              onChange={(e) => {
                                const arr = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                                handleUpdateSectionSettings('logos', arr);
                              }}
                              className="w-full text-xs border p-1.5 rounded bg-slate-50 font-medium resize-none"
                              placeholder="CHIPPY'S, FASTLANE, SWEETY., MIGHTY FURNITURES, CARA INDOORS, GOLDEN NET 109, avant garde"
                            />
                          </div>
                        )}

                        {/* CUSTOM COLLECTION PICKER FOR FEATURED COLLECTION */}
                        {currentlyEditingSection.type === 'Featured collection' && (
                          <div className="space-y-3 pt-1">
                            <div>
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8.5px] mb-1">Target Product Collection</label>
                              <select
                                value={currentlyEditingSection.settings.selectedCollectionId || ''}
                                onChange={(e) => handleUpdateSectionSettings('selectedCollectionId', e.target.value)}
                                className="w-full text-xs font-semibold border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-650 cursor-pointer"
                              >
                                <option value="">-- All Active Products (De-categorized) --</option>
                                {collections.map(c => (
                                  <option key={c.id} value={c.id}>{c.title}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8.5px]">Products To Display</label>
                                <span className="font-mono text-[9px] font-bold text-indigo-700 bg-indigo-50 px-1.5 rounded">{currentlyEditingSection.settings.itemsCount || 3} items</span>
                              </div>
                              <input 
                                type="range" 
                                min={2} 
                                max={12} 
                                value={currentlyEditingSection.settings.itemsCount || 3}
                                onChange={(e) => handleUpdateSectionSettings('itemsCount', parseInt(e.target.value))}
                                className="w-full h-1 text-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 bg-slate-200"
                              />
                            </div>
                          </div>
                        )}

                        {/* CUSTOM COLLECTION LIST COUNTER LIMIT */}
                        {currentlyEditingSection.type === 'Collection list' && (
                          <div className="space-y-4">
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8.5px]">Collections To Display</label>
                                <span className="font-mono text-[9px] font-bold text-indigo-700 bg-indigo-50 px-1.5 rounded">{currentlyEditingSection.settings.itemsCount || 4} categories</span>
                              </div>
                              <input 
                                type="range" 
                                min={1} 
                                max={12} 
                                value={currentlyEditingSection.settings.itemsCount || 4}
                                onChange={(e) => handleUpdateSectionSettings('itemsCount', parseInt(e.target.value))}
                                className="w-full h-1 text-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 bg-slate-200"
                              />
                            </div>

                            <div className="pt-3 border-t border-slate-100">
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8.5px] mb-1.5">Selected Collections</label>
                              <div className="space-y-1.5 max-h-[160px] overflow-y-auto border border-slate-200 p-2.5 rounded-xl bg-slate-50 shadow-inner scrollbar-thin">
                                {collections.map(c => {
                                  const selectedIds = currentlyEditingSection.settings.selectedCollectionIds || [];
                                  const isSelected = selectedIds.includes(c.id);
                                  return (
                                    <label key={c.id} className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer hover:text-slate-900 transition-colors py-0.5">
                                      <input
                                        type="checkbox"
                                        checked={isSelected}
                                        onChange={() => {
                                          let updatedIds;
                                          if (isSelected) {
                                            updatedIds = selectedIds.filter(id => id !== c.id);
                                          } else {
                                            updatedIds = [...selectedIds, c.id];
                                          }
                                          handleUpdateSectionSettings('selectedCollectionIds', updatedIds);
                                        }}
                                        className="rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                                      />
                                      <span className="truncate flex-1 text-[11px] leading-none">{c.title}</span>
                                      {c.image && (
                                        <img src={c.image} className="w-5 h-5 rounded object-cover border border-slate-200 shrink-0" alt="" referrerPolicy="no-referrer" />
                                      )}
                                    </label>
                                  );
                                })}
                                {collections.length === 0 && (
                                  <p className="text-[10px] text-slate-400 text-center py-2">No collections registered.</p>
                                )}
                              </div>
                              <p className="text-[8.5px] text-slate-400 mt-1.5 leading-tight">By default (if none are selected), the component queries and renders all available database categories up to the listing limit.</p>
                            </div>
                          </div>
                        )}

                        {/* CUSTOM MARQUEE IMAGES COUNTER LIMIT */}
                        {currentlyEditingSection.type === 'Marquee images' && (
                          <div>
                            <div className="flex justify-between items-center mb-1">
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8.5px]">Images Carousel Limit</label>
                              <span className="font-mono text-[9px] font-bold text-indigo-700 bg-indigo-50 px-1.5 rounded">{currentlyEditingSection.settings.itemsCount || 5} slide items</span>
                            </div>
                            <input 
                              type="range" 
                              min={3} 
                              max={10} 
                              value={currentlyEditingSection.settings.itemsCount || 5}
                              onChange={(e) => handleUpdateSectionSettings('itemsCount', parseInt(e.target.value))}
                              className="w-full h-1 text-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 bg-slate-200"
                            />
                          </div>
                        )}

                        {/* CUSTOM VIDEO BANNER LINK SOURCE CODE */}
                        {currentlyEditingSection.type === 'Video banner' && (
                          <div className="space-y-4 pt-1">
                            {/* YouTube URL input */}
                            <div>
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8.5px] mb-1">YouTube Video ID / URL</label>
                              <input
                                type="text"
                                placeholder="e.g. dQw4w9WgXcQ"
                                value={currentlyEditingSection.settings.videoUrl || ''}
                                onChange={(e) => handleUpdateSectionSettings('videoUrl', e.target.value)}
                                className="w-full text-xs font-semibold border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-650"
                              />
                              <p className="text-[8.5px] text-slate-400 mt-1">Provide the YouTube 11-char ID or URL. If blank, it will fall back to MP4 upload/link.</p>
                            </div>

                            {/* MP4 Video Uploader via Cloudinary & Database */}
                            <div className="border-t border-slate-100 pt-3 space-y-3">
                              <ImageUploadInput
                                label="Upload Cloudinary / MP4 Video File"
                                value={currentlyEditingSection.settings.videoMp4Url || ''}
                                onChange={(url) => handleUpdateSectionSettings('videoMp4Url', url)}
                                placeholder="https://res.cloudinary.com/... or upload local MP4"
                                accept="video/mp4,video/*"
                                resourceType="video"
                                allowMediaLibrary={true}
                              />

                              <ImageUploadInput
                                label="Video Poster / Fallback Image"
                                value={currentlyEditingSection.settings.imageUrl || ''}
                                onChange={(url) => handleUpdateSectionSettings('imageUrl', url)}
                                placeholder="Poster image displayed before video plays..."
                                accept="image/*"
                                resourceType="image"
                                allowMediaLibrary={true}
                              />
                            </div>

                            {/* Video Banner Overlay Content Customizer */}
                            <div className="border-t border-slate-100 pt-3 space-y-3">
                              <span className="block text-slate-650 font-bold uppercase tracking-wider text-[8.5px]">Banner Text & CTA Button</span>
                              
                              <div>
                                <label className="block text-slate-400 font-bold uppercase text-[7.5px] mb-0.5">Heading Title</label>
                                <input
                                  type="text"
                                  placeholder="Watch Our Laboratory Showcase"
                                  value={currentlyEditingSection.settings.title || ''}
                                  onChange={(e) => handleUpdateSectionSettings('title', e.target.value)}
                                  className="w-full text-xs border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-650"
                                />
                              </div>

                              <div>
                                <label className="block text-slate-400 font-bold uppercase text-[7.5px] mb-0.5">Description Paragraph</label>
                                <textarea
                                  rows={3}
                                  placeholder="Witness the bespoke pattern-making and tailoring process behind our seasonal capsules."
                                  value={currentlyEditingSection.settings.description || ''}
                                  onChange={(e) => handleUpdateSectionSettings('description', e.target.value)}
                                  className="w-full text-xs border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-650 resize-none leading-relaxed"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-slate-400 font-bold uppercase text-[7.5px] mb-0.5">Button Text</label>
                                  <input
                                    type="text"
                                    placeholder="Purchase Packs"
                                    value={currentlyEditingSection.settings.buttonText || ''}
                                    onChange={(e) => handleUpdateSectionSettings('buttonText', e.target.value)}
                                    className="w-full text-xs border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1"
                                  />
                                </div>
                                <div>
                                  <label className="block text-slate-400 font-bold uppercase text-[7.5px] mb-0.5">Button Action Link</label>
                                  <input
                                    type="text"
                                    placeholder="frontend-shop"
                                    value={currentlyEditingSection.settings.buttonLink || ''}
                                    onChange={(e) => handleUpdateSectionSettings('buttonLink', e.target.value)}
                                    className="w-full text-xs border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* BLOG POST EDITING SETTINGS */}
                        {currentlyEditingSection.type === 'Blog post' && (
                          <div className="space-y-3 pt-1">
                            <div>
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8.5px] mb-1">Columns in Desktop</label>
                              <select
                                value={currentlyEditingSection.settings.columnsDesktop || 3}
                                onChange={(e) => handleUpdateSectionSettings('columnsDesktop', parseInt(e.target.value))}
                                className="w-full text-xs font-semibold border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-650 cursor-pointer"
                              >
                                <option value={1}>1 Column</option>
                                <option value={2}>2 Columns</option>
                                <option value={3}>3 Columns</option>
                                <option value={4}>4 Columns</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8.5px] mb-1">Columns in Mobile</label>
                              <select
                                value={currentlyEditingSection.settings.columnsMobile || 1}
                                onChange={(e) => handleUpdateSectionSettings('columnsMobile', parseInt(e.target.value))}
                                className="w-full text-xs font-semibold border p-2 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-650 cursor-pointer"
                              >
                                <option value={1}>1 Column</option>
                                <option value={2}>2 Columns</option>
                              </select>
                            </div>
                          </div>
                        )}

                        {/* BRAND LIST EDITING SETTINGS */}
                        {(currentlyEditingSection.type === 'Brand list' || currentlyEditingSection.type === 'Brands we offer') && (
                          <div className="space-y-4 pt-1">
                            <div className="flex justify-between items-center">
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px]">Brand Logos Matrix</label>
                              <button
                                type="button"
                                onClick={() => {
                                  const list = currentlyEditingSection.settings.brandItems || [];
                                  const updated = [...list, { imageUrl: '/placeholder.png', linkUrl: 'frontend-shop', title: 'New Brand' }];
                                  handleUpdateSectionSettings('brandItems', updated);
                                }}
                                className="text-[9px] bg-indigo-50 text-indigo-700 hover:bg-indigo-100 p-1 px-2 rounded-md font-bold transition-all cursor-pointer uppercase tracking-wider"
                              >
                                + Add Brand
                              </button>
                            </div>

                            <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1 scrollbar-thin">
                              {(currentlyEditingSection.settings.brandItems || []).map((b, idx) => (
                                <div key={idx} className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg space-y-2 relative">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const list = [...(currentlyEditingSection.settings.brandItems || [])];
                                      list.splice(idx, 1);
                                      handleUpdateSectionSettings('brandItems', list);
                                    }}
                                    className="absolute top-1.5 right-1.5 text-slate-400 hover:text-rose-500 cursor-pointer p-0.5"
                                    title="Delete Brand Logo"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>

                                  <div className="text-[9px] font-black uppercase text-indigo-650 mb-1">Brand #{idx + 1}</div>

                                  <div>
                                    <label className="block text-[8px] font-bold text-slate-405 uppercase mb-0.5">Brand Name</label>
                                    <input
                                      type="text"
                                      value={b.title || ''}
                                      onChange={(e) => {
                                        const list = [...(currentlyEditingSection.settings.brandItems || [])];
                                        list[idx] = { ...list[idx], title: e.target.value };
                                        handleUpdateSectionSettings('brandItems', list);
                                      }}
                                      className="w-full text-[10px] border p-1 rounded bg-white focus:outline-none"
                                      placeholder="e.g. VELO Freeze"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[8px] font-bold text-slate-405 uppercase mb-0.5">Redirect Link (URL/Slug)</label>
                                    <input
                                      type="text"
                                      value={b.linkUrl || ''}
                                      onChange={(e) => {
                                        const list = [...(currentlyEditingSection.settings.brandItems || [])];
                                        list[idx] = { ...list[idx], linkUrl: e.target.value };
                                        handleUpdateSectionSettings('brandItems', list);
                                      }}
                                      className="w-full text-[10px] border p-1 rounded bg-white focus:outline-none font-mono"
                                      placeholder="e.g. frontend-shop / collections /pages/brands"
                                    />
                                  </div>

                                  <ImageUploadInput
                                    label="Upload Brand Logo Asset"
                                    value={b.imageUrl}
                                    onChange={(base64) => {
                                      const list = [...(currentlyEditingSection.settings.brandItems || [])];
                                      list[idx] = { ...list[idx], imageUrl: base64 };
                                      handleUpdateSectionSettings('brandItems', list);
                                    }}
                                  />
                                </div>
                              ))}
                              {(currentlyEditingSection.settings.brandItems || []).length === 0 && (
                                <p className="text-[10px] text-slate-400 text-center py-4">No brands in the list. Click "+ Add Brand" above.</p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* HOW IT WORKS EDITING SETTINGS */}
                        {currentlyEditingSection.type === 'How it works' && (
                          <div className="space-y-4 pt-1">
                            <div className="flex justify-between items-center">
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px]">How It Works Steps</label>
                              <button
                                type="button"
                                onClick={() => {
                                  const list = currentlyEditingSection.settings.stepItems || [];
                                  const updated = [...list, { number: String(list.length + 1), title: 'New Step', description: 'Enter step details here', imageUrl: '/placeholder.png' }];
                                  handleUpdateSectionSettings('stepItems', updated);
                                }}
                                className="text-[9px] bg-indigo-50 text-indigo-700 hover:bg-indigo-100 p-1 px-2 rounded-md font-bold transition-all cursor-pointer uppercase tracking-wider"
                              >
                                + Add Step
                              </button>
                            </div>

                            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1 scrollbar-thin">
                              {(currentlyEditingSection.settings.stepItems || []).map((step, idx) => (
                                <div key={idx} className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg space-y-2 relative">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const list = [...(currentlyEditingSection.settings.stepItems || [])];
                                      list.splice(idx, 1);
                                      const reindexed = list.map((item, i) => ({
                                        ...item,
                                        number: /^\d+$/.test(item.number) ? String(i + 1) : item.number
                                      }));
                                      handleUpdateSectionSettings('stepItems', reindexed);
                                    }}
                                    className="absolute top-1.5 right-1.5 text-slate-400 hover:text-rose-500 cursor-pointer p-0.5"
                                    title="Delete Step"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>

                                  <div className="text-[9px] font-black uppercase text-indigo-650 mb-1">Step #{idx + 1}</div>

                                  <div className="grid grid-cols-4 gap-2">
                                    <div className="col-span-1">
                                      <label className="block text-[8px] font-bold text-slate-405 uppercase mb-0.5">Step Number</label>
                                      <input
                                        type="text"
                                        value={step.number || ''}
                                        onChange={(e) => {
                                          const list = [...(currentlyEditingSection.settings.stepItems || [])];
                                          list[idx] = { ...list[idx], number: e.target.value };
                                          handleUpdateSectionSettings('stepItems', list);
                                        }}
                                        className="w-full text-[10px] border p-1 rounded bg-white text-center font-bold focus:outline-none"
                                        placeholder="e.g. 1"
                                      />
                                    </div>
                                    <div className="col-span-3">
                                      <label className="block text-[8px] font-bold text-slate-405 uppercase mb-0.5">Step Title</label>
                                      <input
                                        type="text"
                                        value={step.title || ''}
                                        onChange={(e) => {
                                          const list = [...(currentlyEditingSection.settings.stepItems || [])];
                                          list[idx] = { ...list[idx], title: e.target.value };
                                          handleUpdateSectionSettings('stepItems', list);
                                        }}
                                        className="w-full text-[10px] border p-1 rounded bg-white focus:outline-none font-semibold"
                                        placeholder="e.g. Choose your plan"
                                      />
                                    </div>
                                  </div>

                                  <div>
                                    <label className="block text-[8px] font-bold text-slate-455 uppercase mb-0.5">Description</label>
                                    <textarea
                                      value={step.description || ''}
                                      onChange={(e) => {
                                        const list = [...(currentlyEditingSection.settings.stepItems || [])];
                                        list[idx] = { ...list[idx], description: e.target.value };
                                        handleUpdateSectionSettings('stepItems', list);
                                      }}
                                      className="w-full text-[10px] border p-1 rounded bg-white focus:outline-none min-h-[40px] resize-y"
                                      placeholder="e.g. Select subscription plans"
                                    />
                                  </div>

                                  <ImageUploadInput
                                    label="Upload Step Illustration / Icon"
                                    value={step.imageUrl}
                                    onChange={(base64) => {
                                      const list = [...(currentlyEditingSection.settings.stepItems || [])];
                                      list[idx] = { ...list[idx], imageUrl: base64 };
                                      handleUpdateSectionSettings('stepItems', list);
                                    }}
                                  />
                                </div>
                              ))}
                              {(currentlyEditingSection.settings.stepItems || []).length === 0 && (
                                <p className="text-[10px] text-slate-400 text-center py-4">No steps added yet. Click "+ Add Step" above.</p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* PLANS SECTION EDITING SETTINGS */}
                        {currentlyEditingSection.type === 'Plans' && (
                          <div className="space-y-4 pt-1">
                            <div>
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px] mb-1">General Title</label>
                              <input
                                type="text"
                                value={currentlyEditingSection.settings.title || ''}
                                onChange={(e) => handleUpdateSectionSettings('title', e.target.value)}
                                className="w-full text-[10px] border p-2 rounded bg-white font-semibold focus:outline-none"
                                placeholder="CHOOSE YOUR PLAN"
                              />
                            </div>

                            <div>
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px] mb-1">General Subtitle / Description</label>
                              <textarea
                                value={currentlyEditingSection.settings.description || ''}
                                onChange={(e) => handleUpdateSectionSettings('description', e.target.value)}
                                className="w-full text-[10px] border p-2 rounded bg-white focus:outline-none min-h-[50px] resize-y"
                                placeholder="Flexible subscriptions. Premium brands. Serious savings."
                              />
                            </div>

                            <div>
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px] mb-1">Alert Badge Text</label>
                              <input
                                type="text"
                                value={currentlyEditingSection.settings.alertBadgeText || ''}
                                onChange={(e) => handleUpdateSectionSettings('alertBadgeText', e.target.value)}
                                className="w-full text-[10px] border p-2 rounded bg-white focus:outline-none"
                                placeholder="Most customers save up to £55/month"
                              />
                            </div>

                            <div>
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px] mb-1">Promo Top Banner Text</label>
                              <input
                                type="text"
                                value={currentlyEditingSection.settings.promoBannerText || ''}
                                onChange={(e) => handleUpdateSectionSettings('promoBannerText', e.target.value)}
                                className="w-full text-[10px] border p-2 rounded bg-white focus:outline-none"
                                placeholder="★ FIRST 50 SUBSCRIBERS - Get 10% OFF FOR LIFE >"
                              />
                            </div>

                            <div>
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px] mb-1">Background Color</label>
                              <div className="flex gap-2">
                                <input
                                  type="color"
                                  value={currentlyEditingSection.settings.backgroundColor || '#061229'}
                                  onChange={(e) => handleUpdateSectionSettings('backgroundColor', e.target.value)}
                                  className="w-10 h-7 border rounded p-0 cursor-pointer bg-transparent"
                                />
                                <input
                                  type="text"
                                  value={currentlyEditingSection.settings.backgroundColor || '#061229'}
                                  onChange={(e) => handleUpdateSectionSettings('backgroundColor', e.target.value)}
                                  className="w-24 text-[10px] border p-1 rounded bg-white text-center font-mono focus:outline-none"
                                />
                              </div>
                            </div>

                            <div className="border-t pt-4">
                              <label className="block text-slate-650 font-black uppercase tracking-wider text-[10px] mb-2">Edit Subscription Plans (4 tiers)</label>
                              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1 scrollbar-thin">
                                {(['lite', 'core', 'pro', 'ultimate'] as const).map((slug) => {
                                  const plansList = currentlyEditingSection.settings.planItems || [];
                                  let plan = plansList.find(p => p.slug === slug);
                                  
                                  // Fallback initialization if plan entry doesn't exist
                                  if (!plan) {
                                    plan = {
                                      slug,
                                      name: slug.toUpperCase(),
                                      subtitle: slug === 'lite' ? 'Best for getting started' : slug === 'core' ? 'Most flexible' : slug === 'pro' ? 'Best value' : 'Maximum savings',
                                      price: slug === 'lite' ? 27.99 : slug === 'core' ? 35.99 : slug === 'pro' ? 40.99 : 46.99,
                                      limit: slug === 'lite' ? 6 : slug === 'core' ? 8 : slug === 'pro' ? 10 : 12,
                                      saveAmountText: slug === 'lite' ? 'Save £5.00/month' : slug === 'core' ? 'Save £10.00/month' : slug === 'pro' ? 'Save £14.00/month' : 'Save £19.00/month',
                                      imageUrl: '',
                                      features: slug === 'lite' 
                                        ? ['6 premium cans', 'Flexible delivery', 'Change flavours anytime', 'Skip or pause anytime']
                                        : slug === 'core'
                                        ? ['8 premium cans', 'Lower price per can', 'Change or swap brands', 'Skip or pause anytime']
                                        : slug === 'pro'
                                        ? ['10 premium cans', 'FREE delivery 📦', 'Best price per can', 'Loyalty rewards boost', 'Skip or pause anytime']
                                        : ['12 premium cans', 'FREE delivery 📦', 'Lowest price per can', '£3.80 for any extra can', 'Skip or pause anytime'],
                                      isPopular: slug === 'pro'
                                    };
                                  }

                                  const updatePlanField = (key: string, val: any) => {
                                    const list = [...(currentlyEditingSection.settings.planItems || [])];
                                    const pIdx = list.findIndex(p => p.slug === slug);
                                    const updatedPlan = { ...plan, [key]: val };
                                    if (pIdx > -1) {
                                      list[pIdx] = updatedPlan;
                                    } else {
                                      list.push(updatedPlan);
                                    }
                                    handleUpdateSectionSettings('planItems', list);
                                  };

                                  return (
                                    <div key={slug} className="bg-slate-50 border border-slate-200 p-3 rounded-xl space-y-2.5">
                                      <div className="flex justify-between items-center border-b pb-1.5">
                                        <span className="text-[10px] font-black uppercase text-indigo-650">{slug.toUpperCase()} Plan</span>
                                        <label className="flex items-center gap-1.5 text-[9px] font-bold text-slate-600 uppercase cursor-pointer">
                                          <input
                                            type="checkbox"
                                            checked={!!plan.isPopular}
                                            onChange={(e) => updatePlanField('isPopular', e.target.checked)}
                                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3 w-3 cursor-pointer"
                                          />
                                          Popular / Highlighted
                                        </label>
                                      </div>

                                      <div className="grid grid-cols-2 gap-2">
                                        <div>
                                          <label className="block text-[8px] font-bold text-slate-405 uppercase mb-0.5">Plan Name</label>
                                          <input
                                            type="text"
                                            value={plan.name || ''}
                                            onChange={(e) => updatePlanField('name', e.target.value)}
                                            className="w-full text-[10px] border p-1 rounded bg-white font-bold focus:outline-none"
                                          />
                                        </div>
                                        <div>
                                          <label className="block text-[8px] font-bold text-slate-405 uppercase mb-0.5">Tagline / Subtitle</label>
                                          <input
                                            type="text"
                                            value={plan.subtitle || ''}
                                            onChange={(e) => updatePlanField('subtitle', e.target.value)}
                                            className="w-full text-[10px] border p-1 rounded bg-white font-semibold focus:outline-none"
                                          />
                                        </div>
                                      </div>

                                      <div className="grid grid-cols-3 gap-2">
                                        <div>
                                          <label className="block text-[8px] font-bold text-slate-405 uppercase mb-0.5">Price (£)</label>
                                          <input
                                            type="number"
                                            step="0.01"
                                            value={plan.price}
                                            onChange={(e) => updatePlanField('price', parseFloat(e.target.value) || 0)}
                                            className="w-full text-[10px] border p-1 rounded bg-white text-center font-bold focus:outline-none"
                                          />
                                        </div>
                                        <div>
                                          <label className="block text-[8px] font-bold text-slate-405 uppercase mb-0.5">Cans Limit</label>
                                          <input
                                            type="number"
                                            value={plan.limit}
                                            onChange={(e) => updatePlanField('limit', parseInt(e.target.value) || 0)}
                                            className="w-full text-[10px] border p-1 rounded bg-white text-center font-bold focus:outline-none"
                                          />
                                        </div>
                                        <div>
                                          <label className="block text-[8px] font-bold text-slate-405 uppercase mb-0.5">Savings text</label>
                                          <input
                                            type="text"
                                            value={plan.saveAmountText || ''}
                                            onChange={(e) => updatePlanField('saveAmountText', e.target.value)}
                                            className="w-full text-[10px] border p-1 rounded bg-white text-center font-semibold focus:outline-none"
                                            placeholder="Save £5.00/month"
                                          />
                                        </div>
                                      </div>

                                      {slug === 'ultimate' && (
                                        <div>
                                          <label className="block text-[8px] font-bold text-slate-405 uppercase mb-0.5">Extra Info Label (Red ribbon)</label>
                                          <input
                                            type="text"
                                            value={plan.extraText || ''}
                                            onChange={(e) => updatePlanField('extraText', e.target.value)}
                                            className="w-full text-[10px] border p-1 rounded bg-white focus:outline-none font-medium"
                                            placeholder="£3.80 for any additional can"
                                          />
                                        </div>
                                      )}

                                      <div>
                                        <label className="block text-[8px] font-bold text-slate-405 uppercase mb-0.5">Features (comma separated)</label>
                                        <input
                                          type="text"
                                          value={plan.features ? plan.features.join(', ') : ''}
                                          onChange={(e) => updatePlanField('features', e.target.value.split(',').map(s => s.trim()))}
                                          className="w-full text-[10px] border p-1 rounded bg-white focus:outline-none"
                                          placeholder="6 premium cans, Flexible delivery, Change flavours anytime"
                                        />
                                      </div>

                                      <ImageUploadInput
                                        label="Upload Plan Image Asset"
                                        value={plan.imageUrl}
                                        onChange={(base64) => updatePlanField('imageUrl', base64)}
                                      />
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* ICON WITH TEXT EDITING SETTINGS */}
                        {currentlyEditingSection.type === 'Icon with text' && (
                          <div className="space-y-4 pt-1">
                            <div className="flex justify-between items-center">
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px]">Features / Benefit items</label>
                              <button
                                type="button"
                                onClick={() => {
                                  const list = currentlyEditingSection.settings.iconItems || [];
                                  const updated = [...list, { iconName: 'Star', title: 'New Benefit', description: 'Describe your custom benefit here.', linkUrl: 'frontend-shop' }];
                                  handleUpdateSectionSettings('iconItems', updated);
                                }}
                                className="text-[9px] bg-indigo-50 text-indigo-700 hover:bg-indigo-100 p-1 px-2 rounded-md font-bold transition-all cursor-pointer uppercase tracking-wider"
                              >
                                + Add Benefit
                              </button>
                            </div>

                            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
                              {(currentlyEditingSection.settings.iconItems || []).map((item, idx) => (
                                <div key={idx} className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg space-y-2 relative">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const list = [...(currentlyEditingSection.settings.iconItems || [])];
                                      list.splice(idx, 1);
                                      handleUpdateSectionSettings('iconItems', list);
                                    }}
                                    className="absolute top-1.5 right-1.5 text-slate-400 hover:text-rose-500 cursor-pointer p-0.5"
                                    title="Delete Benefit item"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>

                                  <div className="text-[9px] font-black uppercase text-indigo-650 mb-1">Benefit #{idx + 1}</div>

                                  <div>
                                    <label className="block text-[8px] font-bold text-slate-400 uppercase mb-0.5">Icon Shape</label>
                                    <select
                                      value={item.iconName || 'Star'}
                                      onChange={(e) => {
                                        const list = [...(currentlyEditingSection.settings.iconItems || [])];
                                        list[idx] = { ...list[idx], iconName: e.target.value as any };
                                        handleUpdateSectionSettings('iconItems', list);
                                      }}
                                      className="w-full text-[10px] border p-1 rounded bg-white focus:outline-none focus:ring-1 focus:ring-indigo-650 cursor-pointer"
                                    >
                                      <option value="Truck">Truck (Delivery)</option>
                                      <option value="Zap">Zap (Lightning / Speed)</option>
                                      <option value="Shield">Shield (Secure / Private)</option>
                                      <option value="Clock">Clock (Time / Subscription)</option>
                                      <option value="Award">Award (Badge / Quality)</option>
                                      <option value="Package">Package (Box / Refill)</option>
                                      <option value="Heart">Heart (Loyalty / Healthcare)</option>
                                      <option value="HelpCircle">Help Circle (Support / FAQ)</option>
                                      <option value="Star">Star (Premium / Rating)</option>
                                    </select>
                                  </div>

                                  <div>
                                    <label className="block text-[8px] font-bold text-slate-400 uppercase mb-0.5">Title</label>
                                    <input
                                      type="text"
                                      value={item.title || ''}
                                      onChange={(e) => {
                                        const list = [...(currentlyEditingSection.settings.iconItems || [])];
                                        list[idx] = { ...list[idx], title: e.target.value };
                                        handleUpdateSectionSettings('iconItems', list);
                                      }}
                                      className="w-full text-[10px] border p-1 rounded bg-white focus:outline-none"
                                      placeholder="e.g. Delivered on your schedule"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[8px] font-bold text-slate-400 uppercase mb-0.5">Description</label>
                                    <textarea
                                      rows={2}
                                      value={item.description || ''}
                                      onChange={(e) => {
                                        const list = [...(currentlyEditingSection.settings.iconItems || [])];
                                        list[idx] = { ...list[idx], description: e.target.value };
                                        handleUpdateSectionSettings('iconItems', list);
                                      }}
                                      className="w-full text-[10px] border p-1 rounded bg-white focus:outline-none resize-none"
                                      placeholder="e.g. Flexible delivery, when you need it."
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[8px] font-bold text-slate-400 uppercase mb-0.5">Redirect Link / Tab</label>
                                    <input
                                      type="text"
                                      value={item.linkUrl || ''}
                                      onChange={(e) => {
                                        const list = [...(currentlyEditingSection.settings.iconItems || [])];
                                        list[idx] = { ...list[idx], linkUrl: e.target.value };
                                        handleUpdateSectionSettings('iconItems', list);
                                      }}
                                      className="w-full text-[10px] border p-1 rounded bg-white focus:outline-none font-mono"
                                      placeholder="e.g. frontend-shop or empty"
                                    />
                                  </div>
                                </div>
                              ))}
                              {(currentlyEditingSection.settings.iconItems || []).length === 0 && (
                                <p className="text-[10px] text-slate-400 text-center py-4">No benefits in the list. Click "+ Add Benefit" above.</p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* TRUST BADGES EDITING SETTINGS */}
                        {currentlyEditingSection.type === 'Trust badges' && (
                          <div className="space-y-4 pt-1">
                            <div className="flex justify-between items-center">
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px]">Trust Badge Items</label>
                              <button
                                type="button"
                                onClick={() => {
                                  const list = currentlyEditingSection.settings.trustBadges || [];
                                  const updated = [...list, { iconType: 'badge' as const, title: 'NEW TRUST BADGE', description: 'Enter trust description.' }];
                                  handleUpdateSectionSettings('trustBadges', updated);
                                }}
                                className="text-[9px] bg-indigo-50 text-indigo-700 hover:bg-indigo-100 p-1 px-2 rounded-md font-bold transition-all cursor-pointer uppercase tracking-wider"
                              >
                                + Add Badge
                              </button>
                            </div>

                            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
                              {(currentlyEditingSection.settings.trustBadges || []).map((item, idx) => (
                                <div key={idx} className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg space-y-2 relative">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const list = [...(currentlyEditingSection.settings.trustBadges || [])];
                                      list.splice(idx, 1);
                                      handleUpdateSectionSettings('trustBadges', list);
                                    }}
                                    className="absolute top-1.5 right-1.5 text-slate-400 hover:text-rose-500 cursor-pointer p-0.5"
                                    title="Delete Trust Badge"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>

                                  <div className="text-[9px] font-black uppercase text-indigo-650 mb-1">Badge #{idx + 1}</div>

                                  <div>
                                    <label className="block text-[8px] font-bold text-slate-400 uppercase mb-0.5">Icon Shape</label>
                                    <select
                                      value={item.iconType || 'badge'}
                                      onChange={(e) => {
                                        const list = [...(currentlyEditingSection.settings.trustBadges || [])];
                                        list[idx] = { ...list[idx], iconType: e.target.value as any };
                                        handleUpdateSectionSettings('trustBadges', list);
                                      }}
                                      className="w-full text-[10px] border p-1 rounded bg-white focus:outline-none focus:ring-1 focus:ring-indigo-650 cursor-pointer"
                                    >
                                      <option value="badge">Gold Badge (Authentic)</option>
                                      <option value="shield">Shield Check (Quality)</option>
                                      <option value="globe">Globe (Global)</option>
                                      <option value="tag">Price Tag (Member Pricing)</option>
                                    </select>
                                  </div>

                                  <div>
                                    <label className="block text-[8px] font-bold text-slate-400 uppercase mb-0.5">Title</label>
                                    <input
                                      type="text"
                                      value={item.title || ''}
                                      onChange={(e) => {
                                        const list = [...(currentlyEditingSection.settings.trustBadges || [])];
                                        list[idx] = { ...list[idx], title: e.target.value };
                                        handleUpdateSectionSettings('trustBadges', list);
                                      }}
                                      className="w-full text-[10px] border p-1 rounded bg-white focus:outline-none"
                                      placeholder="e.g. 100% AUTHENTIC"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[8px] font-bold text-slate-400 uppercase mb-0.5">Description</label>
                                    <textarea
                                      rows={2}
                                      value={item.description || ''}
                                      onChange={(e) => {
                                        const list = [...(currentlyEditingSection.settings.trustBadges || [])];
                                        list[idx] = { ...list[idx], description: e.target.value };
                                        handleUpdateSectionSettings('trustBadges', list);
                                      }}
                                      className="w-full text-[10px] border p-1 rounded bg-white focus:outline-none resize-none"
                                      placeholder="e.g. Direct from official suppliers."
                                    />
                                  </div>
                                </div>
                              ))}
                              {(currentlyEditingSection.settings.trustBadges || []).length === 0 && (
                                <p className="text-[10px] text-slate-400 text-center py-4">No trust badges in the list. Click "+ Add Badge" above.</p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* FAQS EDITING SETTINGS */}
                        {currentlyEditingSection.type === 'FAQs' && (
                          <div className="space-y-4 pt-1">
                            <div>
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8.5px] mb-1">Section Title</label>
                              <input
                                type="text"
                                value={currentlyEditingSection.settings.title || ''}
                                onChange={(e) => handleUpdateSectionSettings('title', e.target.value)}
                                className="w-full text-xs font-semibold border p-2 rounded bg-slate-50 focus:outline-none"
                                placeholder="e.g. Frequently Asked Questions"
                              />
                            </div>

                            <div className="flex justify-between items-center pt-2">
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[9px]">FAQ Items</label>
                              <button
                                type="button"
                                onClick={() => {
                                  const list = currentlyEditingSection.settings.faqItems || [
                                    { q: 'Is delivery fully tracked?', a: 'Yes, all orders over shipping thresholds generate functional, real-time Royal Mail / European carrier tracking codes emailed instantly upon dispatch.' },
                                    { q: 'What materials are used?', a: 'Crafted exclusively from organic long-staple cotton, virgin wool, and sustainable fibers.' },
                                    { q: 'How do size exchanges work?', a: 'We offer complimentary pre-paid return slips for fast exchanges on all orders within 30 days.' }
                                  ];
                                  const updated = [...list, { q: 'New Question?', a: 'Enter answer text.' }];
                                  handleUpdateSectionSettings('faqItems', updated);
                                }}
                                className="text-[9px] bg-indigo-50 text-indigo-700 hover:bg-indigo-100 p-1 px-2 rounded-md font-bold transition-all cursor-pointer uppercase tracking-wider"
                              >
                                + Add FAQ
                              </button>
                            </div>

                            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
                              {(currentlyEditingSection.settings.faqItems || [
                                { q: 'Is delivery fully tracked?', a: 'Yes, all orders over shipping thresholds generate functional, real-time Royal Mail / European carrier tracking codes emailed instantly upon dispatch.' },
                                { q: 'What materials are used?', a: 'Crafted exclusively from organic long-staple cotton, virgin wool, and sustainable fibers.' },
                                { q: 'How do size exchanges work?', a: 'We offer complimentary pre-paid return slips for fast exchanges on all orders within 30 days.' }
                              ]).map((item: any, idx: number) => (
                                <div key={idx} className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg space-y-2 relative">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const defaultList = currentlyEditingSection.settings.faqItems || [
                                        { q: 'Is delivery fully tracked?', a: 'Yes, all orders over shipping thresholds generate functional, real-time Royal Mail / European carrier tracking codes emailed instantly upon dispatch.' },
                                        { q: 'What materials are used?', a: 'Crafted exclusively from organic long-staple cotton, virgin wool, and sustainable fibers.' },
                                        { q: 'How do size exchanges work?', a: 'We offer complimentary pre-paid return slips for fast exchanges on all orders within 30 days.' }
                                      ];
                                      const list = [...defaultList];
                                      list.splice(idx, 1);
                                      handleUpdateSectionSettings('faqItems', list);
                                    }}
                                    className="absolute top-1.5 right-1.5 text-slate-400 hover:text-rose-500 cursor-pointer p-0.5"
                                    title="Delete FAQ"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>

                                  <div className="text-[9px] font-black uppercase text-indigo-650 mb-1">FAQ #{idx + 1}</div>

                                  <div>
                                    <label className="block text-[8px] font-bold text-slate-400 uppercase mb-0.5">Question</label>
                                    <input
                                      type="text"
                                      value={item.q || ''}
                                      onChange={(e) => {
                                        const defaultList = currentlyEditingSection.settings.faqItems || [
                                          { q: 'Is delivery fully tracked?', a: 'Yes, all orders over shipping thresholds generate functional, real-time Royal Mail / European carrier tracking codes emailed instantly upon dispatch.' },
                                          { q: 'What materials are used?', a: 'Crafted exclusively from organic long-staple cotton, virgin wool, and sustainable fibers.' },
                                          { q: 'How do size exchanges work?', a: 'We offer complimentary pre-paid return slips for fast exchanges on all orders within 30 days.' }
                                        ];
                                        const list = [...defaultList];
                                        list[idx] = { ...list[idx], q: e.target.value };
                                        handleUpdateSectionSettings('faqItems', list);
                                      }}
                                      className="w-full text-[10px] border p-1 rounded bg-white focus:outline-none"
                                      placeholder="Question?"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[8px] font-bold text-slate-400 uppercase mb-0.5">Answer</label>
                                    <textarea
                                      rows={2}
                                      value={item.a || ''}
                                      onChange={(e) => {
                                        const defaultList = currentlyEditingSection.settings.faqItems || [
                                          { q: 'Is delivery fully tracked?', a: 'Yes, all orders over shipping thresholds generate functional, real-time Royal Mail / European carrier tracking codes emailed instantly upon dispatch.' },
                                          { q: 'What materials are used?', a: 'Crafted exclusively from organic long-staple cotton, virgin wool, and sustainable fibers.' },
                                          { q: 'How do size exchanges work?', a: 'We offer complimentary pre-paid return slips for fast exchanges on all orders within 30 days.' }
                                        ];
                                        const list = [...defaultList];
                                        list[idx] = { ...list[idx], a: e.target.value };
                                        handleUpdateSectionSettings('faqItems', list);
                                      }}
                                      className="w-full text-[10px] border p-1 rounded bg-white focus:outline-none resize-none"
                                      placeholder="Answer."
                                    />
                                  </div>
                                </div>
                              ))}
                              {(currentlyEditingSection.settings.faqItems || []).length === 0 && (
                                <p className="text-[10px] text-slate-400 text-center py-4">No FAQ items. Click "+ Add FAQ" above.</p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* CLEARANCE SALE EDITING SETTINGS */}
                        {currentlyEditingSection.type === 'Clearance Sale' && (
                          <div className="space-y-4 pt-1">
                            <div>
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8.5px] mb-1">Section Title</label>
                              <input
                                type="text"
                                value={currentlyEditingSection.settings.title || ''}
                                onChange={(e) => handleUpdateSectionSettings('title', e.target.value)}
                                className="w-full text-xs font-semibold border p-2 rounded bg-slate-50 focus:outline-none focus:border-indigo-500 transition-colors"
                                placeholder="e.g. Clearance Sale Event"
                              />
                            </div>

                            <div>
                              <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8.5px] mb-1">Section Description</label>
                              <textarea
                                rows={2}
                                value={currentlyEditingSection.settings.description || ''}
                                onChange={(e) => handleUpdateSectionSettings('description', e.target.value)}
                                className="w-full text-xs font-semibold border p-2 rounded bg-slate-50 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                                placeholder="Section subtitle or description..."
                              />
                            </div>

                            <div className="pt-3 border-t border-slate-100">
                              <div className="flex justify-between items-center mb-1.5">
                                <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8.5px]">Clearance Products</label>
                                <span className="font-mono text-[9px] font-bold text-red-700 bg-red-50 px-1.5 rounded">{(currentlyEditingSection.settings.selectedProductIds || []).length} selected</span>
                              </div>
                              <div className="space-y-1.5 max-h-[220px] overflow-y-auto border border-slate-200 p-2.5 rounded-xl bg-slate-50 shadow-inner scrollbar-thin">
                                {products.map(p => {
                                  const selectedIds = currentlyEditingSection.settings.selectedProductIds || [];
                                  const isSelected = selectedIds.includes(p.id);
                                  return (
                                    <label key={p.id} className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer hover:text-slate-900 transition-colors py-1 border-b border-slate-100/60 last:border-none">
                                      <input
                                        type="checkbox"
                                        checked={isSelected}
                                        onChange={() => {
                                          let updatedIds;
                                          if (isSelected) {
                                            updatedIds = selectedIds.filter(id => id !== p.id);
                                          } else {
                                            updatedIds = [...selectedIds, p.id];
                                          }
                                          handleUpdateSectionSettings('selectedProductIds', updatedIds);
                                        }}
                                        className="rounded border-slate-300 text-red-650 focus:ring-red-500 h-3.5 w-3.5 cursor-pointer"
                                      />
                                      {p.image && (
                                        <img src={p.image} className="w-7 h-7 rounded object-contain border border-slate-200 shrink-0 bg-white p-0.5" alt="" referrerPolicy="no-referrer" />
                                      )}
                                      <div className="flex-1 min-w-0">
                                        <div className="truncate text-[11px] font-bold leading-tight">{p.title}</div>
                                        <div className="text-[9px] text-slate-400 font-mono">£{p.price.toFixed(2)} • {p.vendor}</div>
                                      </div>
                                    </label>
                                  );
                                })}
                                {products.length === 0 && (
                                  <p className="text-[10px] text-slate-400 text-center py-4">No products in catalog.</p>
                                )}
                              </div>
                              <p className="text-[8.5px] text-slate-400 mt-1.5 leading-tight">Check the products you want to feature on the Clearance Sale section of the page layout.</p>
                            </div>
                          </div>
                        )}

                        {/* Image asset url selector */}
                        {currentlyEditingSection.settings.imageUrl !== undefined && currentlyEditingSection.type !== 'Slideshow' && (
                          <ImageUploadInput
                            label="Cover Image asset"
                            value={currentlyEditingSection.settings.imageUrl}
                            onChange={(base64) => handleUpdateSectionSettings('imageUrl', base64)}
                          />
                        )}

                        {/* Width toggle controls - Premium Selector Button Group */}
                        <div className="space-y-1.5 pt-2">
                          <label className="block text-slate-650 font-bold uppercase tracking-wider text-[8px]">Section container width</label>
                          <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200/60">
                            <button
                              type="button"
                              onClick={() => handleUpdateSectionSettings('fullWidth', false)}
                              className={`text-[9.5px] font-extrabold py-1.5 px-2 rounded-md transition-all cursor-pointer text-center ${
                                !currentlyEditingSection.settings.fullWidth
                                  ? 'bg-white text-indigo-650 shadow-xs border border-slate-250/20'
                                  : 'text-slate-500 hover:text-slate-850'
                              }`}
                            >
                              Page Bounded
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateSectionSettings('fullWidth', true)}
                              className={`text-[9.5px] font-extrabold py-1.5 px-2 rounded-md transition-all cursor-pointer text-center ${
                                currentlyEditingSection.settings.fullWidth
                                  ? 'bg-white text-indigo-650 shadow-xs border border-slate-250/20'
                                  : 'text-slate-500 hover:text-slate-850'
                              }`}
                            >
                              Edge-to-Edge Wide
                            </button>
                          </div>
                        </div>

                        {/* Colors setting options */}
                        <div className="grid grid-cols-2 gap-3 pt-2">
                          <div>
                            <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">BG Hex Color</label>
                            <input
                              type="color"
                              value={currentlyEditingSection.settings.backgroundColor}
                              onChange={(e) => handleUpdateSectionSettings('backgroundColor', e.target.value)}
                              className="w-full h-8 border rounded cursor-pointer bg-slate-50"
                            />
                          </div>
                          <div>
                            <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1 font-sans">Title Text Hex</label>
                            <input
                              type="color"
                              value={currentlyEditingSection.settings.headingColor}
                              onChange={(e) => handleUpdateSectionSettings('headingColor', e.target.value)}
                              className="w-full h-8 border rounded cursor-pointer bg-slate-50"
                            />
                          </div>
                          <div>
                            <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1 font-sans">Body Text Hex</label>
                            <input
                              type="color"
                              value={currentlyEditingSection.settings.textColor || '#64748B'}
                              onChange={(e) => handleUpdateSectionSettings('textColor', e.target.value)}
                              className="w-full h-8 border rounded cursor-pointer bg-slate-50"
                            />
                          </div>
                          {currentlyEditingSection.settings.iconColor !== undefined && (
                            <div>
                              <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1 font-sans">Icon Hex Color</label>
                              <input
                                type="color"
                                value={currentlyEditingSection.settings.iconColor || '#4F46E5'}
                                onChange={(e) => handleUpdateSectionSettings('iconColor', e.target.value)}
                                className="w-full h-8 border rounded cursor-pointer bg-slate-50"
                              />
                            </div>
                          )}
                        </div>

                        {/* --- ADVANCED LAYOUT & TYPOGRAPHY BUILDER (PADDINGS, ALIGNMENT, SIZES) --- */}
                        <div className="border-t border-slate-200/60 pt-4 space-y-3.5">
                          <span className="block text-slate-800 font-extrabold uppercase tracking-wider text-[9px] flex items-center gap-1">
                            <Settings className="h-3 w-3 text-indigo-650" />
                            Layout & Spacing Controls
                          </span>

                          {/* Padding Adjusters */}
                          <div className="space-y-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200/55">
                            <div>
                              <div className="flex justify-between items-center mb-1 text-[8px] font-bold text-slate-500 uppercase tracking-wider">
                                <span>Top Padding</span>
                                <span className="font-mono text-indigo-600">{currentlyEditingSection.settings.paddingTop !== undefined ? currentlyEditingSection.settings.paddingTop : 'Default'} px</span>
                              </div>
                              <input
                                type="range"
                                min="0"
                                max="160"
                                step="8"
                                value={currentlyEditingSection.settings.paddingTop !== undefined ? currentlyEditingSection.settings.paddingTop : 32}
                                onChange={(e) => handleUpdateSectionSettings('paddingTop', parseInt(e.target.value, 10))}
                                className="w-full accent-indigo-600 cursor-pointer"
                              />
                            </div>

                            <div>
                              <div className="flex justify-between items-center mb-1 text-[8px] font-bold text-slate-500 uppercase tracking-wider">
                                <span>Bottom Padding</span>
                                <span className="font-mono text-indigo-600">{currentlyEditingSection.settings.paddingBottom !== undefined ? currentlyEditingSection.settings.paddingBottom : 'Default'} px</span>
                              </div>
                              <input
                                type="range"
                                min="0"
                                max="160"
                                step="8"
                                value={currentlyEditingSection.settings.paddingBottom !== undefined ? currentlyEditingSection.settings.paddingBottom : 32}
                                onChange={(e) => handleUpdateSectionSettings('paddingBottom', parseInt(e.target.value, 10))}
                                className="w-full accent-indigo-600 cursor-pointer"
                              />
                            </div>

                            <div>
                              <div className="flex justify-between items-center mb-1 text-[8px] font-bold text-slate-500 uppercase tracking-wider">
                                <span>Horizontal Spacing (X-Padding)</span>
                                <span className="font-mono text-indigo-600">{currentlyEditingSection.settings.paddingSide !== undefined ? currentlyEditingSection.settings.paddingSide : 'Default'} px</span>
                              </div>
                              <input
                                type="range"
                                min="0"
                                max="80"
                                step="4"
                                value={currentlyEditingSection.settings.paddingSide !== undefined ? currentlyEditingSection.settings.paddingSide : 16}
                                onChange={(e) => handleUpdateSectionSettings('paddingSide', parseInt(e.target.value, 10))}
                                className="w-full accent-indigo-600 cursor-pointer"
                              />
                            </div>
                          </div>

                          {/* Typography sizes */}
                          <div className="space-y-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200/55">
                            <span className="block text-slate-700 font-extrabold text-[8px] uppercase tracking-wider mb-1">Typography & Font Sizes</span>
                            
                            <div>
                              <div className="flex justify-between items-center mb-1 text-[8px] font-bold text-slate-500 uppercase">
                                <span>Heading Font Size</span>
                                <span className="font-mono text-indigo-600">{currentlyEditingSection.settings.titleFontSize || 'Default'} px</span>
                              </div>
                              <input
                                type="range"
                                min="12"
                                max="64"
                                step="2"
                                value={currentlyEditingSection.settings.titleFontSize || 30}
                                onChange={(e) => handleUpdateSectionSettings('titleFontSize', parseInt(e.target.value, 10))}
                                className="w-full accent-indigo-600 cursor-pointer"
                              />
                            </div>

                            <div>
                              <div className="flex justify-between items-center mb-1 text-[8px] font-bold text-slate-500 uppercase">
                                <span>Body / Subtitle Font Size</span>
                                <span className="font-mono text-indigo-600">{currentlyEditingSection.settings.bodyFontSize || 'Default'} px</span>
                              </div>
                              <input
                                type="range"
                                min="10"
                                max="24"
                                step="1"
                                value={currentlyEditingSection.settings.bodyFontSize || 14}
                                onChange={(e) => handleUpdateSectionSettings('bodyFontSize', parseInt(e.target.value, 10))}
                                className="w-full accent-indigo-600 cursor-pointer"
                              />
                            </div>

                            {/* Text Alignment Button Group */}
                            <div>
                              <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Content Alignment</label>
                              <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg border border-slate-250/50">
                                {['left', 'center', 'right'].map((align) => (
                                  <button
                                    key={align}
                                    type="button"
                                    onClick={() => handleUpdateSectionSettings('alignment', align)}
                                    className={`text-[9px] font-extrabold py-1 px-1.5 rounded-md transition-all cursor-pointer text-center capitalize ${
                                      (currentlyEditingSection.settings.alignment || 'center') === align
                                        ? 'bg-white text-indigo-650 shadow-xs border border-slate-250/20'
                                        : 'text-slate-500 hover:text-slate-800'
                                    }`}
                                  >
                                    {align}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Button styling customizer (if exists or can be toggled) */}
                          <div className="space-y-2.5 bg-slate-50 p-2.5 rounded-xl border border-slate-200/55">
                            <span className="block text-slate-700 font-extrabold text-[8px] uppercase tracking-wider">Button Customization</span>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[8px] font-bold text-slate-400 uppercase mb-1">Button BG Hex</label>
                                <input
                                  type="color"
                                  value={currentlyEditingSection.settings.buttonBgColor || '#D4AF37'}
                                  onChange={(e) => handleUpdateSectionSettings('buttonBgColor', e.target.value)}
                                  className="w-full h-7 border rounded cursor-pointer bg-slate-50 animate-none p-0"
                                />
                              </div>
                              <div>
                                <label className="block text-[8px] font-bold text-slate-400 uppercase mb-1">Button Text Hex</label>
                                <input
                                  type="color"
                                  value={currentlyEditingSection.settings.buttonTextColor || '#000000'}
                                  onChange={(e) => handleUpdateSectionSettings('buttonTextColor', e.target.value)}
                                  className="w-full h-7 border rounded cursor-pointer bg-slate-50 animate-none p-0"
                                />
                              </div>
                            </div>
                            
                            <div>
                              <label className="block text-[8px] font-bold text-slate-400 uppercase mb-1">Corner Roundness</label>
                              <select
                                value={currentlyEditingSection.settings.buttonRoundness || 'rounded-lg'}
                                onChange={(e) => handleUpdateSectionSettings('buttonRoundness', e.target.value)}
                                className="w-full text-[9px] border p-1 rounded bg-white cursor-pointer"
                              >
                                <option value="rounded-none">Square (rounded-none)</option>
                                <option value="rounded">Soft (rounded)</option>
                                <option value="rounded-lg">Regular (rounded-lg)</option>
                                <option value="rounded-xl">Bubble (rounded-xl)</option>
                                <option value="rounded-full">Pill (rounded-full)</option>
                              </select>
                            </div>
                          </div>
                        </div>

                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400 py-6 text-center">Click on any module section inside simulator preview to load options.</p>
                    )}

                  </div>
                </div>

              </div>
              </div>
            )}

          </div>
        )}

        {/* 6. FILES MANAGER BLOCK */}
        {activeTab === 'files' && (() => {
          const totalMedia = files.length;
          const videosCount = files.filter(isVideoAsset).length;
          const imagesCount = totalMedia - videosCount;
          const cdnCount = files.filter(f => f.url?.includes('cloudinary')).length;

          return (
            <div className="space-y-5">
              {/* Storage Summary & Cloudinary Settings */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                    <Cloud className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">Media Asset Library</h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5 tabular-nums">
                      <span>{totalMedia} total files</span>
                      <span aria-hidden="true">·</span>
                      <span>{imagesCount} images</span>
                      <span aria-hidden="true">·</span>
                      <span>{videosCount} videos</span>
                      <span aria-hidden="true">·</span>
                      <span>{cdnCount} Cloudinary CDN</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowCloudinaryConfigModal(true)}
                    className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Settings className="h-3.5 w-3.5 text-slate-500" />
                    <span>Cloudinary Credentials</span>
                  </button>
                </div>
              </div>

              {/* Filter & Grid Controls Toolbar */}
              <div className="flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-3 bg-white border border-slate-200 p-3.5 rounded-xl">
                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
                  <div className="relative w-full sm:w-64">
                    <input
                      type="text"
                      placeholder="Filter media by filename or alt text..."
                      value={fileQuery}
                      onChange={(e) => setFileQuery(e.target.value)}
                      className="w-full text-xs py-2 pr-3 pl-8 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400 bg-slate-50/70 text-slate-800"
                    />
                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  </div>

                  {/* Type Filter Segmented Control */}
                  <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70 self-start">
                    {([
                      { id: 'all', label: 'All Media' },
                      { id: 'image', label: 'Images' },
                      { id: 'video', label: 'Videos' },
                    ] as const).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setFileTypeFilter(tab.id)}
                        className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          fileTypeFilter === tab.id
                            ? 'bg-white text-slate-900 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Grid / List View Switch */}
                  <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70 self-start">
                    <button
                      type="button"
                      onClick={() => setFileViewMode('grid')}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                        fileViewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                      }`}
                      title="Grid view"
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                      <span>Grid</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFileViewMode('list')}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                        fileViewMode === 'list' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                      }`}
                      title="List view"
                    >
                      <List className="h-3.5 w-3.5" />
                      <span>List</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {filteredFiles.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleSelectAllFiles(selectedFileIds.length !== filteredFiles.length)}
                      className="bg-white hover:bg-slate-50 border border-slate-200 font-semibold py-2 px-3 rounded-lg text-xs text-slate-700 cursor-pointer whitespace-nowrap"
                    >
                      {selectedFileIds.length === filteredFiles.length && filteredFiles.length > 0 ? 'Deselect All' : 'Select All'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleExportFiles}
                    className="bg-white hover:bg-slate-50 border border-slate-200 font-semibold py-2 px-3 rounded-lg text-xs text-slate-700 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                    title="Export all media files list to JSON backup file"
                  >
                    <Download className="h-3.5 w-3.5 text-slate-500" /> Export
                  </button>

                  <label
                    className="bg-white hover:bg-slate-50 border border-slate-200 font-semibold py-2 px-3 rounded-lg text-xs text-slate-700 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                    title="Import media files from JSON backup"
                  >
                    <Upload className="h-3.5 w-3.5 text-slate-500" /> Import
                    <input
                      type="file"
                      accept=".json"
                      className="hidden"
                      onChange={handleImportFiles}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowAddFile(true)}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" /> Upload Asset
                  </button>
                </div>
              </div>

              {/* Files Container (Grid Default + List Switch) */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                {selectedFileIds.length > 0 && (
                  <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        className="rounded border-slate-300 text-slate-900 focus:ring-slate-500 h-4 w-4 cursor-pointer"
                        checked={filteredFiles.length > 0 && filteredFiles.every(f => selectedFileIds.includes(f.id))}
                        onChange={(e) => handleSelectAllFiles(e.target.checked)}
                      />
                      <span className="text-xs font-semibold text-slate-800 tabular-nums">
                        {selectedFileIds.length} selected
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleBulkDeleteFiles}
                      className="px-3 py-1.5 bg-white hover:bg-rose-50 border border-rose-200 rounded-lg text-xs font-semibold text-rose-700 transition cursor-pointer flex items-center gap-1.5"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete Selected
                    </button>
                  </div>
                )}

                {filteredFiles.length === 0 ? (
                  <div className="py-16 px-6 text-center space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                      <HardDrive className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">No media assets found</p>
                      <p className="text-xs text-slate-500 mt-0.5">Upload images or videos to manage them in your library grid.</p>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      {(fileQuery || fileTypeFilter !== 'all') && (
                        <button
                          type="button"
                          onClick={() => { setFileQuery(''); setFileTypeFilter('all'); }}
                          className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                        >
                          Clear Filters
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowAddFile(true)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                      >
                        Upload First Asset
                      </button>
                    </div>
                  </div>
                ) : fileViewMode === 'grid' ? (
                  <div className="p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {filteredFiles.map((file) => {
                      const isVid = isVideoAsset(file);
                      const isChecked = selectedFileIds.includes(file.id);
                      const isCopied = copiedFileId === file.id;

                      return (
                        <div
                          key={file.id}
                          className={`group border rounded-xl overflow-hidden bg-white transition-all flex flex-col ${
                            isChecked ? 'border-slate-900 ring-1 ring-slate-900' : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {/* Media Thumbnail Stage */}
                          <div
                            onClick={() => setPreviewFileModal(file)}
                            className="relative aspect-4/3 bg-slate-100 overflow-hidden cursor-pointer"
                          >
                            {isVid ? (
                              <div className="w-full h-full bg-slate-900 relative flex items-center justify-center">
                                <video src={file.url} className="w-full h-full object-cover opacity-85" preload="metadata" />
                                <div className="w-9 h-9 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-md absolute">
                                  <Play className="h-4 w-4 fill-slate-900 ml-0.5" />
                                </div>
                              </div>
                            ) : (
                              <img
                                src={file.url}
                                alt={file.altText || file.fileName}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                referrerPolicy="no-referrer"
                              />
                            )}

                            {/* Selection Checkbox */}
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className={`absolute top-2.5 left-2.5 z-10 transition-opacity ${
                                isChecked ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                              }`}
                            >
                              <input
                                type="checkbox"
                                className="rounded border-slate-300 bg-white text-slate-900 focus:ring-slate-500 h-4 w-4 cursor-pointer shadow-xs"
                                checked={isChecked}
                                onChange={(e) => handleSelectFile(file.id, e.target.checked)}
                              />
                            </div>

                            {/* Quick Hover Scrim & Actions */}
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-2.5 pt-6 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between gap-1">
                              <span className="text-[10px] font-medium text-white/95 truncate">
                                {file.size}
                              </span>
                              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  onClick={() => handleCopyFileUrl(file)}
                                  className="p-1.5 rounded-md bg-white/90 hover:bg-white text-slate-800 cursor-pointer"
                                  title="Copy asset URL"
                                >
                                  {isCopied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPreviewFileModal(file)}
                                  className="p-1.5 rounded-md bg-white/90 hover:bg-white text-slate-800 cursor-pointer"
                                  title="Inspect asset"
                                >
                                  <Eye className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Card Metadata & Footer */}
                          <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                {isVid ? (
                                  <Film className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                                ) : (
                                  <ImageIcon className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                )}
                                <p
                                  onClick={() => setPreviewFileModal(file)}
                                  className="text-xs font-semibold text-slate-900 truncate cursor-pointer hover:text-indigo-700"
                                  title={file.fileName}
                                >
                                  {file.fileName}
                                </p>
                              </div>
                              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                {file.altText || file.references || 'Storefront Asset'}
                              </p>
                            </div>

                            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                              <span className="truncate">
                                {file.url?.includes('cloudinary') ? 'Cloudinary' : 'Database'}
                                <span aria-hidden="true"> · </span>
                                <span className="tabular-nums">{file.size}</span>
                              </span>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleCopyFileUrl(file)}
                                  className="px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded cursor-pointer"
                                >
                                  {isCopied ? 'Copied' : 'Copy'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteFile(file.id)}
                                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                                  title="Delete asset"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] text-slate-500 font-semibold">
                          <th className="py-3 px-4 w-11 text-center">
                            <input
                              type="checkbox"
                              className="rounded border-slate-300 text-slate-900 focus:ring-slate-500 h-4 w-4 cursor-pointer"
                              checked={filteredFiles.length > 0 && filteredFiles.every(f => selectedFileIds.includes(f.id))}
                              onChange={(e) => handleSelectAllFiles(e.target.checked)}
                            />
                          </th>
                          <th className="py-3 px-4">Asset</th>
                          <th className="py-3 px-4">Alt Text</th>
                          <th className="py-3 px-4">Storage</th>
                          <th className="py-3 px-4">Size</th>
                          <th className="py-3 px-4">Added</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredFiles.map(file => {
                          const isVid = isVideoAsset(file);
                          const isCopied = copiedFileId === file.id;
                          return (
                            <tr key={file.id} className="hover:bg-slate-50/70 transition-colors">
                              <td className="py-3 px-4 w-11 text-center">
                                <input
                                  type="checkbox"
                                  className="rounded border-slate-300 text-slate-900 focus:ring-slate-500 h-4 w-4 cursor-pointer"
                                  checked={selectedFileIds.includes(file.id)}
                                  onChange={(e) => handleSelectFile(file.id, e.target.checked)}
                                />
                              </td>
                              <td className="py-3 px-4">
                                <div
                                  onClick={() => setPreviewFileModal(file)}
                                  className="flex items-center gap-3 cursor-pointer group min-w-[200px]"
                                >
                                  {isVid ? (
                                    <div className="w-11 h-11 rounded-lg bg-slate-900 relative flex items-center justify-center overflow-hidden border border-slate-200 shrink-0">
                                      <video src={file.url} className="w-full h-full object-cover opacity-80" preload="metadata" />
                                      <Play className="h-3.5 w-3.5 text-white fill-white absolute" />
                                    </div>
                                  ) : (
                                    <img
                                      src={file.url}
                                      alt={file.altText}
                                      className="w-11 h-11 object-cover rounded-lg bg-slate-100 border border-slate-200 shrink-0"
                                      referrerPolicy="no-referrer"
                                    />
                                  )}
                                  <div className="min-w-0">
                                    <span className="font-mono text-[11px] font-semibold text-slate-900 group-hover:text-indigo-700 block truncate max-w-xs">
                                      {file.fileName}
                                    </span>
                                    <span className="text-[11px] text-slate-500 block truncate">{file.references}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{file.altText || '—'}</td>
                              <td className="py-3 px-4 whitespace-nowrap text-slate-600">
                                {file.url?.includes('cloudinary') ? 'Cloudinary CDN' : 'Database'}
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap tabular-nums text-slate-700 font-medium">{file.size}</td>
                              <td className="py-3 px-4 whitespace-nowrap text-slate-500 tabular-nums">{file.dateAdded}</td>
                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleCopyFileUrl(file)}
                                    className="px-2 py-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md cursor-pointer"
                                  >
                                    {isCopied ? 'Copied' : 'Copy URL'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setPreviewFileModal(file)}
                                    className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md cursor-pointer"
                                    title="Preview"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteFile(file.id)}
                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md cursor-pointer"
                                    title="Delete"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Media Asset Lightbox Preview Modal */}
              {previewFileModal && (
                <div
                  onClick={() => setPreviewFileModal(null)}
                  className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
                >
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]"
                  >
                    <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold text-slate-900 truncate">{previewFileModal.fileName}</h4>
                        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {previewFileModal.size} · {previewFileModal.dateAdded} · {previewFileModal.references}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPreviewFileModal(null)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="bg-slate-950 flex items-center justify-center p-4 min-h-[300px] max-h-[60vh] overflow-hidden">
                      {isVideoAsset(previewFileModal) ? (
                        <video
                          src={previewFileModal.url}
                          controls
                          autoPlay
                          className="max-h-[55vh] max-w-full rounded"
                        />
                      ) : (
                        <img
                          src={previewFileModal.url}
                          alt={previewFileModal.altText}
                          className="max-h-[55vh] max-w-full object-contain rounded"
                          referrerPolicy="no-referrer"
                        />
                      )}
                    </div>

                    <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-slate-600 truncate font-mono bg-white border border-slate-200 px-3 py-1.5 rounded-lg flex-1">
                        {previewFileModal.url}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyFileUrl(previewFileModal)}
                          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer"
                        >
                          {copiedFileId === previewFileModal.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                          <span>{copiedFileId === previewFileModal.id ? 'Copied URL' : 'Copy URL'}</span>
                        </button>
                        <a
                          href={previewFileModal.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1.5"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Open</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            const targetId = previewFileModal.id;
                            setPreviewFileModal(null);
                            handleDeleteFile(targetId);
                          }}
                          className="px-3 py-2 bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Cloudinary & Database Media Uploader Modal */}
              {showAddFile && (
                <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-md w-full shadow-2xl animate-scale text-left">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-slate-900 text-white rounded-xl">
                          <Upload className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm">Upload Media Asset</h3>
                          <p className="text-[11px] text-slate-500">Image & MP4 Video CDN with Database Backup</p>
                        </div>
                      </div>
                      <button onClick={() => setShowAddFile(false)} className="text-slate-400 hover:text-slate-650 cursor-pointer text-xs font-bold p-1">Close</button>
                    </div>

                    <div className="space-y-4 text-xs">
                      <ImageUploadInput
                        label="Select or Drag Image / Video File"
                        value={newFileForm.url}
                        onChange={(uploadedUrl) => {
                          const isVid = uploadedUrl.includes('.mp4') || uploadedUrl.includes('.webm') || uploadedUrl.includes('/video/upload/');
                          setNewFileForm(prev => ({
                            ...prev,
                            url: uploadedUrl,
                            fileName: prev.fileName || (isVid ? `runway-video-${Date.now()}.mp4` : `media-asset-${Date.now()}.png`),
                            resourceType: isVid ? 'video' : 'image'
                          }));
                        }}
                        accept="image/*,video/*"
                        resourceType="auto"
                        allowMediaLibrary={false}
                        placeholder="Paste Cloudinary / HTTPS URL or drop file..."
                      />

                      <div>
                        <label className="block font-semibold text-slate-600 text-xs mb-1">Custom File Name</label>
                        <input
                          type="text"
                          placeholder="e.g. silk-blazer-lookbook.png or runway.mp4"
                          value={newFileForm.fileName}
                          onChange={(e) => setNewFileForm({ ...newFileForm, fileName: e.target.value })}
                          className="w-full border border-slate-200 p-2.5 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 bg-slate-50"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-600 text-xs mb-1">Alternative Alt Description</label>
                        <input
                          type="text"
                          placeholder="e.g. Atelier Fall Runway Showcase"
                          value={newFileForm.altText}
                          onChange={(e) => setNewFileForm({ ...newFileForm, altText: e.target.value })}
                          className="w-full border border-slate-200 p-2.5 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 bg-slate-50"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setShowAddFile(false)}
                          className="px-4 py-2 border border-slate-200 text-slate-600 font-semibold rounded-lg text-xs hover:bg-slate-50 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={!newFileForm.url}
                          onClick={handleAddFileSubmit}
                          className="px-5 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold rounded-lg text-xs cursor-pointer flex items-center gap-1.5"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Save to Library
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Cloudinary Credentials Config Modal */}
              {showCloudinaryConfigModal && (
                <div
                  className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
                  onClick={() => setShowCloudinaryConfigModal(false)}
                >
                  <div
                    className="max-w-2xl w-full animate-scale"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <CloudinarySettingsCard onConfigChanged={() => {}} />
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* 7. CUSTOMERS BLOCK */}
        {activeTab === 'customers' && (() => {
          const totalCusts = customers.length;
          const subscribedCusts = customers.filter(c => c.subscriptionStatus === 'Subscribed').length;
          const totalCustOrders = customers.reduce((sum, c) => sum + (c.ordersCount || 0), 0);
          const totalCustRevenue = customers.reduce((sum, c) => sum + (c.amountSpent || 0), 0);

          const customerDetailOrders = selectedCustomerDetail
            ? orders.filter(o => o.customerEmail.toLowerCase() === selectedCustomerDetail.email.toLowerCase())
            : [];

          return (
            <div className="space-y-5">
              {/* Summary Metrics Strip */}
              <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                <div className="p-4">
                  <span className="text-[11px] font-medium text-slate-500 block">Registered Customers</span>
                  <span className="text-xl font-bold text-slate-900 tabular-nums mt-1 block">{totalCusts}</span>
                </div>
                <div className="p-4">
                  <span className="text-[11px] font-medium text-slate-500 block">Email Subscribers</span>
                  <span className="text-xl font-bold text-emerald-700 tabular-nums mt-1 block">{subscribedCusts}</span>
                </div>
                <div className="p-4">
                  <span className="text-[11px] font-medium text-slate-500 block">Total Customer Orders</span>
                  <span className="text-xl font-bold text-slate-900 tabular-nums mt-1 block">{totalCustOrders}</span>
                </div>
                <div className="p-4">
                  <span className="text-[11px] font-medium text-slate-500 block">Lifetime Revenue</span>
                  <span className="text-xl font-bold text-slate-900 tabular-nums mt-1 block">
                    {formatPrice(totalCustRevenue, settingsCurrency)}
                  </span>
                </div>
              </div>

              {/* Control Toolbar */}
              <div className="flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-3 bg-white border border-slate-200 p-3.5 rounded-xl">
                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
                  <div className="relative w-full sm:w-64">
                    <input
                      type="text"
                      placeholder="Search name, email, location..."
                      value={customerQuery}
                      onChange={(e) => setCustomerQuery(e.target.value)}
                      className="w-full text-xs py-2 pr-3 pl-8 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400 bg-slate-50/70 text-slate-800"
                    />
                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  </div>

                  {/* Subscription Segmented Filter */}
                  <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70 self-start">
                    {(['All', 'Subscribed', 'Not subscribed'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setCustomerSubFilter(tab)}
                        className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          customerSubFilter === tab
                            ? 'bg-white text-slate-900 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  <select
                    value={customerSortBy}
                    onChange={(e) => setCustomerSortBy(e.target.value as any)}
                    className="text-xs py-2 px-3 border border-slate-200 rounded-lg bg-slate-50/70 text-slate-700 font-medium focus:outline-none cursor-pointer"
                  >
                    <option value="default">Sort: Default</option>
                    <option value="spent">Sort: Highest Spend</option>
                    <option value="orders">Sort: Most Orders</option>
                    <option value="name">Sort: Name A–Z</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleExportCustomers}
                    className="bg-white hover:bg-slate-50 border border-slate-200 font-semibold py-2 px-3 rounded-lg text-xs text-slate-700 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                    title="Export all customers to JSON backup file"
                  >
                    <Download className="h-3.5 w-3.5 text-slate-500" /> Export
                  </button>

                  <label
                    className="bg-white hover:bg-slate-50 border border-slate-200 font-semibold py-2 px-3 rounded-lg text-xs text-slate-700 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                    title="Import customers from JSON backup"
                  >
                    <Upload className="h-3.5 w-3.5 text-slate-500" /> Import
                    <input
                      type="file"
                      accept=".json"
                      className="hidden"
                      onChange={handleImportCustomers}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowAddCustomer(true)}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Customer
                  </button>
                </div>
              </div>

              {/* Customers Table */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                {filteredCustomers.length === 0 ? (
                  <div className="py-14 px-6 text-center space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                      <Users className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">No customer profiles found</p>
                      <p className="text-xs text-slate-500 mt-0.5">Try resetting your search filters or register a new client profile.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setCustomerQuery(''); setCustomerSubFilter('All'); }}
                      className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] text-slate-500 font-semibold">
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">Location</th>
                          <th className="py-3 px-4">Subscription</th>
                          <th className="py-3 px-4 text-right">Orders</th>
                          <th className="py-3 px-4 text-right">Total Spent</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredCustomers.map(cust => {
                          const initials = (cust.name || 'C')
                            .split(' ')
                            .filter(Boolean)
                            .slice(0, 2)
                            .map(s => s[0]?.toUpperCase())
                            .join('');
                          const isSubscribed = cust.subscriptionStatus === 'Subscribed';

                          return (
                            <tr
                              key={cust.id}
                              onClick={() => setSelectedCustomerDetail(cust)}
                              className="hover:bg-slate-50/70 transition-colors cursor-pointer group"
                            >
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-3 min-w-[220px]">
                                  <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center shrink-0">
                                    {initials}
                                  </div>
                                  <div className="min-w-0">
                                    <span className="font-semibold text-slate-900 group-hover:text-indigo-700 block truncate">
                                      {cust.name}
                                    </span>
                                    <span className="text-[11px] text-slate-500 block truncate">
                                      {cust.email}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-slate-600">
                                <div className="flex items-center gap-1.5 max-w-[200px] truncate">
                                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                  <span className="truncate">{cust.location || 'Unspecified'}</span>
                                </div>
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                                  isSubscribed ? 'text-emerald-700' : 'text-slate-500'
                                }`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${isSubscribed ? 'bg-emerald-600' : 'bg-slate-400'}`} />
                                  <span>{cust.subscriptionStatus}</span>
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right font-medium text-slate-700 tabular-nums whitespace-nowrap">
                                {cust.ordersCount} orders
                              </td>
                              <td className="py-3 px-4 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                                {formatPrice(cust.amountSpent, settingsCurrency)}
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  onClick={() => setSelectedCustomerDetail(cust)}
                                  className="px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                                >
                                  Inspect
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Customer Profile Detail Modal */}
              {selectedCustomerDetail && (
                <div
                  onClick={() => setSelectedCustomerDetail(null)}
                  className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
                >
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full overflow-hidden shadow-2xl"
                  >
                    <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-slate-900">{selectedCustomerDetail.name}</h3>
                        <p className="text-xs text-slate-500">{selectedCustomerDetail.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedCustomerDetail(null)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="p-6 space-y-5 text-xs max-h-[70vh] overflow-y-auto">
                      <div className="grid grid-cols-3 border border-slate-200 rounded-xl divide-x divide-slate-200">
                        <div className="p-3">
                          <span className="text-[11px] text-slate-500 block">Orders</span>
                          <span className="text-base font-bold text-slate-900 tabular-nums mt-0.5 block">
                            {selectedCustomerDetail.ordersCount}
                          </span>
                        </div>
                        <div className="p-3">
                          <span className="text-[11px] text-slate-500 block">Total Spent</span>
                          <span className="text-base font-bold text-slate-900 tabular-nums mt-0.5 block">
                            {formatPrice(selectedCustomerDetail.amountSpent, settingsCurrency)}
                          </span>
                        </div>
                        <div className="p-3">
                          <span className="text-[11px] text-slate-500 block">Store Credit</span>
                          <span className="text-base font-bold text-slate-900 tabular-nums mt-0.5 block">
                            {formatPrice(selectedCustomerDetail.storeCredit || 0, settingsCurrency)}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">Profile Details</span>
                        <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                          <div className="px-3.5 py-2.5 flex justify-between gap-4">
                            <span className="text-slate-500">Location</span>
                            <span className="font-medium text-slate-900 text-right">{selectedCustomerDetail.location || '—'}</span>
                          </div>
                          <div className="px-3.5 py-2.5 flex justify-between gap-4">
                            <span className="text-slate-500">Email Marketing</span>
                            <button
                              type="button"
                              onClick={() => {
                                const nextStatus = selectedCustomerDetail.subscriptionStatus === 'Subscribed' ? 'Not subscribed' : 'Subscribed';
                                const updated = customers.map(c =>
                                  c.id === selectedCustomerDetail.id ? { ...c, subscriptionStatus: nextStatus as any } : c
                                );
                                onUpdateCustomers(updated);
                                setSelectedCustomerDetail({ ...selectedCustomerDetail, subscriptionStatus: nextStatus as any });
                              }}
                              className="font-semibold text-indigo-700 hover:underline cursor-pointer"
                            >
                              {selectedCustomerDetail.subscriptionStatus} (Toggle)
                            </button>
                          </div>
                          <div className="px-3.5 py-2.5 flex justify-between gap-4">
                            <span className="text-slate-500">Saved Wishlist Items</span>
                            <span className="font-medium text-slate-900 tabular-nums">
                              {selectedCustomerDetail.wishlist?.length || 0}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                          Recent Orders ({customerDetailOrders.length})
                        </span>
                        {customerDetailOrders.length === 0 ? (
                          <p className="text-xs text-slate-500 py-3 px-3.5 border border-slate-200 rounded-xl bg-slate-50">
                            No orders linked to this email yet.
                          </p>
                        ) : (
                          <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                            {customerDetailOrders.slice(0, 5).map(ord => (
                              <div key={ord.id} className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                                <div>
                                  <span className="font-mono font-semibold text-slate-900">#{ord.id}</span>
                                  <span className="text-slate-400 mx-1.5">·</span>
                                  <span className="text-slate-500">{ord.date}</span>
                                </div>
                                <div className="text-right tabular-nums">
                                  <span className="font-semibold text-slate-900">{formatPrice(ord.total, settingsCurrency)}</span>
                                  <span className="text-slate-400 mx-1.5">·</span>
                                  <span className="text-slate-600">{ord.fulfillmentStatus}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => {
                          const idToRemove = selectedCustomerDetail.id;
                          triggerConfirm(`Remove ${selectedCustomerDetail.name} from customer directory?`, () => {
                            onUpdateCustomers(customers.filter(c => c.id !== idToRemove));
                            setSelectedCustomerDetail(null);
                          }, 'Delete Customer');
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      >
                        Delete Customer
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedCustomerDetail(null)}
                        className="px-4 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Add Customer Modal */}
              {showAddCustomer && (
                <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
                  <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-sm w-full shadow-2xl animate-scale">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
                      <h3 className="font-bold text-slate-900 text-sm">Register Customer Profile</h3>
                      <button onClick={() => setShowAddCustomer(false)} className="text-slate-400 hover:text-slate-650 cursor-pointer text-xs font-bold">Close</button>
                    </div>

                    <form onSubmit={handleAddCustomerSubmit} className="space-y-4 text-xs">
                      <div>
                        <label className="block font-semibold text-slate-600 text-xs mb-1">Full Name</label>
                        <input
                          id="cust-form-name"
                          type="text"
                          required
                          placeholder="e.g. Sandra Kaneshiro"
                          value={newCustomerForm.name}
                          onChange={(e) => setNewCustomerForm({ ...newCustomerForm, name: e.target.value })}
                          className="w-full border border-slate-200 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-500"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-600 text-xs mb-1">Email Address</label>
                        <input
                          id="cust-form-email"
                          type="email"
                          required
                          placeholder="e.g. sandra.k@gmail.com"
                          value={newCustomerForm.email}
                          onChange={(e) => setNewCustomerForm({ ...newCustomerForm, email: e.target.value })}
                          className="w-full border border-slate-200 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-500"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-600 text-xs mb-1">Delivery Location</label>
                        <input
                          id="cust-form-loc"
                          type="text"
                          placeholder="e.g. New York, United States"
                          value={newCustomerForm.location}
                          onChange={(e) => setNewCustomerForm({ ...newCustomerForm, location: e.target.value })}
                          className="w-full border border-slate-200 p-2.5 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-600 text-xs mb-1">Email Subscription Status</label>
                        <select
                          id="cust-form-subs"
                          value={newCustomerForm.subscriptionStatus}
                          onChange={(e) => setNewCustomerForm({ ...newCustomerForm, subscriptionStatus: e.target.value as any })}
                          className="w-full border border-slate-200 p-2.5 rounded-lg focus:outline-none"
                        >
                          <option value="Subscribed">Subscribed</option>
                          <option value="Not subscribed">Not subscribed</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-lg cursor-pointer"
                      >
                        Publish Client Record
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* 8. DISCOUNTS BLOCK */}
        {activeTab === 'discounts' && (
          <div className="space-y-6">
            
            {isDiscountEditorOpen ? (
              <DiscountEditor
                discount={editingDiscount}
                discountType={selectedDiscountType || 'Amount off order'}
                products={localProducts}
                collections={localCollections}
                customers={localCustomers}
                onCancel={() => {
                  setIsDiscountEditorOpen(false);
                  setEditingDiscount(null);
                  setSelectedDiscountType(null);
                }}
                onSave={(savedDiscount) => {
                  if (editingDiscount) {
                    // Update existing
                    const updated = discounts.map(d => d.id === savedDiscount.id ? savedDiscount : d);
                    onUpdateDiscounts(updated);
                  } else {
                    // Create new
                    onUpdateDiscounts([...discounts, savedDiscount]);
                  }
                  setIsDiscountEditorOpen(false);
                  setEditingDiscount(null);
                  setSelectedDiscountType(null);
                }}
              />
            ) : (
              <>
                {/* Header controls select */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
                  <div className="relative w-full sm:w-64">
                    <input
                      type="text"
                      placeholder="Filter coupons codes..."
                      value={discountQuery}
                      onChange={(e) => setDiscountQuery(e.target.value)}
                      className="w-full text-xs p-2 pb-2 pl-8 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-500 bg-slate-50"
                    />
                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={handleExportDiscounts}
                      className="bg-white hover:bg-slate-50 border border-slate-200 font-bold p-2.5 px-3 rounded-xl text-xs text-slate-700 flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
                      title="Export all discounts to JSON backup file"
                    >
                      <Download className="h-3.5 w-3.5 text-slate-500" /> Export Backup
                    </button>

                    <label
                      className="bg-white hover:bg-slate-50 border border-slate-200 font-bold p-2.5 px-3 rounded-xl text-xs text-slate-700 flex items-center gap-1.5 transition cursor-pointer shadow-2xs cursor-pointer"
                      title="Import discounts from JSON backup"
                    >
                      <Upload className="h-3.5 w-3.5 text-slate-500" /> Import Backup
                      <input
                        type="file"
                        accept=".json"
                        className="hidden"
                        onChange={handleImportDiscounts}
                      />
                    </label>

                    <button
                      onClick={() => setShowDiscountTypeSelector(true)}
                      className="bg-slate-900 hover:bg-slate-850 text-white font-bold text-xs p-2.5 px-4 rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Plus className="h-4 w-4" /> Create Discount
                    </button>
                  </div>
                </div>

                {/* Discounts List database table */}
                <div className="bg-white border rounded-xl overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50/75 border-b border-slate-200 text-[10px] text-slate-450 font-bold uppercase tracking-widest">
                          <th className="p-4">Promo code</th>
                          <th className="p-4">Status</th>
                          <th className="p-4">Eligibility</th>
                          <th className="p-4">Discount Type</th>
                          <th className="p-4 text-center">Combinations</th>
                          <th className="p-4 text-center">Used</th>
                          <th className="p-4">Details</th>
                          <th className="p-4 text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredDiscounts.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="text-center py-12 text-slate-400">No promo discount campaigns configured.</td>
                          </tr>
                        ) : (
                          filteredDiscounts.map(disc => {
                            const hasCombos = disc.combineWithProductDiscounts || disc.combineWithOrderDiscounts || disc.combineWithShippingDiscounts;
                            return (
                              <tr key={disc.id} className="hover:bg-slate-50/50">
                                <td className="p-4">
                                  <button
                                    onClick={() => {
                                      setEditingDiscount(disc);
                                      setSelectedDiscountType(disc.type);
                                      setIsDiscountEditorOpen(true);
                                    }}
                                    className="font-mono font-black text-slate-900 text-xs tracking-wider uppercase bg-slate-100 hover:bg-slate-200 border rounded border-dashed px-2.5 py-1.5 border-slate-300 transition text-left cursor-pointer"
                                  >
                                    {disc.title}
                                  </button>
                                </td>
                                <td className="p-4">
                                  <span className={`inline-block py-0.5 px-2 rounded-full font-black text-[9px] uppercase tracking-wide border ${
                                    disc.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-150' : 'bg-rose-50 text-rose-700 border-rose-150'
                                  }`}>
                                    {disc.status}
                                  </span>
                                </td>
                                <td className="p-4 font-bold text-slate-700">{disc.eligibility}</td>
                                <td className="p-4 text-indigo-650 font-bold">{disc.type}</td>
                                <td className="p-4 text-center">
                                  <div className="flex justify-center gap-1">
                                    {disc.combineWithProductDiscounts && (
                                      <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded text-[9px] font-black" title="Combines with product discounts">PROD</span>
                                    )}
                                    {disc.combineWithOrderDiscounts && (
                                      <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded text-[9px] font-black" title="Combines with order discounts">ORDER</span>
                                    )}
                                    {disc.combineWithShippingDiscounts && (
                                      <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded text-[9px] font-black" title="Combines with shipping discounts">SHIP</span>
                                    )}
                                    {!hasCombos && (
                                      <span className="text-slate-400 text-xs">—</span>
                                    )}
                                  </div>
                                </td>
                                <td className="p-4 text-center font-extrabold text-slate-800">{disc.used || 0}</td>
                                <td className="p-4 text-slate-500 max-w-xs truncate" title={disc.details}>{disc.details}</td>
                                <td className="p-4 text-center text-xs space-x-1.5 whitespace-nowrap">
                                  <button
                                    onClick={() => {
                                      setEditingDiscount(disc);
                                      setSelectedDiscountType(disc.type);
                                      setIsDiscountEditorOpen(true);
                                    }}
                                    className="text-indigo-600 hover:text-indigo-850 font-extrabold cursor-pointer"
                                  >
                                    Edit
                                  </button>
                                  <span className="text-slate-300">|</span>
                                  <button
                                    onClick={() => handleToggleDiscountStatus(disc.id)}
                                    className="text-slate-600 hover:text-slate-800 font-extrabold cursor-pointer"
                                  >
                                    {disc.status === 'Active' ? 'Disable' : 'Enable'}
                                  </button>
                                  <span className="text-slate-300">|</span>
                                  <button
                                    onClick={() => handleDeleteDiscount(disc.id)}
                                    className="text-red-500 hover:text-red-700 font-extrabold cursor-pointer"
                                  >
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* Select Discount Type Modal Popup (matches ss5.png) */}
            {showDiscountTypeSelector && (
              <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
                  
                  {/* Modal Header */}
                  <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50">
                    <h3 className="font-extrabold text-slate-900 text-sm">Select discount type</h3>
                    <button 
                      onClick={() => setShowDiscountTypeSelector(false)} 
                      className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 transition cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Options List */}
                  <div className="divide-y divide-slate-100">
                    
                    {/* Option 1: Amount off products */}
                    <button
                      onClick={() => {
                        setShowDiscountTypeSelector(false);
                        setSelectedDiscountType('Amount off products');
                        setEditingDiscount(null);
                        setIsDiscountEditorOpen(true);
                      }}
                      className="w-full p-4 hover:bg-slate-50 text-left transition flex items-start gap-3.5 cursor-pointer group"
                    >
                      <div className="p-2 bg-slate-100 group-hover:bg-indigo-50 rounded-lg text-slate-600 group-hover:text-indigo-600 shrink-0 mt-0.5">
                        <Tag className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <p className="font-bold text-xs text-slate-900">Amount off products</p>
                          <span className="text-slate-300 font-bold text-sm group-hover:translate-x-1 transition-transform">→</span>
                        </div>
                        <p className="text-slate-500 text-[11px] mt-0.5 font-medium">Discount specific products or collections of products</p>
                      </div>
                    </button>

                    {/* Option 2: Buy X get Y */}
                    <button
                      onClick={() => {
                        setShowDiscountTypeSelector(false);
                        setSelectedDiscountType('Buy X get Y');
                        setEditingDiscount(null);
                        setIsDiscountEditorOpen(true);
                      }}
                      className="w-full p-4 hover:bg-slate-50 text-left transition flex items-start gap-3.5 cursor-pointer group"
                    >
                      <div className="p-2 bg-slate-100 group-hover:bg-indigo-50 rounded-lg text-slate-600 group-hover:text-indigo-600 shrink-0 mt-0.5">
                        <Tag className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <p className="font-bold text-xs text-slate-900">Buy X get Y</p>
                          <span className="text-slate-300 font-bold text-sm group-hover:translate-x-1 transition-transform">→</span>
                        </div>
                        <p className="text-slate-500 text-[11px] mt-0.5 font-medium">Discount specific products or collections of products</p>
                      </div>
                    </button>

                    {/* Option 3: Amount off order */}
                    <button
                      onClick={() => {
                        setShowDiscountTypeSelector(false);
                        setSelectedDiscountType('Amount off order');
                        setEditingDiscount(null);
                        setIsDiscountEditorOpen(true);
                      }}
                      className="w-full p-4 hover:bg-slate-50 text-left transition flex items-start gap-3.5 cursor-pointer group"
                    >
                      <div className="p-2 bg-slate-100 group-hover:bg-indigo-50 rounded-lg text-slate-600 group-hover:text-indigo-600 shrink-0 mt-0.5">
                        <Tag className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <p className="font-bold text-xs text-slate-900">Amount off order</p>
                          <span className="text-slate-300 font-bold text-sm group-hover:translate-x-1 transition-transform">→</span>
                        </div>
                        <p className="text-slate-500 text-[11px] mt-0.5 font-medium">Discount the total order amount</p>
                      </div>
                    </button>

                    {/* Option 4: Free shipping */}
                    <button
                      onClick={() => {
                        setShowDiscountTypeSelector(false);
                        setSelectedDiscountType('Free shipping');
                        setEditingDiscount(null);
                        setIsDiscountEditorOpen(true);
                      }}
                      className="w-full p-4 hover:bg-slate-50 text-left transition flex items-start gap-3.5 cursor-pointer group"
                    >
                      <div className="p-2 bg-slate-100 group-hover:bg-indigo-50 rounded-lg text-slate-600 group-hover:text-indigo-600 shrink-0 mt-0.5">
                        <Tag className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <p className="font-bold text-xs text-slate-900">Free shipping</p>
                          <span className="text-slate-300 font-bold text-sm group-hover:translate-x-1 transition-transform">→</span>
                        </div>
                        <p className="text-slate-500 text-[11px] mt-0.5 font-medium">Offer free shipping on an order</p>
                      </div>
                    </button>

                    {/* Option 5: Loyalty Reward */}
                    <button
                      onClick={() => {
                        setShowDiscountTypeSelector(false);
                        setSelectedDiscountType('Loyalty Reward');
                        setEditingDiscount(null);
                        setIsDiscountEditorOpen(true);
                      }}
                      className="w-full p-4 hover:bg-slate-50 text-left transition flex items-start gap-3.5 cursor-pointer group"
                    >
                      <div className="p-2 bg-amber-50 group-hover:bg-amber-100 rounded-lg text-amber-700 group-hover:text-amber-800 shrink-0 mt-0.5">
                        <Award className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <p className="font-bold text-xs text-[#071d37]">Loyalty Reward</p>
                          <span className="text-amber-400 font-bold text-sm group-hover:translate-x-1 transition-transform">→</span>
                        </div>
                        <p className="text-slate-500 text-[11px] mt-0.5 font-medium">Issue B1G1, % discounts, or star points specifically to loyal customers</p>
                      </div>
                    </button>

                  </div>

                  {/* Footer */}
                  <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowDiscountTypeSelector(false)}
                      className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-250 text-slate-700 text-xs font-bold rounded-lg transition shadow-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>

                </div>
              </div>
            )}

          </div>
        )}

        {/* 9. BLOGS BLOCK */}
        {activeTab === 'blogs' && (
          <div className="space-y-6">
            {!showAddBlog && !selectedBlog ? (
              (() => {
              const totalPosts = blogs.length;
              const activePosts = blogs.filter(b => b.status === 'Active').length;
              const draftPosts = blogs.filter(b => b.status === 'Draft').length;
              const categories = Array.from(new Set(blogs.map(b => b.category || 'General'))).filter(Boolean);
              const totalWords = blogs.reduce((sum, b) => {
                const words = b.content ? b.content.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length : 0;
                return sum + words;
              }, 0);

              return (
                <>
                  {/* Editorial Summary Strip */}
                  <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                    <div className="p-4">
                      <span className="text-[11px] font-medium text-slate-500 block">Total Journal Posts</span>
                      <span className="text-xl font-bold text-slate-900 tabular-nums mt-1 block">{totalPosts}</span>
                    </div>
                    <div className="p-4">
                      <span className="text-[11px] font-medium text-slate-500 block">Published Live</span>
                      <span className="text-xl font-bold text-emerald-700 tabular-nums mt-1 block">{activePosts}</span>
                    </div>
                    <div className="p-4">
                      <span className="text-[11px] font-medium text-slate-500 block">Drafts</span>
                      <span className="text-xl font-bold text-slate-700 tabular-nums mt-1 block">{draftPosts}</span>
                    </div>
                    <div className="p-4">
                      <span className="text-[11px] font-medium text-slate-500 block">Archive Word Count</span>
                      <span className="text-xl font-bold text-slate-900 tabular-nums mt-1 block">
                        {totalWords.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Toolbar */}
                  <div className="flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-3 bg-white border border-slate-200 p-3.5 rounded-xl">
                    <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
                      <div className="relative w-full sm:w-60">
                        <input
                          type="text"
                          placeholder="Search title, tag, author..."
                          value={blogQuery}
                          onChange={(e) => setBlogQuery(e.target.value)}
                          className="w-full text-xs py-2 pr-3 pl-8 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400 bg-slate-50/70 text-slate-800"
                        />
                        <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      </div>

                      <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70 self-start">
                        {(['All', 'Active', 'Draft', 'Archived'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setBlogStatusFilter(st)}
                            className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                              blogStatusFilter === st
                                ? 'bg-white text-slate-900 shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>

                      <select
                        value={blogCategoryFilter}
                        onChange={(e) => setBlogCategoryFilter(e.target.value)}
                        className="text-xs py-2 px-3 border border-slate-200 rounded-lg bg-slate-50/70 text-slate-700 font-medium focus:outline-none cursor-pointer"
                      >
                        <option value="All">All Categories</option>
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>

                      <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70 self-start">
                        <button
                          type="button"
                          onClick={() => setBlogViewMode('table')}
                          className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                            blogViewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                          }`}
                          title="List view"
                        >
                          <List className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setBlogViewMode('grid')}
                          className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                            blogViewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                          }`}
                          title="Editorial grid view"
                        >
                          <LayoutGrid className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleExportBlogs}
                        className="bg-white hover:bg-slate-50 border border-slate-200 font-semibold py-2 px-3 rounded-lg text-xs text-slate-700 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                        title="Export all blogs to JSON backup file"
                      >
                        <Download className="h-3.5 w-3.5 text-slate-500" /> Export
                      </button>

                      <label
                        className="bg-white hover:bg-slate-50 border border-slate-200 font-semibold py-2 px-3 rounded-lg text-xs text-slate-700 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                        title="Import blogs from JSON backup"
                      >
                        <Upload className="h-3.5 w-3.5 text-slate-500" /> Import
                        <input
                          type="file"
                          accept=".json"
                          className="hidden"
                          onChange={handleImportBlogs}
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          setBlogFormError(null);
                          setNewBlogForm({
                            title: '', excerpt: '', content: '', image: '',
                            author: 'Jade Tailor', category: 'Fashion Style', status: 'Active',
                            publishedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }), readTime: '5 min read', tags: []
                          });
                          setBlogTagsInput('');
                          setShowAddBlog(true);
                        }}
                        className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                      >
                        <Plus className="h-3.5 w-3.5" /> Create Post
                      </button>
                    </div>
                  </div>

                  {/* Blog Posts Container */}
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    {filteredBlogs.length === 0 ? (
                      <div className="py-14 px-6 text-center space-y-3">
                        <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                          <BookOpen className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">No articles match your criteria</p>
                          <p className="text-xs text-slate-500 mt-0.5">Clear your filters or write a new editorial journal post.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => { setBlogQuery(''); setBlogStatusFilter('All'); setBlogCategoryFilter('All'); }}
                          className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                        >
                          Reset Filters
                        </button>
                      </div>
                    ) : blogViewMode === 'grid' ? (
                      <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredBlogs.map((blog) => {
                          const safeTags = Array.isArray(blog.tags) ? blog.tags : [];
                          const safeSlug = blog.slug || slugify(blog.title || blog.id);
                          const safePublishedAt = blog.publishedAt || (blog as any).date || '—';
                          const safeReadTime = blog.readTime || computeReadTime(blog.content || '');
                          const safeImage = blog.image || 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=800&q=80';
                          const openEditBlog = () => {
                            setBlogFormError(null);
                            setSelectedBlog({
                              ...blog,
                              slug: safeSlug,
                              excerpt: blog.excerpt || '',
                              content: blog.content || '',
                              publishedAt: safePublishedAt === '—' ? '' : safePublishedAt,
                              readTime: safeReadTime,
                              tags: safeTags
                            });
                            setBlogTagsInput(safeTags.join(', '));
                          };

                          return (
                            <div
                              key={blog.id}
                              onClick={openEditBlog}
                              className="group border border-slate-200 hover:border-slate-300 rounded-xl overflow-hidden bg-white transition-all cursor-pointer flex flex-col"
                            >
                              <div className="aspect-16/10 bg-slate-100 overflow-hidden">
                                <img
                                  src={safeImage}
                                  alt={blog.title || 'Blog Post'}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              </div>
                              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                                    <span className="truncate">{blog.category || 'General'} · {safeReadTime}</span>
                                    <span className={`font-semibold shrink-0 ${
                                      blog.status === 'Active' ? 'text-emerald-700' : blog.status === 'Draft' ? 'text-slate-500' : 'text-amber-700'
                                    }`}>
                                      {blog.status || 'Active'}
                                    </span>
                                  </div>
                                  <h4 className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700 line-clamp-2 leading-snug">
                                    {blog.title || 'Untitled Post'}
                                  </h4>
                                  {blog.excerpt && (
                                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{blog.excerpt}</p>
                                  )}
                                </div>
                                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs" onClick={(e) => e.stopPropagation()}>
                                  <span className="text-[11px] text-slate-500 tabular-nums truncate">
                                    {blog.author || 'Jade Tailor'} · {safePublishedAt}
                                  </span>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <a
                                      href={`/blogs/${encodeURIComponent(safeSlug)}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={() => {
                                        try {
                                          localStorage.setItem('ps_blogs', JSON.stringify(blogs));
                                          localStorage.setItem('ps_blog_preview_draft', JSON.stringify({ slug: safeSlug, post: blog, ts: Date.now() }));
                                        } catch (_) {}
                                      }}
                                      className="p-1.5 text-slate-500 hover:text-sky-700 hover:bg-sky-50 rounded-md"
                                      title="Preview in new tab"
                                    >
                                      <ExternalLink className="h-3.5 w-3.5" />
                                    </a>
                                    <button
                                      type="button"
                                      onClick={openEditBlog}
                                      className="p-1.5 text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 rounded-md cursor-pointer"
                                      title="Edit article"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteBlog(blog.id)}
                                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md cursor-pointer"
                                      title="Delete article"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] text-slate-500 font-semibold">
                              <th className="py-3 px-4">Article</th>
                              <th className="py-3 px-4">Author & Category</th>
                              <th className="py-3 px-4">Route</th>
                              <th className="py-3 px-4 text-right">Length</th>
                              <th className="py-3 px-4">Status</th>
                              <th className="py-3 px-4">Published</th>
                              <th className="py-3 px-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {filteredBlogs.map(blog => {
                              const safeTags = Array.isArray(blog.tags) ? blog.tags : [];
                              const safeSlug = blog.slug || slugify(blog.title || blog.id);
                              const safePublishedAt = blog.publishedAt || (blog as any).date || '—';
                              const safeReadTime = blog.readTime || computeReadTime(blog.content || '');
                              const safeImage = blog.image || 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=800&q=80';
                              const wordCount = blog.content ? blog.content.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length : 0;
                              const openEditBlog = () => {
                                setBlogFormError(null);
                                setSelectedBlog({
                                  ...blog,
                                  slug: safeSlug,
                                  excerpt: blog.excerpt || '',
                                  content: blog.content || '',
                                  publishedAt: safePublishedAt === '—' ? '' : safePublishedAt,
                                  readTime: safeReadTime,
                                  tags: safeTags
                                });
                                setBlogTagsInput(safeTags.join(', '));
                              };
                              return (
                                <tr
                                  key={blog.id}
                                  onClick={openEditBlog}
                                  className="hover:bg-slate-50/70 transition-colors cursor-pointer group"
                                >
                                  <td className="py-3 px-4">
                                    <div className="flex items-center gap-3.5 min-w-[280px]">
                                      <img
                                        src={safeImage}
                                        alt={blog.title || 'Blog Post'}
                                        referrerPolicy="no-referrer"
                                        className="w-16 h-11 object-cover rounded-lg border border-slate-200 shrink-0 bg-slate-100"
                                      />
                                      <div className="min-w-0">
                                        <h4 className="font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors truncate max-w-xs">
                                          {blog.title || 'Untitled Post'}
                                        </h4>
                                        {blog.excerpt && (
                                          <p className="text-[11px] text-slate-500 line-clamp-1 max-w-xs mt-0.5">{blog.excerpt}</p>
                                        )}
                                        {safeTags.length > 0 && (
                                          <div className="text-[11px] text-slate-400 mt-0.5 truncate max-w-xs">
                                            {safeTags.slice(0, 3).map(t => `#${t}`).join(' · ')}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-3 px-4 whitespace-nowrap">
                                    <div className="font-medium text-slate-800">{blog.author || 'Jade Tailor'}</div>
                                    <div className="text-[11px] text-slate-500 mt-0.5">{blog.category || 'General'}</div>
                                  </td>
                                  <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                                    /blogs/{safeSlug}
                                  </td>
                                  <td className="py-3 px-4 text-right whitespace-nowrap tabular-nums">
                                    <div className="font-medium text-slate-800">{safeReadTime}</div>
                                    <div className="text-[11px] text-slate-500 mt-0.5">{wordCount} words</div>
                                  </td>
                                  <td className="py-3 px-4 whitespace-nowrap">
                                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                                      blog.status === 'Active'
                                        ? 'text-emerald-700'
                                        : blog.status === 'Draft'
                                        ? 'text-slate-500'
                                        : 'text-amber-700'
                                    }`}>
                                      <span className={`w-1.5 h-1.5 rounded-full ${
                                        blog.status === 'Active'
                                          ? 'bg-emerald-600'
                                          : blog.status === 'Draft'
                                          ? 'bg-slate-400'
                                          : 'bg-amber-500'
                                      }`} />
                                      <span>{blog.status || 'Active'}</span>
                                    </span>
                                  </td>
                                  <td className="py-3 px-4 text-slate-600 font-medium text-xs tabular-nums whitespace-nowrap">
                                    {safePublishedAt}
                                  </td>
                                  <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                    <div className="inline-flex items-center justify-end gap-1">
                                      <a
                                        href={`/blogs/${encodeURIComponent(safeSlug)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => {
                                          try {
                                            localStorage.setItem('ps_blogs', JSON.stringify(blogs));
                                            localStorage.setItem('ps_blog_preview_draft', JSON.stringify({ slug: safeSlug, post: blog, ts: Date.now() }));
                                          } catch (_) {}
                                        }}
                                        className="p-1.5 text-slate-500 hover:text-sky-700 hover:bg-sky-50 rounded-md transition-colors inline-flex items-center justify-center"
                                        title="Preview Blog Post in New Tab"
                                      >
                                        <ExternalLink className="h-3.5 w-3.5" />
                                      </a>
                                      <button
                                        type="button"
                                        onClick={openEditBlog}
                                        className="p-1.5 text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 rounded-md transition-colors cursor-pointer"
                                        title="Edit Article"
                                      >
                                        <Pencil className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteBlog(blog.id)}
                                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                                        title="Delete Article"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              );
            })()
        ) : (
          // HIGH FIDELITY EDITOR SCREEN (SCREENSHOT LAYOUT)
          (() => {
            const isEdit = !!selectedBlog;
            const titleValue = isEdit ? selectedBlog.title : (newBlogForm.title || '');
            const slugValue = isEdit ? selectedBlog.slug : (newBlogForm.slug || '');
            const contentValue = isEdit ? selectedBlog.content : (newBlogForm.content || '');
            const excerptValue = isEdit ? selectedBlog.excerpt : (newBlogForm.excerpt || '');
            const statusValue = isEdit ? selectedBlog.status : (newBlogForm.status || 'Active');
            const imageValue = isEdit ? selectedBlog.image : (newBlogForm.image || '');
            const authorValue = isEdit ? selectedBlog.author : (newBlogForm.author || 'neha bhardwaz');
            const categoryValue = isEdit ? selectedBlog.category : (newBlogForm.category || 'News');
            const tagsValue = blogTagsInput;

            const setContentValue = (val: string) => {
              if (isEdit) {
                setSelectedBlog({ ...selectedBlog!, content: val });
              } else {
                setNewBlogForm({ ...newBlogForm, content: val });
              }
            };

            const setExcerptValue = (val: string) => {
              if (isEdit) {
                setSelectedBlog({ ...selectedBlog!, excerpt: val });
              } else {
                setNewBlogForm({ ...newBlogForm, excerpt: val });
              }
            };

            const setSlugValue = (val: string) => {
              if (isEdit) {
                setSelectedBlog({ ...selectedBlog!, slug: val });
              } else {
                setNewBlogForm({ ...newBlogForm, slug: val });
              }
            };

            const setStatusValue = (val: 'Active' | 'Draft' | 'Archived') => {
              if (isEdit) {
                setSelectedBlog({ ...selectedBlog!, status: val });
              } else {
                setNewBlogForm({ ...newBlogForm, status: val });
              }
            };

            const setImageValue = (val: string) => {
              if (isEdit) {
                setSelectedBlog({ ...selectedBlog!, image: val });
              } else {
                setNewBlogForm({ ...newBlogForm, image: val });
              }
            };

            const setAuthorValue = (val: string) => {
              if (isEdit) {
                setSelectedBlog({ ...selectedBlog!, author: val });
              } else {
                setNewBlogForm({ ...newBlogForm, author: val });
              }
            };

            const setCategoryValue = (val: string) => {
              if (isEdit) {
                setSelectedBlog({ ...selectedBlog!, category: val });
              } else {
                setNewBlogForm({ ...newBlogForm, category: val });
              }
            };

            const setTagsValue = (val: string) => {
              setBlogTagsInput(val);
            };

            return (
              <div className="max-w-6xl mx-auto space-y-6 text-xs text-left bg-slate-50/50 p-6 rounded-2xl border border-slate-100">
                {/* Top breadcrumb navigation row */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                    <FileEdit className="h-4 w-4 text-slate-600" />
                    <span>›</span>
                    <span className="text-slate-900 font-bold text-sm">
                      {isEdit ? 'Edit blog post' : 'Add blog post'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {(titleValue.trim() || slugValue.trim()) && (() => {
                      const previewSlug = slugify(slugValue || titleValue) || (isEdit ? selectedBlog!.id : 'draft-preview');
                      return (
                        <a
                          href={`/blogs/${encodeURIComponent(previewSlug)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            const draftTags = tagsValue.split(',').map(t => t.trim()).filter(Boolean);
                            const previewPost: BlogPost = {
                              id: isEdit ? selectedBlog!.id : `blog-preview-${Date.now()}`,
                              title: titleValue.trim() || 'Untitled Post',
                              slug: previewSlug,
                              excerpt: (excerptValue || '').trim(),
                              content: contentValue || '',
                              image: (imageValue || '').trim() || 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=800&q=80',
                              author: (authorValue || '').trim() || 'Jade Tailor',
                              category: (categoryValue || '').trim() || 'News',
                              status: (statusValue as 'Active' | 'Draft' | 'Archived') || 'Active',
                              publishedAt: (isEdit ? selectedBlog!.publishedAt : newBlogForm.publishedAt) || new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
                              readTime: computeReadTime(contentValue || ''),
                              tags: draftTags.length > 0 ? draftTags : ['General'],
                            };
                            try {
                              localStorage.setItem('ps_blog_preview_draft', JSON.stringify({ slug: previewSlug, post: previewPost, ts: Date.now() }));
                            } catch (_) {}
                          }}
                          className="text-xs font-bold text-indigo-700 hover:text-indigo-900 flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 shadow-xs hover:bg-indigo-100 transition cursor-pointer"
                          title="Preview Blog Post in New Tab"
                        >
                          <Eye className="h-3.5 w-3.5" /> Preview Post
                        </a>
                      );
                    })()}
                    <button
                      type="button"
                      onClick={() => { setShowAddBlog(false); setSelectedBlog(null); setBlogFormError(null); }}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white shadow-xs hover:bg-slate-50 transition cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Back to blog posts
                    </button>
                  </div>
                </div>

                {blogFormError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                      <span>{blogFormError}</span>
                    </div>
                    <button type="button" onClick={() => setBlogFormError(null)} className="text-rose-500 hover:text-rose-800 cursor-pointer">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {/* Two-column layout */}
                <form 
                  onSubmit={isEdit ? handleUpdateBlog : handleCreateBlog} 
                  className="grid grid-cols-1 lg:grid-cols-3 gap-6"
                >
                  {/* Left Column: Main input panels */}
                  <div className="lg:col-span-2 space-y-5">
                    
                    {/* Title Card */}
                    <div className="bg-white border border-slate-200 shadow-xs rounded-xl p-5 text-left">
                      <label className="block text-slate-700 font-semibold text-xs mb-1.5">Title</label>
                      <div className="relative flex items-center">
                        <input
                          type="text"
                          required
                          placeholder="e.g., Blog about your latest products or deals"
                          value={titleValue}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (isEdit) {
                              setSelectedBlog({
                                ...selectedBlog!,
                                title: val,
                                slug: slugify(val)
                              });
                            } else {
                              setNewBlogForm({
                                ...newBlogForm,
                                title: val,
                                slug: slugify(val)
                              });
                            }
                          }}
                          className="w-full text-xs font-semibold border border-slate-200 p-2.5 pr-10 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 text-slate-850"
                        />
                        <div className="absolute right-3 cursor-pointer text-slate-400 hover:text-indigo-650 transition" title="Auto-format title">
                          <Sparkles className="h-4 w-4" />
                        </div>
                      </div>
                    </div>

                    {/* Content Card */}
                    <div className="bg-white border border-slate-200 shadow-xs rounded-xl p-5 text-left">
                      <label className="block text-slate-700 font-semibold text-xs mb-1.5">Content</label>
                      <BlogContentEditor 
                        value={contentValue} 
                        onChange={setContentValue} 
                        placeholder="Write article details. Supports rich HTML editing, lists, headings, and custom tags."
                      />
                    </div>

                    {/* Excerpt Card */}
                    <div className="bg-white border border-slate-200 shadow-xs rounded-xl p-5 text-left">
                      <div className="flex justify-between items-center mb-2.5">
                        <label className="block text-slate-700 font-semibold text-xs">Excerpt</label>
                        <Pencil className="h-3.5 w-3.5 text-slate-400 hover:text-slate-600 cursor-pointer" />
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Add a summary of the post to appear on your home page or blog."
                        value={excerptValue}
                        onChange={(e) => setExcerptValue(e.target.value)}
                        className="w-full border border-slate-200 p-2.5 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-1 focus:ring-slate-400 bg-white leading-relaxed resize-none font-medium"
                      />
                    </div>

                    {/* Search engine listing Card */}
                    <div className="bg-white border border-slate-200 shadow-xs rounded-xl p-5 text-left">
                      <div className="flex justify-between items-center mb-2">
                        <label className="block text-slate-700 font-semibold text-xs">Search engine listing</label>
                        <Pencil className="h-3.5 w-3.5 text-slate-400 hover:text-slate-600 cursor-pointer" />
                      </div>
                      <p className="text-[10.5px] text-slate-400 leading-normal mb-3 font-medium">
                        Add a title and description to see how this blog post might appear in a search engine listing
                      </p>
                      
                      <div className="space-y-3.5 border-t border-slate-100 pt-3">
                        <div>
                          <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1">URL Route Handle (Slug)</label>
                          <div className="relative">
                            <span className="absolute left-2.5 top-2 text-[11px] text-slate-400 font-medium select-none">/blogs/</span>
                            <input
                              type="text"
                              required
                              placeholder="slug-route-handle"
                              value={slugValue}
                              onChange={(e) => setSlugValue(slugify(e.target.value))}
                              className="w-full text-xs font-semibold border border-slate-200 p-2 pl-14 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-slate-400 font-mono text-slate-755"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Right Column: Sidebar controls */}
                  <div className="lg:col-span-1 space-y-5">
                    
                    {/* Visibility Card */}
                    <div className="bg-white border border-slate-200 shadow-xs rounded-xl p-4 text-left">
                      <div className="flex justify-between items-center mb-3">
                        <label className="block text-slate-700 font-semibold text-xs">Visibility</label>
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      </div>
                      <div className="space-y-2.5 pt-1">
                        <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-slate-700">
                          <input 
                            type="radio" 
                            name="visibility" 
                            checked={statusValue === 'Active'} 
                            onChange={() => setStatusValue('Active')} 
                            className="h-3.5 w-3.5 text-slate-900 focus:ring-slate-900 border-slate-305"
                          />
                          <span>Visible (Active)</span>
                        </label>
                        <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-slate-700">
                          <input 
                            type="radio" 
                            name="visibility" 
                            checked={statusValue === 'Draft'} 
                            onChange={() => setStatusValue('Draft')} 
                            className="h-3.5 w-3.5 text-slate-900 focus:ring-slate-900 border-slate-305"
                          />
                          <span>Hidden (Draft)</span>
                        </label>
                        <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-slate-700">
                          <input 
                            type="radio" 
                            name="visibility" 
                            checked={statusValue === 'Archived'} 
                            onChange={() => setStatusValue('Archived')} 
                            className="h-3.5 w-3.5 text-slate-900 focus:ring-slate-900 border-slate-305"
                          />
                          <span>Archived</span>
                        </label>
                      </div>
                    </div>

                    {/* Image Card */}
                    <div className="bg-white border border-slate-200 shadow-xs rounded-xl p-4 text-left space-y-3">
                      <label className="block text-slate-700 font-semibold text-xs">Featured Image</label>
                      
                      {imageValue ? (
                        <div className="relative border border-slate-200 rounded-xl overflow-hidden group bg-slate-50">
                          <img 
                            src={imageValue} 
                            alt="Blog Cover" 
                            referrerPolicy="no-referrer"
                            className="w-full h-36 object-cover" 
                          />
                          <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => setImageValue('')}
                              className="p-1.5 bg-white rounded-full hover:bg-rose-50 text-rose-600 transition cursor-pointer"
                              title="Remove Image"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div 
                          onClick={() => {
                            const fileEl = document.getElementById('blog-cover-file-input');
                            if (fileEl) fileEl.click();
                          }}
                          className="border border-dashed border-slate-300 bg-white hover:bg-slate-50 p-6 rounded-xl text-center cursor-pointer flex flex-col items-center justify-center space-y-2 transition"
                        >
                          <input
                            type="file"
                            id="blog-cover-file-input"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = async () => {
                                  if (typeof reader.result === 'string') {
                                    try {
                                      const res = await fetch('/api/upload', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ data: reader.result })
                                      });
                                      if (res.ok) {
                                        const info = await res.json();
                                        if (info.url) {
                                          setImageValue(info.url);
                                          return;
                                        }
                                      }
                                      setImageValue(reader.result);
                                    } catch (err) {
                                      console.warn('[BlogUpload] API upload failed:', err);
                                      setImageValue(reader.result);
                                    }
                                  }
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                          <button
                            type="button"
                            className="bg-white border border-slate-200 text-slate-700 text-[10px] font-bold px-4 py-1.5 rounded-lg shadow-2xs hover:bg-slate-50 transition cursor-pointer"
                          >
                            Add image
                          </button>
                          <span className="text-[10px] text-slate-400 font-medium">
                            or drop an image to upload
                          </span>
                        </div>
                      )}

                      <div>
                        <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1">Or Image URL</label>
                        <input
                          type="url"
                          placeholder="https://images.unsplash.com/..."
                          value={imageValue}
                          onChange={(e) => setImageValue(e.target.value)}
                          className="w-full text-[11px] font-medium border border-slate-200 p-2 rounded-lg bg-slate-50 focus:outline-none focus:ring-1 focus:ring-slate-400"
                        />
                      </div>
                    </div>

                    {/* Organization Card */}
                    <div className="bg-white border border-slate-200 shadow-xs rounded-xl p-4 text-left space-y-3">
                      <label className="block text-slate-700 font-semibold text-xs pb-1.5 border-b border-slate-100">Organization</label>
                      
                      <div>
                        <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1">Author</label>
                        <input
                          type="text"
                          placeholder="e.g., Jade Tailor"
                          value={authorValue}
                          onChange={(e) => setAuthorValue(e.target.value)}
                          className="w-full text-xs font-semibold border border-slate-200 p-2 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-slate-400"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1">Category</label>
                        <select
                          value={categoryValue}
                          onChange={(e) => setCategoryValue(e.target.value)}
                          className="w-full text-xs font-semibold border border-slate-200 p-2 rounded-lg bg-white focus:outline-none cursor-pointer text-slate-750"
                        >
                          {!['Fashion Style', 'Business Style', 'Wardrobe Guide', 'Style Advice', 'News', 'Buying Guides', 'Tips & Hacks', 'Industry Trends', 'General'].includes(categoryValue) && categoryValue && (
                            <option value={categoryValue}>{categoryValue}</option>
                          )}
                          <option value="Fashion Style">Fashion Style</option>
                          <option value="Business Style">Business Style</option>
                          <option value="Wardrobe Guide">Wardrobe Guide</option>
                          <option value="Style Advice">Style Advice</option>
                          <option value="News">News</option>
                          <option value="Buying Guides">Buying Guides</option>
                          <option value="Tips & Hacks">Tips & Hacks</option>
                          <option value="Industry Trends">Industry Trends</option>
                          <option value="General">General</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1">Read Time</label>
                        <input
                          type="text"
                          placeholder="e.g., 4 min read"
                          value={isEdit ? (selectedBlog?.readTime || '') : (newBlogForm.readTime || '')}
                          onChange={(e) => {
                            if (isEdit) {
                              setSelectedBlog({ ...selectedBlog!, readTime: e.target.value });
                            } else {
                              setNewBlogForm({ ...newBlogForm, readTime: e.target.value });
                            }
                          }}
                          className="w-full text-xs font-semibold border border-slate-200 p-2 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-slate-400"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1">Tags</label>
                        <input
                          type="text"
                          placeholder="e.g. Tailoring, Organic Cotton, Outerwear"
                          value={tagsValue}
                          onChange={(e) => setTagsValue(e.target.value)}
                          className="w-full text-xs font-semibold border border-slate-200 p-2 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-slate-400"
                        />
                      </div>
                    </div>

                    {/* Theme template Card */}
                    <div className="bg-white border border-slate-200 shadow-xs rounded-xl p-4 text-left">
                      <div className="flex justify-between items-center mb-2.5">
                        <label className="block text-slate-700 font-semibold text-xs">Theme template</label>
                        <Eye className="h-3.5 w-3.5 text-slate-400" />
                      </div>
                      <select
                        className="w-full text-xs font-semibold border border-slate-200 p-2 rounded-lg bg-white focus:outline-none cursor-pointer text-slate-750"
                        defaultValue="default-post"
                      >
                        <option value="default-post">Default blog post</option>
                        <option value="custom-post">Custom layout template</option>
                      </select>
                    </div>

                  </div>

                  {/* Bottom right actions layout block */}
                  <div className="lg:col-span-3 pt-4 border-t border-slate-200/60 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => { setShowAddBlog(false); setSelectedBlog(null); setBlogFormError(null); }}
                      className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-2 px-5 rounded-lg cursor-pointer text-xs transition shadow-2xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-slate-900 hover:bg-slate-850 text-white font-bold py-2 px-6 rounded-lg cursor-pointer text-xs shadow-sm transition"
                    >
                      Save
                    </button>
                  </div>

                </form>
              </div>
            );
          })()
        )}
      </div>
    )}

    {/* 10. LAYOUT / HEADER FOOTER SETTINGS BLOCK */}
    {activeTab === 'layout' && (
      <div className="space-y-6 max-w-5xl mx-auto text-xs text-left animate-fade-in pb-12">
        
        {/* Header controls select */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white border border-slate-200 p-5 rounded-2xl shadow-xs">
          <div>
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Header & Footer Global Settings</h3>
            <p className="text-slate-400 text-[10px] font-medium mt-0.5">Configure your brand logos, subtext descriptions, and the header navigation menu.</p>
          </div>
          <button
            onClick={() => {
              if (onUpdateLayoutSettings) {
                onUpdateLayoutSettings(localLayoutSettings);
                setLayoutSavedToast(true);
                setTimeout(() => setLayoutSavedToast(false), 4000);
              }
            }}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-md shadow-indigo-150 transition-all flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Save className="h-4 w-4" />
            <span>Save Header & Footer</span>
          </button>
        </div>

        {/* Layout saved toast alert */}
        {layoutSavedToast && (
          <div className="bg-emerald-50 border border-emerald-250 p-4 rounded-xl flex items-center gap-3 text-emerald-800 animate-fade-in select-none">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <div>
              <span className="font-bold block text-xs">Settings updated successfully!</span>
              <span className="text-[10px] font-medium text-emerald-650">Your custom headers, footers, logo graphics, and navigation structure are now live across the storefront.</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Side: Header & Footer configuration cards */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* 1. HEADER BRAND IDENTITY CARD */}
            <div className="bg-white border border-slate-200 shadow-xs rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <div className="p-1.5 bg-indigo-50 text-indigo-650 rounded-lg">
                  <Layout className="h-4 w-4" />
                </div>
                <span className="font-extrabold text-slate-900 uppercase tracking-wider text-xs">Header Brand Identity</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1">Logo Text</label>
                  <input
                    type="text"
                    value={localLayoutSettings.headerLogoText}
                    onChange={(e) => setLocalLayoutSettings({ ...localLayoutSettings, headerLogoText: e.target.value })}
                    className="w-full text-xs font-semibold border border-slate-200 p-2.5 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="e.g. Atelier Studio"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1">Logo Subtext</label>
                  <input
                    type="text"
                    value={localLayoutSettings.headerLogoSubtext}
                    onChange={(e) => setLocalLayoutSettings({ ...localLayoutSettings, headerLogoSubtext: e.target.value })}
                    className="w-full text-xs font-semibold border border-slate-200 p-2.5 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="e.g. Luxury Ready-To-Wear"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1.5">Custom Header Logo Image</label>
                <div className="flex items-center gap-4">
                  {localLayoutSettings.headerLogoImage ? (
                    <div className="relative group shrink-0 border border-slate-150 p-2 rounded-xl bg-slate-50">
                      <img 
                        src={localLayoutSettings.headerLogoImage} 
                        className="h-14 max-w-[160px] object-contain rounded" 
                        alt="Header Logo Preview" 
                        referrerPolicy="no-referrer"
                      />
                      <button
                        type="button"
                        onClick={() => setLocalLayoutSettings({ ...localLayoutSettings, headerLogoImage: '' })}
                        className="absolute -top-1.5 -right-1.5 bg-red-650 text-white p-1 rounded-full shadow hover:bg-red-700 transition animate-in zoom-in-50"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-xl border border-dashed border-slate-300 flex items-center justify-center text-slate-400 bg-slate-50 shrink-0">
                      <ImageIcon className="h-5 w-5" />
                    </div>
                  )}

                  <div className="flex-1">
                    <input
                      type="file"
                      id="header-logo-upload"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleLogoUpload(file, 'header');
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => document.getElementById('header-logo-upload')?.click()}
                      className="bg-white border border-slate-200 text-slate-700 text-[10px] font-black uppercase tracking-wider px-4 py-2 rounded-lg shadow-2xs hover:bg-slate-50 transition cursor-pointer"
                    >
                      Upload Custom Logo
                    </button>
                    <p className="text-[9px] text-slate-400 mt-1">Accepts PNG, JPG, or SVG. Maximum resolution: 320x80px. Background transparency recommended.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. FOOTER BRAND IDENTITY CARD */}
            <div className="bg-white border border-slate-200 shadow-xs rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <div className="p-1.5 bg-indigo-50 text-indigo-650 rounded-lg">
                  <Layout className="h-4 w-4" />
                </div>
                <span className="font-extrabold text-slate-900 uppercase tracking-wider text-xs">Footer Brand Identity</span>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1">Footer Text Title</label>
                  <input
                    type="text"
                    value={localLayoutSettings.footerLogoText}
                    onChange={(e) => setLocalLayoutSettings({ ...localLayoutSettings, footerLogoText: e.target.value })}
                    className="w-full text-xs font-semibold border border-slate-200 p-2.5 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="e.g. ATELIER STUDIO"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1">Footer Brand Description</label>
                  <textarea
                    value={localLayoutSettings.footerLogoDescription}
                    onChange={(e) => setLocalLayoutSettings({ ...localLayoutSettings, footerLogoDescription: e.target.value })}
                    rows={3}
                    className="w-full text-xs font-semibold border border-slate-200 p-2.5 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-y leading-relaxed"
                    placeholder="Provide a footer blurb describing your brand, Швеция origin, or delivery credentials..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1.5">Custom Footer Logo Image</label>
                <div className="flex items-center gap-4">
                  {localLayoutSettings.footerLogoImage ? (
                    <div className="relative group shrink-0 border border-slate-150 p-2 rounded-xl bg-slate-50">
                      <img 
                        src={localLayoutSettings.footerLogoImage} 
                        className="h-14 max-w-[160px] object-contain rounded" 
                        alt="Footer Logo Preview" 
                        referrerPolicy="no-referrer"
                      />
                      <button
                        type="button"
                        onClick={() => setLocalLayoutSettings({ ...localLayoutSettings, footerLogoImage: '' })}
                        className="absolute -top-1.5 -right-1.5 bg-red-650 text-white p-1 rounded-full shadow hover:bg-red-700 transition animate-in zoom-in-50"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-xl border border-dashed border-slate-300 flex items-center justify-center text-slate-400 bg-slate-50 shrink-0">
                      <ImageIcon className="h-5 w-5" />
                    </div>
                  )}

                  <div className="flex-1">
                    <input
                      type="file"
                      id="footer-logo-upload"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleLogoUpload(file, 'footer');
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => document.getElementById('footer-logo-upload')?.click()}
                      className="bg-white border border-slate-200 text-slate-700 text-[10px] font-black uppercase tracking-wider px-4 py-2 rounded-lg shadow-2xs hover:bg-slate-50 transition cursor-pointer"
                    >
                      Upload Footer Logo
                    </button>
                    <p className="text-[9px] text-slate-400 mt-1">Accepts PNG, JPG, or SVG. Visible in the bottom-left column of the footer layout.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. KLAVIYO INTEGRATION CARD */}
            <div className="bg-white border border-slate-200 shadow-xs rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-orange-50 text-orange-600 rounded-lg">
                    <Mail className="h-4 w-4" />
                  </div>
                  <span className="font-extrabold text-slate-900 uppercase tracking-wider text-xs">Klaviyo Marketing Integration</span>
                </div>
                {localLayoutSettings.klaviyoPublicKey ? (
                  <span className="text-[8px] font-black uppercase bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-150 flex items-center gap-1">
                    <span className="h-1 w-1 bg-emerald-500 rounded-full animate-ping" />
                    Connected
                  </span>
                ) : (
                  <span className="text-[8px] font-black uppercase bg-slate-100 text-slate-400 px-2 py-0.5 rounded border border-slate-150">
                    Not Configured
                  </span>
                )}
              </div>

              <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
                Unlock automated ecommerce marketing flows. Connecting your Klaviyo Site ID (Public API Key) automatically tracks: 
                <span className="block mt-1 font-mono text-[9px] text-indigo-600 leading-normal">
                  • Active on Site (Visitor Page View)<br />
                  • Viewed Product (Catalog Detail Click)<br />
                  • Added to Cart (Shopping cart logs)<br />
                  • Started Checkout (Initiate checkout events)<br />
                  • Placed Order (Successful conversion metrics)<br />
                  • Subscribed to Newsletter (Footer sign-up capture)
                </span>
              </p>

              <div>
                <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1">Klaviyo Site ID / Public API Key</label>
                <input
                  type="text"
                  value={localLayoutSettings.klaviyoPublicKey || ''}
                  onChange={(e) => setLocalLayoutSettings({ ...localLayoutSettings, klaviyoPublicKey: e.target.value })}
                  className="w-full text-xs font-semibold border border-slate-200 p-2.5 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                  placeholder="e.g. AB12CD"
                />
                <p className="text-[8.5px] text-slate-400 mt-1.5">
                  Your 6-to-8 character public API key. Find this in your <a href="https://www.klaviyo.com/app/settings/api-keys" target="_blank" rel="noreferrer" className="text-orange-600 hover:underline font-bold">Klaviyo Account Settings</a>.
                </p>
              </div>
            </div>

          </div>

          {/* Right Side: Header Navigation Menu Builder */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* NAVIGATION MENU ITEMS LIST CARD */}
            <div className="bg-white border border-slate-200 shadow-xs rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-indigo-50 text-indigo-650 rounded-lg">
                    <Globe className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="font-extrabold text-slate-900 uppercase tracking-wider text-xs block">Header Menu</span>
                    <span className="text-[9px] text-emerald-600 font-bold flex items-center gap-1 mt-0.5">
                      <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse" />
                      Live on Storefront Header
                    </span>
                  </div>
                </div>
                
                {!isAddingMenuItem && (
                  <button
                    onClick={() => {
                      setNewMenuItemLabel('');
                      setNewMenuItemUrl('');
                      setNewMenuItemType('tab');
                      setNewMenuItemTarget('frontend-shop');
                      setIsAddingMenuItem(true);
                    }}
                    className="px-2.5 py-1 text-indigo-600 hover:text-indigo-700 font-extrabold text-[10px] uppercase tracking-wider border border-indigo-200 bg-indigo-50 hover:bg-indigo-100/75 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Add link</span>
                  </button>
                )}
              </div>

              {/* Quick Preset Menu Selector */}
              <div className="bg-slate-50/70 border border-slate-200 p-3 rounded-xl flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="block text-slate-700 font-extrabold text-[10px] uppercase tracking-wider">
                    Select Header Menu Preset
                  </label>
                  <span className="text-[9px] text-indigo-600 font-bold">Quick Switch</span>
                </div>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const val = e.target.value;
                    let newItems: MenuItem[] = [];
                    if (val === 'main') {
                      newItems = [
                        { id: '1', label: 'HOME', tab: 'frontend-home', type: 'tab' },
                        { id: '2', label: 'SHOP', tab: 'frontend-shop', type: 'tab' },
                        { id: '3', label: 'WORK WITH ME', tab: '#appointment-section', type: 'tab' },
                        { id: '4', label: 'MY SERVICES', tab: '#services-section', type: 'tab' },
                        { id: '5', label: 'STYLING PACKAGES', tab: '#pricing-section', type: 'tab' },
                        { id: '6', label: 'STYLE JOURNAL', tab: 'blogs', type: 'tab' },
                      ];
                    } else if (val === 'editorial') {
                      newItems = [
                        { id: '1', label: 'HOME', tab: 'frontend-home', type: 'tab' },
                        { id: '2', label: 'WORK WITH ME', tab: '#appointment-section', type: 'tab' },
                        { id: '3', label: 'MY SERVICES', tab: '#services-section', type: 'tab' },
                        { id: '4', label: 'PACKAGES', tab: '#pricing-section', type: 'tab' },
                        { id: '5', label: 'REVIEWS', tab: '#reviews-section', type: 'tab' },
                        { id: '6', label: 'PORTFOLIO', tab: '#portfolio-section', type: 'tab' },
                        { id: '7', label: 'SHOP', tab: 'frontend-shop', type: 'tab' },
                        { id: '8', label: 'BLOG', tab: 'blogs', type: 'tab' },
                      ];
                    } else if (val === 'shop-focus') {
                      newItems = [
                        { id: '1', label: 'HOME', tab: 'frontend-home', type: 'tab' },
                        { id: '2', label: 'SHOP ALL', tab: 'frontend-shop', type: 'tab' },
                        ...collections.slice(0, 3).map((c, i) => ({
                          id: `col-${c.id}`,
                          label: c.title.toUpperCase(),
                          tab: `/collections/${c.slug || c.id}`,
                          type: 'tab' as const
                        })),
                        { id: '5', label: 'STYLE JOURNAL', tab: 'blogs', type: 'tab' },
                      ];
                    } else if (val === 'minimal') {
                      newItems = [
                        { id: '1', label: 'HOME', tab: 'frontend-home', type: 'tab' },
                        { id: '2', label: 'SHOP (/collections/all)', tab: 'frontend-shop', type: 'tab' },
                        { id: '3', label: 'STYLE JOURNAL', tab: 'blogs', type: 'tab' },
                      ];
                    }
                    if (newItems.length > 0) {
                      const updated = { ...localLayoutSettings, menuItems: newItems };
                      setLocalLayoutSettings(updated);
                      if (onUpdateLayoutSettings) onUpdateLayoutSettings(updated);
                    }
                  }}
                  className="w-full text-xs font-bold border border-slate-250 p-2 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="">Apply Menu Preset Structure...</option>
                  <option value="main">Main Store Menu (Home, Shop, Work With Me, Services, Packages, Journal)</option>
                  <option value="editorial">Stylist Editorial Full Navigation</option>
                  <option value="shop-focus">Shop & Collections Focused Menu</option>
                  <option value="minimal">Minimal Luxury Menu (Home, Shop, Journal)</option>
                </select>
              </div>

              {/* Add link panel */}
              {isAddingMenuItem && (
                <div className="bg-slate-50/75 border border-slate-200 rounded-xl p-3.5 space-y-3.5 select-none text-left animate-slide-in-right">
                  <span className="font-extrabold text-[10px] text-indigo-750 uppercase tracking-wider block">Add Navigation Link</span>
                  
                  <div>
                    <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1">Link Title / Label</label>
                    <input
                      type="text"
                      required
                      value={newMenuItemLabel}
                      onChange={(e) => setNewMenuItemLabel(e.target.value)}
                      placeholder="e.g. Shop Jade's Edit, Work With Me, etc."
                      className="w-full text-xs font-semibold border border-slate-250 p-2 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1">Target Action Type</label>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                        <input
                          type="radio"
                          name="menuType"
                          checked={newMenuItemType === 'tab'}
                          onChange={() => setNewMenuItemType('tab')}
                          className="accent-indigo-650"
                        />
                        <span>Internal Destination</span>
                      </label>
                      <label className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                        <input
                          type="radio"
                          name="menuType"
                          checked={newMenuItemType === 'external'}
                          onChange={() => setNewMenuItemType('external')}
                          className="accent-indigo-650"
                        />
                        <span>External Link</span>
                      </label>
                    </div>
                  </div>

                  {newMenuItemType === 'tab' ? (
                    <div>
                      <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1">Internal Navigation Destination</label>
                      <select
                        value={newMenuItemTarget}
                        onChange={(e) => setNewMenuItemTarget(e.target.value)}
                        className="w-full text-xs font-semibold border border-slate-250 p-2 rounded-lg bg-white focus:outline-none cursor-pointer text-slate-750"
                      >
                        <optgroup label="Storefront Pages">
                          <option value="frontend-home">Storefront Home (/)</option>
                          <option value="frontend-shop">Shop Page (/collections/all)</option>
                          <option value="blogs">Style Journal / Blog (/blogs)</option>
                        </optgroup>
                        <optgroup label="Homepage Sections (Smooth Scroll)">
                          <option value="#appointment-section">Work With Me / Booking Consultation</option>
                          <option value="#services-section">My Services</option>
                          <option value="#pricing-section">Styling Packages / Pricing</option>
                          <option value="#reviews-section">Clients Reviews</option>
                          <option value="#portfolio-section">My Portfolio Lookbook</option>
                          <option value="#about-section">About Jade Tailor</option>
                          <option value="#blog-section">Style Journal Section</option>
                        </optgroup>
                        {collections && collections.length > 0 && (
                          <optgroup label="Product Collections">
                            <option value="frontend-shop">All Collections (/collections/all)</option>
                            {collections.map(col => (
                              <option key={col.id} value={`/collections/${col.slug || col.id}`}>
                                Collection: {col.title} (/collections/{col.slug || col.id})
                              </option>
                            ))}
                          </optgroup>
                        )}
                        {localPages.filter(p => !p.isHomepage).length > 0 && (
                          <optgroup label="Custom Builder Pages">
                            {localPages.filter(p => !p.isHomepage).map(page => (
                              <option key={page.id} value={`page-${page.slug}`}>
                                Page: {page.title} (/pages/{page.slug})
                              </option>
                            ))}
                          </optgroup>
                        )}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-slate-500 font-bold text-[9px] uppercase tracking-wider mb-1">Destination URL Link</label>
                      <div className="relative">
                        <input
                          type="url"
                          required
                          value={newMenuItemUrl}
                          onChange={(e) => setNewMenuItemUrl(e.target.value)}
                          placeholder="https://example.com"
                          className="w-full text-xs font-semibold border border-slate-250 p-2 pl-7 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                        <Link className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/60">
                    <button
                      type="button"
                      onClick={() => setIsAddingMenuItem(false)}
                      className="px-3 py-1.5 text-slate-500 hover:text-slate-800 font-bold text-[10px] uppercase border border-slate-200 bg-white hover:bg-slate-50 rounded-lg transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={addMenuItem}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10px] uppercase rounded-lg shadow-sm transition"
                    >
                      Add Link
                    </button>
                  </div>
                </div>
              )}

              {/* List of current menu items */}
              <div className="space-y-2.5">
                {localLayoutSettings.menuItems.length === 0 ? (
                  <div className="text-center py-6 text-slate-450 italic border border-dashed border-slate-200 bg-slate-50/50 rounded-xl">
                    No links in navigation menu. Click "Add link" to start.
                  </div>
                ) : (
                  localLayoutSettings.menuItems.map((item, index) => {
                    return (
                      <div 
                        key={item.id} 
                        className="border border-slate-200 rounded-xl p-3 bg-slate-50/30 flex items-center justify-between gap-2.5 shadow-3xs"
                      >
                        <div className="flex-1 min-w-0 space-y-1 text-left">
                          <input
                            type="text"
                            value={item.label}
                            onChange={(e) => editMenuItemLabel(item.id, e.target.value)}
                            className="font-extrabold text-xs text-slate-900 border-none bg-transparent hover:bg-slate-100 p-1 rounded focus:bg-white focus:ring-1 focus:ring-slate-350 w-full focus:outline-none"
                            title="Click to rename link"
                          />
                          <div className="flex items-center gap-1.5 pl-1">
                            {item.type === 'external' ? (
                              <>
                                <Link className="h-3 w-3 text-indigo-500 shrink-0" />
                                <input
                                  type="text"
                                  value={item.url || ''}
                                  onChange={(e) => editMenuItemUrl(item.id, e.target.value)}
                                  className="text-[10px] text-slate-400 truncate bg-transparent focus:bg-white p-0.5 rounded border-none w-full font-medium"
                                  title="Edit URL link"
                                />
                              </>
                            ) : (
                              <>
                                <FileCode className="h-3 w-3 text-slate-400 shrink-0" />
                                <select
                                  value={item.tab}
                                  onChange={(e) => editMenuItemTarget(item.id, e.target.value)}
                                  className="text-[10px] text-slate-400 font-semibold bg-transparent hover:bg-slate-100 p-0.5 rounded border-none cursor-pointer max-w-[150px]"
                                >
                                  <option value="frontend-home">Home (/)</option>
                                  <option value="frontend-shop">Shop (/collections/all)</option>
                                  <option value="blogs">Style Journal (/blogs)</option>
                                  <option value="#appointment-section">Work With Me / Booking</option>
                                  <option value="#services-section">My Services</option>
                                  <option value="#pricing-section">Styling Packages</option>
                                  <option value="#reviews-section">Clients Reviews</option>
                                  <option value="#portfolio-section">My Portfolio</option>
                                  <option value="#about-section">About Jade Tailor</option>
                                  {collections && collections.map(c => (
                                    <option key={c.id} value={`/collections/${c.slug || c.id}`}>Collection: {c.title}</option>
                                  ))}
                                  {localPages.filter(p => !p.isHomepage).map(p => (
                                    <option key={p.id} value={`page-${p.slug}`}>Page: {p.title}</option>
                                  ))}
                                </select>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 select-none">
                          {/* Reordering buttons */}
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => moveMenuItem(index, 'up')}
                            className="p-1 border border-slate-250 bg-white rounded text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                            title="Move up"
                          >
                            <MoveUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            disabled={index === localLayoutSettings.menuItems.length - 1}
                            onClick={() => moveMenuItem(index, 'down')}
                            className="p-1 border border-slate-250 bg-white rounded text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                            title="Move down"
                          >
                            <MoveDown className="h-3 w-3" />
                          </button>
                          {/* Remove button */}
                          <button
                            type="button"
                            onClick={() => removeMenuItem(item.id)}
                            className="p-1 border border-red-200 bg-red-50 text-red-650 rounded hover:bg-red-100 cursor-pointer"
                            title="Delete link"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        </div>

      </div>
    )}

    {/* SETTINGS VIEW */}
    {activeTab === 'settings' && (
      <div className="space-y-6 text-left animate-fadeIn">
        {/* Developer Mode Unified Notice Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 rounded-2xl border border-indigo-500/30 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center shrink-0">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Centrally Unified in Dev Mode</span>
                <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Google Pay · PhonePe · UPI 8894030663 Active</span>
              </div>
              <h3 className="text-sm font-bold text-white">Payment, Recipient Phone (8894030663), Keys & Custom Scripts Managed in Dev Mode</h3>
              <p className="text-xs text-slate-300 mt-0.5">UPI Phone (8894030663), Google Pay / PhonePe, Cloudinary, Database, SMTP, Custom CSS & JS are configured directly in Developer Mode.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('development')}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span>Go to Dev Setting</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Settings Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-[#e8ecf8] text-[#05164e] rounded-xl border border-[#c5d0f1]">
                <Settings className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-xl font-black text-slate-900">Store Settings & Localization</h2>
                <p className="text-xs text-slate-500 font-medium">Configure active currency for all products, regional defaults, and store profile</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {settingsSavedToast && (
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl flex items-center gap-1.5 animate-fadeIn">
                <CheckCircle2 className="h-4 w-4" />
                <span>Settings Saved!</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                const currInfo = setActiveCurrency(settingsCurrency);
                const updated: LayoutSettings = {
                  ...localLayoutSettings,
                  currency: currInfo.code,
                  currencySymbol: currInfo.symbol,
                  country: settingsCountry,
                  timezone: settingsTimezone,
                  storeName: settingsStoreName,
                  address: settingsAddress,
                  phone: settingsPhone
                };
                setLocalLayoutSettings(updated);
                if (onUpdateLayoutSettings) {
                  onUpdateLayoutSettings(updated);
                }
                try {
                  localStorage.setItem('ps_store_settings', JSON.stringify({
                    currency: currInfo.code,
                    currencySymbol: currInfo.symbol,
                    country: settingsCountry,
                    timezone: settingsTimezone,
                    storeName: settingsStoreName,
                    address: settingsAddress,
                    phone: settingsPhone,
                    shippingThreshold: settingsShippingThreshold
                  }));
                } catch (e) {}
                setSettingsSavedToast(true);
                setTimeout(() => setSettingsSavedToast(false), 3000);
              }}
              className="px-5 py-2.5 bg-[#05164e] hover:bg-[#092275] text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Save className="h-4 w-4" />
              <span>Save Settings</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main 2 Cols: Currency & Regional Configuration */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Card 1: Product Currency Selection */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <span>Currency for Website Products</span>
                    <span className="text-[10px] bg-[#e8ecf8] text-[#05164e] font-bold px-2 py-0.5 rounded-full border border-[#c5d0f1]">
                      Live Store Currency
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">Select the currency used to display and calculate prices across your entire store and admin dashboard.</p>
                </div>
              </div>

              {/* Currency Selector Grid of Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {SUPPORTED_CURRENCIES.map(curr => {
                  const isSelected = settingsCurrency === curr.code;
                  return (
                    <button
                      key={curr.code}
                      type="button"
                      onClick={() => {
                        setSettingsCurrency(curr.code);
                        setActiveCurrency(curr.code);
                        const updated: LayoutSettings = {
                          ...localLayoutSettings,
                          currency: curr.code,
                          currencySymbol: curr.symbol
                        };
                        setLocalLayoutSettings(updated);
                        if (onUpdateLayoutSettings) {
                          onUpdateLayoutSettings(updated);
                        }
                      }}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative ${
                        isSelected 
                          ? 'border-[#05164e] bg-[#e8ecf8]/60 ring-2 ring-[#05164e]/30 shadow-xs' 
                          : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xl">{curr.flag}</span>
                        <span className={`text-xs font-black font-mono px-2 py-0.5 rounded-md ${
                          isSelected ? 'bg-[#05164e] text-white' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {curr.symbol} {curr.code}
                        </span>
                      </div>
                      <div className="mt-2">
                        <div className="text-xs font-bold text-slate-900">{curr.name}</div>
                        <div className="text-[10px] text-slate-500 font-medium">
                          {curr.code === 'INR' ? 'Primary India Currency' : `Symbol: ${curr.symbol}`}
                        </div>
                      </div>
                      {isSelected && (
                        <div className="absolute top-2 right-2">
                          <CheckCircle2 className="h-4 w-4 text-[#05164e]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Live Preview Box */}
              <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Live Price Preview on Storefront</span>
                  <p className="text-xs text-slate-600 font-medium mt-0.5">How product prices are formatted for customers:</p>
                </div>
                <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-3xs">
                  <div className="text-right">
                    <span className="text-sm font-black text-slate-900 font-mono">
                      {formatPrice(1499.00, settingsCurrency)}
                    </span>
                    <span className="text-[10px] text-slate-400 line-through font-mono block">
                      {formatPrice(1999.00, settingsCurrency)}
                    </span>
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">
                    Active
                  </span>
                </div>
              </div>
            </div>

            {/* Card 2: Regional Country & Timezone (India Defaults) */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                  Regional Operations (India Operations)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Primary headquarters, shipping jurisdiction and tax compliance region.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                    Store Country / Region
                  </label>
                  <select
                    value={settingsCountry}
                    onChange={(e) => setSettingsCountry(e.target.value)}
                    className="w-full text-xs font-semibold p-2.5 border border-slate-250 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#05164e] text-slate-800"
                  >
                    <option value="India">🇮🇳 India (Primary Operations)</option>
                    <option value="United Kingdom">🇬🇧 United Kingdom</option>
                    <option value="United States">🇺🇸 United States</option>
                    <option value="United Arab Emirates">🇦🇪 United Arab Emirates</option>
                    <option value="Germany">🇩🇪 Germany</option>
                    <option value="Singapore">🇸🇬 Singapore</option>
                    <option value="Australia">🇦🇺 Australia</option>
                    <option value="Canada">🇨🇦 Canada</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                    Store Timezone
                  </label>
                  <select
                    value={settingsTimezone}
                    onChange={(e) => setSettingsTimezone(e.target.value)}
                    className="w-full text-xs font-semibold p-2.5 border border-slate-250 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#05164e] text-slate-800"
                  >
                    <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST +05:30) - Indian Standard Time</option>
                    <option value="Europe/London (GMT)">Europe/London (GMT +00:00)</option>
                    <option value="America/New_York (EST)">America/New_York (EST -05:00)</option>
                    <option value="Asia/Dubai (GST)">Asia/Dubai (GST +04:00)</option>
                    <option value="Asia/Singapore (SGT)">Asia/Singapore (SGT +08:00)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                    Free Pan-India Shipping Threshold
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={settingsShippingThreshold}
                      onChange={(e) => setSettingsShippingThreshold(Number(e.target.value) || 0)}
                      className="w-full text-xs font-bold p-2.5 pl-8 border border-slate-250 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#05164e] text-slate-800"
                    />
                    <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400 font-mono">
                      {SUPPORTED_CURRENCIES.find(c => c.code === settingsCurrency)?.symbol || '₹'}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">Free delivery applied when cart exceeds this amount.</span>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                    Customer Care Contact Phone
                  </label>
                  <input
                    type="text"
                    value={settingsPhone}
                    onChange={(e) => setSettingsPhone(e.target.value)}
                    placeholder="+91 98200 12345"
                    className="w-full text-xs font-bold p-2.5 border border-slate-250 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#05164e] text-slate-800"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Official support line displayed in footer and invoices.</span>
                </div>
              </div>

            </div>

            {/* Card 3: Business Information & Atelier Headquarters */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                  Store Business Details (India)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Details printed on customer invoices, packing slips, and GST receipts.</p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                    Legal Business Entity
                  </label>
                  <input
                    type="text"
                    value={settingsStoreName}
                    onChange={(e) => setSettingsStoreName(e.target.value)}
                    placeholder="Atelier Studio India Pvt Ltd"
                    className="w-full text-xs font-bold p-2.5 border border-slate-250 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#05164e] text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                    Dispatch Atelier & Warehouse Address
                  </label>
                  <textarea
                    rows={2}
                    value={settingsAddress}
                    onChange={(e) => setSettingsAddress(e.target.value)}
                    placeholder="Atelier Studio, Bandra West, Mumbai, Maharashtra 400050, India"
                    className="w-full text-xs font-medium p-2.5 border border-slate-250 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#05164e] text-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* Card 4: Cloudinary Media Storage CDN Configuration */}
            <CloudinarySettingsCard onConfigChanged={() => {}} />

          </div>

          {/* Right Col: Payment Gateways & Summary */}
          <div className="space-y-6">
            
            {/* Card: Payment Gateways in India */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                  Payment Channels (India)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Available customer checkout payment options.</p>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#05164e] text-white flex items-center justify-center font-black text-xs">
                      RZP
                    </div>
                    <div>
                      <div className="font-bold text-slate-900">Razorpay Secure</div>
                      <div className="text-[10px] text-slate-400">UPI (GPay, PhonePe, Paytm), RuPay, Cards</div>
                    </div>
                  </div>
                  <span className="text-[9px] font-black uppercase bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">
                    Active
                  </span>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-800 text-white flex items-center justify-center font-black text-xs">
                      COD
                    </div>
                    <div>
                      <div className="font-bold text-slate-900">Cash on Delivery</div>
                      <div className="text-[10px] text-slate-400">Pan-India 19,000+ Pin codes</div>
                    </div>
                  </div>
                  <span className="text-[9px] font-black uppercase bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">
                    Active
                  </span>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-indigo-700 text-white flex items-center justify-center font-black text-xs">
                      SC
                    </div>
                    <div>
                      <div className="font-bold text-slate-900">Store Credit Balance</div>
                      <div className="text-[10px] text-slate-400">Instant checkout redemption</div>
                    </div>
                  </div>
                  <span className="text-[9px] font-black uppercase bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">
                    Active
                  </span>
                </div>
              </div>
            </div>

            {/* Card: Quick Actions */}
            <div className="bg-[#05164e] text-white p-6 rounded-2xl shadow-md space-y-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-6 w-6 text-[#5674d5]" />
                <h4 className="font-black text-sm uppercase tracking-wider">India Store Active</h4>
              </div>
              <p className="text-xs text-slate-250 leading-relaxed font-medium">
                Your store is configured with Indian Rupees (₹) as the primary currency, Razorpay UPI/Card gateway, and pan-India express fulfillment.
              </p>
              <div className="pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    const currInfo = setActiveCurrency('INR');
                    setSettingsCurrency('INR');
                    setSettingsCountry('India');
                    setSettingsTimezone('Asia/Kolkata (IST)');
                    const updated: LayoutSettings = {
                      ...localLayoutSettings,
                      currency: 'INR',
                      currencySymbol: '₹',
                      country: 'India',
                      timezone: 'Asia/Kolkata (IST)'
                    };
                    setLocalLayoutSettings(updated);
                    if (onUpdateLayoutSettings) {
                      onUpdateLayoutSettings(updated);
                    }
                    setSettingsSavedToast(true);
                    setTimeout(() => setSettingsSavedToast(false), 3000);
                  }}
                  className="w-full py-2 bg-white/10 hover:bg-white/20 text-white text-[11px] font-black uppercase tracking-wider rounded-xl transition cursor-pointer"
                >
                  Reset to India (₹ INR) Defaults
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    )}

    {/* RECYCLE BIN VIEW */}
    {activeTab === 'recyclebin' && (
      <div className="space-y-6 text-left animate-fadeIn">
        {/* Header with Title and Clear Bin button */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="p-3 bg-rose-50 text-rose-600 rounded-2xl border border-rose-200">
              <Trash2 className="h-6 w-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-slate-900">Recycle Bin</h2>
                <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1.5 shadow-2xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Neon DB Connected (`recycle_bin` table)
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Items deleted from your dashboard are held here. They are only permanently deleted when removed from this bin.
              </p>
            </div>
          </div>

          {/* One-Click Clear Bin Button */}
          <button
            type="button"
            disabled={recycleBin.length === 0}
            onClick={handleClearAllRb}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:bg-slate-200 text-white disabled:text-slate-400 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-rose-200 disabled:shadow-none flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            title="Permanently erase all deleted items from Neon DB"
          >
            <Flame className="h-4 w-4" />
            <span>Clear Recycle Bin</span>
          </button>
        </div>

        {/* Quick Metrics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {[
            { label: 'All Items', count: recycleBin.length, type: 'all' },
            { label: 'Products', count: recycleBin.filter(i => i.type === 'product').length, type: 'product' },
            { label: 'Collections', count: recycleBin.filter(i => i.type === 'collection').length, type: 'collection' },
            { label: 'Pages', count: recycleBin.filter(i => i.type === 'page').length, type: 'page' },
            { label: 'Blogs', count: recycleBin.filter(i => i.type === 'blog').length, type: 'blog' },
            { label: 'Discounts', count: recycleBin.filter(i => i.type === 'discount').length, type: 'discount' },
            { label: 'Header/Footer', count: recycleBin.filter(i => i.type === 'header_footer').length, type: 'header_footer' },
          ].map(stat => (
            <button
              key={stat.type}
              type="button"
              onClick={() => setRecycleBinFilter(stat.type as any)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                recycleBinFilter === stat.type
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className="text-[10px] uppercase font-bold block opacity-75">{stat.label}</span>
              <span className="text-lg font-black">{stat.count}</span>
            </button>
          ))}
        </div>

        {/* Search and Bulk Actions Toolbar */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search deleted items..."
              value={recycleBinSearch}
              onChange={(e) => setRecycleBinSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-250 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#005bd3]"
            />
          </div>

          {/* Bulk action buttons when items are selected */}
          {selectedRbIds.length > 0 && (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
                {selectedRbIds.length} selected
              </span>
              <button
                type="button"
                onClick={handleBulkRestoreRb}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restore Selected</span>
              </button>
              <button
                type="button"
                onClick={handleBulkDeleteRb}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Selected</span>
              </button>
            </div>
          )}
        </div>

        {/* Items Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          {filteredRbItems.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <Trash2 className="h-10 w-10 mx-auto text-slate-300 stroke-1" />
              <p className="text-sm font-bold text-slate-600">Recycle Bin is Empty</p>
              <p className="text-xs">No deleted items match the selected filter. Any product, page, or link you delete will appear here safely.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold text-[10px] uppercase tracking-wider">
                  <th className="p-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={selectedRbIds.length > 0 && selectedRbIds.length === filteredRbItems.length}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedRbIds(filteredRbItems.map(i => i.id));
                        } else {
                          setSelectedRbIds([]);
                        }
                      }}
                      className="h-4 w-4 rounded accent-[#005bd3] cursor-pointer"
                    />
                  </th>
                  <th className="p-3">Item Title & Details</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Original ID</th>
                  <th className="p-3">Deleted Date</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRbItems.map((item) => {
                  const isChecked = selectedRbIds.includes(item.id);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedRbIds(prev => [...prev, item.id]);
                            } else {
                              setSelectedRbIds(prev => prev.filter(i => i !== item.id));
                            }
                          }}
                          className="h-4 w-4 rounded accent-[#005bd3] cursor-pointer"
                        />
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900 text-xs">{item.title}</div>
                        {item.subtitle && (
                          <div className="text-[10px] text-slate-400 font-medium">{item.subtitle}</div>
                        )}
                      </td>
                      <td className="p-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          item.type === 'product' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          item.type === 'collection' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                          item.type === 'page' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                          item.type === 'blog' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                          item.type === 'discount' ? 'bg-pink-50 text-pink-700 border border-pink-200' :
                          'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        }`}>
                          {item.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-[10px] text-slate-500">
                        {item.originalId}
                      </td>
                      <td className="p-3 text-[11px] text-slate-500">
                        {item.deletedAt ? new Date(item.deletedAt).toLocaleString() : 'Recently'}
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleRestoreRbItem(item)}
                            className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-[11px] rounded-lg border border-emerald-200 flex items-center gap-1 transition-colors cursor-pointer"
                            title="Restore item back to dashboard and Neon DB"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Restore</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRbItem(item.id)}
                            className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] rounded-lg border border-rose-200 flex items-center gap-1 transition-colors cursor-pointer"
                            title="Permanently delete from Neon DB"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete Forever</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    )}

    {/* DEVELOPMENT MODE VIEW */}
    {activeTab === 'development' && (
      <div className="space-y-6 text-left animate-fadeIn">
        <DevelopmentModePanel />
      </div>
    )}

        {/* DATABASE CONNECTION DETAILS MODAL */}
        {showDbDetailsModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[9999]">
            <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl border border-slate-150 overflow-hidden flex flex-col max-h-[85vh] text-left">
              
              {/* Modal Header */}
              <div className="p-5 border-b flex justify-between items-center bg-slate-50">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-teal-50 rounded-lg border border-teal-150">
                    <Database className="h-5 w-5 text-teal-600 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm">Neon Postgres Live Connection Inspector</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Real-time audit of Database details, connection state, and tables.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowDbDetailsModal(false)} 
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
                {dbDetailsLoading ? (
                  <div className="flex flex-col items-center justify-center py-12 space-y-3">
                    <RefreshCw className="h-8 w-8 text-teal-500 animate-spin" />
                    <p className="text-slate-500 font-medium">Running diagnostics & querying live counts...</p>
                  </div>
                ) : dbDetailsError ? (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-xl space-y-2">
                    <div className="flex items-center gap-2 text-red-700 font-bold">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>Diagnostics Query Failed</span>
                    </div>
                    <p className="text-red-600 text-[11px] leading-relaxed font-mono whitespace-pre-wrap">{dbDetailsError}</p>
                  </div>
                ) : dbDetailsData ? (
                  <div className="space-y-4">
                    {/* Status Summary Banner */}
                    <div className={`p-4 rounded-xl border flex items-center justify-between ${
                      dbDetailsData.status === 'connected' 
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950' 
                        : 'bg-rose-50/70 border-rose-200 text-rose-950'
                    }`}>
                      <div className="flex items-center gap-3">
                        <span className={`h-3 w-3 rounded-full ${
                          dbDetailsData.status === 'connected' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                        }`} />
                        <div>
                          <p className="font-black text-xs uppercase tracking-wider">
                            Connection {dbDetailsData.status === 'connected' ? 'Active' : 'Offline'}
                          </p>
                          <p className="text-[10px] opacity-80 mt-0.5">
                            Driver State: <span className="font-mono font-bold">{dbDetailsData.readyStateLabel}</span> ({dbDetailsData.readyState})
                          </p>
                        </div>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full font-black text-[9px] uppercase tracking-wider ${
                        dbDetailsData.status === 'connected' 
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                          : 'bg-rose-100 text-rose-800 border border-rose-200'
                      }`}>
                        {dbDetailsData.status}
                      </span>
                    </div>

                    {/* General Metadata */}
                    <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-2.5">
                      <h4 className="font-extrabold text-[10px] text-slate-500 uppercase tracking-widest border-b border-slate-200/60 pb-1.5">
                        Cluster & Database Registry
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <span className="text-slate-400 font-bold block text-[9px] uppercase tracking-wider">Cluster Host</span>
                          <span className="text-slate-800 font-mono text-[10px] font-semibold break-all select-all">
                            {dbDetailsData.uriHost}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-bold block text-[9px] uppercase tracking-wider">Active Database</span>
                          <span className="text-slate-800 font-mono text-[11px] font-black tracking-wide select-all">
                            {dbDetailsData.dbName}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Collections counts */}
                    <div className="space-y-2">
                      <h4 className="font-extrabold text-[10px] text-slate-500 uppercase tracking-widest">
                        Collections Overview ({dbDetailsData.collections?.length || 0})
                      </h4>
                      {dbDetailsData.collections && dbDetailsData.collections.length > 0 ? (
                        <div className="border border-slate-200 rounded-xl overflow-hidden">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-slate-50 text-[9px] font-black uppercase text-slate-450 border-b border-slate-250 select-none">
                                <th className="p-2.5 pl-4">Collection Name</th>
                                <th className="p-2.5 text-right pr-4">Document Count</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-150">
                              {dbDetailsData.collections.map((col: any) => (
                                <tr key={col.name} className="hover:bg-slate-50/50 transition-colors">
                                  <td className="p-2.5 pl-4 font-mono font-bold text-slate-700">{col.name}</td>
                                  <td className="p-2.5 text-right pr-4 font-semibold font-mono text-indigo-650">
                                    {col.count.toLocaleString()}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="p-3 bg-slate-50 text-slate-450 italic text-center rounded-lg border border-slate-150">
                          No collections found. The database might be empty or in-memory fallback is active.
                        </div>
                      )}
                    </div>

                    {/* Initialized Tables and Models */}
                    <div className="space-y-2">
                      <h4 className="font-extrabold text-[10px] text-slate-500 uppercase tracking-widest">
                        Active Database Tables / Schemas ({dbDetailsData.models?.length || 0})
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {dbDetailsData.models?.map((modelName: string) => (
                          <span key={modelName} className="bg-slate-100 text-slate-700 font-mono text-[9px] font-bold px-2 py-1 rounded-md border border-slate-200">
                            {modelName}
                          </span>
                        ))}
                      </div>
                    </div>

                    {dbDetailsData.error && (
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
                        <span className="text-amber-800 font-bold block text-[9px] uppercase tracking-wider">Reported Connection Warnings</span>
                        <p className="text-amber-700 text-[10px] font-mono leading-relaxed max-h-24 overflow-y-auto">{dbDetailsData.error}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6 text-slate-500 italic">No diagnostic data found.</div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t bg-slate-50 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={fetchDbDetails}
                  disabled={dbDetailsLoading}
                  className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-xl border border-slate-300 text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${dbDetailsLoading ? 'animate-spin' : ''}`} />
                  <span>Re-run Diagnostics</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowDbDetailsModal(false)}
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
                >
                  Close Inspector
                </button>
              </div>

            </div>
          </div>
        )}

        {/* CUSTOM CONFIRMATION DIALOG MODAL (Guaranteed to work in sandboxed iframes) */}
        {confirmDialog && confirmDialog.isOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[10000]">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-sm w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 text-left">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-rose-50 flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-5 w-5 text-rose-600" />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">{confirmDialog.title}</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Please confirm your dashboard request.</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                {confirmDialog.message}
              </p>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => setConfirmDialog(null)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    confirmDialog.onConfirm();
                  }}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold uppercase tracking-wider rounded-xl shadow-md shadow-rose-200 transition-all cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Floating Save Success Toast Notification */}
        {showSaveSuccess && (
          <div className="fixed bottom-6 right-6 z-[99999] bg-slate-900 text-white border border-slate-800 p-4 rounded-xl shadow-2xl flex items-center gap-3.5 max-w-sm select-none transition-all duration-300 animate-in slide-in-from-bottom-4 zoom-in-95">
            <div className="h-8 w-8 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg flex items-center justify-center shrink-0">
              <Check className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="font-black uppercase tracking-wider text-[9px] text-emerald-400 block mb-0.5">Live Sync Complete</span>
              <span className="font-extrabold block text-xs text-white">All Changes Saved successfully!</span>
              <span className="text-[10px] font-semibold text-slate-400 leading-normal block mt-0.5">Your edits have been synchronized across the database and are now live on the storefront.</span>
            </div>
            <button 
              onClick={() => setShowSaveSuccess(false)} 
              className="text-slate-400 hover:text-white cursor-pointer ml-1 p-1 hover:bg-white/10 rounded transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

      </main>

    </div>
  );
}

import React, { useState, useEffect } from 'react';
import {
  Code, Shield, Key, Eye, EyeOff, Save, RefreshCw, AlertCircle, Copy,
  ExternalLink, Sparkles, Download, Upload, Trash2, Database, Cloud,
  Mail, Cpu, Lock, Unlock, CheckCircle2, ChevronRight, Smartphone, QrCode,
  CreditCard, Check
} from 'lucide-react';
import ImageUploadInput from './ImageUploadInput';
import PasswordProtectionGate from './PasswordProtectionGate';

interface DevSettings {
  customCssEnabled: boolean;
  customCss: string;
  customJsEnabled: boolean;
  customJs: string;
  siteProtectionMode: 'live' | 'password_protected';
  storePassword: string;
  comingSoonTitle: string;
  comingSoonSubtitle: string;
  comingSoonMessage: string;
  comingSoonLaunchDate: string;
  comingSoonShowNewsletter: boolean;
  comingSoonShowSocials: boolean;
  comingSoonBackgroundUrl: string;
  apiKeys: {
    cloudinaryUrl?: string;
    cloudinaryCloudName?: string;
    cloudinaryApiKey?: string;
    cloudinaryApiSecret?: string;
    databaseUrl?: string;
    razorpayKeyId?: string;
    razorpayKeySecret?: string;
    razorpayWebhookSecret?: string;
    emailHost?: string;
    emailPort?: string;
    emailUser?: string;
    emailPass?: string;
    emailFrom?: string;
    geminiApiKey?: string;
    googleAnalyticsId?: string;
    metaPixelId?: string;
    klaviyoPublicKey?: string;
    appUrl?: string;
    projectName?: string;
    upiPhoneNumber?: string;
    upiVpa?: string;
    upiPayeeName?: string;
    upiGPayId?: string;
    upiPhonePeId?: string;
    upiPaytmId?: string;
    upiEnabled?: boolean;
    currency?: string;
    currencySymbol?: string;
    storeEmail?: string;
    storePhone?: string;
  };
  debugConsoleLogs: boolean;
  maintenanceBypassAdmins: boolean;
}

type DevSubTab = 'scripts' | 'protection' | 'payments' | 'apikeys' | 'diagnostics';
type ApiServiceId = 'cloudinary' | 'database' | 'razorpay' | 'email' | 'gemini' | 'analytics';

export default function DevelopmentModePanel() {
  const [activeSubTab, setActiveSubTab] = useState<DevSubTab>('scripts');
  const [activeApiService, setActiveApiService] = useState<ApiServiceId>('cloudinary');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [settings, setSettings] = useState<DevSettings>({
    customCssEnabled: true,
    customCss: '',
    customJsEnabled: true,
    customJs: '',
    siteProtectionMode: 'live',
    storePassword: 'fashion2026',
    comingSoonTitle: 'Private Salon & Boutique Showroom',
    comingSoonSubtitle: 'Bespoke Capsules · Private Clientele Only',
    comingSoonMessage: 'We are currently preparing our exclusive Spring / Summer collection. Enter your client password below to unlock private showroom access.',
    comingSoonLaunchDate: '2026-11-01T00:00:00Z',
    comingSoonShowNewsletter: true,
    comingSoonShowSocials: true,
    comingSoonBackgroundUrl: '',
    apiKeys: {
      upiPhoneNumber: '8894030663',
      upiVpa: '8894030663@upi',
      upiPayeeName: 'Jade Tailor Luxury Boutique',
      upiGPayId: '8894030663@okaxis',
      upiPhonePeId: '8894030663@ybl',
      upiPaytmId: '8894030663@paytm',
      upiEnabled: true,
    },
    debugConsoleLogs: false,
    maintenanceBypassAdmins: true
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [testResults, setTestResults] = useState<Record<string, { loading?: boolean; success?: boolean; message?: string; error?: string }>>({});
  const [showComingSoonPreview, setShowComingSoonPreview] = useState(false);
  const [previewNotice, setPreviewNotice] = useState<string | null>(null);
  const [testUpiAmount, setTestUpiAmount] = useState<string>('1500');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [qrImageError, setQrImageError] = useState(false);

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const copyToClipboard = (text: string, fieldName: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      triggerToast(`Copied ${fieldName}`);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (_) {
      triggerToast('Clipboard access unavailable', 'error');
    }
  };

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/developer-mode');
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
      }
    } catch (err: any) {
      console.warn('[DevMode] Error fetching settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (customPayload?: Partial<DevSettings>) => {
    setSaving(true);
    try {
      const toSave = customPayload ? { ...settings, ...customPayload } : settings;
      const res = await fetch('/api/developer-mode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toSave)
      });

      if (!res.ok) {
        throw new Error('Failed to save settings');
      }

      const data = await res.json();
      triggerToast('Development settings saved and synced');
      if (data.data) {
        setSettings(data.data);
      }
      window.dispatchEvent(new CustomEvent('devmode-settings-updated', { detail: toSave }));
    } catch (err: any) {
      triggerToast(err.message || 'Error saving settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTestKey = async (service: 'cloudinary' | 'database' | 'razorpay' | 'email' | 'gemini', config?: any) => {
    setTestResults(prev => ({ ...prev, [service]: { loading: true } }));
    try {
      const res = await fetch('/api/developer-mode/test-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service, config })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTestResults(prev => ({
          ...prev,
          [service]: { loading: false, success: true, message: data.message }
        }));
      } else {
        setTestResults(prev => ({
          ...prev,
          [service]: { loading: false, success: false, error: data.error || 'Connection failed' }
        }));
      }
    } catch (err: any) {
      setTestResults(prev => ({
        ...prev,
        [service]: { loading: false, success: false, error: err.message || 'Connection test failed' }
      }));
    }
  };

  const handleInsertCssSnippet = (snippet: string) => {
    setSettings(prev => ({
      ...prev,
      customCss: (prev.customCss ? prev.customCss + '\n\n' : '') + snippet
    }));
    triggerToast('Inserted CSS snippet');
  };

  const handleInsertJsSnippet = (snippet: string) => {
    setSettings(prev => ({
      ...prev,
      customJs: (prev.customJs ? prev.customJs + '\n\n' : '') + snippet
    }));
    triggerToast('Inserted JavaScript snippet');
  };

  const handleExportProject = () => {
    try {
      window.location.href = '/api/developer-mode/export';
      triggerToast('Downloading project configuration backup (.json)');
    } catch (err: any) {
      triggerToast('Export failed: ' + err.message, 'error');
    }
  };

  const handleImportProject = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        const res = await fetch('/api/developer-mode/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(parsed)
        });
        const data = await res.json();
        if (res.ok && data.success) {
          triggerToast('Project configuration imported');
          loadSettings();
        } else {
          throw new Error(data.error || 'Import failed');
        }
      } catch (err: any) {
        triggerToast('Failed to import configuration: ' + err.message, 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const toggleShowKey = (k: string) => {
    setShowKeys(prev => ({ ...prev, [k]: !prev[k] }));
  };

  const generateRandomPassword = () => {
    const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
    let pass = 'jade-';
    for (let i = 0; i < 6; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setSettings(prev => ({ ...prev, storePassword: pass }));
    triggerToast(`Generated password: ${pass}`);
  };

  // Factual overview counts
  const configuredServicesCount = [
    Boolean(settings.apiKeys.cloudinaryUrl || (settings.apiKeys.cloudinaryCloudName && settings.apiKeys.cloudinaryApiKey)),
    Boolean(settings.apiKeys.databaseUrl),
    Boolean(settings.apiKeys.razorpayKeyId && settings.apiKeys.razorpayKeySecret),
    Boolean(settings.apiKeys.emailHost && settings.apiKeys.emailUser),
    Boolean(settings.apiKeys.geminiApiKey),
    Boolean(settings.apiKeys.googleAnalyticsId || settings.apiKeys.metaPixelId || settings.apiKeys.projectName),
  ].filter(Boolean).length;

  const cssLineCount = settings.customCss ? settings.customCss.split('\n').length : 0;
  const jsLineCount = settings.customJs ? settings.customJs.split('\n').length : 0;

  const apiServiceDirectory: Array<{
    id: ApiServiceId;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    configured: boolean;
  }> = [
    {
      id: 'cloudinary',
      label: 'Cloudinary Media',
      subtitle: 'Images, lookbooks & video CDN',
      icon: Cloud,
      configured: Boolean(settings.apiKeys.cloudinaryUrl || (settings.apiKeys.cloudinaryCloudName && settings.apiKeys.cloudinaryApiKey))
    },
    {
      id: 'database',
      label: 'PostgreSQL / Neon',
      subtitle: 'Primary relational database',
      icon: Database,
      configured: Boolean(settings.apiKeys.databaseUrl)
    },
    {
      id: 'razorpay',
      label: 'Razorpay Checkout',
      subtitle: 'Cards, netbanking & webhooks',
      icon: Shield,
      configured: Boolean(settings.apiKeys.razorpayKeyId && settings.apiKeys.razorpayKeySecret)
    },
    {
      id: 'email',
      label: 'SMTP Email Outbox',
      subtitle: 'Order receipts & client notices',
      icon: Mail,
      configured: Boolean(settings.apiKeys.emailHost && settings.apiKeys.emailUser)
    },
    {
      id: 'gemini',
      label: 'Google Gemini AI',
      subtitle: 'Product copy & styling helpers',
      icon: Sparkles,
      configured: Boolean(settings.apiKeys.geminiApiKey)
    },
    {
      id: 'analytics',
      label: 'Analytics & Brand',
      subtitle: 'GA4, Meta Pixel & store title',
      icon: Key,
      configured: Boolean(settings.apiKeys.googleAnalyticsId || settings.apiKeys.metaPixelId || settings.apiKeys.projectName)
    }
  ];

  const currentVpa = settings.apiKeys.upiVpa || '8894030663@upi';
  const currentPayeeName = settings.apiKeys.upiPayeeName || 'Jade Tailor Luxury Boutique';
  const safeTestAmount = testUpiAmount && Number(testUpiAmount) > 0 ? testUpiAmount : '1500';
  const upiUri = `upi://pay?pa=${encodeURIComponent(currentVpa)}&pn=${encodeURIComponent(currentPayeeName)}&am=${safeTestAmount}&cu=INR&tn=${encodeURIComponent('Jade Tailor Atelier Order')}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiUri)}`;

  useEffect(() => {
    setQrImageError(false);
  }, [upiUri]);

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
        <div className="w-7 h-7 border-2 border-slate-900 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-slate-500">Loading developer configuration...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 text-slate-900">
      {/* Non-intrusive Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg border shadow-lg flex items-center gap-2 text-xs font-semibold transition-all ${
            toast.type === 'error'
              ? 'bg-rose-950 text-rose-100 border-rose-800'
              : 'bg-slate-900 text-white border-slate-700'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Clean Header & Action Bar */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200">
          <div className="space-y-1 max-w-2xl">
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-slate-900">
              Developer & Whitelabel Configuration
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Manage live CSS/JS injection, storefront access protection, UPI checkout credentials, and external service API keys.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportProject}
              className="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export Config</span>
            </button>

            <label className="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0">
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              <span>Import Config</span>
              <input type="file" accept=".json" onChange={handleImportProject} className="hidden" />
            </label>

            <button
              type="button"
              onClick={() => handleSave()}
              disabled={saving}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </div>

        {/* Clean 4-Metric Environment Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 border-b border-slate-200 bg-slate-50/50">
          <div className="p-4">
            <span className="text-xs font-medium text-slate-500 block">Storefront Access</span>
            <span className={`font-serif text-base font-semibold mt-1 inline-flex items-center gap-1.5 ${
              settings.siteProtectionMode === 'password_protected' ? 'text-amber-700' : 'text-emerald-700'
            }`}>
              {settings.siteProtectionMode === 'password_protected' ? 'Password Gate Active' : 'Public (Live)'}
            </span>
          </div>
          <div className="p-4">
            <span className="text-xs font-medium text-slate-500 block">Custom Scripts</span>
            <span className="font-serif text-base font-semibold text-slate-900 tabular-nums mt-1 block">
              CSS {settings.customCssEnabled ? 'On' : 'Off'} · JS {settings.customJsEnabled ? 'On' : 'Off'}
            </span>
          </div>
          <div className="p-4">
            <span className="text-xs font-medium text-slate-500 block">Direct UPI Rails</span>
            <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums mt-1.5 block truncate">
              {settings.apiKeys.upiEnabled !== false ? (settings.apiKeys.upiPhoneNumber || '8894030663') : 'Disabled'}
            </span>
          </div>
          <div className="p-4">
            <span className="text-xs font-medium text-slate-500 block">Configured Integrations</span>
            <span className="font-serif text-base font-semibold text-slate-900 tabular-nums mt-1 block">
              <span className="font-mono">{configuredServicesCount} / {apiServiceDirectory.length}</span> services
            </span>
          </div>
        </div>

        {/* Clean Segmented Tab Bar */}
        <div className="px-4 py-2.5 bg-white flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'scripts', label: 'Scripts (CSS & JS)', icon: Code },
            { id: 'protection', label: 'Access & Coming Soon', icon: Lock },
            { id: 'payments', label: 'UPI & Mobile Payments', icon: Smartphone },
            { id: 'apikeys', label: 'API Credentials', icon: Key },
            { id: 'diagnostics', label: 'System Diagnostics', icon: Cpu }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubTab(tab.id as DevSubTab)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SUBTAB 1: SCRIPTS (CSS & JAVASCRIPT) */}
      {activeSubTab === 'scripts' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* Custom CSS Workbench */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-serif text-base font-semibold text-slate-900">Custom CSS Stylesheet</h3>
                <p className="text-xs text-slate-500">Injected dynamically into storefront &lt;head&gt;</p>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer select-none shrink-0">
                <input
                  type="checkbox"
                  checked={settings.customCssEnabled}
                  onChange={(e) => setSettings(prev => ({ ...prev, customCssEnabled: e.target.checked }))}
                  className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                />
                <span className="text-xs font-semibold text-slate-700">
                  {settings.customCssEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </label>
            </div>

            <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 overflow-x-auto">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[11px] font-medium text-slate-500 mr-1">Insert:</span>
                <button
                  type="button"
                  onClick={() => handleInsertCssSnippet(`/* Typography Refinement */\nbody, .font-serif {\n  letter-spacing: -0.01em;\n  text-rendering: optimizeLegibility;\n}`)}
                  className="px-2.5 py-1 bg-white border border-slate-200 hover:border-slate-300 rounded-md text-[11px] font-medium text-slate-700 whitespace-nowrap cursor-pointer"
                >
                  Typography
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertCssSnippet(`/* Translucent Header */\nheader, nav {\n  backdrop-filter: blur(12px) !important;\n  background-color: rgba(255, 255, 255, 0.88) !important;\n}`)}
                  className="px-2.5 py-1 bg-white border border-slate-200 hover:border-slate-300 rounded-md text-[11px] font-medium text-slate-700 whitespace-nowrap cursor-pointer"
                >
                  Frosted Header
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertCssSnippet(`/* Custom Accent Button */\n.luxury-gold-button {\n  background-color: #111827 !important;\n  color: #ffffff !important;\n}`)}
                  className="px-2.5 py-1 bg-white border border-slate-200 hover:border-slate-300 rounded-md text-[11px] font-medium text-slate-700 whitespace-nowrap cursor-pointer"
                >
                  Primary Button
                </button>
              </div>
              {settings.customCss && (
                <button
                  type="button"
                  onClick={() => setSettings(prev => ({ ...prev, customCss: '' }))}
                  className="text-[11px] font-medium text-slate-500 hover:text-rose-600 cursor-pointer shrink-0"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="bg-slate-950 p-4 flex-1">
              <textarea
                value={settings.customCss}
                onChange={(e) => setSettings(prev => ({ ...prev, customCss: e.target.value }))}
                placeholder="/* Write custom CSS rules here... */"
                rows={16}
                className="w-full h-full bg-transparent font-mono text-xs text-emerald-300 focus:outline-none resize-y leading-relaxed"
                spellCheck={false}
              />
            </div>

            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
              <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                {cssLineCount} lines · {settings.customCss.length} chars
              </span>
              <button
                type="button"
                onClick={() => handleSave()}
                disabled={saving}
                className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Apply CSS</span>
              </button>
            </div>
          </div>

          {/* Custom JS Workbench */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-serif text-base font-semibold text-slate-900">Custom JavaScript</h3>
                <p className="text-xs text-slate-500">Executed safely on client load across storefront pages</p>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer select-none shrink-0">
                <input
                  type="checkbox"
                  checked={settings.customJsEnabled}
                  onChange={(e) => setSettings(prev => ({ ...prev, customJsEnabled: e.target.checked }))}
                  className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                />
                <span className="text-xs font-semibold text-slate-700">
                  {settings.customJsEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </label>
            </div>

            <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 overflow-x-auto">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[11px] font-medium text-slate-500 mr-1">Insert:</span>
                <button
                  type="button"
                  onClick={() => handleInsertJsSnippet(`// Custom Page View Hook\nconsole.log("[Storefront] Custom analytics hook initialized.");`)}
                  className="px-2.5 py-1 bg-white border border-slate-200 hover:border-slate-300 rounded-md text-[11px] font-medium text-slate-700 whitespace-nowrap cursor-pointer"
                >
                  Analytics Hook
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertJsSnippet(`// Storefront Runtime Metadata\nwindow.__storeMeta = {\n  project: "${settings.apiKeys.projectName || 'Jade Tailor'}",\n  loadedAt: new Date().toISOString()\n};`)}
                  className="px-2.5 py-1 bg-white border border-slate-200 hover:border-slate-300 rounded-md text-[11px] font-medium text-slate-700 whitespace-nowrap cursor-pointer"
                >
                  Store Metadata
                </button>
              </div>
              {settings.customJs && (
                <button
                  type="button"
                  onClick={() => setSettings(prev => ({ ...prev, customJs: '' }))}
                  className="text-[11px] font-medium text-slate-500 hover:text-rose-600 cursor-pointer shrink-0"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="bg-slate-950 p-4 flex-1">
              <textarea
                value={settings.customJs}
                onChange={(e) => setSettings(prev => ({ ...prev, customJs: e.target.value }))}
                placeholder="// Write custom JavaScript statements here..."
                rows={16}
                className="w-full h-full bg-transparent font-mono text-xs text-sky-300 focus:outline-none resize-y leading-relaxed"
                spellCheck={false}
              />
            </div>

            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
              <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                {jsLineCount} lines · {settings.customJs.length} chars
              </span>
              <button
                type="button"
                onClick={() => handleSave()}
                disabled={saving}
                className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Apply JavaScript</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: ACCESS & COMING SOON */}
      {activeSubTab === 'protection' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Form Column */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {/* Access Mode Switch */}
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-base font-semibold text-slate-900">Storefront Visibility</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {settings.siteProtectionMode === 'password_protected'
                    ? 'Visitors see the password gate until they enter the client password.'
                    : 'Your store, catalog, and checkout are open to public visitors.'}
                </p>
              </div>

              <div className="inline-flex p-1 bg-slate-100 rounded-lg border border-slate-200/80 shrink-0 self-start">
                <button
                  type="button"
                  onClick={() => {
                    setSettings(prev => ({ ...prev, siteProtectionMode: 'live' }));
                    handleSave({ siteProtectionMode: 'live' });
                  }}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    settings.siteProtectionMode === 'live'
                      ? 'bg-white text-emerald-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Public</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSettings(prev => ({ ...prev, siteProtectionMode: 'password_protected' }));
                    handleSave({ siteProtectionMode: 'password_protected' });
                  }}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    settings.siteProtectionMode === 'password_protected'
                      ? 'bg-white text-amber-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Password Gate</span>
                </button>
              </div>
            </div>

            {/* Credentials & Countdown */}
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Client Access Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={settings.storePassword}
                    onChange={(e) => setSettings(prev => ({ ...prev, storePassword: e.target.value }))}
                    placeholder="Set store password..."
                    className="w-full text-xs font-mono p-2.5 pr-24 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none bg-slate-50/70"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={generateRandomPassword}
                      className="text-[11px] font-semibold text-slate-700 hover:text-slate-900 px-1.5 py-0.5 bg-white border border-slate-200 rounded cursor-pointer"
                    >
                      Generate
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Target Launch Date
                </label>
                <input
                  type="datetime-local"
                  value={settings.comingSoonLaunchDate ? settings.comingSoonLaunchDate.slice(0, 16) : ''}
                  onChange={(e) => setSettings(prev => ({ ...prev, comingSoonLaunchDate: e.target.value ? new Date(e.target.value).toISOString() : '' }))}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none bg-slate-50/70 tabular-nums"
                />
              </div>
            </div>

            {/* Copy & Messaging */}
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">Page Headline</label>
                  <input
                    type="text"
                    value={settings.comingSoonTitle}
                    onChange={(e) => setSettings(prev => ({ ...prev, comingSoonTitle: e.target.value }))}
                    placeholder="Private Salon & Boutique Showroom"
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">Brand Kicker</label>
                  <input
                    type="text"
                    value={settings.comingSoonSubtitle}
                    onChange={(e) => setSettings(prev => ({ ...prev, comingSoonSubtitle: e.target.value }))}
                    placeholder="Bespoke Capsules · Private Clientele Only"
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Visitor Message</label>
                <textarea
                  rows={3}
                  value={settings.comingSoonMessage}
                  onChange={(e) => setSettings(prev => ({ ...prev, comingSoonMessage: e.target.value }))}
                  placeholder="Describe your upcoming release or invitation instructions..."
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.comingSoonShowNewsletter}
                    onChange={(e) => setSettings(prev => ({ ...prev, comingSoonShowNewsletter: e.target.checked }))}
                    className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                  />
                  <span className="text-xs font-medium text-slate-700">Show VIP waitlist signup</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.maintenanceBypassAdmins}
                    onChange={(e) => setSettings(prev => ({ ...prev, maintenanceBypassAdmins: e.target.checked }))}
                    className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                  />
                  <span className="text-xs font-medium text-slate-700">Bypass gate for logged-in admins</span>
                </label>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-slate-50 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setPreviewNotice(null);
                  setShowComingSoonPreview(true);
                }}
                className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Full-Screen Preview</span>
              </button>

              <button
                type="button"
                onClick={() => handleSave()}
                disabled={saving}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Access Settings</span>
              </button>
            </div>
          </div>

          {/* Right Column: Background Asset & Gate Card Preview */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <h3 className="font-serif text-base font-semibold text-slate-900">Gate Background & Preview</h3>
              <p className="text-xs text-slate-500 mt-0.5">Upload an editorial backdrop for the password screen.</p>
            </div>

            <div className="aspect-16/10 rounded-lg overflow-hidden bg-slate-900 relative border border-slate-200">
              {settings.comingSoonBackgroundUrl ? (
                <img
                  src={settings.comingSoonBackgroundUrl}
                  alt="Coming soon backdrop preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/20 p-4 flex flex-col justify-end text-white">
                <span className="text-[11px] text-slate-300 truncate">{settings.comingSoonSubtitle || 'Coming Soon'}</span>
                <h4 className="font-serif text-base font-semibold leading-snug line-clamp-2 mt-0.5">{settings.comingSoonTitle || 'Private Showroom'}</h4>
              </div>
            </div>

            <ImageUploadInput
              label="Background Image or Video URL"
              value={settings.comingSoonBackgroundUrl}
              onChange={(url) => setSettings(prev => ({ ...prev, comingSoonBackgroundUrl: url }))}
              placeholder="Paste image URL or upload file..."
            />
          </div>
        </div>
      )}

      {/* SUBTAB 3: UPI & MOBILE PAYMENTS */}
      {activeSubTab === 'payments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Form */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-base font-semibold text-slate-900">Direct UPI & Mobile Payment Rails</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure Google Pay, PhonePe, Paytm, and merchant VPA used at checkout.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={settings.apiKeys.upiEnabled !== false}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      apiKeys: { ...prev.apiKeys, upiEnabled: e.target.checked }
                    }))}
                    className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-slate-700">
                    {settings.apiKeys.upiEnabled !== false ? 'UPI Active' : 'UPI Off'}
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    const updated = {
                      ...settings,
                      apiKeys: {
                        ...settings.apiKeys,
                        upiPhoneNumber: '8894030663',
                        upiVpa: '8894030663@upi',
                        upiPayeeName: 'Jade Tailor Luxury Boutique',
                        upiGPayId: '8894030663@okaxis',
                        upiPhonePeId: '8894030663@ybl',
                        upiPaytmId: '8894030663@paytm',
                        upiEnabled: true
                      }
                    };
                    setSettings(updated);
                    handleSave(updated);
                    triggerToast('Reset UPI settings to 8894030663 defaults');
                  }}
                  className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                  <span>Reset Defaults</span>
                </button>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700">Merchant Phone (+91)</label>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(settings.apiKeys.upiPhoneNumber || '8894030663', 'Phone Number')}
                      className="text-[11px] font-medium text-slate-500 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedField === 'Phone Number' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedField === 'Phone Number' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={settings.apiKeys.upiPhoneNumber ?? '8894030663'}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      apiKeys: { ...prev.apiKeys, upiPhoneNumber: e.target.value }
                    }))}
                    placeholder="8894030663"
                    className="w-full text-xs font-mono p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none tabular-nums"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">Payee Display Name</label>
                  <input
                    type="text"
                    value={settings.apiKeys.upiPayeeName ?? 'Jade Tailor Luxury Boutique'}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      apiKeys: { ...prev.apiKeys, upiPayeeName: e.target.value }
                    }))}
                    placeholder="Jade Tailor Luxury Boutique"
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">Primary UPI ID (VPA)</label>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(currentVpa, 'UPI VPA')}
                    className="text-[11px] font-medium text-slate-500 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedField === 'UPI VPA' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedField === 'UPI VPA' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={settings.apiKeys.upiVpa ?? '8894030663@upi'}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    apiKeys: { ...prev.apiKeys, upiVpa: e.target.value }
                  }))}
                  placeholder="8894030663@upi"
                  className="w-full text-xs font-mono p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-600 block">Google Pay ID</label>
                  <input
                    type="text"
                    value={settings.apiKeys.upiGPayId ?? '8894030663@okaxis'}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      apiKeys: { ...prev.apiKeys, upiGPayId: e.target.value }
                    }))}
                    placeholder="8894030663@okaxis"
                    className="w-full text-xs font-mono p-2 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-600 block">PhonePe ID</label>
                  <input
                    type="text"
                    value={settings.apiKeys.upiPhonePeId ?? '8894030663@ybl'}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      apiKeys: { ...prev.apiKeys, upiPhonePeId: e.target.value }
                    }))}
                    placeholder="8894030663@ybl"
                    className="w-full text-xs font-mono p-2 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-600 block">Paytm ID</label>
                  <input
                    type="text"
                    value={settings.apiKeys.upiPaytmId ?? '8894030663@paytm'}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      apiKeys: { ...prev.apiKeys, upiPaytmId: e.target.value }
                    }))}
                    placeholder="8894030663@paytm"
                    className="w-full text-xs font-mono p-2 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="px-5 py-4 bg-slate-50/70 space-y-2 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">Checkout Flow</p>
              <p className="leading-relaxed">
                Buyers selecting UPI receive a dynamic QR code and mobile intent links targeting{' '}
                <span className="font-mono text-slate-900">{settings.apiKeys.upiPhoneNumber || '8894030663'}</span>, then submit their 12-digit UTR reference to confirm order payment.
              </p>
            </div>

            <div className="px-5 py-3.5 bg-white flex items-center justify-end">
              <button
                type="button"
                onClick={() => handleSave()}
                disabled={saving}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Payment Settings'}</span>
              </button>
            </div>
          </div>

          {/* Right Live QR Simulator */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <QrCode className="w-4 h-4 text-slate-600" />
                <h3 className="font-serif text-base font-semibold text-slate-900">QR & Deep-Link Preview</h3>
              </div>
              <span className="text-[11px] font-mono text-slate-500 tabular-nums">{currentVpa}</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">Simulate Amount (INR)</label>
              <div className="flex flex-wrap items-center gap-1.5">
                {['500', '1500', '3500'].map(amt => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTestUpiAmount(amt)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                      testUpiAmount === amt
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    ₹{Number(amt).toLocaleString()}
                  </button>
                ))}
                <input
                  type="number"
                  value={testUpiAmount}
                  onChange={(e) => setTestUpiAmount(e.target.value)}
                  placeholder="Custom"
                  className="w-24 text-xs font-mono p-1.5 px-2.5 border border-slate-200 rounded-lg text-right tabular-nums"
                />
              </div>
            </div>

            <div className="py-4 flex flex-col items-center justify-center bg-slate-50 border border-slate-200 rounded-lg">
              {!qrImageError ? (
                <img
                  src={qrUrl}
                  alt="Live UPI QR Code"
                  referrerPolicy="no-referrer"
                  onError={() => setQrImageError(true)}
                  className="w-40 h-40 object-contain rounded bg-white p-2 border border-slate-200"
                />
              ) : (
                <div className="w-40 h-40 bg-white border border-slate-200 rounded flex flex-col items-center justify-center p-3 text-center gap-1.5">
                  <CreditCard className="w-6 h-6 text-slate-400" />
                  <span className="text-[11px] font-mono text-slate-700 break-all">{currentVpa}</span>
                  <span className="text-[11px] text-slate-400">₹{safeTestAmount}</span>
                </div>
              )}
              <span className="text-[11px] font-mono text-slate-500 mt-2.5 tabular-nums">
                {currentPayeeName} · ₹{safeTestAmount}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  const uri = `upi://pay?pa=${encodeURIComponent(settings.apiKeys.upiGPayId || '8894030663@okaxis')}&pn=${encodeURIComponent(currentPayeeName)}&am=${safeTestAmount}&cu=INR&tn=Jade+Tailor`;
                  copyToClipboard(uri, 'Google Pay link');
                }}
                className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs rounded-lg border border-slate-200 transition-colors cursor-pointer"
              >
                Copy Google Pay URI
              </button>
              <button
                type="button"
                onClick={() => {
                  const uri = `upi://pay?pa=${encodeURIComponent(settings.apiKeys.upiPhonePeId || '8894030663@ybl')}&pn=${encodeURIComponent(currentPayeeName)}&am=${safeTestAmount}&cu=INR&tn=Jade+Tailor`;
                  copyToClipboard(uri, 'PhonePe link');
                }}
                className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs rounded-lg border border-slate-200 transition-colors cursor-pointer"
              >
                Copy PhonePe URI
              </button>
              <button
                type="button"
                onClick={() => {
                  const uri = `upi://pay?pa=${encodeURIComponent(settings.apiKeys.upiPaytmId || '8894030663@paytm')}&pn=${encodeURIComponent(currentPayeeName)}&am=${safeTestAmount}&cu=INR&tn=Jade+Tailor`;
                  copyToClipboard(uri, 'Paytm link');
                }}
                className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs rounded-lg border border-slate-200 transition-colors cursor-pointer"
              >
                Copy Paytm URI
              </button>
              <button
                type="button"
                onClick={() => copyToClipboard(upiUri, 'Primary UPI URI')}
                className="p-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Copy Primary URI
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 4: API CREDENTIALS (CLEAN MASTER-DETAIL LAYOUT) */}
      {activeSubTab === 'apikeys' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Service Directory */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
            <div className="px-4 py-3 bg-slate-50/70">
              <h3 className="font-serif text-sm font-semibold text-slate-900">Service Directory</h3>
              <p className="text-[11px] text-slate-500">Select an integration to view or update credentials</p>
            </div>

            {apiServiceDirectory.map(svc => {
              const Icon = svc.icon;
              const isSelected = activeApiService === svc.id;
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => setActiveApiService(svc.id)}
                  className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                    <div className="min-w-0">
                      <span className="text-xs font-semibold block truncate">{svc.label}</span>
                      <span className={`text-[11px] block truncate ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                        {svc.subtitle}
                      </span>
                    </div>
                  </div>
                  <span className={`text-[11px] font-mono font-medium shrink-0 ${
                    isSelected
                      ? svc.configured ? 'text-emerald-300' : 'text-slate-300'
                      : svc.configured ? 'text-emerald-700' : 'text-slate-400'
                  }`}>
                    {svc.configured ? 'Set' : 'Empty'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Service Configurator */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {/* 1. CLOUDINARY */}
            {activeApiService === 'cloudinary' && (
              <>
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-base font-semibold text-slate-900">Cloudinary Media Cloud</h3>
                    <p className="text-xs text-slate-500">Stores product images, lookbook banners, and streaming video assets</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTestKey('cloudinary', {
                      cloudName: settings.apiKeys.cloudinaryCloudName,
                      apiKey: settings.apiKeys.cloudinaryApiKey,
                      apiSecret: settings.apiKeys.cloudinaryApiSecret,
                      cloudinaryUrl: settings.apiKeys.cloudinaryUrl
                    })}
                    disabled={testResults['cloudinary']?.loading}
                    className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${testResults['cloudinary']?.loading ? 'animate-spin' : ''}`} />
                    <span>Test Connection</span>
                  </button>
                </div>

                <div className="p-5 space-y-4">
                  {testResults['cloudinary'] && (
                    <div className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 border ${
                      testResults['cloudinary'].success ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}>
                      {testResults['cloudinary'].success ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                      <span>{testResults['cloudinary'].message || testResults['cloudinary'].error}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">CLOUDINARY_URL (Single-String)</label>
                    <input
                      type="text"
                      value={settings.apiKeys.cloudinaryUrl || ''}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        apiKeys: { ...prev.apiKeys, cloudinaryUrl: e.target.value }
                      }))}
                      placeholder="cloudinary://API_KEY:API_SECRET@CLOUD_NAME"
                      className="w-full text-xs font-mono p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none bg-slate-50/70"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">Cloud Name</label>
                      <input
                        type="text"
                        value={settings.apiKeys.cloudinaryCloudName || ''}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          apiKeys: { ...prev.apiKeys, cloudinaryCloudName: e.target.value.replace(/^@+/, '') }
                        }))}
                        placeholder="e.g. my-brand-cloud"
                        className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">API Key</label>
                      <input
                        type="text"
                        value={settings.apiKeys.cloudinaryApiKey || ''}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          apiKeys: { ...prev.apiKeys, cloudinaryApiKey: e.target.value }
                        }))}
                        placeholder="123456789012345"
                        className="w-full text-xs font-mono p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">API Secret</label>
                    <div className="relative">
                      <input
                        type={showKeys['cld_secret'] ? 'text' : 'password'}
                        value={settings.apiKeys.cloudinaryApiSecret || ''}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          apiKeys: { ...prev.apiKeys, cloudinaryApiSecret: e.target.value }
                        }))}
                        placeholder="••••••••••••••••"
                        className="w-full text-xs font-mono p-2.5 pr-10 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => toggleShowKey('cld_secret')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        {showKeys['cld_secret'] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* 2. DATABASE */}
            {activeApiService === 'database' && (
              <>
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-base font-semibold text-slate-900">PostgreSQL / Neon Database</h3>
                    <p className="text-xs text-slate-500">Persistent database for catalog, orders, pages, and blog posts</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTestKey('database')}
                    disabled={testResults['database']?.loading}
                    className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${testResults['database']?.loading ? 'animate-spin' : ''}`} />
                    <span>Ping Database</span>
                  </button>
                </div>

                <div className="p-5 space-y-4">
                  {testResults['database'] && (
                    <div className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 border ${
                      testResults['database'].success ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}>
                      {testResults['database'].success ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                      <span>{testResults['database'].message || testResults['database'].error}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">DATABASE_URL</label>
                    <div className="relative">
                      <input
                        type={showKeys['db_url'] ? 'text' : 'password'}
                        value={settings.apiKeys.databaseUrl || ''}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          apiKeys: { ...prev.apiKeys, databaseUrl: e.target.value }
                        }))}
                        placeholder="postgresql://user:password@host/dbname?sslmode=require"
                        className="w-full text-xs font-mono p-2.5 pr-10 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none bg-slate-50/70"
                      />
                      <button
                        type="button"
                        onClick={() => toggleShowKey('db_url')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        {showKeys['db_url'] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* 3. RAZORPAY */}
            {activeApiService === 'razorpay' && (
              <>
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-base font-semibold text-slate-900">Razorpay Payment Gateway</h3>
                    <p className="text-xs text-slate-500">Live card processing, UPI intents, and order webhook events</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTestKey('razorpay', {
                      keyId: settings.apiKeys.razorpayKeyId,
                      keySecret: settings.apiKeys.razorpayKeySecret
                    })}
                    disabled={testResults['razorpay']?.loading}
                    className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${testResults['razorpay']?.loading ? 'animate-spin' : ''}`} />
                    <span>Verify Keys</span>
                  </button>
                </div>

                <div className="p-5 space-y-4">
                  {testResults['razorpay'] && (
                    <div className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 border ${
                      testResults['razorpay'].success ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}>
                      {testResults['razorpay'].success ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                      <span>{testResults['razorpay'].message || testResults['razorpay'].error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">RAZORPAY_KEY_ID</label>
                      <input
                        type="text"
                        value={settings.apiKeys.razorpayKeyId || ''}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          apiKeys: { ...prev.apiKeys, razorpayKeyId: e.target.value }
                        }))}
                        placeholder="rzp_live_..."
                        className="w-full text-xs font-mono p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">RAZORPAY_KEY_SECRET</label>
                      <div className="relative">
                        <input
                          type={showKeys['rzp_sec'] ? 'text' : 'password'}
                          value={settings.apiKeys.razorpayKeySecret || ''}
                          onChange={(e) => setSettings(prev => ({
                            ...prev,
                            apiKeys: { ...prev.apiKeys, razorpayKeySecret: e.target.value }
                          }))}
                          placeholder="••••••••••••••••"
                          className="w-full text-xs font-mono p-2.5 pr-10 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => toggleShowKey('rzp_sec')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          {showKeys['rzp_sec'] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">Webhook Endpoint URL</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={`${window.location.origin}/api/razorpay/webhook`}
                        className="w-full text-xs font-mono p-2.5 border border-slate-200 rounded-lg bg-slate-50 text-slate-600 select-all"
                      />
                      <button
                        type="button"
                        onClick={() => copyToClipboard(`${window.location.origin}/api/razorpay/webhook`, 'Webhook URL')}
                        className="px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* 4. SMTP EMAIL */}
            {activeApiService === 'email' && (
              <>
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-base font-semibold text-slate-900">SMTP Email Outbox</h3>
                    <p className="text-xs text-slate-500">Transactional receipts, client styling requests, and order notifications</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTestKey('email', {
                      host: settings.apiKeys.emailHost,
                      port: settings.apiKeys.emailPort,
                      user: settings.apiKeys.emailUser,
                      pass: settings.apiKeys.emailPass
                    })}
                    disabled={testResults['email']?.loading}
                    className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${testResults['email']?.loading ? 'animate-spin' : ''}`} />
                    <span>Verify SMTP</span>
                  </button>
                </div>

                <div className="p-5 space-y-4">
                  {testResults['email'] && (
                    <div className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 border ${
                      testResults['email'].success ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}>
                      {testResults['email'].success ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                      <span>{testResults['email'].message || testResults['email'].error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700">SMTP Host</label>
                      <input
                        type="text"
                        value={settings.apiKeys.emailHost || ''}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          apiKeys: { ...prev.apiKeys, emailHost: e.target.value }
                        }))}
                        placeholder="smtp.ionos.co.uk"
                        className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">Port</label>
                      <input
                        type="text"
                        value={settings.apiKeys.emailPort || ''}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          apiKeys: { ...prev.apiKeys, emailPort: e.target.value }
                        }))}
                        placeholder="587"
                        className="w-full text-xs font-mono p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">Username / Address</label>
                      <input
                        type="text"
                        value={settings.apiKeys.emailUser || ''}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          apiKeys: { ...prev.apiKeys, emailUser: e.target.value }
                        }))}
                        placeholder="support@domain.com"
                        className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">Password</label>
                      <div className="relative">
                        <input
                          type={showKeys['mail_pass'] ? 'text' : 'password'}
                          value={settings.apiKeys.emailPass || ''}
                          onChange={(e) => setSettings(prev => ({
                            ...prev,
                            apiKeys: { ...prev.apiKeys, emailPass: e.target.value }
                          }))}
                          placeholder="••••••••••••••••"
                          className="w-full text-xs font-mono p-2.5 pr-10 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => toggleShowKey('mail_pass')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          {showKeys['mail_pass'] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">From Header</label>
                    <input
                      type="text"
                      value={settings.apiKeys.emailFrom || ''}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        apiKeys: { ...prev.apiKeys, emailFrom: e.target.value }
                      }))}
                      placeholder="Concierge <concierge@domain.com>"
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            {/* 5. GEMINI AI */}
            {activeApiService === 'gemini' && (
              <>
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-base font-semibold text-slate-900">Google Gemini AI</h3>
                    <p className="text-xs text-slate-500">Product descriptions, lookbook metadata, and style guidance helpers</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTestKey('gemini', { apiKey: settings.apiKeys.geminiApiKey })}
                    disabled={testResults['gemini']?.loading}
                    className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${testResults['gemini']?.loading ? 'animate-spin' : ''}`} />
                    <span>Test Key</span>
                  </button>
                </div>

                <div className="p-5 space-y-4">
                  {testResults['gemini'] && (
                    <div className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 border ${
                      testResults['gemini'].success ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}>
                      {testResults['gemini'].success ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                      <span>{testResults['gemini'].message || testResults['gemini'].error}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">GEMINI_API_KEY</label>
                    <div className="relative">
                      <input
                        type={showKeys['gem_key'] ? 'text' : 'password'}
                        value={settings.apiKeys.geminiApiKey || ''}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          apiKeys: { ...prev.apiKeys, geminiApiKey: e.target.value }
                        }))}
                        placeholder="AIzaSy..."
                        className="w-full text-xs font-mono p-2.5 pr-10 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => toggleShowKey('gem_key')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        {showKeys['gem_key'] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* 6. ANALYTICS & BRANDING */}
            {activeApiService === 'analytics' && (
              <>
                <div className="p-5">
                  <h3 className="font-serif text-base font-semibold text-slate-900">Analytics Tracking & Project Metadata</h3>
                  <p className="text-xs text-slate-500">Whitelabel brand title and third-party measurement identifiers</p>
                </div>

                <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">Google Analytics ID</label>
                    <input
                      type="text"
                      value={settings.apiKeys.googleAnalyticsId || ''}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        apiKeys: { ...prev.apiKeys, googleAnalyticsId: e.target.value }
                      }))}
                      placeholder="G-XXXXXXXXXX"
                      className="w-full text-xs font-mono p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">Meta / Facebook Pixel ID</label>
                    <input
                      type="text"
                      value={settings.apiKeys.metaPixelId || ''}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        apiKeys: { ...prev.apiKeys, metaPixelId: e.target.value }
                      }))}
                      placeholder="1234567890"
                      className="w-full text-xs font-mono p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700">Project / Store Name</label>
                    <input
                      type="text"
                      value={settings.apiKeys.projectName || ''}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        apiKeys: { ...prev.apiKeys, projectName: e.target.value }
                      }))}
                      placeholder="Jade Tailor Luxury Store"
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-slate-400 focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="px-5 py-3.5 bg-slate-50 flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500">Credentials persist securely in database configuration.</span>
              <button
                type="button"
                onClick={() => handleSave()}
                disabled={saving}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Credentials'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 5: SYSTEM DIAGNOSTICS */}
      {activeSubTab === 'diagnostics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Quick Utilities */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
            <div className="p-4 bg-slate-50/70">
              <h3 className="font-serif text-base font-semibold text-slate-900">Session & Cache Controls</h3>
              <p className="text-xs text-slate-500 mt-0.5">Browser cache reset, gate testing, and storefront launch</p>
            </div>

            <button
              type="button"
              onClick={() => {
                localStorage.clear();
                sessionStorage.clear();
                triggerToast('Cleared browser storage cache');
              }}
              className="w-full px-4 py-3.5 hover:bg-slate-50 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Trash2 className="w-4 h-4 text-slate-500 shrink-0" />
                <div>
                  <span className="text-xs font-semibold text-slate-900 block">Purge Browser Storage</span>
                  <span className="text-[11px] text-slate-500">Clears localStorage and forces fresh server sync</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem('storefront_unlocked');
                triggerToast('Storefront password gate re-locked for next visit');
              }}
              className="w-full px-4 py-3.5 hover:bg-slate-50 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                <div>
                  <span className="text-xs font-semibold text-slate-900 block">Reset Password Gate Session</span>
                  <span className="text-[11px] text-slate-500">Re-locks browser session to test visitor lock screen</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full px-4 py-3.5 hover:bg-slate-50 text-left flex items-center justify-between gap-3 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <ExternalLink className="w-4 h-4 text-slate-500 shrink-0" />
                <div>
                  <span className="text-xs font-semibold text-slate-900 block">Open Storefront in New Tab</span>
                  <span className="text-[11px] text-slate-500">Inspect live public view or coming soon gate</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </a>
          </div>

          {/* API Endpoints Table */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50/70">
              <h3 className="font-serif text-base font-semibold text-slate-900">Operational API Endpoints</h3>
              <p className="text-xs text-slate-500 mt-0.5">Active backend routes serving storefront & admin operations</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] text-slate-500 font-semibold bg-slate-50/40">
                    <th className="py-2.5 px-4">Method</th>
                    <th className="py-2.5 px-4">Endpoint</th>
                    <th className="py-2.5 px-4">Purpose</th>
                    <th className="py-2.5 px-4 text-right">Copy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    { method: 'POST', path: '/api/upload', desc: 'Cloudinary & Postgres media uploader' },
                    { method: 'POST', path: '/api/cloudinary/upload-url', desc: 'Remote URL to Cloudinary CDN sync' },
                    { method: 'POST', path: '/api/razorpay/webhook', desc: 'Razorpay payment webhook handler' },
                    { method: 'GET', path: '/api/developer-mode/public', desc: 'Public config, CSS & JS delivery' },
                    { method: 'POST', path: '/api/developer-mode/verify-password', desc: 'Storefront access verification' },
                    { method: 'GET', path: '/api/developer-mode/export', desc: 'Full JSON configuration export' }
                  ].map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono text-[11px] font-bold whitespace-nowrap">
                        <span className={item.method === 'POST' ? 'text-indigo-700' : 'text-emerald-700'}>
                          {item.method}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-900 font-medium whitespace-nowrap">
                        {item.path}
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {item.desc}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => copyToClipboard(`${window.location.origin}${item.path}`, item.path)}
                          className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-md cursor-pointer"
                          title="Copy endpoint URL"
                        >
                          {copiedField === item.path ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* FULL-SCREEN LIVE PREVIEW MODAL */}
      {showComingSoonPreview && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col">
          <div className="px-6 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-white">
            <div className="flex items-center gap-3">
              <span className="font-serif text-base font-semibold text-white">Coming Soon Page Preview</span>
              {previewNotice && (
                <span className="text-xs text-emerald-300 font-medium">{previewNotice}</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowComingSoonPreview(false)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-semibold text-slate-200 cursor-pointer whitespace-nowrap"
            >
              Exit Preview
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <PasswordProtectionGate
              title={settings.comingSoonTitle}
              subtitle={settings.comingSoonSubtitle}
              message={settings.comingSoonMessage}
              launchDate={settings.comingSoonLaunchDate}
              showNewsletter={settings.comingSoonShowNewsletter}
              backgroundUrl={settings.comingSoonBackgroundUrl}
              projectName={settings.apiKeys.projectName || 'Jade Tailor'}
              onUnlocked={() => {
                setPreviewNotice('Password verified — storefront unlocked');
                triggerToast('Password matched! Storefront unlocked cleanly.');
                setTimeout(() => setShowComingSoonPreview(false), 700);
              }}
              onAdminLoginClick={() => setShowComingSoonPreview(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

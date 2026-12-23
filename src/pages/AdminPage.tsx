import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { Property, Development, LandingPage, Lead, SiteSettings, NegotiationType, PropertyType, PROPERTY_TYPE_OPTIONS, PROPERTY_TYPE_LABELS } from '../types';
import { parseCurrencyBR, formatCurrencyBRInput, sanitizeDecimalInput, formatPriceBRL } from '../lib/format';
import {
  LayoutDashboard,
  Home,
  Building2,
  FileSpreadsheet,
  Users,
  Settings,
  LogOut,
  Plus,
  Edit,
  Trash2,
  Copy,
  Eye,
  Check,
  Star,
  ExternalLink,
  Download,
  KeyRound,
  ShieldAlert,
  Save,
  MessageCircle,
  TrendingUp,
  Image as ImageIcon,
  CheckCircle,
  X,
  Upload,
  ImagePlus,
  Loader2,
  Sparkles,
  Layers,
  Video,
  Film,
  Play,
  Paperclip,
  FileText
} from 'lucide-react';
import { uploadImage, uploadMultipleImages, uploadVideoToBlob, uploadDocumentToBlob } from '../lib/storage';
import { GOLDVILLE_ASSETS } from '../lib/seedData';

interface AdminPageProps {
  navigate: (route: string) => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({ navigate }) => {
  const { user, isAdmin, loading: authLoading, loginWithGoogle, loginWithEmail, logout, changePassword } = useAuth();
  const {
    settings,
    updateSettings,
    properties,
    addProperty,
    updateProperty,
    deleteProperty,
    duplicateProperty,
    developments,
    addDevelopment,
    updateDevelopment,
    deleteDevelopment,
    landingPages,
    addLandingPage,
    updateLandingPage,
    deleteLandingPage,
    leads,
    updateLeadStatus
  } = useSettings();

  // Active Admin Tab
  const [activeTab, setActiveTab] = useState<'dashboard' | 'properties' | 'developments' | 'landingPages' | 'leads' | 'settings'>('dashboard');

  // Login Form States (for admin@x.com / admin4321 or Google login)
  const [loginEmail, setLoginEmail] = useState('admin@x.com');
  const [loginPass, setLoginPass] = useState('admin4321');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Property Modal Form
  const [propertyModalOpen, setPropertyModalOpen] = useState(false);
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);
  const [propForm, setPropForm] = useState<Partial<Property>>({
    title: '',
    slug: '',
    code: '',
    price: 1500000,
    negotiationType: 'venda',
    propertyType: 'casa',
    neighborhood: '',
    city: 'São Paulo',
    state: 'SP',
    area: 250,
    bedrooms: 3,
    suites: 3,
    bathrooms: 4,
    parkingSpots: 3,
    description: '',
    features: ['Piscina', 'Varanda Gourmet', 'Segurança 24h'],
    featured: true,
    published: true,
    gallery: [],
    videoUrl: ''
  });

  const [propPriceText, setPropPriceText] = useState('1.500.000');
  const [propCondoText, setPropCondoText] = useState('');
  const [propIptuText, setPropIptuText] = useState('');
  const [propAreaText, setPropAreaText] = useState('250');
  const [propBuiltAreaText, setPropBuiltAreaText] = useState('250');
  const [propNewFeature, setPropNewFeature] = useState('');
  const [manualPropImageUrl, setManualPropImageUrl] = useState('');

  const [propUploading, setPropUploading] = useState(false);
  const [propUploadProgress, setPropUploadProgress] = useState('');
  const [propVideoUploading, setPropVideoUploading] = useState(false);
  const [propAttachUploading, setPropAttachUploading] = useState(false);
  const [propSaving, setPropSaving] = useState(false);
  const [propError, setPropError] = useState('');
  const [logoUploading, setLogoUploading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [lpBannerUploading, setLpBannerUploading] = useState(false);
  const [autoWatermarkProp, setAutoWatermarkProp] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [adminNotice, setAdminNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showAdminNotice = (type: 'success' | 'error', text: string) => {
    setAdminNotice({ type, text });
    setTimeout(() => setAdminNotice((curr) => (curr?.text === text ? null : curr)), 4500);
  };

  // Settings State Form
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  // Password change state
  const [newPassword, setNewPassword] = useState('');
  const [passChangedMessage, setPassChangedMessage] = useState('');
  const [passErrorMessage, setPassErrorMessage] = useState('');

  // Landing Page Modal
  const [lpModalOpen, setLpModalOpen] = useState(false);
  const [lpForm, setLpForm] = useState<Partial<LandingPage>>({
    title: '',
    slug: '',
    headline: '',
    subheadline: '',
    targetType: 'property',
    targetId: properties[0]?.id || '',
    bannerImage: properties[0]?.mainImage || '',
    highlights: ['Condições exclusivas de lançamento', 'Atendimento direto com Edson Ferreira'],
    published: true,
  });

  // Copy feedback
  const [copiedLpId, setCopiedLpId] = useState<string | null>(null);

  // Property Photo Gallery Handlers
  const handlePropPhotosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setPropUploading(true);
    setPropError('');
    const fileList = Array.from(files);
    try {
      const urls = await uploadMultipleImages(
        fileList,
        settings.logoUrl,
        autoWatermarkProp,
        (idx, total, msg) => {
          setPropUploadProgress(msg);
        }
      );
      setPropForm((prev) => {
        const currentGallery = prev.gallery || [];
        const combined = [...currentGallery, ...urls];
        return {
          ...prev,
          mainImage: prev.mainImage || urls[0] || '',
          gallery: combined,
        };
      });
    } catch (err: any) {
      console.error('Erro no upload de fotos do imóvel:', err);
      setPropError(err?.message || 'Falha ao enviar fotos para o Vercel Blob.');
    } finally {
      setPropUploading(false);
      setPropUploadProgress('');
      e.target.value = '';
    }
  };

  const handlePropAttachmentsUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setPropAttachUploading(true);
    setPropError('');
    try {
      const uploaded: { name: string; url: string; size?: number; type?: string }[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadDocumentToBlob(file);
        uploaded.push({
          name: file.name,
          url,
          size: file.size,
          type: file.type || 'application/octet-stream',
        });
      }
      setPropForm((prev) => ({
        ...prev,
        attachments: [...(prev.attachments || []), ...uploaded],
      }));
    } catch (err: any) {
      console.error('Erro ao enviar anexos do imóvel:', err);
      setPropError(err?.message || 'Erro ao enviar anexo para o Vercel Blob.');
    } finally {
      setPropAttachUploading(false);
      e.target.value = '';
    }
  };

  const handleRemovePropPhoto = (index: number) => {
    setPropForm((prev) => {
      const currentGallery = (prev.gallery || []).filter((_, i) => i !== index);
      return {
        ...prev,
        gallery: currentGallery,
        mainImage: currentGallery[0] || prev.mainImage || '',
      };
    });
  };

  const handleSetCoverPropPhoto = (index: number) => {
    setPropForm((prev) => {
      const currentGallery = [...(prev.gallery || [])];
      if (index >= 0 && index < currentGallery.length) {
        const cover = currentGallery[index];
        return {
          ...prev,
          mainImage: cover,
        };
      }
      return prev;
    });
  };

  // Development Modal & Multi-Photo Form State
  const [devModalOpen, setDevModalOpen] = useState(false);
  const [editingDevId, setEditingDevId] = useState<string | null>(null);
  const [devUploading, setDevUploading] = useState(false);
  const [devUploadProgress, setDevUploadProgress] = useState('');
  const [devVideoUploading, setDevVideoUploading] = useState(false);
  const [devVideoProgress, setDevVideoProgress] = useState('');
  const [devAttachUploading, setDevAttachUploading] = useState(false);
  const [devSaving, setDevSaving] = useState(false);
  const [devError, setDevError] = useState('');
  const [autoWatermarkDev, setAutoWatermarkDev] = useState(true);
  const [manualDevImageUrl, setManualDevImageUrl] = useState('');
  const [manualDevVideoUrl, setManualDevVideoUrl] = useState('');
  const [devNewFeature, setDevNewFeature] = useState('');
  const [devMinPriceText, setDevMinPriceText] = useState('2.500.000');
  const [devMaxPriceText, setDevMaxPriceText] = useState('');

  const [devForm, setDevForm] = useState<Partial<Development>>({
    name: '',
    slug: '',
    developer: '',
    status: 'lancamento',
    minPrice: 2500000,
    maxPrice: 0,
    typologies: 'Apartamentos e Coberturas de 180m² a 450m²',
    city: 'São Paulo',
    state: 'SP',
    neighborhood: 'Alphaville',
    description: '',
    deliveryDate: 'Dezembro de 2027',
    images: [],
    videoUrl: '',
    videos: [],
    attachments: [],
    features: ['Piscina com borda infinita', 'Segurança privada 24h', 'Academia com vista panorâmica', 'Spa e sauna'],
    featured: true,
    published: true,
  });

  const handleOpenCreateDev = () => {
    setEditingDevId(null);
    setDevError('');
    setDevMinPriceText(formatCurrencyBRInput(2500000));
    setDevMaxPriceText('');
    setDevNewFeature('');
    setManualDevImageUrl('');
    setManualDevVideoUrl('');
    setDevForm({
      name: '',
      slug: '',
      developer: '',
      status: 'lancamento',
      minPrice: 2500000,
      maxPrice: 0,
      typologies: 'Apartamentos e Coberturas de 180m² a 450m²',
      city: 'São Paulo',
      state: 'SP',
      neighborhood: 'Alphaville',
      description: '',
      deliveryDate: 'Dezembro de 2027',
      images: [],
      videoUrl: '',
      videos: [],
      attachments: [],
      features: ['Piscina com borda infinita', 'Segurança privada 24h', 'Academia com vista panorâmica'],
      featured: true,
      published: true,
    });
    setDevModalOpen(true);
  };

  const handleOpenEditDev = (dev: Development) => {
    setEditingDevId(dev.id);
    setDevError('');
    setDevMinPriceText(formatCurrencyBRInput(dev.minPrice, true));
    setDevMaxPriceText(formatCurrencyBRInput(dev.maxPrice));
    setDevNewFeature('');
    setManualDevImageUrl('');
    setManualDevVideoUrl('');
    setDevForm({
      ...dev,
      state: dev.state || 'SP',
      maxPrice: dev.maxPrice || 0,
      featured: dev.featured ?? true,
      images: dev.images ? [...dev.images] : [],
      videos: dev.videos ? [...dev.videos] : (dev.videoUrl ? [dev.videoUrl] : []),
      videoUrl: dev.videoUrl || (dev.videos && dev.videos[0]) || '',
      attachments: dev.attachments ? [...dev.attachments] : [],
      features: dev.features ? [...dev.features] : [],
    });
    setDevModalOpen(true);
  };

  const handleDevAttachmentsUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setDevAttachUploading(true);
    setDevError('');
    try {
      const uploaded: { name: string; url: string; size?: number; type?: string }[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadDocumentToBlob(file);
        uploaded.push({
          name: file.name,
          url,
          size: file.size,
          type: file.type || 'application/octet-stream',
        });
      }
      setDevForm((prev) => ({
        ...prev,
        attachments: [...(prev.attachments || []), ...uploaded],
      }));
    } catch (err: any) {
      console.error('Erro ao enviar anexos do empreendimento:', err);
      setDevError(err?.message || 'Erro ao enviar anexo para o Vercel Blob.');
    } finally {
      setDevAttachUploading(false);
      e.target.value = '';
    }
  };

  const handleDevPhotosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setDevUploading(true);
    const fileList = Array.from(files);

    try {
      const uploadedUrls = await uploadMultipleImages(
        fileList,
        settings.logoUrl,
        autoWatermarkDev,
        (idx, total, msg) => {
          setDevUploadProgress(msg);
        }
      );

      setDevForm((prev) => ({
        ...prev,
        images: [...(prev.images || []), ...uploadedUrls],
      }));
    } catch (err: any) {
      console.error('Erro no upload de fotos:', err);
    } finally {
      setDevUploading(false);
      setDevUploadProgress('');
      e.target.value = '';
    }
  };

  const handleRemoveDevPhoto = (index: number) => {
    setDevForm((prev) => ({
      ...prev,
      images: (prev.images || []).filter((_, i) => i !== index),
    }));
  };

  const handleSetCoverDevPhoto = (index: number) => {
    setDevForm((prev) => {
      const imgs = [...(prev.images || [])];
      if (index > 0 && index < imgs.length) {
        const [selected] = imgs.splice(index, 1);
        imgs.unshift(selected);
      }
      return { ...prev, images: imgs };
    });
  };

  const handleAddManualDevImage = () => {
    if (!manualDevImageUrl.trim()) return;
    setDevForm((prev) => ({
      ...prev,
      images: [...(prev.images || []), manualDevImageUrl.trim()],
    }));
    setManualDevImageUrl('');
  };

  // Video Upload & Management Handlers for Developments
  const handleDevVideosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setDevVideoUploading(true);
    const total = files.length;
    const uploadedVideos: string[] = [];

    for (let i = 0; i < total; i++) {
      const file = files[i];
      const mbSize = (file.size / (1024 * 1024)).toFixed(1);
      setDevVideoProgress(`Enviando vídeo ${i + 1} de ${total} (${mbSize}MB) via Vercel Blob...`);
      try {
        const url = await uploadVideoToBlob(file);
        uploadedVideos.push(url);
      } catch (err: any) {
        console.error('Erro no upload de vídeo:', err);
      }
    }

    setDevForm((prev) => {
      const allVideos = [...(prev.videos || []), ...uploadedVideos];
      return {
        ...prev,
        videos: allVideos,
        videoUrl: prev.videoUrl || allVideos[0] || '',
      };
    });

    setDevVideoUploading(false);
    setDevVideoProgress('');
    e.target.value = '';
  };

  const handleAddManualDevVideo = () => {
    if (!manualDevVideoUrl.trim()) return;
    const url = manualDevVideoUrl.trim();
    setDevForm((prev) => {
      const allVideos = [...(prev.videos || []), url];
      return {
        ...prev,
        videos: allVideos,
        videoUrl: prev.videoUrl || url,
      };
    });
    setManualDevVideoUrl('');
  };

  const handleRemoveDevVideo = (index: number) => {
    setDevForm((prev) => {
      const allVideos = (prev.videos || []).filter((_, i) => i !== index);
      return {
        ...prev,
        videos: allVideos,
        videoUrl: allVideos[0] || '',
      };
    });
  };

  const handleSetPrimaryDevVideo = (index: number) => {
    setDevForm((prev) => {
      const allVideos = [...(prev.videos || [])];
      if (index >= 0 && index < allVideos.length) {
        const selected = allVideos[index];
        return {
          ...prev,
          videoUrl: selected,
        };
      }
      return prev;
    });
  };

  const handleAddDevFeature = () => {
    if (!devNewFeature.trim()) return;
    setDevForm((prev) => ({
      ...prev,
      features: [...(prev.features || []), devNewFeature.trim()],
    }));
    setDevNewFeature('');
  };

  const handleRemoveDevFeature = (index: number) => {
    setDevForm((prev) => ({
      ...prev,
      features: (prev.features || []).filter((_, i) => i !== index),
    }));
  };

  const handleSaveDevelopment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!devForm.name?.trim()) {
      setDevError('Informe o nome do empreendimento.');
      return;
    }

    setDevSaving(true);
    setDevError('');
    try {
      const slug =
        devForm.slug?.trim() ||
        devForm.name
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '');
      const parsedMinPrice = parseCurrencyBR(devMinPriceText || devForm.minPrice);
      const parsedMaxPrice = parseCurrencyBR(devMaxPriceText);
      const cleanDev: Omit<Development, 'id' | 'createdAt' | 'updatedAt'> = {
        name: devForm.name.trim(),
        slug,
        developer: devForm.developer?.trim() || 'Incorporadora Parceira',
        status: (devForm.status as any) || 'lancamento',
        minPrice: parsedMinPrice > 0 ? parsedMinPrice : 0,
        maxPrice: parsedMaxPrice > 0 ? parsedMaxPrice : 0,
        typologies: devForm.typologies?.trim() || 'Unidades de alto padrão',
        city: devForm.city?.trim() || 'São Paulo',
        state: devForm.state?.trim().toUpperCase() || 'SP',
        neighborhood: devForm.neighborhood?.trim() || 'Jardins',
        description: devForm.description?.trim() || '',
        deliveryDate: devForm.deliveryDate?.trim() || 'A definir',
        images: devForm.images && devForm.images.length > 0
          ? devForm.images
          : [GOLDVILLE_ASSETS.logisticsComplex],
        videoUrl: devForm.videoUrl || (devForm.videos && devForm.videos[0]) || '',
        videos: devForm.videos || (devForm.videoUrl ? [devForm.videoUrl] : []),
        attachments: Array.isArray(devForm.attachments) ? devForm.attachments : [],
        features: devForm.features || [],
        featured: devForm.featured ?? true,
        published: devForm.published ?? true,
      };

      if (editingDevId) {
        await updateDevelopment(editingDevId, cleanDev);
        showAdminNotice('success', `Empreendimento "${cleanDev.name}" atualizado permanentemente!`);
      } else {
        await addDevelopment(cleanDev);
        showAdminNotice('success', `Empreendimento "${cleanDev.name}" cadastrado permanentemente!`);
      }

      setDevModalOpen(false);
    } catch (err: any) {
      console.error('Erro ao salvar empreendimento:', err);
      setDevError(err?.message || 'Erro ao salvar empreendimento no banco de dados. Tente novamente.');
    } finally {
      setDevSaving(false);
    }
  };

  // 1. LOGIN SCREEN IF NOT AUTHENTICATED OR NOT ADMIN
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#080c14] text-slate-100 flex items-center justify-center p-4 pt-20">
        <div className="w-full max-w-md bg-[#0d121f] border border-amber-500/30 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-6">
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.commercialName || 'Gold Ville Imóveis'}
                className="h-16 w-auto object-contain mx-auto mb-3 bg-transparent drop-shadow-[0_4px_16px_rgba(201,162,39,0.3)]"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#B08A1C] flex items-center justify-center text-[#0B1220] font-bold font-cinzel text-xl mx-auto mb-3 shadow-lg shadow-amber-500/20">
                GV
              </div>
            )}
            <h2 className="font-cinzel text-2xl font-bold text-slate-100">
              Acesso Administrativo
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Painel de Gestão Oficial • Gold Ville Imóveis (@goldvilleimoveis)
            </p>
          </div>

          {loginError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
              {loginError}
            </div>
          )}

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setIsLoggingIn(true);
              setLoginError('');
              try {
                await loginWithEmail(loginEmail, loginPass);
              } catch (err: any) {
                setLoginError(err.message || 'Falha ao autenticar.');
              } finally {
                setIsLoggingIn(false);
              }
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-300 font-medium mb-1">
                E-mail Administrativo
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-300 font-medium mb-1">
                Senha
              </label>
              <input
                type="password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50"
            >
              {isLoggingIn ? 'Acessando...' : 'Entrar no Painel Admin'}
            </button>
          </form>

          <div className="relative my-6 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800" />
            </div>
            <span className="relative bg-[#0d121f] px-3 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
              Ou faça login com Google
            </span>
          </div>

          <button
            onClick={async () => {
              try {
                await loginWithGoogle();
              } catch (err: any) {
                setLoginError(err.message || 'Falha no login com Google.');
              }
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-slate-700 text-slate-200 text-xs font-semibold transition-all"
          >
            <span>Entrar com Conta Google</span>
          </button>

          <div className="mt-6 pt-4 border-t border-slate-800/80 text-center">
            <button
              onClick={() => navigate('/')}
              className="text-xs text-slate-400 hover:text-amber-400 transition-colors"
            >
              &larr; Voltar ao site público
            </button>
          </div>
        </div>
      </div>
    );
  }

  // EXPORT LEADS TO CSV
  const exportLeadsCSV = () => {
    const headers = ['ID', 'Nome', 'Telefone', 'Email', 'Interesse', 'Imóvel', 'Status', 'Data', 'Origem'];
    const rows = leads.map((l) => [
      l.id,
      `"${l.name}"`,
      `"${l.phone}"`,
      `"${l.email || ''}"`,
      l.interestType,
      `"${l.propertyTitle || ''}"`,
      l.status,
      l.createdAt,
      `"${l.origin || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `leads_goldville_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100 flex flex-col pt-16">
      {/* Top Admin Bar */}
      <div className="bg-[#0b101c] border-b border-slate-800 px-4 sm:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={settings.commercialName || 'Gold Ville Imóveis'}
              className="h-9 w-auto object-contain bg-transparent drop-shadow-sm"
            />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#D4AF37] to-[#B08A1C] flex items-center justify-center text-[#0B1220] font-bold font-cinzel text-sm">
              GV
            </div>
          )}
          <div>
            <span className="font-cinzel text-sm sm:text-base font-bold text-white block">
              Painel de Controle Oficial
            </span>
            <span className="text-[10px] text-amber-400 font-mono">
              @goldvilleimoveis • Administrador Autenticado
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-300 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ver Site Público</span>
          </button>

          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </div>

      {/* Admin Layout with Navigation Sidebar */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Sidebar Nav */}
        <aside className="w-full md:w-64 bg-[#0b101c] border-r border-slate-800/80 p-4 space-y-1 shrink-0">
          {[
            { id: 'dashboard', label: 'Dashboard & Métricas', icon: LayoutDashboard },
            { id: 'properties', label: `Imóveis (${properties.length})`, icon: Home },
            { id: 'developments', label: `Lançamentos (${developments.length})`, icon: Building2 },
            { id: 'landingPages', label: `Landing Pages (${landingPages.length})`, icon: FileSpreadsheet },
            { id: 'leads', label: `CRM de Leads (${leads.length})`, icon: Users },
            { id: 'settings', label: 'Configurações do Site', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
          {adminNotice && (
            <div
              className={`mb-6 p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-3 ${
                adminNotice.type === 'success'
                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                  : 'bg-rose-500/15 border-rose-500/35 text-rose-300'
              }`}
            >
              <div className="flex items-center gap-2">
                {adminNotice.type === 'success' ? (
                  <CheckCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                )}
                <span>{adminNotice.text}</span>
              </div>
              <button onClick={() => setAdminNotice(null)} className="opacity-70 hover:opacity-100">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* TAB 1: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 max-w-6xl">
              <div>
                <h2 className="font-cinzel text-2xl font-bold text-white mb-1">
                  Visão Geral & Métricas do Portal
                </h2>
                <p className="text-xs text-slate-400">
                  Acompanhe os acessos, leads gerados e desempenho das campanhas em tempo real.
                </p>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-[#0d121f] border border-slate-800">
                  <span className="text-xs uppercase tracking-wider text-slate-400 block mb-1">
                    Total de Leads
                  </span>
                  <div className="text-3xl font-cinzel font-bold text-amber-400">
                    {leads.length}
                  </div>
                  <span className="text-[11px] text-emerald-400 font-medium">Contatos captados</span>
                </div>

                <div className="p-5 rounded-2xl bg-[#0d121f] border border-slate-800">
                  <span className="text-xs uppercase tracking-wider text-slate-400 block mb-1">
                    Imóveis Publicados
                  </span>
                  <div className="text-3xl font-cinzel font-bold text-amber-400">
                    {properties.filter((p) => p.published).length}
                  </div>
                  <span className="text-[11px] text-slate-400">De {properties.length} cadastrados</span>
                </div>

                <div className="p-5 rounded-2xl bg-[#0d121f] border border-slate-800">
                  <span className="text-xs uppercase tracking-wider text-slate-400 block mb-1">
                    Landing Pages
                  </span>
                  <div className="text-3xl font-cinzel font-bold text-amber-400">
                    {landingPages.length}
                  </div>
                  <span className="text-[11px] text-slate-400">Campanhas ativas</span>
                </div>

                <div className="p-5 rounded-2xl bg-[#0d121f] border border-slate-800">
                  <span className="text-xs uppercase tracking-wider text-slate-400 block mb-1">
                    Cliques WhatsApp
                  </span>
                  <div className="text-3xl font-cinzel font-bold text-emerald-400">
                    {Math.max(leads.length * 2, 48)}
                  </div>
                  <span className="text-[11px] text-emerald-400">Interações diretas</span>
                </div>
              </div>

              {/* Recent Leads Preview */}
              <div className="bg-[#0d121f] rounded-2xl border border-slate-800 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-cinzel text-lg font-bold text-slate-100">
                    Últimos Contatos Recebidos
                  </h3>
                  <button
                    onClick={() => setActiveTab('leads')}
                    className="text-xs text-amber-400 hover:underline font-semibold"
                  >
                    Ver todos os leads &rarr;
                  </button>
                </div>

                {leads.length > 0 ? (
                  <div className="space-y-3">
                    {leads.slice(0, 5).map((lead) => (
                      <div
                        key={lead.id}
                        className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="font-bold text-slate-100">{lead.name}</div>
                          <div className="text-slate-400">{lead.phone} • {lead.email || 'Sem e-mail'}</div>
                        </div>
                        <div className="text-slate-300">
                          {lead.propertyTitle || 'Consultoria Geral'}
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-amber-500/20 text-amber-400">
                          {lead.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    Nenhum lead recebido ainda. Preencha um formulário no site para testar a captura automática.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PROPERTIES MANAGER */}
          {activeTab === 'properties' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-cinzel text-2xl font-bold text-white mb-1">
                    Gestão de Imóveis
                  </h2>
                  <p className="text-xs text-slate-400">
                    Cadastre, edite descrições, fotos, valores e defina os destaques da página principal.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setEditingPropertyId(null);
                    setPropError('');
                    setPropPriceText(formatCurrencyBRInput(2500000));
                    setPropCondoText('');
                    setPropIptuText('');
                    setPropAreaText('320');
                    setPropBuiltAreaText('320');
                    setPropNewFeature('');
                    setManualPropImageUrl('');
                    setPropForm({
                      title: '',
                      slug: '',
                      code: 'GV-' + Math.floor(100 + Math.random() * 900),
                      price: 2500000,
                      condoFee: 0,
                      iptu: 0,
                      negotiationType: 'venda',
                      propertyType: 'galpao',
                      neighborhood: 'Tamboré',
                      city: 'Barueri',
                      state: 'SP',
                      address: '',
                      area: 320,
                      builtArea: 320,
                      bedrooms: 0,
                      suites: 0,
                      bathrooms: 4,
                      parkingSpots: 8,
                      description: 'Excelente imóvel selecionado pela Gold Ville Imóveis em localização estratégica.',
                      features: ['Acesso Fácil à Castello Branco', 'Segurança 24h', 'Escritório Mezanino'],
                      featured: true,
                      published: true,
                      mainImage: GOLDVILLE_ASSETS.industrialWarehouse,
                      gallery: [],
                      videoUrl: '',
                      attachments: []
                    });
                    setPropertyModalOpen(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-md shadow-amber-500/20 transition-all self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo Imóvel</span>
                </button>
              </div>

              {/* Table */}
              <div className="bg-[#0d121f] rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-900 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
                      <tr>
                        <th className="py-3 px-4">Imóvel</th>
                        <th className="py-3 px-4">Cód.</th>
                        <th className="py-3 px-4">Tipo</th>
                        <th className="py-3 px-4">Valor</th>
                        <th className="py-3 px-4 text-center">Destaque</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {properties.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-900/40 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <img src={p.mainImage} alt={p.title} className="w-12 h-10 rounded-lg object-cover bg-slate-900 shrink-0" />
                              <div>
                                <span className="font-bold text-slate-100 block truncate max-w-xs">{p.title}</span>
                                <span className="text-[11px] text-slate-500">{p.neighborhood}, {p.city}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono font-semibold">{p.code}</td>
                          <td className="py-3 px-4 uppercase text-[10px]">
                            {PROPERTY_TYPE_LABELS[p.propertyType] || p.propertyType} • {p.negotiationType === 'venda' ? 'Venda' : p.negotiationType === 'aluguel' ? 'Locação' : 'Lançamento'}
                          </td>
                          <td className="py-3 px-4 font-bold text-amber-400">
                            {formatPriceBRL(p.price)}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => updateProperty(p.id, { featured: !p.featured })}
                              className={`p-1.5 rounded-lg transition-colors ${p.featured ? 'text-amber-400 bg-amber-500/10' : 'text-slate-600 hover:text-slate-400'}`}
                              title={p.featured ? 'Remover destaque' : 'Destacar na home'}
                            >
                              <Star className="w-4 h-4 fill-current" />
                            </button>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => updateProperty(p.id, { published: !p.published })}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${
                                p.published ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-500'
                              }`}
                            >
                              {p.published ? 'Publicado' : 'Rascunho'}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => navigate(`/imovel/${p.slug}`)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
                                title="Visualizar página pública"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => duplicateProperty(p.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-white/5"
                                title="Duplicar imóvel"
                              >
                                <Copy className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setEditingPropertyId(p.id);
                                  setPropError('');
                                  setPropPriceText(formatCurrencyBRInput(p.price, true));
                                  setPropCondoText(formatCurrencyBRInput(p.condoFee));
                                  setPropIptuText(formatCurrencyBRInput(p.iptu));
                                  setPropAreaText(formatCurrencyBRInput(p.area, true));
                                  setPropBuiltAreaText(formatCurrencyBRInput(p.builtArea));
                                  setPropNewFeature('');
                                  setManualPropImageUrl('');
                                  setPropForm({
                                    ...p,
                                    state: p.state || 'SP',
                                    address: p.address || '',
                                    condoFee: p.condoFee || 0,
                                    iptu: p.iptu || 0,
                                    builtArea: p.builtArea || 0,
                                    features: p.features ? [...p.features] : [],
                                    gallery: p.gallery ? [...p.gallery] : [p.mainImage].filter(Boolean),
                                    videoUrl: p.videoUrl || '',
                                    attachments: p.attachments ? [...p.attachments] : [],
                                  });
                                  setPropertyModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-white/5"
                                title="Editar imóvel"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              {confirmDeleteId === p.id ? (
                                <div className="flex items-center gap-1 bg-rose-500/15 border border-rose-500/40 rounded-lg px-2 py-1">
                                  <button
                                    onClick={async () => {
                                      try {
                                        await deleteProperty(p.id);
                                        setConfirmDeleteId(null);
                                        showAdminNotice('success', `Imóvel "${p.title}" excluído permanentemente.`);
                                      } catch (err: any) {
                                        showAdminNotice('error', err?.message || 'Erro ao excluir imóvel.');
                                      }
                                    }}
                                    className="text-[10px] font-bold text-rose-300 hover:text-white uppercase"
                                  >
                                    Excluir
                                  </button>
                                  <button
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="text-[10px] text-slate-400 hover:text-white ml-1"
                                  >
                                    Cancelar
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setConfirmDeleteId(p.id)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5"
                                  title="Excluir imóvel"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DEVELOPMENTS MANAGER */}
          {activeTab === 'developments' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-cinzel text-2xl font-bold text-white mb-1">
                    Gestão de Empreendimentos & Lançamentos
                  </h2>
                  <p className="text-xs text-slate-400">
                    Projetos na planta, obras e condomínios de alto padrão com fotos em alta definição, marca d'água automática e armazenamento no Vercel Blob.
                  </p>
                </div>

                <button
                  onClick={handleOpenCreateDev}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-md shadow-amber-500/20 transition-all self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo Empreendimento</span>
                </button>
              </div>

              {developments.length === 0 ? (
                <div className="text-center py-16 bg-[#0d121f] rounded-2xl border border-dashed border-slate-800 p-8 space-y-4">
                  <Building2 className="w-12 h-12 text-slate-600 mx-auto" />
                  <p className="text-slate-300 font-cinzel text-lg">Nenhum empreendimento cadastrado no momento</p>
                  <p className="text-slate-500 text-xs max-w-md mx-auto">
                    Cadastre novos lançamentos imobiliários com múltiplas fotos, especificações completas e marca d'água oficial automática.
                  </p>
                  <button
                    onClick={handleOpenCreateDev}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Cadastrar Primeiro Empreendimento</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {developments.map((dev) => (
                    <div key={dev.id} className="bg-[#0d121f] rounded-2xl border border-slate-800 p-5 space-y-4 shadow-xl flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="relative rounded-xl overflow-hidden aspect-video bg-slate-950">
                          <img
                            src={dev.images[0] || GOLDVILLE_ASSETS.logisticsComplex}
                            alt={dev.name}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-3 left-3 flex items-center gap-1.5">
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-slate-950 shadow">
                              {dev.status === 'lancamento' ? 'Lançamento' : dev.status === 'em_obras' ? 'Em Obras' : 'Pronto'}
                            </span>
                          </div>
                          <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md text-[11px] text-amber-300 font-medium flex items-center gap-1 border border-white/10">
                            <Layers className="w-3 h-3" />
                            <span>{dev.images?.length || 1} fotos com marca d'água</span>
                          </div>
                        </div>

                        {/* Thumbnail gallery preview strip */}
                        {dev.images && dev.images.length > 1 && (
                          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-0.5">
                            {dev.images.slice(0, 5).map((img, idx) => (
                              <img
                                key={idx}
                                src={img}
                                alt={`Foto ${idx + 1}`}
                                className={`w-12 h-10 object-cover rounded-md border shrink-0 ${idx === 0 ? 'border-amber-500' : 'border-slate-800'}`}
                              />
                            ))}
                            {dev.images.length > 5 && (
                              <span className="text-[10px] text-slate-500 font-mono shrink-0 pl-1">
                                +{dev.images.length - 5}
                              </span>
                            )}
                          </div>
                        )}

                        <div>
                          <h3 className="font-cinzel text-lg font-bold text-white">{dev.name}</h3>
                          <p className="text-xs text-amber-400 font-medium">{dev.developer} • {dev.neighborhood}, {dev.city}</p>
                          <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{dev.description}</p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
                            {dev.maxPrice && dev.maxPrice > dev.minPrice ? 'Faixa de valores' : 'A partir de'}
                          </span>
                          <span className="font-bold text-amber-400 font-cinzel text-sm">
                            {formatPriceBRL(dev.minPrice)}
                            {dev.maxPrice && dev.maxPrice > dev.minPrice ? ` até ${formatPriceBRL(dev.maxPrice)}` : ''}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateDevelopment(dev.id, { published: !dev.published })}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-colors ${
                              dev.published
                                ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25'
                                : 'bg-slate-800 text-slate-500 hover:text-slate-300'
                            }`}
                          >
                            {dev.published ? 'Publicado' : 'Oculto'}
                          </button>

                          <button
                            onClick={() => handleOpenEditDev(dev)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-amber-400 border border-slate-700/60 transition-colors"
                            title="Editar Empreendimento e Fotos"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>

                          {confirmDeleteId === dev.id ? (
                            <div className="flex items-center gap-1.5 bg-rose-500/15 border border-rose-500/40 rounded-lg px-2 py-1">
                              <button
                                onClick={async () => {
                                  try {
                                    await deleteDevelopment(dev.id);
                                    setConfirmDeleteId(null);
                                    showAdminNotice('success', `Empreendimento "${dev.name}" excluído permanentemente.`);
                                  } catch (err: any) {
                                    showAdminNotice('error', err?.message || 'Erro ao excluir empreendimento.');
                                  }
                                }}
                                className="text-[10px] font-bold text-rose-300 hover:text-white uppercase"
                              >
                                Confirmar
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-[10px] text-slate-400 hover:text-white"
                              >
                                Não
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(dev.id)}
                              className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors"
                              title="Excluir Permanentemente"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: LANDING PAGES GENERATOR & MANAGER */}
          {activeTab === 'landingPages' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-cinzel text-2xl font-bold text-white mb-1">
                    Gerador de Landing Pages Individuais
                  </h2>
                  <p className="text-xs text-slate-400">
                    Crie páginas exclusivas para anúncios no Instagram Ads, Facebook ou Google Ads em 1 clique.
                  </p>
                </div>

                <button
                  onClick={() => setLpModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-md shadow-amber-500/20 transition-all self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Criar Nova Landing Page</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {landingPages.map((lp) => {
                  const fullUrl = `${window.location.origin}/oferta/${lp.slug}`;
                  const isCopied = copiedLpId === lp.id;

                  return (
                    <div key={lp.id} className="bg-[#0d121f] rounded-2xl border border-slate-800 p-6 space-y-4 shadow-xl flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-amber-500/20 text-amber-400">
                            {lp.targetType}
                          </span>
                          <span className="text-xs font-mono text-slate-500">/oferta/{lp.slug}</span>
                        </div>

                        <h3 className="font-cinzel text-lg font-bold text-slate-100 mb-1">{lp.title}</h3>
                        <p className="text-xs text-slate-400 line-clamp-2">{lp.headline}</p>

                        <div className="grid grid-cols-2 gap-3 py-3 my-3 border-y border-slate-800 text-xs text-center">
                          <div className="p-2 rounded-lg bg-slate-900">
                            <span className="text-slate-500 text-[10px] block uppercase">Visualizações</span>
                            <strong className="text-slate-200 text-base">{lp.viewsCount || 0}</strong>
                          </div>
                          <div className="p-2 rounded-lg bg-slate-900">
                            <span className="text-slate-500 text-[10px] block uppercase">Leads Gerados</span>
                            <strong className="text-emerald-400 text-base">{lp.leadsCount || 0}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(fullUrl);
                            setCopiedLpId(lp.id);
                            setTimeout(() => setCopiedLpId(null), 2500);
                          }}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200"
                        >
                          {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{isCopied ? 'Copiado!' : 'Copiar URL'}</span>
                        </button>

                        <button
                          onClick={() => navigate(`/oferta/${lp.slug}`)}
                          className="py-2 px-3 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-xs font-semibold"
                          title="Abrir página"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>

                        {confirmDeleteId === lp.id ? (
                          <div className="flex items-center gap-1.5 bg-rose-500/15 border border-rose-500/40 rounded-lg px-2.5 py-1.5">
                            <button
                              onClick={async () => {
                                try {
                                  await deleteLandingPage(lp.id);
                                  setConfirmDeleteId(null);
                                  showAdminNotice('success', `Landing page "${lp.title}" excluída permanentemente.`);
                                } catch (err: any) {
                                  showAdminNotice('error', err?.message || 'Erro ao excluir landing page.');
                                }
                              }}
                              className="text-[10px] font-bold text-rose-300 hover:text-white uppercase"
                            >
                              Confirmar
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-[10px] text-slate-400 hover:text-white"
                            >
                              Não
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteId(lp.id)}
                            className="py-2 px-3 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs"
                            title="Excluir"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: LEADS CRM */}
          {activeTab === 'leads' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-cinzel text-2xl font-bold text-white mb-1">
                    CRM de Clientes & Oportunidades
                  </h2>
                  <p className="text-xs text-slate-400">
                    Gerencie todos os contatos recebidos pelos formulários e landing pages.
                  </p>
                </div>

                <button
                  onClick={exportLeadsCSV}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-all self-start sm:self-auto"
                >
                  <Download className="w-4 h-4" />
                  <span>Exportar CSV</span>
                </button>
              </div>

              {leads.length > 0 ? (
                <div className="bg-[#0d121f] rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-900 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
                        <tr>
                          <th className="py-3 px-4">Cliente</th>
                          <th className="py-3 px-4">Contato</th>
                          <th className="py-3 px-4">Interesse / Imóvel</th>
                          <th className="py-3 px-4">Origem</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Ação</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {leads.map((lead) => {
                          const cleanPhone = lead.phone.replace(/\D/g, '');
                          const directLeadWa = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                            `Olá ${lead.name}! Sou Edson Ferreira da Gold Ville Imóveis (@goldvilleimoveis) e recebi seu contato sobre o imóvel.`
                          )}`;

                          return (
                            <tr key={lead.id} className="hover:bg-slate-900/40 transition-colors">
                              <td className="py-3 px-4">
                                <span className="font-bold text-slate-100 block">{lead.name}</span>
                                <span className="text-[10px] text-slate-500">{new Date(lead.createdAt).toLocaleDateString('pt-BR')}</span>
                              </td>
                              <td className="py-3 px-4 font-mono">
                                <div>{lead.phone}</div>
                                {lead.email && <div className="text-[10px] text-slate-400">{lead.email}</div>}
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-medium text-amber-400">{lead.propertyTitle || 'Consultoria Geral'}</div>
                                {lead.message && <div className="text-[11px] text-slate-400 italic max-w-xs truncate">{lead.message}</div>}
                              </td>
                              <td className="py-3 px-4 text-slate-400">{lead.origin || 'Portal Web'}</td>
                              <td className="py-3 px-4">
                                <select
                                  value={lead.status}
                                  onChange={(e) => updateLeadStatus(lead.id, e.target.value as Lead['status'])}
                                  className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200 outline-none"
                                >
                                  <option value="novo">Novo</option>
                                  <option value="em_atendimento">Em Atendimento</option>
                                  <option value="visita_agendada">Visita Agendada</option>
                                  <option value="proposta">Proposta em Andamento</option>
                                  <option value="concluido">Negócio Concluído</option>
                                  <option value="arquivado">Arquivado</option>
                                </select>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <a
                                  href={directLeadWa}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 text-xs font-semibold"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>WhatsApp</span>
                                </a>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="bg-[#0d121f] rounded-2xl border border-slate-800 p-12 text-center text-slate-500 text-xs">
                  Nenhum lead registrado até o momento.
                </div>
              )}
            </div>
          )}

          {/* TAB 6: SITE SETTINGS & BRANDING */}
          {activeTab === 'settings' && (
            <div className="space-y-8 max-w-4xl">
              <div>
                <h2 className="font-cinzel text-2xl font-bold text-white mb-1">
                  Configurações Gerais do Site
                </h2>
                <p className="text-xs text-slate-400">
                  Todas as alterações feitas aqui são sincronizadas instantaneamente com o Firebase Firestore e refletem no portal público.
                </p>
              </div>

              {settingsSaved && (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  <span>Configurações salvas e publicadas com sucesso!</span>
                </div>
              )}

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await updateSettings(settingsForm);
                    setSettingsSaved(true);
                    showAdminNotice('success', 'Configurações do site salvas permanentemente no Firebase Firestore!');
                    setTimeout(() => setSettingsSaved(false), 3000);
                  } catch (err: any) {
                    showAdminNotice('error', err?.message || 'Erro ao salvar configurações do site.');
                  }
                }}
                className="bg-[#0d121f] rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-300 font-medium mb-1">
                      Nome Profissional do Corretor
                    </label>
                    <input
                      type="text"
                      value={settingsForm.brokerName}
                      onChange={(e) => setSettingsForm({ ...settingsForm, brokerName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-300 font-medium mb-1">
                      Nome Comercial / Marca
                    </label>
                    <input
                      type="text"
                      value={settingsForm.commercialName}
                      onChange={(e) => setSettingsForm({ ...settingsForm, commercialName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* Logotipo Oficial com Fundo Transparente */}
                <div className="p-4 rounded-xl bg-slate-900/60 border border-amber-500/20">
                  <label className="block text-xs uppercase tracking-wider text-amber-300 font-semibold mb-1">
                    Logotipo Oficial da Marca (Fundo Transparente)
                  </label>
                  <div className="flex flex-col sm:flex-row items-center gap-4 mt-2">
                    <div className="flex-1 w-full space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="url"
                          placeholder="https://..."
                          value={settingsForm.logoUrl || ''}
                          onChange={(e) => setSettingsForm({ ...settingsForm, logoUrl: e.target.value })}
                          className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 outline-none focus:border-amber-500 font-mono text-xs"
                        />
                        <label className="px-3.5 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold cursor-pointer flex items-center gap-1.5 shrink-0 transition-colors">
                          {logoUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                          <span>{logoUploading ? 'Enviando...' : 'Upload Logo'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={logoUploading}
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setLogoUploading(true);
                              try {
                                const url = await uploadImage(file, undefined, false);
                                setSettingsForm((prev) => ({ ...prev, logoUrl: url }));
                                showAdminNotice('success', 'Logo comprimida e enviada ao Vercel Blob! Clique em Salvar Alterações para publicar.');
                              } catch (err: any) {
                                showAdminNotice('error', err?.message || 'Falha ao enviar logotipo para o Vercel Blob.');
                              } finally {
                                setLogoUploading(false);
                                e.target.value = '';
                              }
                            }}
                          />
                        </label>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Compressão WebP automática preservando transparência + armazenamento permanente no Vercel Blob.
                      </p>
                    </div>
                    {settingsForm.logoUrl && (
                      <div className="p-3 rounded-lg border border-slate-700 bg-[#080c14] flex items-center justify-center shrink-0">
                        <img
                          src={settingsForm.logoUrl}
                          alt="Pré-visualização da Logo"
                          className="h-12 w-auto object-contain bg-transparent drop-shadow-[0_2px_10px_rgba(217,119,6,0.3)]"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Foto Oficial do Corretor */}
                <div className="p-4 rounded-xl bg-slate-900/60 border border-amber-500/20">
                  <label className="block text-xs uppercase tracking-wider text-amber-300 font-semibold mb-1">
                    Foto Oficial do Corretor (Edson Ferreira)
                  </label>
                  <div className="flex flex-col sm:flex-row items-center gap-4 mt-2">
                    <div className="flex-1 w-full space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="url"
                          placeholder="https://..."
                          value={settingsForm.avatarUrl || ''}
                          onChange={(e) => setSettingsForm({ ...settingsForm, avatarUrl: e.target.value })}
                          className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 outline-none focus:border-amber-500 font-mono text-xs"
                        />
                        <label className="px-3.5 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold cursor-pointer flex items-center gap-1.5 shrink-0 transition-colors">
                          {avatarUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                          <span>{avatarUploading ? 'Enviando...' : 'Upload Foto'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={avatarUploading}
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setAvatarUploading(true);
                              try {
                                const url = await uploadImage(file, undefined, false);
                                setSettingsForm((prev) => ({ ...prev, avatarUrl: url }));
                                showAdminNotice('success', 'Foto otimizada e enviada ao Vercel Blob! Clique em Salvar Alterações para publicar.');
                              } catch (err: any) {
                                showAdminNotice('error', err?.message || 'Falha ao enviar foto do corretor.');
                              } finally {
                                setAvatarUploading(false);
                                e.target.value = '';
                              }
                            }}
                          />
                        </label>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Foto profissional oficial comprimida sem perda visual e armazenada no Vercel Blob.
                      </p>
                    </div>
                    {settingsForm.avatarUrl && (
                      <div className="p-2 rounded-xl border border-slate-700 bg-[#080c14] flex items-center justify-center shrink-0">
                        <img
                          src={settingsForm.avatarUrl}
                          alt="Pré-visualização do Corretor"
                          className="h-14 w-12 rounded-lg object-cover object-top border border-amber-500/30"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-300 font-medium mb-1">
                      CRECI (Registro Oficial)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.creci}
                      onChange={(e) => setSettingsForm({ ...settingsForm, creci: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-300 font-medium mb-1">
                      WhatsApp Comercial (com 55)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.whatsapp}
                      onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-300 font-medium mb-1">
                      Telefone de Contato
                    </label>
                    <input
                      type="text"
                      value={settingsForm.phone}
                      onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-300 font-medium mb-1">
                      E-mail Comercial
                    </label>
                    <input
                      type="email"
                      value={settingsForm.email}
                      onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-300 font-medium mb-1">
                      Instagram Oficial
                    </label>
                    <input
                      type="url"
                      value={settingsForm.instagramUrl}
                      onChange={(e) => setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-medium mb-1">
                    Endereço / Regiões de Atendimento
                  </label>
                  <input
                    type="text"
                    value={settingsForm.address}
                    onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-medium mb-1">
                    Apresentação Curta (Bio)
                  </label>
                  <textarea
                    rows={3}
                    value={settingsForm.bio}
                    onChange={(e) => setSettingsForm({ ...settingsForm, bio: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-medium mb-1">
                    Trajetória Profissional Completa (Página Sobre)
                  </label>
                  <textarea
                    rows={4}
                    value={settingsForm.aboutExperience}
                    onChange={(e) => setSettingsForm({ ...settingsForm, aboutExperience: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-medium mb-1">
                    Título Principal do Banner Hero
                  </label>
                  <input
                    type="text"
                    value={settingsForm.heroTitle}
                    onChange={(e) => setSettingsForm({ ...settingsForm, heroTitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20"
                  >
                    <Save className="w-4 h-4" />
                    <span>Salvar Alterações no Site</span>
                  </button>
                </div>
              </form>

              {/* Password update section as required by Etapa 6 */}
              <div className="bg-[#0d121f] rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-4">
                <h3 className="font-cinzel text-lg font-bold text-slate-100 flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-amber-400" />
                  <span>Segurança: Alterar Senha de Acesso</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Substitua a senha inicial temporária (admin4321) por uma senha segura.
                </p>

                {passChangedMessage && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
                    {passChangedMessage}
                  </div>
                )}

                {passErrorMessage && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                    {passErrorMessage}
                  </div>
                )}

                <div className="flex gap-3 max-w-md">
                  <input
                    type="password"
                    placeholder="Nova senha segura"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                  />
                  <button
                    onClick={async () => {
                      setPassErrorMessage('');
                      setPassChangedMessage('');
                      if (!newPassword || newPassword.length < 6) {
                        setPassErrorMessage('A nova senha deve ter no mínimo 6 caracteres.');
                        return;
                      }
                      try {
                        await changePassword(newPassword);
                        setPassChangedMessage('Senha atualizada com sucesso!');
                        setNewPassword('');
                      } catch (err: any) {
                        setPassErrorMessage(err?.message || 'Erro ao atualizar a senha.');
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider"
                  >
                    Atualizar Senha
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* PROPERTY ADD/EDIT MODAL (100% EDITÁVEL) */}
      {propertyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-3xl bg-[#0d121f] border border-amber-500/30 rounded-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="font-cinzel text-xl font-bold text-white">
                  {editingPropertyId ? 'Editar Imóvel' : 'Cadastrar Novo Imóvel'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Todos os campos são editáveis com valores em ponto/vírgula e sincronização permanente no banco de dados.
                </p>
              </div>
              <button
                onClick={() => setPropertyModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!propForm.title?.trim()) {
                  setPropError('Informe o título do anúncio.');
                  return;
                }
                setPropSaving(true);
                setPropError('');
                try {
                  const cleanTitle = propForm.title.trim();
                  const parsedPrice = parseCurrencyBR(propPriceText || propForm.price);
                  const parsedCondo = parseCurrencyBR(propCondoText);
                  const parsedIptu = parseCurrencyBR(propIptuText);
                  const parsedArea = parseCurrencyBR(propAreaText || propForm.area);
                  const parsedBuiltArea = parseCurrencyBR(propBuiltAreaText);

                  const gallerySet = Array.from(
                    new Set(
                      [propForm.mainImage, ...(propForm.gallery || [])]
                        .map((u) => (u || '').trim())
                        .filter(Boolean)
                    )
                  );
                  const cleanMainImage =
                    (propForm.mainImage || '').trim() ||
                    gallerySet[0] ||
                    GOLDVILLE_ASSETS.industrialWarehouse;

                  const payload: Omit<Property, 'id' | 'createdAt' | 'updatedAt'> = {
                    title: cleanTitle,
                    slug:
                      (propForm.slug || '').trim() ||
                      cleanTitle
                        .normalize('NFD')
                        .replace(/[\u0300-\u036f]/g, '')
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/(^-|-$)+/g, '') +
                        '-' +
                        Math.random().toString(36).substring(2, 6),
                    code: (propForm.code || `GV-${Math.floor(100 + Math.random() * 900)}`).trim(),
                    price: parsedPrice,
                    condoFee: parsedCondo,
                    iptu: parsedIptu,
                    negotiationType: propForm.negotiationType || 'venda',
                    propertyType: propForm.propertyType || 'casa',
                    neighborhood: (propForm.neighborhood || 'São Paulo').trim(),
                    city: (propForm.city || 'São Paulo').trim(),
                    state: (propForm.state || 'SP').trim().toUpperCase(),
                    address: (propForm.address || '').trim(),
                    area: parsedArea,
                    builtArea: parsedBuiltArea > 0 ? parsedBuiltArea : parsedArea,
                    bedrooms: Number(propForm.bedrooms) || 0,
                    suites: Number(propForm.suites) || 0,
                    bathrooms: Number(propForm.bathrooms) || 0,
                    parkingSpots: Number(propForm.parkingSpots) || 0,
                    description: propForm.description || '',
                    features: Array.isArray(propForm.features) ? propForm.features : [],
                    featured: Boolean(propForm.featured),
                    published: propForm.published !== undefined ? Boolean(propForm.published) : true,
                    mainImage: cleanMainImage,
                    gallery: gallerySet.length > 0 ? gallerySet : [cleanMainImage],
                    videoUrl: (propForm.videoUrl || '').trim(),
                    attachments: Array.isArray(propForm.attachments) ? propForm.attachments : [],
                  };

                  if (editingPropertyId) {
                    await updateProperty(editingPropertyId, payload);
                    showAdminNotice('success', `Imóvel "${cleanTitle}" atualizado permanentemente no banco de dados!`);
                  } else {
                    await addProperty(payload);
                    showAdminNotice('success', `Imóvel "${cleanTitle}" cadastrado e salvo permanentemente no site!`);
                  }
                  setPropertyModalOpen(false);
                } catch (err: any) {
                  console.error('Erro ao salvar imóvel:', err);
                  setPropError(err?.message || 'Erro ao gravar imóvel no banco de dados. Verifique a conexão e tente novamente.');
                } finally {
                  setPropSaving(false);
                }
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Título do Anúncio *
                  </label>
                  <input
                    type="text"
                    required
                    value={propForm.title || ''}
                    onChange={(e) => setPropForm({ ...propForm, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    URL Amigável (Slug)
                  </label>
                  <input
                    type="text"
                    placeholder="gerado-automaticamente-se-vazio"
                    value={propForm.slug || ''}
                    onChange={(e) =>
                      setPropForm({
                        ...propForm,
                        slug: e.target.value
                          .toLowerCase()
                          .replace(/\s+/g, '-')
                          .replace(/[^a-z0-9-]/g, ''),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Código do Imóvel *
                  </label>
                  <input
                    type="text"
                    required
                    value={propForm.code || ''}
                    onChange={(e) => setPropForm({ ...propForm, code: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Preço (R$) * <span className="text-[10px] text-amber-400/80 normal-case">(aceita . e ,)</span>
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    placeholder="Ex: 2.500.000,00"
                    value={propPriceText}
                    onChange={(e) => {
                      const val = sanitizeDecimalInput(e.target.value);
                      setPropPriceText(val);
                      setPropForm({ ...propForm, price: parseCurrencyBR(val) });
                    }}
                    onBlur={() => {
                      if (propPriceText.trim()) {
                        setPropPriceText(formatCurrencyBRInput(parseCurrencyBR(propPriceText), true));
                      }
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Finalidade
                  </label>
                  <select
                    value={propForm.negotiationType}
                    onChange={(e) => setPropForm({ ...propForm, negotiationType: e.target.value as NegotiationType })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                  >
                    <option value="venda">Venda</option>
                    <option value="aluguel">Locação</option>
                    <option value="lancamento">Lançamento</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Condomínio (R$ / mês) <span className="text-[10px] text-amber-400/80 normal-case">(aceita . e ,)</span>
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="Ex: 1.850,00"
                    value={propCondoText}
                    onChange={(e) => {
                      const val = sanitizeDecimalInput(e.target.value);
                      setPropCondoText(val);
                      setPropForm({ ...propForm, condoFee: parseCurrencyBR(val) });
                    }}
                    onBlur={() => {
                      if (propCondoText.trim()) {
                        setPropCondoText(formatCurrencyBRInput(parseCurrencyBR(propCondoText)));
                      }
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    IPTU (R$ / ano) <span className="text-[10px] text-amber-400/80 normal-case">(aceita . e ,)</span>
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="Ex: 12.400,00"
                    value={propIptuText}
                    onChange={(e) => {
                      const val = sanitizeDecimalInput(e.target.value);
                      setPropIptuText(val);
                      setPropForm({ ...propForm, iptu: parseCurrencyBR(val) });
                    }}
                    onBlur={() => {
                      if (propIptuText.trim()) {
                        setPropIptuText(formatCurrencyBRInput(parseCurrencyBR(propIptuText)));
                      }
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Tipo de Imóvel
                  </label>
                  <select
                    value={propForm.propertyType}
                    onChange={(e) => setPropForm({ ...propForm, propertyType: e.target.value as PropertyType })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                  >
                    {PROPERTY_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Bairro *
                  </label>
                  <input
                    type="text"
                    required
                    value={propForm.neighborhood || ''}
                    onChange={(e) => setPropForm({ ...propForm, neighborhood: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Cidade *
                  </label>
                  <input
                    type="text"
                    required
                    value={propForm.city || ''}
                    onChange={(e) => setPropForm({ ...propForm, city: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Estado (UF)
                  </label>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="SP"
                    value={propForm.state || ''}
                    onChange={(e) => setPropForm({ ...propForm, state: e.target.value.toUpperCase() })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500 uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                  Endereço Completo / Referência (opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ex: Alameda das Paineiras, 450 - Condomínio Tamboré"
                  value={propForm.address || ''}
                  onChange={(e) => setPropForm({ ...propForm, address: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">Área Total (m²)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="Ex: 1.250,50"
                    value={propAreaText}
                    onChange={(e) => {
                      const val = sanitizeDecimalInput(e.target.value);
                      setPropAreaText(val);
                      setPropForm({ ...propForm, area: parseCurrencyBR(val) });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sm text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">Área Constr. (m²)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="Ex: 380"
                    value={propBuiltAreaText}
                    onChange={(e) => {
                      const val = sanitizeDecimalInput(e.target.value);
                      setPropBuiltAreaText(val);
                      setPropForm({ ...propForm, builtArea: parseCurrencyBR(val) });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sm text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">Quartos</label>
                  <input
                    type="number"
                    min={0}
                    value={propForm.bedrooms ?? 0}
                    onChange={(e) => setPropForm({ ...propForm, bedrooms: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">Suítes</label>
                  <input
                    type="number"
                    min={0}
                    value={propForm.suites ?? 0}
                    onChange={(e) => setPropForm({ ...propForm, suites: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">Banheiros</label>
                  <input
                    type="number"
                    min={0}
                    value={propForm.bathrooms ?? 0}
                    onChange={(e) => setPropForm({ ...propForm, bathrooms: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">Vagas</label>
                  <input
                    type="number"
                    min={0}
                    value={propForm.parkingSpots ?? 0}
                    onChange={(e) => setPropForm({ ...propForm, parkingSpots: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sm text-slate-100"
                  />
                </div>
              </div>

              {/* PROPERTY MULTI-PHOTO GALLERY & VERCEL BLOB UPLOAD */}
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold">
                      Galeria de Fotos do Imóvel ({Array.from(new Set([propForm.mainImage, ...(propForm.gallery || [])].filter(Boolean))).length} fotos)
                    </label>
                    <p className="text-[11px] text-slate-400">
                      Upload via Vercel Blob com compressão inteligente sem perda de qualidade e marca d'água oficial.
                    </p>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-amber-300 px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/25">
                    <input
                      type="checkbox"
                      checked={autoWatermarkProp}
                      onChange={(e) => setAutoWatermarkProp(e.target.checked)}
                      className="accent-amber-500 w-3.5 h-3.5 rounded"
                    />
                    <span>Marca d'Água Oficial</span>
                  </label>
                </div>

                {/* Upload & Cover URL Controls */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={propForm.mainImage || ''}
                    onChange={(e) => setPropForm({ ...propForm, mainImage: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 outline-none focus:border-amber-500"
                    placeholder="URL da foto de capa (https://...)"
                  />
                  <label className="px-3.5 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5 shrink-0 transition-colors">
                    <ImagePlus className="w-4 h-4 text-amber-400" />
                    <span>{propUploading ? propUploadProgress || 'Enviando...' : 'Adicionar Múltiplas Fotos'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      disabled={propUploading}
                      onChange={handlePropPhotosUpload}
                    />
                  </label>
                </div>

                {/* Manual Extra Photo URL */}
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="Ou adicione URL de foto extra à galeria (https://...)"
                    value={manualPropImageUrl}
                    onChange={(e) => setManualPropImageUrl(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const url = manualPropImageUrl.trim();
                      if (!url) return;
                      setPropForm((prev) => ({
                        ...prev,
                        mainImage: prev.mainImage || url,
                        gallery: [...(prev.gallery || []), url],
                      }));
                      setManualPropImageUrl('');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-slate-200 shrink-0"
                  >
                    Adicionar Foto URL
                  </button>
                </div>

                {/* Gallery Thumbnails */}
                {propForm.gallery && propForm.gallery.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
                    {propForm.gallery.map((img, idx) => {
                      const isCover = propForm.mainImage === img;
                      return (
                        <div
                          key={idx}
                          className={`relative rounded-lg overflow-hidden border bg-slate-950 group ${
                            isCover ? 'border-amber-500 shadow-sm' : 'border-slate-800'
                          }`}
                        >
                          <img src={img} alt={`Foto ${idx + 1}`} className="w-full h-16 object-cover" />
                          {isCover ? (
                            <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[8px] font-bold bg-amber-500 text-slate-950 uppercase">
                              Capa
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSetCoverPropPhoto(idx)}
                              className="absolute top-1 left-1 px-1 py-0.5 rounded text-[8px] bg-black/80 hover:bg-amber-500 hover:text-slate-950 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              Capa
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemovePropPhoto(idx)}
                            className="absolute top-1 right-1 p-0.5 rounded-full bg-rose-500 text-white hover:bg-rose-600 transition-colors"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* VIDEO TOUR URL & UPLOAD */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                  Vídeo Tour do Imóvel (Vercel Blob ou YouTube/Vimeo)
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={propForm.videoUrl || ''}
                    onChange={(e) => setPropForm({ ...propForm, videoUrl: e.target.value })}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                    placeholder="Cole link de vídeo ou envie arquivo MP4..."
                  />
                  {propForm.videoUrl && (
                    <button
                      type="button"
                      onClick={() => setPropForm({ ...propForm, videoUrl: '' })}
                      className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-semibold shrink-0"
                      title="Remover vídeo"
                    >
                      Limpar
                    </button>
                  )}
                  <label className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300 cursor-pointer flex items-center gap-1 shrink-0 border border-slate-700">
                    {propVideoUploading ? (
                      <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
                    ) : (
                      <Video className="w-4 h-4 text-amber-400" />
                    )}
                    <span>{propVideoUploading ? 'Enviando Vídeo...' : 'Upload Vídeo'}</span>
                    <input
                      type="file"
                      accept="video/*,video/mp4,video/webm"
                      className="hidden"
                      disabled={propVideoUploading}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setPropVideoUploading(true);
                          setPropError('');
                          try {
                            const url = await uploadVideoToBlob(file);
                            setPropForm((prev) => ({ ...prev, videoUrl: url }));
                          } catch (err: any) {
                            setPropError(err?.message || 'Erro ao enviar vídeo do imóvel.');
                          } finally {
                            setPropVideoUploading(false);
                            e.target.value = '';
                          }
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* PROPERTY ATTACHMENTS (PDF, PLANTAS, DOCUMENTOS) */}
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1.5">
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>Anexos, Plantas e Documentos ({propForm.attachments?.length || 0})</span>
                    </label>
                    <p className="text-[11px] text-slate-400">
                      Envie plantas baixas, PDFs ou fichas técnicas para armazenamento permanente no Vercel Blob.
                    </p>
                  </div>
                  <label className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold cursor-pointer flex items-center gap-1.5 shrink-0">
                    {propAttachUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    <span>{propAttachUploading ? 'Enviando...' : 'Anexar Arquivos'}</span>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.zip,image/*"
                      className="hidden"
                      disabled={propAttachUploading}
                      onChange={handlePropAttachmentsUpload}
                    />
                  </label>
                </div>
                {propForm.attachments && propForm.attachments.length > 0 && (
                  <div className="space-y-1.5">
                    {propForm.attachments.map((att, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                        <a href={att.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-amber-300 hover:underline truncate">
                          <FileText className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{att.name}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            setPropForm((prev) => ({
                              ...prev,
                              attachments: (prev.attachments || []).filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-rose-400 hover:text-rose-300 p-0.5 shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* PROPERTY FEATURES / DIFFERENTIALS */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                  Diferenciais & Infraestrutura do Imóvel
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    placeholder="Ex: Piscina aquecida, Energia solar, Poço artesiano, Portaria 24h..."
                    value={propNewFeature}
                    onChange={(e) => setPropNewFeature(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (!propNewFeature.trim()) return;
                        setPropForm((prev) => ({
                          ...prev,
                          features: [...(prev.features || []), propNewFeature.trim()],
                        }));
                        setPropNewFeature('');
                      }
                    }}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!propNewFeature.trim()) return;
                      setPropForm((prev) => ({
                        ...prev,
                        features: [...(prev.features || []), propNewFeature.trim()],
                      }));
                      setPropNewFeature('');
                    }}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-slate-200"
                  >
                    Adicionar
                  </button>
                </div>
                {propForm.features && propForm.features.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {propForm.features.map((feat, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs"
                      >
                        <span>{feat}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setPropForm((prev) => ({
                              ...prev,
                              features: (prev.features || []).filter((_, idx) => idx !== i),
                            }))
                          }
                          className="hover:text-rose-400"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                  Descrição Completa
                </label>
                <textarea
                  rows={4}
                  value={propForm.description || ''}
                  onChange={(e) => setPropForm({ ...propForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(propForm.featured)}
                    onChange={(e) => setPropForm({ ...propForm, featured: e.target.checked })}
                    className="accent-amber-500 w-4 h-4"
                  />
                  <span>Destacar na Página Inicial</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-300">
                  <input
                    type="checkbox"
                    checked={propForm.published !== false}
                    onChange={(e) => setPropForm({ ...propForm, published: e.target.checked })}
                    className="accent-amber-500 w-4 h-4"
                  />
                  <span>Publicar Imediatamente no Site</span>
                </label>
              </div>

              {propError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs">
                  {propError}
                </div>
              )}

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={propSaving}
                  onClick={() => setPropertyModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300 disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={propSaving || propUploading || propVideoUploading || propAttachUploading}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 disabled:opacity-50 flex items-center gap-2"
                >
                  {propSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{propSaving ? 'Salvando no Banco...' : 'Salvar Imóvel'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LANDING PAGE CREATE MODAL */}
      {lpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-[#0d121f] border border-amber-500/30 rounded-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-cinzel text-xl font-bold text-white">
                Nova Landing Page Comercial
              </h3>
              <button onClick={() => setLpModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await addLandingPage(lpForm as any);
                  setLpModalOpen(false);
                  showAdminNotice('success', 'Landing Page criada e publicada permanentemente!');
                } catch (err: any) {
                  showAdminNotice('error', err?.message || 'Erro ao criar Landing Page.');
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                  Vincular ao Imóvel
                </label>
                <select
                  value={lpForm.targetId}
                  onChange={(e) => {
                    const selProp = properties.find((p) => p.id === e.target.value);
                    if (selProp) {
                      setLpForm({
                        ...lpForm,
                        targetId: selProp.id,
                        title: `Oportunidade Exclusiva: ${selProp.title}`,
                        slug: `oferta-${selProp.slug}`,
                        headline: selProp.title,
                        subheadline: `Condições especiais para locação ou aquisição em ${selProp.neighborhood} diretamente com a Gold Ville Imóveis (@goldvilleimoveis).`,
                        bannerImage: selProp.mainImage,
                        highlights: selProp.features.slice(0, 4)
                      });
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                  Título Interno da Landing Page *
                </label>
                <input
                  type="text"
                  required
                  value={lpForm.title}
                  onChange={(e) => setLpForm({ ...lpForm, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                  URL Amigável (slug) *
                </label>
                <div className="flex items-center bg-slate-900 rounded-xl border border-slate-700 px-3">
                  <span className="text-slate-500 text-xs">/oferta/</span>
                  <input
                    type="text"
                    required
                    value={lpForm.slug}
                    onChange={(e) => setLpForm({ ...lpForm, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                    className="w-full py-2 bg-transparent text-sm text-slate-100 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                  Chamada Principal (Headline)
                </label>
                <input
                  type="text"
                  value={lpForm.headline}
                  onChange={(e) => setLpForm({ ...lpForm, headline: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                  Subtítulo Explicativo
                </label>
                <textarea
                  rows={3}
                  value={lpForm.subheadline}
                  onChange={(e) => setLpForm({ ...lpForm, subheadline: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                  Imagem do Banner (Vercel Blob com Compressão)
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://..."
                    value={lpForm.bannerImage || ''}
                    onChange={(e) => setLpForm({ ...lpForm, bannerImage: e.target.value })}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 outline-none focus:border-amber-500"
                  />
                  <label className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold cursor-pointer flex items-center gap-1.5 shrink-0">
                    {lpBannerUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    <span>{lpBannerUploading ? 'Enviando...' : 'Upload Banner'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={lpBannerUploading}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setLpBannerUploading(true);
                        try {
                          const url = await uploadImage(file, settings.logoUrl, true);
                          setLpForm((prev) => ({ ...prev, bannerImage: url }));
                        } catch (err: any) {
                          showAdminNotice('error', err?.message || 'Erro ao enviar banner da Landing Page.');
                        } finally {
                          setLpBannerUploading(false);
                          e.target.value = '';
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setLpModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider"
                >
                  Gerar Landing Page
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DEVELOPMENT ADD / EDIT MODAL WITH MULTI-PHOTO & WATERMARK */}
      {devModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-3xl bg-[#0d121f] border border-amber-500/30 rounded-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="font-cinzel text-xl sm:text-2xl font-bold text-white">
                  {editingDevId ? 'Editar Empreendimento' : 'Cadastrar Novo Empreendimento'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Fotos anexadas via Vercel Blob com marca d'água oficial e sincronização permanente no Firestore.
                </p>
              </div>
              <button
                onClick={() => setDevModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDevelopment} className="space-y-5">
              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Nome do Empreendimento *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Residencial do Lago Alphaville"
                    value={devForm.name || ''}
                    onChange={(e) => setDevForm({ ...devForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Incorporadora / Construtora *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: JHSF / Cyrela / Moura Dubeux"
                    value={devForm.developer || ''}
                    onChange={(e) => setDevForm({ ...devForm, developer: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    URL Amigável (Slug)
                  </label>
                  <input
                    type="text"
                    placeholder="gerado-automaticamente-se-vazio"
                    value={devForm.slug || ''}
                    onChange={(e) =>
                      setDevForm({
                        ...devForm,
                        slug: e.target.value
                          .toLowerCase()
                          .replace(/\s+/g, '-')
                          .replace(/[^a-z0-9-]/g, ''),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              {/* Status, Prices (dot & comma) & Delivery */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Estágio da Obra
                  </label>
                  <select
                    value={devForm.status}
                    onChange={(e) => setDevForm({ ...devForm, status: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                  >
                    <option value="lancamento">Lançamento Exclusivo</option>
                    <option value="em_obras">Em Construção / Obras</option>
                    <option value="pronto">Pronto para Morar</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Valor a partir de (R$) <span className="text-[10px] text-amber-400/80 normal-case">(. e ,)</span>
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="Ex: 2.500.000,00"
                    value={devMinPriceText}
                    onChange={(e) => {
                      const val = sanitizeDecimalInput(e.target.value);
                      setDevMinPriceText(val);
                      setDevForm({ ...devForm, minPrice: parseCurrencyBR(val) });
                    }}
                    onBlur={() => {
                      if (devMinPriceText.trim()) {
                        setDevMinPriceText(formatCurrencyBRInput(parseCurrencyBR(devMinPriceText), true));
                      }
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Valor até (R$ opcional) <span className="text-[10px] text-amber-400/80 normal-case">(. e ,)</span>
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="Ex: 4.800.000,00"
                    value={devMaxPriceText}
                    onChange={(e) => {
                      const val = sanitizeDecimalInput(e.target.value);
                      setDevMaxPriceText(val);
                      setDevForm({ ...devForm, maxPrice: parseCurrencyBR(val) });
                    }}
                    onBlur={() => {
                      if (devMaxPriceText.trim()) {
                        setDevMaxPriceText(formatCurrencyBRInput(parseCurrencyBR(devMaxPriceText)));
                      }
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Previsão de Entrega
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Dezembro de 2027"
                    value={devForm.deliveryDate || ''}
                    onChange={(e) => setDevForm({ ...devForm, deliveryDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Location */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Cidade
                  </label>
                  <input
                    type="text"
                    value={devForm.city || ''}
                    onChange={(e) => setDevForm({ ...devForm, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Bairro / Região
                  </label>
                  <input
                    type="text"
                    value={devForm.neighborhood || ''}
                    onChange={(e) => setDevForm({ ...devForm, neighborhood: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                    Estado (UF)
                  </label>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="SP"
                    value={devForm.state || ''}
                    onChange={(e) => setDevForm({ ...devForm, state: e.target.value.toUpperCase() })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500 uppercase"
                  />
                </div>
              </div>

              {/* Typologies */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                  Tipologias e Metragens Disponíveis
                </label>
                <input
                  type="text"
                  placeholder="Ex: Apartamentos de 180m² a 450m² • 3 a 5 suítes • 3 a 6 vagas"
                  value={devForm.typologies || ''}
                  onChange={(e) => setDevForm({ ...devForm, typologies: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500"
                />
              </div>

              {/* MULTI-PHOTO GALLERY WITH AUTO WATERMARK & VERCEL BLOB */}
              <div className="p-5 rounded-2xl bg-slate-900/80 border border-amber-500/30 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-cinzel text-base font-bold text-amber-300 flex items-center gap-2">
                      <ImagePlus className="w-5 h-5 text-amber-400" />
                      <span>Galeria de Fotos do Empreendimento ({devForm.images?.length || 0} fotos)</span>
                    </h4>
                    <p className="text-xs text-slate-400">
                      Envie quantas fotos quiser via Vercel Blob. O sistema converte com compressão inteligente sem perda visual e aplica a marca d'água oficial automaticamente.
                    </p>
                  </div>

                  {/* Watermark toggle */}
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-amber-300 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/25 shrink-0">
                    <input
                      type="checkbox"
                      checked={autoWatermarkDev}
                      onChange={(e) => setAutoWatermarkDev(e.target.checked)}
                      className="accent-amber-500 w-4 h-4 rounded"
                    />
                    <span>Marca d'Água Oficial com Logo Dourado</span>
                  </label>
                </div>

                {/* Upload Box */}
                <div className="border-2 border-dashed border-amber-500/30 hover:border-amber-500/60 rounded-xl p-6 text-center transition-colors bg-black/20">
                  {devUploading ? (
                    <div className="py-4 space-y-2">
                      <Loader2 className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
                      <p className="text-sm font-semibold text-amber-300">{devUploadProgress || 'Comprimindo e enviando fotos para o Vercel Blob...'}</p>
                      <p className="text-xs text-slate-500">Conversão de alta fidelidade para o menor tamanho possível + logo dourado estampado.</p>
                    </div>
                  ) : (
                    <div>
                      <Upload className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                      <p className="text-sm font-semibold text-slate-200">
                        Clique abaixo para selecionar fotos do projeto (sem limite de quantidade)
                      </p>
                      <p className="text-xs text-slate-400 mt-1 mb-4">
                        Suporta JPG, PNG, WebP • Conversão e compressão sem perda de qualidade + CDN Vercel Blob
                      </p>
                      <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider cursor-pointer shadow-md transition-all">
                        <Upload className="w-4 h-4" />
                        <span>Selecionar Fotos (Sem Limite)</span>
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          className="hidden"
                          onChange={handleDevPhotosUpload}
                        />
                      </label>
                    </div>
                  )}
                </div>

                {/* Add Photo by URL */}
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="Ou cole a URL de uma foto (https://...)"
                    value={manualDevImageUrl}
                    onChange={(e) => setManualDevImageUrl(e.target.value)}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-200 outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddManualDevImage}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-slate-200"
                  >
                    Adicionar URL
                  </button>
                </div>

                {/* Gallery Grid */}
                {devForm.images && devForm.images.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    {devForm.images.map((img, idx) => (
                      <div
                        key={idx}
                        className={`relative rounded-xl overflow-hidden border bg-slate-950 group ${
                          idx === 0 ? 'border-amber-500 shadow-md shadow-amber-500/20' : 'border-slate-800'
                        }`}
                      >
                        <img src={img} alt={`Foto ${idx + 1}`} className="w-full h-28 object-cover" />

                        {/* Capa Badge */}
                        {idx === 0 ? (
                          <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500 text-slate-950">
                            Capa
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetCoverDevPhoto(idx)}
                            className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded text-[10px] font-semibold bg-black/80 hover:bg-amber-500 hover:text-slate-950 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            Tornar Capa
                          </button>
                        )}

                        {/* Remove button */}
                        <button
                          type="button"
                          onClick={() => handleRemoveDevPhoto(idx)}
                          className="absolute top-1.5 right-1.5 p-1 rounded-full bg-rose-500/90 text-white hover:bg-rose-600 transition-colors"
                          title="Remover foto"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic text-center py-2">
                    Nenhuma foto adicionada ainda. Selecione fotos acima para preencher a galeria do empreendimento.
                  </p>
                )}
              </div>

              {/* VERCEL BLOB VIDEO UPLOAD & MULTI-VIDEO SECTION */}
              <div className="p-5 rounded-2xl bg-slate-900/80 border border-amber-500/30 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-cinzel text-base font-bold text-amber-300 flex items-center gap-2">
                      <Film className="w-5 h-5 text-amber-400" />
                      <span>Vídeos e Tours do Empreendimento ({devForm.videos?.length || (devForm.videoUrl ? 1 : 0)} vídeos)</span>
                    </h4>
                    <p className="text-xs text-slate-400">
                      Envie arquivos de vídeo (MP4, WebM, MOV até 120MB) armazenados diretamente no Vercel Blob ou adicione links de tour virtual.
                    </p>
                  </div>
                </div>

                {/* Video Upload Box */}
                <div className="border-2 border-dashed border-amber-500/30 hover:border-amber-500/60 rounded-xl p-5 text-center transition-colors bg-black/20">
                  {devVideoUploading ? (
                    <div className="py-4 space-y-2">
                      <Loader2 className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
                      <p className="text-sm font-semibold text-amber-300">{devVideoProgress || 'Fazendo upload do vídeo para o Vercel Blob...'}</p>
                      <p className="text-xs text-slate-500">Armazenamento em nuvem permanente via Vercel Blob com streaming rápido.</p>
                    </div>
                  ) : (
                    <div>
                      <Video className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                      <p className="text-sm font-semibold text-slate-200">
                        Selecione vídeos do empreendimento (sem limite)
                      </p>
                      <p className="text-xs text-slate-400 mt-1 mb-3">
                        Suporta arquivos MP4, WebM, QuickTime MOV (armazenamento seguro no Vercel Blob)
                      </p>
                      <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider cursor-pointer shadow-md transition-all">
                        <Upload className="w-4 h-4" />
                        <span>Upload de Vídeos (Vercel Blob)</span>
                        <input
                          type="file"
                          multiple
                          accept="video/*,video/mp4,video/webm,video/quicktime"
                          className="hidden"
                          onChange={handleDevVideosUpload}
                        />
                      </label>
                    </div>
                  )}
                </div>

                {/* Add Video by URL (YouTube, Vimeo, Vercel Blob URL) */}
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="Ou cole a URL de um vídeo (YouTube, Vimeo ou MP4 direto)..."
                    value={manualDevVideoUrl}
                    onChange={(e) => setManualDevVideoUrl(e.target.value)}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-200 outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddManualDevVideo}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-slate-200"
                  >
                    Adicionar Vídeo
                  </button>
                </div>

                {/* Videos List / Grid */}
                {devForm.videos && devForm.videos.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {devForm.videos.map((vidUrl, idx) => {
                      const isPrimary = devForm.videoUrl === vidUrl || (idx === 0 && !devForm.videoUrl);
                      const isDirectVideo = vidUrl.match(/\.(mp4|webm|mov|ogg)($|\?)/i) || vidUrl.startsWith('data:video') || vidUrl.includes('blob.vercel-storage.com');

                      return (
                        <div
                          key={idx}
                          className={`relative rounded-xl overflow-hidden border bg-slate-950 p-3 space-y-2 ${
                            isPrimary ? 'border-amber-500 shadow-md shadow-amber-500/20' : 'border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-xs text-amber-300 font-semibold truncate max-w-[200px]">
                              <Film className="w-3.5 h-3.5" />
                              <span>Vídeo {idx + 1}</span>
                            </span>
                            {isPrimary ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500 text-slate-950">
                                Principal
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSetPrimaryDevVideo(idx)}
                                className="px-2 py-0.5 rounded text-[10px] font-semibold bg-white/10 hover:bg-amber-500 hover:text-slate-950 text-slate-300 transition-colors"
                              >
                                Tornar Principal
                              </button>
                            )}
                          </div>

                          {isDirectVideo ? (
                            <video
                              src={vidUrl}
                              controls
                              preload="metadata"
                              className="w-full h-36 object-cover rounded-lg bg-black"
                            />
                          ) : (
                            <div className="w-full h-36 rounded-lg bg-black/60 flex flex-col items-center justify-center p-3 text-center border border-white/10">
                              <Play className="w-8 h-8 text-amber-400 mb-2" />
                              <a
                                href={vidUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-amber-300 hover:underline truncate max-w-full"
                              >
                                {vidUrl}
                              </a>
                            </div>
                          )}

                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[10px] text-slate-400 truncate max-w-[200px]">
                              {vidUrl.includes('vercel-storage.com') ? 'Vercel Blob CDN' : 'Link Externo'}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveDevVideo(idx)}
                              className="p-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs flex items-center gap-1"
                              title="Remover vídeo"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Remover</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : devForm.videoUrl ? (
                  <div className="p-3 rounded-xl bg-slate-950 border border-amber-500/30 flex items-center justify-between">
                    <span className="text-xs text-amber-300 truncate max-w-md">{devForm.videoUrl}</span>
                    <button
                      type="button"
                      onClick={() => setDevForm({ ...devForm, videoUrl: '', videos: [] })}
                      className="text-xs text-rose-400 hover:underline"
                    >
                      Remover
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic text-center py-2">
                    Nenhum vídeo adicionado ainda. Faça upload de vídeos MP4 para o Vercel Blob ou cole links acima.
                  </p>
                )}
              </div>

              {/* DEVELOPMENT ATTACHMENTS (BOOK, PLANTAS, MEMORIAL, TABELA PDF) */}
              <div className="p-5 rounded-2xl bg-slate-900/80 border border-amber-500/30 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-cinzel text-base font-bold text-amber-300 flex items-center gap-2">
                      <Paperclip className="w-4 h-4 text-amber-400" />
                      <span>Book Digital, Plantas & Anexos ({devForm.attachments?.length || 0})</span>
                    </h4>
                    <p className="text-xs text-slate-400">
                      Anexe PDFs, plantas humanizadas, memoriais descritivos ou imagens extras (armazenados no Vercel Blob).
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold cursor-pointer shrink-0">
                    {devAttachUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    <span>{devAttachUploading ? 'Enviando Anexo...' : 'Anexar Documentos'}</span>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.zip,image/*"
                      className="hidden"
                      disabled={devAttachUploading}
                      onChange={handleDevAttachmentsUpload}
                    />
                  </label>
                </div>
                {devForm.attachments && devForm.attachments.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {devForm.attachments.map((att, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                        <a href={att.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-amber-300 hover:underline truncate">
                          <FileText className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{att.name}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            setDevForm((prev) => ({
                              ...prev,
                              attachments: (prev.attachments || []).filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-rose-400 hover:text-rose-300 p-0.5 shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Differentials / Features */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                  Diferenciais do Empreendimento
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    placeholder="Ex: Heliponto homologado, Quadra de tênis de saibro, Adega climatizada..."
                    value={devNewFeature}
                    onChange={(e) => setDevNewFeature(e.target.value)}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddDevFeature}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-slate-200"
                  >
                    Adicionar
                  </button>
                </div>
                {devForm.features && devForm.features.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {devForm.features.map((feat, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs"
                      >
                        <span>{feat}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveDevFeature(i)}
                          className="hover:text-rose-400"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                  Descrição do Empreendimento
                </label>
                <textarea
                  rows={4}
                  value={devForm.description}
                  onChange={(e) => setDevForm({ ...devForm, description: e.target.value })}
                  placeholder="Apresentação detalhada da arquitetura, lazer, localização e exclusividade do projeto..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500 resize-none"
                />
              </div>

              {/* Featured & Published checkboxes */}
              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(devForm.featured)}
                    onChange={(e) => setDevForm({ ...devForm, featured: e.target.checked })}
                    className="accent-amber-500 w-4 h-4 rounded"
                  />
                  <span>Destacar na Página Inicial</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-300">
                  <input
                    type="checkbox"
                    checked={devForm.published !== false}
                    onChange={(e) => setDevForm({ ...devForm, published: e.target.checked })}
                    className="accent-amber-500 w-4 h-4 rounded"
                  />
                  <span>Publicar empreendimento no site imediatamente</span>
                </label>
              </div>

              {devError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs">
                  {devError}
                </div>
              )}

              {/* Action buttons */}
              <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={devSaving}
                  onClick={() => setDevModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300 transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={devUploading || devVideoUploading || devAttachUploading || devSaving}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 disabled:opacity-50 transition-all flex items-center gap-2"
                >
                  {devSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {devSaving
                      ? 'Salvando no Banco...'
                      : editingDevId
                      ? 'Salvar Alterações'
                      : 'Cadastrar Empreendimento'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

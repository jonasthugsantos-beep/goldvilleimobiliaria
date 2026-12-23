import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  getDocs,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  Property,
  Development,
  LandingPage,
  Lead,
  SiteSettings
} from '../types';
import {
  initialSiteSettings,
  initialProperties,
  initialDevelopments,
  initialLandingPages,
  GOLDVILLE_ASSETS
} from '../lib/seedData';

interface SettingsContextType {
  settings: SiteSettings;
  properties: Property[];
  developments: Development[];
  landingPages: LandingPage[];
  leads: Lead[];
  loading: boolean;
  updateSettings: (newSettings: Partial<SiteSettings>) => Promise<void>;
  addProperty: (property: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateProperty: (id: string, property: Partial<Property>) => Promise<void>;
  deleteProperty: (id: string) => Promise<void>;
  duplicateProperty: (id: string) => Promise<string>;
  addDevelopment: (dev: Omit<Development, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateDevelopment: (id: string, dev: Partial<Development>) => Promise<void>;
  deleteDevelopment: (id: string) => Promise<void>;
  addLandingPage: (lp: Omit<LandingPage, 'id' | 'createdAt' | 'updatedAt' | 'viewsCount' | 'leadsCount'>) => Promise<string>;
  updateLandingPage: (id: string, lp: Partial<LandingPage>) => Promise<void>;
  deleteLandingPage: (id: string) => Promise<void>;
  submitLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  updateLeadStatus: (id: string, status: Lead['status'], notes?: string) => Promise<void>;
}

const STORAGE_KEYS = {
  SETTINGS: 'goldville_site_settings_v1',
  PROPERTIES: 'goldville_properties_v1',
  DEVELOPMENTS: 'goldville_developments_v1',
  LANDING_PAGES: 'goldville_landing_pages_v1',
  LEADS: 'goldville_leads_v1',
};

/**
 * Recursively removes undefined values and normalizes invalid numbers (NaN/Infinity)
 * so Firestore setDoc/updateDoc never fails with "Unsupported field value: undefined".
 */
function sanitizeForFirestore<T>(input: T): T {
  if (input === null || input === undefined) {
    return null as unknown as T;
  }
  if (typeof input === 'number') {
    return (Number.isFinite(input) ? input : 0) as unknown as T;
  }
  if (Array.isArray(input)) {
    return input
      .filter((item) => item !== undefined)
      .map((item) => sanitizeForFirestore(item)) as unknown as T;
  }
  if (typeof input === 'object') {
    const out: Record<string, any> = {};
    for (const [key, value] of Object.entries(input as Record<string, any>)) {
      if (value === undefined) continue;
      if (typeof value === 'number') {
        out[key] = Number.isFinite(value) ? value : 0;
      } else if (Array.isArray(value)) {
        out[key] = value
          .filter((item) => item !== undefined)
          .map((item) => sanitizeForFirestore(item));
      } else if (value !== null && typeof value === 'object') {
        out[key] = sanitizeForFirestore(value);
      } else {
        out[key] = value;
      }
    }
    return out as T;
  }
  return input;
}

function generateSafeSlug(raw: string, fallbackPrefix: string): string {
  const normalized = (raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
  return normalized || `${fallbackPrefix}-${Math.random().toString(36).substring(2, 7)}`;
}

function sortByNewest<T extends { createdAt?: string; updatedAt?: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const dateA = new Date(a.createdAt || a.updatedAt || 0).getTime();
    const dateB = new Date(b.createdAt || b.updatedAt || 0).getTime();
    return dateB - dateA;
  });
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(fallback) ? Array.isArray(parsed) : parsed && typeof parsed === 'object') {
        return parsed;
      }
    }
  } catch {
    // ignore parsing errors
  }
  return fallback;
}

function writeStorage<T>(key: string, data: T) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore quota exceptions
  }
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(() => readStorage(STORAGE_KEYS.SETTINGS, initialSiteSettings));
  const [properties, setProperties] = useState<Property[]>(() => readStorage(STORAGE_KEYS.PROPERTIES, initialProperties));
  const [developments, setDevelopments] = useState<Development[]>(() => readStorage(STORAGE_KEYS.DEVELOPMENTS, initialDevelopments));
  const [landingPages, setLandingPages] = useState<LandingPage[]>(() => readStorage(STORAGE_KEYS.LANDING_PAGES, initialLandingPages));
  const [leads, setLeads] = useState<Lead[]>(() => readStorage(STORAGE_KEYS.LEADS, []));
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let unsubscribeSettings: () => void = () => {};
    let unsubscribeProperties: () => void = () => {};
    let unsubscribeDevelopments: () => void = () => {};
    let unsubscribeLandingPages: () => void = () => {};
    let unsubscribeLeads: () => void = () => {};
    let isMounted = true;

    const isLegacySavioSettings = (raw: Partial<SiteSettings>): boolean => {
      const joined = [
        raw.commercialName,
        raw.brokerName,
        raw.email,
        raw.instagramUrl,
        raw.heroSubtitle,
        raw.bio,
        raw.logoUrl,
        raw.avatarUrl,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return (
        joined.includes('sávio') ||
        joined.includes('savio') ||
        joined.includes('imoveiscomsavio') ||
        raw.whatsapp === '5511999999999' ||
        Boolean(raw.creci && raw.creci.includes('pendente'))
      );
    };

    const cleanSettingsDoc = (raw: SiteSettings): { data: SiteSettings; migrated: boolean } => {
      if (isLegacySavioSettings(raw)) {
        const migratedData: SiteSettings = {
          ...initialSiteSettings,
          catalogInitialized: Boolean(raw.catalogInitialized),
          updatedAt: new Date().toISOString(),
        };
        return { data: migratedData, migrated: true };
      }
      const isOldLogo = !raw.logoUrl || raw.logoUrl.includes('3xMpQdvV') || raw.logoUrl.includes('skyline') || raw.logoUrl.includes('RhPjD53T') || raw.logoUrl.includes('goldville_logo_1798036424667');
      const resolvedLogo = isOldLogo ? GOLDVILLE_ASSETS.logo : raw.logoUrl;
      const isOldAvatar =
        !raw.avatarUrl ||
        raw.avatarUrl.includes('unsplash') ||
        raw.avatarUrl.includes('Whats-App-Image') ||
        raw.avatarUrl.includes('V6v7JDFN') ||
        raw.avatarUrl.includes('broker_edson');
      return {
        data: {
          ...initialSiteSettings,
          ...raw,
          logoUrl: resolvedLogo,
          avatarUrl: isOldAvatar ? resolvedLogo : raw.avatarUrl,
        },
        migrated: false,
      };
    };

    const initializeData = async () => {
      try {
        let catalogInitialized = false;

        // 1. Settings & Catalog Initialization State
        const settingsRef = doc(db, 'settings', 'global');
        try {
          const settingsSnap = await getDoc(settingsRef);

          if (!settingsSnap.exists()) {
            const initialWithFlag = sanitizeForFirestore({ ...initialSiteSettings, catalogInitialized: false });
            await setDoc(settingsRef, initialWithFlag);
            if (isMounted) {
              setSettings(initialWithFlag);
              writeStorage(STORAGE_KEYS.SETTINGS, initialWithFlag);
            }
          } else {
            const raw = settingsSnap.data() as SiteSettings;
            catalogInitialized = Boolean(raw.catalogInitialized);
            const { data: cleaned, migrated } = cleanSettingsDoc(raw);
            if (migrated) {
              // Persist one-time brand migration without touching user properties/developments
              await setDoc(settingsRef, sanitizeForFirestore(cleaned), { merge: true });
            }
            if (isMounted) {
              setSettings(cleaned);
              writeStorage(STORAGE_KEYS.SETTINGS, cleaned);
            }
          }

          unsubscribeSettings = onSnapshot(settingsRef, (docSnap) => {
            if (docSnap.exists() && isMounted) {
              const { data: cleaned } = cleanSettingsDoc(docSnap.data() as SiteSettings);
              setSettings(cleaned);
              writeStorage(STORAGE_KEYS.SETTINGS, cleaned);
            }
          }, (err) => {
            console.warn('Settings listener notice:', err?.message || err);
          });
        } catch (settingsErr) {
          console.warn('Settings initialization fallback:', settingsErr);
        }

        // 2. Properties (Seed only if Firestore has 0 docs AND catalogInitialized is not yet true)
        try {
          const propCol = collection(db, 'properties');
          const propSnap = await getDocs(propCol);

          if (propSnap.empty && !catalogInitialized) {
            for (const p of initialProperties) {
              await setDoc(doc(db, 'properties', p.id), sanitizeForFirestore(p));
            }
            const sorted = sortByNewest(initialProperties);
            if (isMounted) {
              setProperties(sorted);
              writeStorage(STORAGE_KEYS.PROPERTIES, sorted);
            }
          } else if (!propSnap.empty) {
            const list: Property[] = [];
            propSnap.forEach(d => list.push({ id: d.id, ...d.data() } as Property));
            const sorted = sortByNewest(list);
            if (isMounted) {
              setProperties(sorted);
              writeStorage(STORAGE_KEYS.PROPERTIES, sorted);
            }
          }

          unsubscribeProperties = onSnapshot(propCol, (snap) => {
            if (!isMounted) return;
            const list: Property[] = [];
            snap.forEach(d => list.push({ id: d.id, ...d.data() } as Property));
            const sorted = sortByNewest(list);
            setProperties(sorted);
            writeStorage(STORAGE_KEYS.PROPERTIES, sorted);
          }, (err) => {
            console.warn('Properties listener notice:', err?.message || err);
          });
        } catch (propErr) {
          console.warn('Properties initialization fallback:', propErr);
        }

        // 3. Developments
        try {
          const devCol = collection(db, 'developments');
          const devSnap = await getDocs(devCol);

          if (devSnap.empty && !catalogInitialized) {
            for (const d of initialDevelopments) {
              await setDoc(doc(db, 'developments', d.id), sanitizeForFirestore(d));
            }
            const sorted = sortByNewest(initialDevelopments);
            if (isMounted) {
              setDevelopments(sorted);
              writeStorage(STORAGE_KEYS.DEVELOPMENTS, sorted);
            }
          } else if (!devSnap.empty) {
            const list: Development[] = [];
            devSnap.forEach(d => list.push({ id: d.id, ...d.data() } as Development));
            const sorted = sortByNewest(list);
            if (isMounted) {
              setDevelopments(sorted);
              writeStorage(STORAGE_KEYS.DEVELOPMENTS, sorted);
            }
          }

          unsubscribeDevelopments = onSnapshot(devCol, (snap) => {
            if (!isMounted) return;
            const list: Development[] = [];
            snap.forEach(d => list.push({ id: d.id, ...d.data() } as Development));
            const sorted = sortByNewest(list);
            setDevelopments(sorted);
            writeStorage(STORAGE_KEYS.DEVELOPMENTS, sorted);
          }, (err) => {
            console.warn('Developments listener notice:', err?.message || err);
          });
        } catch (devErr) {
          console.warn('Developments initialization fallback:', devErr);
        }

        // 4. Landing Pages
        try {
          const lpCol = collection(db, 'landingPages');
          const lpSnap = await getDocs(lpCol);
          if (lpSnap.empty && !catalogInitialized) {
            for (const lp of initialLandingPages) {
              await setDoc(doc(db, 'landingPages', lp.id), sanitizeForFirestore(lp));
            }
            const sorted = sortByNewest(initialLandingPages);
            if (isMounted) {
              setLandingPages(sorted);
              writeStorage(STORAGE_KEYS.LANDING_PAGES, sorted);
            }
          } else if (!lpSnap.empty) {
            const list: LandingPage[] = [];
            lpSnap.forEach(d => list.push({ id: d.id, ...d.data() } as LandingPage));
            const sorted = sortByNewest(list);
            if (isMounted) {
              setLandingPages(sorted);
              writeStorage(STORAGE_KEYS.LANDING_PAGES, sorted);
            }
          }

          unsubscribeLandingPages = onSnapshot(lpCol, (snap) => {
            if (!isMounted) return;
            const list: LandingPage[] = [];
            snap.forEach(d => list.push({ id: d.id, ...d.data() } as LandingPage));
            const sorted = sortByNewest(list);
            setLandingPages(sorted);
            writeStorage(STORAGE_KEYS.LANDING_PAGES, sorted);
          }, (err) => {
            console.warn('Landing pages listener notice:', err?.message || err);
          });
        } catch (lpErr) {
          console.warn('Landing pages initialization fallback:', lpErr);
        }

        // Mark catalogInitialized = true once initial seeding has run cleanly
        if (!catalogInitialized) {
          setDoc(settingsRef, { catalogInitialized: true }, { merge: true }).catch(() => {});
        }

        // 5. Leads CRM
        try {
          const leadsCol = collection(db, 'leads');
          unsubscribeLeads = onSnapshot(leadsCol, (snap) => {
            if (!isMounted) return;
            const list: Lead[] = [];
            snap.forEach(d => list.push({ id: d.id, ...d.data() } as Lead));
            list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setLeads(list);
            writeStorage(STORAGE_KEYS.LEADS, list);
          }, (err) => {
            console.warn('Leads listener notice:', err?.message || err);
          });
        } catch (leadErr) {
          console.warn('Leads listener initialization error:', leadErr);
        }
      } catch (error) {
        console.warn('General Firestore initialization notice:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initializeData();

    return () => {
      isMounted = false;
      unsubscribeSettings();
      unsubscribeProperties();
      unsubscribeDevelopments();
      unsubscribeLandingPages();
      unsubscribeLeads();
    };
  }, []);

  const updateSettings = async (newSettings: Partial<SiteSettings>) => {
    const merged = sanitizeForFirestore<SiteSettings>({
      ...settings,
      ...newSettings,
      id: 'global',
      catalogInitialized: true,
      updatedAt: new Date().toISOString(),
    });
    try {
      await setDoc(doc(db, 'settings', 'global'), merged, { merge: true });
      setSettings(merged);
      writeStorage(STORAGE_KEYS.SETTINGS, merged);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/global');
    }
  };

  const addProperty = async (propertyData: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>) => {
    const id = 'prop-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);
    const now = new Date().toISOString();
    const safeTitle = (propertyData.title || 'Imóvel Exclusivo').trim();
    const safeSlug = generateSafeSlug(propertyData.slug || safeTitle, id);
    const galleryClean = Array.from(
      new Set([propertyData.mainImage, ...(propertyData.gallery || [])].filter((u): u is string => Boolean(u && u.trim())))
    );
    const safeMainImage = propertyData.mainImage?.trim() || galleryClean[0] || GOLDVILLE_ASSETS.logisticsComplex;

    const newProperty: Property = sanitizeForFirestore({
      ...propertyData,
      id,
      title: safeTitle,
      slug: safeSlug,
      code: (propertyData.code || `GV-${Math.floor(100 + Math.random() * 900)}`).trim(),
      price: Number(propertyData.price) || 0,
      condoFee: Number(propertyData.condoFee) || 0,
      iptu: Number(propertyData.iptu) || 0,
      area: Number(propertyData.area) || 0,
      builtArea: Number(propertyData.builtArea) || 0,
      bedrooms: Number(propertyData.bedrooms) || 0,
      suites: Number(propertyData.suites) || 0,
      bathrooms: Number(propertyData.bathrooms) || 0,
      parkingSpots: Number(propertyData.parkingSpots) || 0,
      negotiationType: propertyData.negotiationType || 'venda',
      propertyType: propertyData.propertyType || 'galpao',
      neighborhood: (propertyData.neighborhood || 'Alphaville').trim(),
      city: (propertyData.city || 'Barueri').trim(),
      state: (propertyData.state || 'SP').trim(),
      address: (propertyData.address || '').trim(),
      description: propertyData.description || '',
      features: Array.isArray(propertyData.features) ? propertyData.features : [],
      featured: Boolean(propertyData.featured),
      published: propertyData.published !== undefined ? Boolean(propertyData.published) : true,
      mainImage: safeMainImage,
      gallery: galleryClean.length > 0 ? galleryClean : [safeMainImage],
      videoUrl: propertyData.videoUrl || '',
      attachments: Array.isArray(propertyData.attachments) ? propertyData.attachments : [],
      createdAt: now,
      updatedAt: now,
    });

    try {
      await setDoc(doc(db, 'properties', id), newProperty);
      // Ensure catalogInitialized stays true so seed data won't overwrite
      setDoc(doc(db, 'settings', 'global'), { catalogInitialized: true }, { merge: true }).catch(() => {});
      setProperties(prev => {
        const filtered = prev.filter(p => p.id !== id);
        const list = sortByNewest([newProperty, ...filtered]);
        writeStorage(STORAGE_KEYS.PROPERTIES, list);
        return list;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `properties/${id}`);
    }
    return id;
  };

  const updateProperty = async (id: string, updates: Partial<Property>) => {
    const existingProp = properties.find(p => p.id === id);
    const mergedPayload = sanitizeForFirestore({
      ...(existingProp || {}),
      ...updates,
      id,
      slug: updates.slug ? generateSafeSlug(updates.slug, id) : existingProp?.slug || id,
      updatedAt: new Date().toISOString(),
    });

    try {
      await setDoc(doc(db, 'properties', id), mergedPayload, { merge: true });
      setProperties(prev => {
        const exists = prev.some(p => p.id === id);
        const list = exists
          ? prev.map(p => (p.id === id ? ({ ...p, ...mergedPayload } as Property) : p))
          : [mergedPayload as Property, ...prev];
        const sorted = sortByNewest(list);
        writeStorage(STORAGE_KEYS.PROPERTIES, sorted);
        return sorted;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `properties/${id}`);
    }
  };

  const deleteProperty = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'properties', id));
      setDoc(doc(db, 'settings', 'global'), { catalogInitialized: true }, { merge: true }).catch(() => {});
      setProperties(prev => {
        const list = prev.filter(p => p.id !== id);
        writeStorage(STORAGE_KEYS.PROPERTIES, list);
        return list;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `properties/${id}`);
    }
  };

  const duplicateProperty = async (id: string) => {
    const existing = properties.find(p => p.id === id);
    if (!existing) throw new Error('Imóvel não encontrado para duplicação.');
    const newId = 'prop-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);
    const now = new Date().toISOString();
    const duplicated: Property = sanitizeForFirestore({
      ...existing,
      id: newId,
      code: existing.code + '-COPIA',
      title: existing.title + ' (Cópia)',
      slug: generateSafeSlug(existing.slug + '-copia-' + Math.random().toString(36).substring(2, 5), newId),
      createdAt: now,
      updatedAt: now,
      published: false,
    });
    try {
      await setDoc(doc(db, 'properties', newId), duplicated);
      setProperties(prev => {
        const list = sortByNewest([duplicated, ...prev.filter(p => p.id !== newId)]);
        writeStorage(STORAGE_KEYS.PROPERTIES, list);
        return list;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `properties/${newId}`);
    }
    return newId;
  };

  const addDevelopment = async (devData: Omit<Development, 'id' | 'createdAt' | 'updatedAt'>) => {
    const id = 'dev-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);
    const now = new Date().toISOString();
    const safeName = (devData.name || 'Empreendimento Exclusivo').trim();
    const safeSlug = generateSafeSlug(devData.slug || safeName, id);

    const newDev: Development = sanitizeForFirestore({
      ...devData,
      id,
      name: safeName,
      slug: safeSlug,
      developer: (devData.developer || 'Incorporadora Parceira').trim(),
      neighborhood: (devData.neighborhood || 'Tamboré').trim(),
      city: (devData.city || 'Barueri').trim(),
      state: (devData.state || 'SP').trim(),
      description: devData.description || '',
      minPrice: Number(devData.minPrice) || 0,
      maxPrice: Number(devData.maxPrice) || 0,
      typologies: devData.typologies || '',
      deliveryDate: devData.deliveryDate || '',
      features: Array.isArray(devData.features) ? devData.features : [],
      images: Array.isArray(devData.images) && devData.images.length > 0
        ? devData.images
        : [GOLDVILLE_ASSETS.logisticsComplex],
      videos: Array.isArray(devData.videos) ? devData.videos : (devData.videoUrl ? [devData.videoUrl] : []),
      videoUrl: devData.videoUrl || (devData.videos && devData.videos[0]) || '',
      attachments: Array.isArray(devData.attachments) ? devData.attachments : [],
      status: devData.status || 'lancamento',
      featured: Boolean(devData.featured),
      published: devData.published !== undefined ? Boolean(devData.published) : true,
      createdAt: now,
      updatedAt: now,
    });

    try {
      await setDoc(doc(db, 'developments', id), newDev);
      setDoc(doc(db, 'settings', 'global'), { catalogInitialized: true }, { merge: true }).catch(() => {});
      setDevelopments(prev => {
        const list = sortByNewest([newDev, ...prev.filter(d => d.id !== id)]);
        writeStorage(STORAGE_KEYS.DEVELOPMENTS, list);
        return list;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `developments/${id}`);
    }
    return id;
  };

  const updateDevelopment = async (id: string, updates: Partial<Development>) => {
    const existingDev = developments.find(d => d.id === id);
    const mergedPayload = sanitizeForFirestore({
      ...(existingDev || {}),
      ...updates,
      id,
      slug: updates.slug ? generateSafeSlug(updates.slug, id) : existingDev?.slug || id,
      updatedAt: new Date().toISOString(),
    });

    try {
      await setDoc(doc(db, 'developments', id), mergedPayload, { merge: true });
      setDevelopments(prev => {
        const exists = prev.some(d => d.id === id);
        const list = exists
          ? prev.map(d => (d.id === id ? ({ ...d, ...mergedPayload } as Development) : d))
          : [mergedPayload as Development, ...prev];
        const sorted = sortByNewest(list);
        writeStorage(STORAGE_KEYS.DEVELOPMENTS, sorted);
        return sorted;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `developments/${id}`);
    }
  };

  const deleteDevelopment = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'developments', id));
      setDoc(doc(db, 'settings', 'global'), { catalogInitialized: true }, { merge: true }).catch(() => {});
      setDevelopments(prev => {
        const list = prev.filter(d => d.id !== id);
        writeStorage(STORAGE_KEYS.DEVELOPMENTS, list);
        return list;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `developments/${id}`);
    }
  };

  const addLandingPage = async (lpData: Omit<LandingPage, 'id' | 'createdAt' | 'updatedAt' | 'viewsCount' | 'leadsCount'>) => {
    const id = 'lp-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);
    const now = new Date().toISOString();
    const newLp: LandingPage = sanitizeForFirestore({
      ...lpData,
      id,
      title: (lpData.title || 'Campanha Exclusiva').trim(),
      slug: generateSafeSlug(lpData.slug || lpData.title || id, id),
      headline: lpData.headline || lpData.title || '',
      subheadline: lpData.subheadline || '',
      targetType: lpData.targetType || 'property',
      bannerImage: lpData.bannerImage || GOLDVILLE_ASSETS.logisticsComplex,
      gallery: Array.isArray(lpData.gallery) ? lpData.gallery : [],
      highlights: Array.isArray(lpData.highlights) ? lpData.highlights : [],
      published: lpData.published !== undefined ? Boolean(lpData.published) : true,
      viewsCount: 0,
      leadsCount: 0,
      createdAt: now,
      updatedAt: now,
    });
    try {
      await setDoc(doc(db, 'landingPages', id), newLp);
      setLandingPages(prev => {
        const list = sortByNewest([newLp, ...prev.filter(l => l.id !== id)]);
        writeStorage(STORAGE_KEYS.LANDING_PAGES, list);
        return list;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `landingPages/${id}`);
    }
    return id;
  };

  const updateLandingPage = async (id: string, updates: Partial<LandingPage>) => {
    const existingLp = landingPages.find(l => l.id === id);
    const mergedPayload = sanitizeForFirestore({
      ...(existingLp || {}),
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    });
    try {
      await setDoc(doc(db, 'landingPages', id), mergedPayload, { merge: true });
      setLandingPages(prev => {
        const list = prev.map(l => (l.id === id ? ({ ...l, ...mergedPayload } as LandingPage) : l));
        writeStorage(STORAGE_KEYS.LANDING_PAGES, list);
        return list;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `landingPages/${id}`);
    }
  };

  const deleteLandingPage = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'landingPages', id));
      setLandingPages(prev => {
        const list = prev.filter(l => l.id !== id);
        writeStorage(STORAGE_KEYS.LANDING_PAGES, list);
        return list;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `landingPages/${id}`);
    }
  };

  const submitLead = async (leadData: Omit<Lead, 'id' | 'createdAt' | 'status'>) => {
    const id = 'lead-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);
    const now = new Date().toISOString();
    const newLead: Lead = sanitizeForFirestore({
      ...leadData,
      id,
      status: 'novo',
      createdAt: now,
    });
    try {
      await setDoc(doc(db, 'leads', id), newLead);
      setLeads(prev => {
        const list = [newLead, ...prev.filter(l => l.id !== id)];
        writeStorage(STORAGE_KEYS.LEADS, list);
        return list;
      });

      if (leadData.pageUrl && leadData.pageUrl.includes('/oferta/')) {
        const slug = leadData.pageUrl.split('/oferta/')[1]?.split('?')[0];
        const matchedLp = landingPages.find(l => l.slug === slug);
        if (matchedLp) {
          await setDoc(doc(db, 'landingPages', matchedLp.id), {
            leadsCount: (matchedLp.leadsCount || 0) + 1
          }, { merge: true });
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `leads/${id}`);
    }
  };

  const updateLeadStatus = async (id: string, status: Lead['status'], notes?: string) => {
    const updates = sanitizeForFirestore<Partial<Lead>>({
      status,
      ...(notes !== undefined ? { notes } : {}),
    });
    try {
      await setDoc(doc(db, 'leads', id), updates, { merge: true });
      setLeads(prev => {
        const list = prev.map(l => (l.id === id ? { ...l, ...updates } : l));
        writeStorage(STORAGE_KEYS.LEADS, list);
        return list;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `leads/${id}`);
    }
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        properties,
        developments,
        landingPages,
        leads,
        loading,
        updateSettings,
        addProperty,
        updateProperty,
        deleteProperty,
        duplicateProperty,
        addDevelopment,
        updateDevelopment,
        deleteDevelopment,
        addLandingPage,
        updateLandingPage,
        deleteLandingPage,
        submitLead,
        updateLeadStatus,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

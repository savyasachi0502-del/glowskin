import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import AccountModal from '../components/AccountModal.jsx';
import AssistantSection from '../components/AssistantSection.jsx';
import ConcernStrip from '../components/ConcernStrip.jsx';
import Footer from '../components/Footer.jsx';
import Header from '../components/Header.jsx';
import Hero from '../components/Hero.jsx';
import HomeHub from '../components/HomeHub.jsx';
import IngredientsSection from '../components/IngredientsSection.jsx';
import LearnSection from '../components/LearnSection.jsx';
import NewsletterSection from '../components/NewsletterSection.jsx';
import ProductCatalog from '../components/ProductCatalog.jsx';
import RoutineBuilder from '../components/RoutineBuilder.jsx';
import SkinQuiz from '../components/SkinQuiz.jsx';
import { ARTICLES as INITIAL_ARTICLES } from '../data/articles.js';
import { INITIAL_CHAT } from '../data/assistant.js';
import { PRODUCTS as INITIAL_PRODUCTS } from '../data/products.js';
import { INITIAL_ROUTINES } from '../data/routine.js';
import { api, setAuthToken } from '../services/api.js';

export const route = { path: '/', layout: 'public', access: 'public' };

const STORAGE_KEY = 'glowskin_state_v2';

function loadSavedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_SETTINGS = {
  brandName: 'GlowSkin',
  tagline: 'LEARN · DISCOVER · GLOW',
  contactEmail: 'hello@glowskin.app',
  showBanner: true,
};

export default function Home() {
  const persisted = loadSavedState();
  const todayKey = getTodayKey();

  const [theme, setTheme] = useState(() => persisted?.theme || 'light');
  const [products, setProducts] = useState(() => persisted?.products || INITIAL_PRODUCTS);
  const [articles, setArticles] = useState(() => persisted?.articles || INITIAL_ARTICLES);
  const [savedIds, setSavedIds] = useState(() => persisted?.savedIds || []);
  const [bookmarkedIds, setBookmarkedIds] = useState(() => persisted?.bookmarkedIds || []);
  const [routines, setRoutines] = useState(() => persisted?.routines || INITIAL_ROUTINES);
  const [completedMap, setCompletedMap] = useState(() =>
    persisted?.completedDate === todayKey ? persisted?.completedMap || {} : {},
  );
  const [waterGlasses, setWaterGlasses] = useState(() =>
    persisted?.completedDate === todayKey ? persisted?.waterGlasses || 0 : 0,
  );
  const [skinProfile, setSkinProfile] = useState(() => persisted?.skinProfile || null);
  const [analysisHistory, setAnalysisHistory] = useState(() => persisted?.analysisHistory || []);
  const [expiryItems, setExpiryItems] = useState(() => persisted?.expiryItems || []);
  const [chat, setChat] = useState(() => persisted?.chat || INITIAL_CHAT);
  const [user, setUser] = useState(() => persisted?.user || null);
  const [subscribedEmail, setSubscribedEmail] = useState(() => persisted?.subscribedEmail || '');
  const [siteSettings, setSiteSettings] = useState(() => persisted?.siteSettings || DEFAULT_SETTINGS);
  const [notifications, setNotifications] = useState(
    () =>
      persisted?.notifications || {
        morningReminder: true,
        eveningReminder: true,
        expiryAlerts: true,
        weeklyNotes: true,
      },
  );

  const [routinePeriod, setRoutinePeriod] = useState('morning');
  const [productCategory, setProductCategory] = useState('All');
  const [activeConcern, setActiveConcern] = useState(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([api.getProducts(), api.getArticles(), api.getSettings()]).then(
      ([prodRes, artRes, setRes]) => {
        if (!active) return;
        if (prodRes.status === 'fulfilled' && Array.isArray(prodRes.value) && prodRes.value.length > 0) {
          setProducts(prodRes.value);
        }
        if (artRes.status === 'fulfilled' && Array.isArray(artRes.value) && artRes.value.length > 0) {
          setArticles(artRes.value);
        }
        if (setRes.status === 'fulfilled' && setRes.value?.brandName) {
          setSiteSettings((prev) => ({ ...prev, ...setRes.value }));
        }
      },
    );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          theme,
          products,
          articles,
          savedIds,
          bookmarkedIds,
          routines,
          completedDate: todayKey,
          completedMap,
          waterGlasses,
          skinProfile,
          analysisHistory,
          expiryItems,
          chat,
          user,
          subscribedEmail,
          siteSettings,
          notifications,
        }),
      );
    } catch {
      // Ignore storage errors
    }
  }, [
    analysisHistory,
    articles,
    bookmarkedIds,
    chat,
    completedMap,
    expiryItems,
    notifications,
    products,
    routines,
    savedIds,
    siteSettings,
    skinProfile,
    subscribedEmail,
    theme,
    todayKey,
    user,
    waterGlasses,
  ]);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__glowskinToastTimer);
    window.__glowskinToastTimer = window.setTimeout(() => setToast(null), 2500);
  };

  const toggleSaved = (id, name) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? `Removed ${name} from saved` : `Saved ${name} to your shelf`);
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const toggleBookmark = (id, title) => {
    setBookmarkedIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? `Removed bookmark` : `Bookmarked "${title}"`);
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const shareArticle = async (article) => {
    const shareText = `${article.title} — GlowSkin`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        showToast('Article link summary copied to clipboard');
      } else {
        showToast(`Ready to share: ${article.title}`);
      }
    } catch {
      showToast(`Ready to share: ${article.title}`);
    }
  };

  const toggleStepDone = (stepId) => {
    setCompletedMap((prev) => ({
      ...prev,
      [stepId]: !prev[stepId],
    }));
  };

  const addRoutineStep = (period, step) => {
    setRoutines((prev) => ({
      ...prev,
      [period]: [
        ...(prev[period] || []),
        {
          id: `${period}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: step.name,
          subtitle: step.subtitle || 'Personal step',
        },
      ],
    }));
    showToast(`Added "${step.name}" to your ${period} routine`);
  };

  const removeRoutineStep = (period, stepId) => {
    setRoutines((prev) => ({
      ...prev,
      [period]: (prev[period] || []).filter((item) => item.id !== stepId),
    }));
  };

  const moveRoutineStep = (period, index, direction) => {
    setRoutines((prev) => {
      const list = [...(prev[period] || [])];
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= list.length) return prev;
      [list[index], list[nextIndex]] = [list[nextIndex], list[index]];
      return { ...prev, [period]: list };
    });
  };

  const addProductToRoutine = (product, period) => {
    addRoutineStep(period, { name: product.name, subtitle: product.note });
  };

  const handleSaveProfile = (profile) => {
    setSkinProfile(profile);
    if (profile) {
      setAnalysisHistory((prev) => [profile, ...prev].slice(0, 10));
      showToast(`Skin profile saved: ${profile.shortLabel}`);
    }
  };

  const applyProfileToRoutine = (recProducts) => {
    const morning = recProducts.map((item, idx) => ({
      id: `am-rec-${Date.now()}-${idx}`,
      name: item.name,
      subtitle: item.note,
    }));
    const evening = recProducts
      .filter((item) => item.type !== 'Sunscreen')
      .map((item, idx) => ({
        id: `pm-rec-${Date.now()}-${idx}`,
        name: item.name,
        subtitle: item.note,
      }));
    setRoutines({ morning, evening });
    setRoutinePeriod('morning');
    showToast('Updated AM & PM routines from your skin profile');
    document.getElementById('routine')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleTrackExpiry = (product) => {
    const opened = new Date();
    const expiry = new Date(opened);
    expiry.setMonth(expiry.getMonth() + (product.paoMonths || 12));
    setExpiryItems((prev) => [
      {
        id: `exp-${Date.now()}`,
        productId: product.id,
        name: product.name,
        openedOn: opened.toLocaleDateString(),
        expiresOn: expiry.toLocaleDateString(),
      },
      ...prev,
    ]);
    showToast(`Expiry tracker added for ${product.name}`);
  };

  const handleAddReview = async (productId, review) => {
    try {
      await api.submitReview(productId, review);
      showToast('Review submitted for admin approval.');
      return;
    } catch {
      // Fallback to local state when backend API is offline
    }
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const nextReviews = [
          { ...review, id: `rev-${Date.now()}`, approved: true },
          ...(p.reviews || []),
        ];
        const avg =
          nextReviews.reduce((sum, item) => sum + Number(item.rating), 0) / nextReviews.length;
        return { ...p, reviews: nextReviews, rating: Number(avg.toFixed(1)) };
      }),
    );
    showToast('Review saved locally (backend offline).');
  };

  const handleSelectConcern = (concernLabel) => {
    const next = activeConcern === concernLabel ? null : concernLabel;
    setActiveConcern(next);
    setProductCategory('All');
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenSavedProducts = () => {
    setActiveConcern(null);
    setProductCategory('Saved');
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className={`site ${theme === 'dark' ? 'dark' : ''}`}>
      <Header
        savedCount={savedIds.length}
        siteSettings={siteSettings}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        user={user}
        onOpenAccount={() => setAccountOpen(true)}
      />

      <main>
        <Hero />
        <HomeHub
          routines={routines}
          completedSteps={completedMap}
          onToggleStep={toggleStepDone}
          savedCount={savedIds.length}
          skinProfile={skinProfile}
          waterGlasses={waterGlasses}
          onUpdateWater={setWaterGlasses}
          onOpenSavedProducts={handleOpenSavedProducts}
          onOpenRoutinePeriod={setRoutinePeriod}
        />
        <ConcernStrip activeConcern={activeConcern} onSelectConcern={handleSelectConcern} />
        <ProductCatalog
          products={products}
          savedIds={savedIds}
          onToggleSaved={toggleSaved}
          category={productCategory}
          onCategoryChange={setProductCategory}
          activeConcern={activeConcern}
          onClearConcern={() => setActiveConcern(null)}
          onAddToRoutine={addProductToRoutine}
          onAddReview={handleAddReview}
          onTrackExpiry={handleTrackExpiry}
        />
        <IngredientsSection products={products} />
        <SkinQuiz
          products={products}
          skinProfile={skinProfile}
          onSaveProfile={handleSaveProfile}
          onApplyToRoutine={applyProfileToRoutine}
        />
        <RoutineBuilder
          period={routinePeriod}
          onPeriodChange={setRoutinePeriod}
          routines={routines}
          completedSteps={completedMap}
          onToggleStep={toggleStepDone}
          onAddStep={addRoutineStep}
          onRemoveStep={removeRoutineStep}
          onMoveStep={moveRoutineStep}
          onSaveRoutine={(period) => showToast(`Your ${period} routine is saved on this device`)}
        />
        <LearnSection
          articles={articles}
          bookmarkedIds={bookmarkedIds}
          onToggleBookmark={toggleBookmark}
          onShareArticle={shareArticle}
        />
        <AssistantSection
          chat={chat}
          onUpdateChat={setChat}
          skinProfile={skinProfile}
          products={products}
        />
        <NewsletterSection
          subscribedEmail={subscribedEmail}
          onSubscribe={(email) => {
            setSubscribedEmail(email);
            showToast('Subscribed to GlowSkin weekly notes!');
          }}
        />
      </main>

      <Footer
        siteSettings={siteSettings}
        onOpenAccount={() => setAccountOpen(true)}
      />

      <AccountModal
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        user={user}
        onLogin={(profile, token) => {
          if (token && profile?.role === 'admin') {
            setAuthToken(token);
          }
          setUser(profile);
          showToast(`Welcome, ${profile.name}!`);
        }}
        onLogout={() => {
          setAuthToken('');
          setUser(null);
          showToast('Signed out');
        }}
        skinProfile={skinProfile}
        analysisHistory={analysisHistory}
        products={products}
        savedIds={savedIds}
        articles={articles}
        bookmarkedIds={bookmarkedIds}
        expiryItems={expiryItems}
        onRemoveExpiry={(id) => setExpiryItems((prev) => prev.filter((item) => item.id !== id))}
        notifications={notifications}
        onToggleNotification={(key) =>
          setNotifications((prev) => ({ ...prev, [key]: !prev[key] }))
        }
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={15} /> {toast}
        </div>
      )}
    </div>
  );
}

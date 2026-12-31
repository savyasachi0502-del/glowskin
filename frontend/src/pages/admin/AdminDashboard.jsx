import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Check,
  ExternalLink,
  FileText,
  FlaskConical,
  FolderTree,
  Leaf,
  Loader2,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { api, getAuthToken, resolveMediaUrl, setAuthToken } from '../../services/api.js';
import '../../styles/admin.css';

const NAV = [
  { id: 'overview', label: 'Analytics', icon: BarChart3 },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'ingredients', label: 'Ingredients', icon: FlaskConical },
  { id: 'articles', label: 'Articles', icon: FileText },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'reviews', label: 'Reviews', icon: MessageSquare },
  { id: 'knowledge', label: 'AI Knowledge', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function splitComma(str) {
  return String(str || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [section, setSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');

  // Live database state
  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [articles, setArticles] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [knowledge, setKnowledge] = useState([]);
  const [settings, setSettings] = useState({
    brandName: 'GlowSkin',
    tagline: 'LEARN · DISCOVER · GLOW',
    logoUrl: '',
    contactEmail: '',
    showBanner: true,
    bannerText: '',
    instagramUrl: '',
    youtubeUrl: '',
    twitterUrl: '',
    seoTitle: '',
    seoDescription: '',
    privacyPolicy: '',
    termsText: '',
  });

  // Modal state for CRUD forms
  const [modalType, setModalType] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({});

  const flashNotice = (msg) => {
    setNotice(msg);
    window.clearTimeout(window.__adminNoticeTimer);
    window.__adminNoticeTimer = window.setTimeout(() => setNotice(''), 3000);
  };

  // Verify admin JWT on mount
  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      navigate('/admin/login', { replace: true });
      return;
    }
    api
      .getMe()
      .then((user) => {
        if (user?.role !== 'admin') {
          setAuthToken('');
          navigate('/admin/login', { replace: true });
          return;
        }
        setAdmin(user);
        setAuthChecking(false);
      })
      .catch(() => {
        setAuthToken('');
        navigate('/admin/login', { replace: true });
      });
  }, [navigate]);

  const loadSectionData = useCallback(async (targetSection, query = '') => {
    setLoading(true);
    setError('');
    try {
      if (targetSection === 'overview') {
        const data = await api.adminAnalytics();
        setAnalytics(data);
      } else if (targetSection === 'products') {
        const [prodRows, catRows] = await Promise.all([
          api.adminListProducts(query),
          api.adminListCategories(),
        ]);
        setProducts(prodRows || []);
        setCategories(catRows || []);
      } else if (targetSection === 'categories') {
        setCategories((await api.adminListCategories()) || []);
      } else if (targetSection === 'ingredients') {
        setIngredients((await api.adminListIngredients(query)) || []);
      } else if (targetSection === 'articles') {
        setArticles((await api.adminListArticles(query)) || []);
      } else if (targetSection === 'users') {
        setUsers((await api.adminListUsers(query)) || []);
      } else if (targetSection === 'reviews') {
        setReviews((await api.adminListReviews()) || []);
      } else if (targetSection === 'knowledge') {
        setKnowledge((await api.adminListKnowledge(query)) || []);
      } else if (targetSection === 'settings') {
        const data = await api.adminGetSettings();
        if (data && data.brandName) setSettings((prev) => ({ ...prev, ...data }));
      }
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        setAuthToken('');
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(err.message || 'Failed to load data from server.');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (!authChecking && admin) {
      loadSectionData(section, search);
    }
  }, [admin, authChecking, loadSectionData, section, search]);

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore logout network errors
    }
    setAuthToken('');
    navigate('/admin/login', { replace: true });
  };

  const handleImageUpload = async (event, fieldKey) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const res = await api.uploadImage(file);
      if (fieldKey === 'logoUrl') {
        setSettings((prev) => ({ ...prev, logoUrl: res.url }));
      } else {
        setForm((prev) => ({ ...prev, [fieldKey]: res.url }));
      }
      flashNotice('Image uploaded successfully.');
    } catch (err) {
      setError(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const openModal = (type, item = null) => {
    setError('');
    setModalType(type);
    setEditingId(item?.id || null);

    if (type === 'product') {
      setForm(
        item
          ? {
              name: item.name || '',
              brand: item.brand || '',
              type: item.type || 'Serum',
              price: String(item.price ?? 15),
              rating: String(item.rating ?? 4.8),
              skin: item.skin || 'All skin types',
              skinTypes: (item.skinTypes || ['All']).join(', '),
              concerns: (item.concerns || []).join(', '),
              ingredients: (item.ingredients || []).join(', '),
              note: item.note || '',
              description: item.description || '',
              usage: item.usage || '',
              precautions: item.precautions || '',
              paoMonths: String(item.paoMonths ?? 12),
              buyUrl: item.buyUrl || '',
              imageUrl: item.imageUrl || '',
              icon: item.icon || '💧',
              color: item.color || '#e8eee3',
              availability: item.availability || 'in_stock',
              timeOfDay: item.timeOfDay || 'both',
            }
          : {
              name: '',
              brand: '',
              type: 'Serum',
              price: '16',
              rating: '4.8',
              skin: 'All skin types',
              skinTypes: 'All, Normal, Combination',
              concerns: 'Dryness',
              ingredients: '',
              note: '',
              description: '',
              usage: '',
              precautions: '',
              paoMonths: '12',
              buyUrl: '',
              imageUrl: '',
              icon: '💧',
              color: '#e8eee3',
              availability: 'in_stock',
              timeOfDay: 'both',
            },
      );
    } else if (type === 'category') {
      setForm(item ? { name: item.name, kind: item.kind, description: item.description || '' } : { name: '', kind: 'product', description: '' });
    } else if (type === 'ingredient') {
      setForm(
        item
          ? {
              name: item.name || '',
              alsoKnownAs: item.alsoKnownAs || '',
              category: item.category || 'Actives',
              icon: item.icon || '💧',
              color: item.color || '#e8eee4',
              summary: item.summary || '',
              benefits: (item.benefits || []).join(', '),
              commonUses: item.commonUses || '',
              skinTypes: (item.skinTypes || []).join(', '),
              pairsWellWith: (item.pairsWellWith || []).join(', '),
              useCarefullyWith: (item.useCarefullyWith || []).join(', '),
              precautions: item.precautions || '',
              pregnancySafe: item.pregnancySafe || 'Consult your doctor',
              sourceUrl: item.sourceUrl || '',
            }
          : {
              name: '',
              alsoKnownAs: '',
              category: 'Actives',
              icon: '💧',
              color: '#e8eee4',
              summary: '',
              benefits: '',
              commonUses: '',
              skinTypes: 'All',
              pairsWellWith: '',
              useCarefullyWith: '',
              precautions: '',
              pregnancySafe: 'Consult your doctor',
              sourceUrl: '',
            },
      );
    } else if (type === 'article') {
      setForm(
        item
          ? {
              title: item.title || '',
              tag: item.tag || 'Skin basics',
              time: item.time || '4 min read',
              imageUrl: item.imageUrl || '',
              image: item.image || 'photo-1608248543803-ba4f8c70ae0b',
              imageAlt: item.imageAlt || '',
              summary: item.summary || '',
              bodyText: Array.isArray(item.body) ? item.body.join('\n\n') : String(item.body || ''),
              status: item.status || 'published',
            }
          : {
              title: '',
              tag: 'Skin basics',
              time: '4 min read',
              imageUrl: '',
              image: 'photo-1608248543803-ba4f8c70ae0b',
              imageAlt: '',
              summary: '',
              bodyText: '',
              status: 'published',
            },
      );
    } else if (type === 'knowledge') {
      setForm(
        item
          ? {
              title: item.title || '',
              category: item.category || 'Ingredients',
              keywords: (item.keywords || []).join(', '),
              answer: item.answer || '',
              sourceName: item.sourceName || '',
              sourceUrl: item.sourceUrl || '',
              status: item.status || 'approved',
            }
          : {
              title: '',
              category: 'Ingredients',
              keywords: '',
              answer: '',
              sourceName: 'American Academy of Dermatology',
              sourceUrl: 'https://www.aad.org/',
              status: 'approved',
            },
      );
    }
  };

  const handleModalSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      if (modalType === 'product') {
        const payload = {
          name: form.name.trim(),
          brand: form.brand.trim(),
          type: form.type.trim(),
          price: Number(form.price),
          rating: Number(form.rating) || 4.8,
          skin: form.skin.trim() || 'All skin types',
          skinTypes: splitComma(form.skinTypes),
          concerns: splitComma(form.concerns),
          ingredients: splitComma(form.ingredients),
          note: form.note.trim(),
          description: form.description.trim(),
          usage: form.usage.trim(),
          precautions: form.precautions.trim(),
          paoMonths: Number(form.paoMonths) || 12,
          buyUrl: form.buyUrl.trim(),
          imageUrl: form.imageUrl.trim(),
          icon: form.icon || '💧',
          color: form.color || '#e8eee3',
          availability: form.availability || 'in_stock',
          timeOfDay: form.timeOfDay || 'both',
        };
        if (editingId) {
          await api.adminUpdateProduct(editingId, payload);
          flashNotice('Product updated in database.');
        } else {
          await api.adminCreateProduct(payload);
          flashNotice('Product added and now live on GlowSkin.');
        }
      } else if (modalType === 'category') {
        const payload = {
          name: form.name.trim(),
          kind: form.kind,
          description: form.description.trim(),
        };
        if (editingId) {
          await api.adminUpdateCategory(editingId, payload);
          flashNotice('Category updated.');
        } else {
          await api.adminCreateCategory(payload);
          flashNotice('Category created.');
        }
      } else if (modalType === 'ingredient') {
        const payload = {
          name: form.name.trim(),
          alsoKnownAs: form.alsoKnownAs.trim(),
          category: form.category,
          icon: form.icon || '💧',
          color: form.color || '#e8eee4',
          summary: form.summary.trim(),
          benefits: splitComma(form.benefits),
          commonUses: form.commonUses.trim(),
          skinTypes: splitComma(form.skinTypes),
          pairsWellWith: splitComma(form.pairsWellWith),
          useCarefullyWith: splitComma(form.useCarefullyWith),
          precautions: form.precautions.trim(),
          pregnancySafe: form.pregnancySafe.trim(),
          sourceUrl: form.sourceUrl.trim(),
        };
        if (editingId) {
          await api.adminUpdateIngredient(editingId, payload);
          flashNotice('Ingredient updated.');
        } else {
          await api.adminCreateIngredient(payload);
          flashNotice('Ingredient added.');
        }
      } else if (modalType === 'article') {
        const payload = {
          title: form.title.trim(),
          tag: form.tag.trim(),
          time: form.time.trim() || '4 min read',
          imageUrl: form.imageUrl.trim(),
          image: form.image.trim() || 'photo-1608248543803-ba4f8c70ae0b',
          imageAlt: form.imageAlt.trim() || form.title.trim(),
          summary: form.summary.trim(),
          body: String(form.bodyText || '')
            .split(/\n{2,}/)
            .map((p) => p.trim())
            .filter(Boolean),
          status: form.status,
        };
        if (editingId) {
          await api.adminUpdateArticle(editingId, payload);
          flashNotice('Article updated.');
        } else {
          await api.adminCreateArticle(payload);
          flashNotice('Article saved to database.');
        }
      } else if (modalType === 'knowledge') {
        const payload = {
          title: form.title.trim(),
          category: form.category.trim(),
          keywords: splitComma(form.keywords),
          answer: form.answer.trim(),
          sourceName: form.sourceName.trim(),
          sourceUrl: form.sourceUrl.trim(),
          status: form.status,
        };
        if (editingId) {
          await api.adminUpdateKnowledge(editingId, payload);
          flashNotice('Knowledge entry updated.');
        } else {
          await api.adminCreateKnowledge(payload);
          flashNotice('Knowledge entry saved.');
        }
      }

      setModalType(null);
      setEditingId(null);
      await loadSectionData(section, search);
    } catch (err) {
      setError(err.message || 'Unable to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (type, id, label) => {
    if (!window.confirm(`Delete "${label}" permanently?`)) return;
    setError('');
    try {
      if (type === 'product') await api.adminDeleteProduct(id);
      if (type === 'category') await api.adminDeleteCategory(id);
      if (type === 'ingredient') await api.adminDeleteIngredient(id);
      if (type === 'article') await api.adminDeleteArticle(id);
      if (type === 'review') await api.adminDeleteReview(id);
      if (type === 'knowledge') await api.adminDeleteKnowledge(id);
      flashNotice(`Deleted "${label}".`);
      await loadSectionData(section, search);
    } catch (err) {
      setError(err.message || 'Failed to delete record.');
    }
  };

  const handleSaveSettings = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.adminUpdateSettings(settings);
      flashNotice('Website settings saved permanently.');
    } catch (err) {
      setError(err.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (authChecking) {
    return (
      <div className="admin-auth-page">
        <div className="admin-auth-loading">
          <Loader2 size={24} className="spin" />
          <span>Verifying administrator session...</span>
        </div>
      </div>
    );
  }

  const activeNav = NAV.find((item) => item.id === section) || NAV[0];
  const counts = analytics?.counts || {};
  const maxBreakdown = Math.max(
    1,
    ...(analytics?.categoryBreakdown || []).map((row) => row.count),
  );

  return (
    <div className="admin-shell">
      <div
        className={`admin-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-brand">
          <span className="admin-brand-icon">
            <Leaf size={20} />
          </span>
          <div>
            <strong>GlowSkin</strong>
            <small>ADMIN DASHBOARD</small>
          </div>
        </div>

        <nav className="admin-nav" aria-label="Admin sections">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button
                type="button"
                key={item.id}
                className={section === item.id ? 'active' : ''}
                onClick={() => {
                  setSection(item.id);
                  setSearch('');
                  setSidebarOpen(false);
                }}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <Link to="/" className="admin-site-link">
            <ExternalLink size={15} /> View Public Website
          </Link>
          <button type="button" className="admin-btn danger full" onClick={handleLogout}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
            >
              <Menu size={19} />
            </button>
            <h1>{activeNav.label}</h1>
          </div>

          <div className="admin-user-pill">
            <ShieldCheck size={18} color="#315942" />
            <div>
              <strong>{admin?.name}</strong>
              <small>{admin?.email}</small>
            </div>
          </div>
        </header>

        <main className="admin-content">
          {error && (
            <div className="admin-alert error" role="alert">
              <span>{error}</span>
              <button type="button" className="admin-icon-btn" onClick={() => setError('')}>
                <X size={14} />
              </button>
            </div>
          )}

          {notice && (
            <div className="admin-alert success" role="status">
              <span><Check size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />{notice}</span>
            </div>
          )}

          {loading && (
            <div className="admin-empty">
              <Loader2 size={22} className="spin" />
              <p>Loading live data from database...</p>
            </div>
          )}

          {/* 1. ANALYTICS OVERVIEW */}
          {!loading && section === 'overview' && (
            <>
              <div className="admin-kpi-grid">
                <div className="admin-kpi-card">
                  <span className="admin-kpi-icon"><Users size={20} /></span>
                  <div><span>Total Users</span><strong>{counts.users ?? 0}</strong></div>
                </div>
                <div className="admin-kpi-card">
                  <span className="admin-kpi-icon"><Package size={20} /></span>
                  <div><span>Products</span><strong>{counts.products ?? 0}</strong></div>
                </div>
                <div className="admin-kpi-card">
                  <span className="admin-kpi-icon"><FileText size={20} /></span>
                  <div><span>Published Articles</span><strong>{counts.publishedArticles ?? 0}</strong></div>
                </div>
                <div className="admin-kpi-card">
                  <span className="admin-kpi-icon"><MessageSquare size={20} /></span>
                  <div><span>Pending Reviews</span><strong>{counts.pendingReviews ?? 0}</strong></div>
                </div>
              </div>

              <div className="admin-panel-grid">
                <div className="admin-panel">
                  <h2>Products by Category</h2>
                  {(analytics?.categoryBreakdown || []).length === 0 ? (
                    <p className="admin-empty">No products added yet.</p>
                  ) : (
                    <div className="admin-bars">
                      {analytics.categoryBreakdown.map((row) => (
                        <div className="admin-bar-row" key={row.category}>
                          <span>{row.category}</span>
                          <div className="admin-bar-track">
                            <i style={{ width: `${(row.count / maxBreakdown) * 100}%` }} />
                          </div>
                          <strong>{row.count}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="admin-panel">
                  <h2>Recent Registrations</h2>
                  {(analytics?.recentUsers || []).length === 0 ? (
                    <p className="admin-empty">No users yet.</p>
                  ) : (
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr><th>Name</th><th>Email</th><th>Role</th></tr>
                        </thead>
                        <tbody>
                          {analytics.recentUsers.map((u) => (
                            <tr key={u.id}>
                              <td>{u.name}</td>
                              <td>{u.email}</td>
                              <td><span className="admin-badge green">{u.role}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              <div className="admin-panel">
                <h2>Recent Customer Reviews</h2>
                {(analytics?.recentReviews || []).length === 0 ? (
                  <p className="admin-empty">No customer reviews yet.</p>
                ) : (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr><th>Author</th><th>Product</th><th>Rating</th><th>Status</th></tr>
                      </thead>
                      <tbody>
                        {analytics.recentReviews.map((r) => (
                          <tr key={r.id}>
                            <td>{r.author}</td>
                            <td>{r.product_name}</td>
                            <td>★ {r.rating}</td>
                            <td>
                              <span className={`admin-badge ${r.approved ? 'green' : 'amber'}`}>
                                {r.approved ? 'Approved' : 'Pending'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* 2. PRODUCTS */}
          {!loading && section === 'products' && (
            <div className="admin-panel">
              <div className="admin-toolbar">
                <label className="admin-search">
                  <Search size={15} />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products..."
                  />
                </label>
                <button type="button" className="admin-btn primary" onClick={() => openModal('product')}>
                  <Plus size={15} /> Add Product
                </button>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>Image</th><th>Name</th><th>Brand</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {products.length === 0 ? (
                      <tr><td colSpan={7} className="admin-empty">No products found in database.</td></tr>
                    ) : (
                      products.map((p) => (
                        <tr key={p.id}>
                          <td>
                            {p.imageUrl ? (
                              <img className="admin-thumb" src={resolveMediaUrl(p.imageUrl)} alt={p.name} />
                            ) : (
                              <span className="admin-thumb">{p.icon || '💧'}</span>
                            )}
                          </td>
                          <td><strong>{p.name}</strong></td>
                          <td>{p.brand}</td>
                          <td>{p.type}</td>
                          <td>${Number(p.price).toFixed(2)}</td>
                          <td><span className={`admin-badge ${p.availability === 'in_stock' ? 'green' : 'amber'}`}>{p.availability?.replace('_', ' ') || 'in stock'}</span></td>
                          <td>
                            <div className="admin-actions-cell">
                              <button type="button" className="admin-icon-btn" onClick={() => openModal('product', p)} aria-label="Edit product"><Pencil size={14} /></button>
                              <button type="button" className="admin-icon-btn danger" onClick={() => handleDelete('product', p.id, p.name)} aria-label="Delete product"><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. CATEGORIES */}
          {!loading && section === 'categories' && (
            <div className="admin-panel">
              <div className="admin-toolbar">
                <h2>All Categories ({categories.length})</h2>
                <button type="button" className="admin-btn primary" onClick={() => openModal('category')}>
                  <Plus size={15} /> Add Category
                </button>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>Name</th><th>Type</th><th>Description</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {categories.length === 0 ? (
                      <tr><td colSpan={4} className="admin-empty">No categories yet.</td></tr>
                    ) : (
                      categories.map((c) => (
                        <tr key={c.id}>
                          <td><strong>{c.name}</strong></td>
                          <td><span className="admin-badge green">{c.kind}</span></td>
                          <td>{c.description || '—'}</td>
                          <td>
                            <div className="admin-actions-cell">
                              <button type="button" className="admin-icon-btn" onClick={() => openModal('category', c)}><Pencil size={14} /></button>
                              <button type="button" className="admin-icon-btn danger" onClick={() => handleDelete('category', c.id, c.name)}><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. INGREDIENTS */}
          {!loading && section === 'ingredients' && (
            <div className="admin-panel">
              <div className="admin-toolbar">
                <label className="admin-search">
                  <Search size={15} />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ingredients..." />
                </label>
                <button type="button" className="admin-btn primary" onClick={() => openModal('ingredient')}>
                  <Plus size={15} /> Add Ingredient
                </button>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>Ingredient</th><th>Category</th><th>Alias</th><th>Skin Types</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {ingredients.length === 0 ? (
                      <tr><td colSpan={5} className="admin-empty">No ingredients in database yet.</td></tr>
                    ) : (
                      ingredients.map((item) => (
                        <tr key={item.id}>
                          <td><strong>{item.icon} {item.name}</strong></td>
                          <td><span className="admin-badge green">{item.category}</span></td>
                          <td>{item.alsoKnownAs || '—'}</td>
                          <td>{(item.skinTypes || []).join(', ')}</td>
                          <td>
                            <div className="admin-actions-cell">
                              <button type="button" className="admin-icon-btn" onClick={() => openModal('ingredient', item)}><Pencil size={14} /></button>
                              <button type="button" className="admin-icon-btn danger" onClick={() => handleDelete('ingredient', item.id, item.name)}><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. ARTICLES */}
          {!loading && section === 'articles' && (
            <div className="admin-panel">
              <div className="admin-toolbar">
                <label className="admin-search">
                  <Search size={15} />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search articles..." />
                </label>
                <button type="button" className="admin-btn primary" onClick={() => openModal('article')}>
                  <Plus size={15} /> New Article
                </button>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>Title</th><th>Category</th><th>Read Time</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {articles.length === 0 ? (
                      <tr><td colSpan={5} className="admin-empty">No articles yet.</td></tr>
                    ) : (
                      articles.map((a) => (
                        <tr key={a.id}>
                          <td><strong>{a.title}</strong></td>
                          <td>{a.tag}</td>
                          <td>{a.time}</td>
                          <td>
                            <span className={`admin-badge ${a.status === 'published' ? 'green' : 'amber'}`}>
                              {a.status}
                            </span>
                          </td>
                          <td>
                            <div className="admin-actions-cell">
                              <button type="button" className="admin-icon-btn" onClick={() => openModal('article', a)}><Pencil size={14} /></button>
                              <button type="button" className="admin-icon-btn danger" onClick={() => handleDelete('article', a.id, a.title)}><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. USERS */}
          {!loading && section === 'users' && (
            <div className="admin-panel">
              <div className="admin-toolbar">
                <label className="admin-search">
                  <Search size={15} />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users by name or email..." />
                </label>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {users.length === 0 ? (
                      <tr><td colSpan={5} className="admin-empty">No users found.</td></tr>
                    ) : (
                      users.map((u) => (
                        <tr key={u.id}>
                          <td><strong>{u.name}</strong></td>
                          <td>{u.email}</td>
                          <td><span className={`admin-badge ${u.role === 'admin' ? 'green' : 'amber'}`}>{u.role}</span></td>
                          <td><span className={`admin-badge ${u.is_active !== false ? 'green' : 'red'}`}>{u.is_active !== false ? 'Active' : 'Inactive'}</span></td>
                          <td>
                            <div className="admin-actions-cell">
                              <button
                                type="button"
                                className="admin-btn outline"
                                style={{ height: 30, padding: '0 10px', fontSize: 11 }}
                                onClick={async () => {
                                  try {
                                    await api.adminUpdateUser(u.id, { role: u.role === 'admin' ? 'user' : 'admin' });
                                    flashNotice(`Updated role for ${u.name}.`);
                                    loadSectionData('users', search);
                                  } catch (err) {
                                    setError(err.message);
                                  }
                                }}
                              >
                                {u.role === 'admin' ? 'Set User' : 'Make Admin'}
                              </button>
                              <button
                                type="button"
                                className="admin-btn outline"
                                style={{ height: 30, padding: '0 10px', fontSize: 11 }}
                                onClick={async () => {
                                  try {
                                    await api.adminUpdateUser(u.id, { is_active: u.is_active === false });
                                    flashNotice(`Updated status for ${u.name}.`);
                                    loadSectionData('users', search);
                                  } catch (err) {
                                    setError(err.message);
                                  }
                                }}
                              >
                                {u.is_active !== false ? 'Deactivate' : 'Activate'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 7. REVIEWS */}
          {!loading && section === 'reviews' && (
            <div className="admin-panel">
              <h2>Customer Reviews ({reviews.length})</h2>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>Author</th><th>Product</th><th>Review</th><th>Rating</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {reviews.length === 0 ? (
                      <tr><td colSpan={6} className="admin-empty">No customer reviews yet.</td></tr>
                    ) : (
                      reviews.map((r) => (
                        <tr key={r.id}>
                          <td><strong>{r.author}</strong></td>
                          <td>{r.product_name}</td>
                          <td>{r.text}</td>
                          <td>★ {r.rating}</td>
                          <td>
                            <span className={`admin-badge ${r.approved ? 'green' : 'amber'}`}>
                              {r.approved ? 'Approved' : 'Pending'}
                            </span>
                          </td>
                          <td>
                            <div className="admin-actions-cell">
                              <button
                                type="button"
                                className="admin-btn outline"
                                style={{ height: 30, padding: '0 10px', fontSize: 11 }}
                                onClick={async () => {
                                  try {
                                    await api.adminUpdateReview(r.id, !r.approved);
                                    flashNotice(r.approved ? 'Review hidden.' : 'Review approved.');
                                    loadSectionData('reviews');
                                  } catch (err) {
                                    setError(err.message);
                                  }
                                }}
                              >
                                {r.approved ? 'Hide' : 'Approve'}
                              </button>
                              <button type="button" className="admin-icon-btn danger" onClick={() => handleDelete('review', r.id, `review by ${r.author}`)}><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 8. AI KNOWLEDGE BASE */}
          {!loading && section === 'knowledge' && (
            <div className="admin-panel">
              <div className="admin-toolbar">
                <label className="admin-search">
                  <Search size={15} />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search AI knowledge base..." />
                </label>
                <button type="button" className="admin-btn primary" onClick={() => openModal('knowledge')}>
                  <Plus size={15} /> Add Knowledge
                </button>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>Title</th><th>Category</th><th>Source</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {knowledge.length === 0 ? (
                      <tr><td colSpan={5} className="admin-empty">No AI knowledge entries in database yet.</td></tr>
                    ) : (
                      knowledge.map((k) => (
                        <tr key={k.id}>
                          <td><strong>{k.title}</strong></td>
                          <td>{k.category}</td>
                          <td>{k.sourceName || '—'}</td>
                          <td><span className={`admin-badge ${k.status === 'approved' ? 'green' : 'amber'}`}>{k.status}</span></td>
                          <td>
                            <div className="admin-actions-cell">
                              <button type="button" className="admin-icon-btn" onClick={() => openModal('knowledge', k)}><Pencil size={14} /></button>
                              <button type="button" className="admin-icon-btn danger" onClick={() => handleDelete('knowledge', k.id, k.title)}><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 9. WEBSITE SETTINGS */}
          {!loading && section === 'settings' && (
            <form className="admin-panel" onSubmit={handleSaveSettings}>
              <h2>Website Settings</h2>
              <div className="admin-form-grid">
                <label className="admin-field">
                  Website Name
                  <input
                    value={settings.brandName}
                    onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
                    required
                  />
                </label>
                <label className="admin-field">
                  Tagline
                  <input
                    value={settings.tagline}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                  />
                </label>
                <label className="admin-field">
                  Contact Email
                  <input
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                  />
                </label>
                <label className="admin-field">
                  Announcement Banner Text
                  <input
                    value={settings.bannerText}
                    onChange={(e) => setSettings({ ...settings, bannerText: e.target.value })}
                  />
                </label>

                <div className="admin-field full">
                  <span>Website Logo</span>
                  <div className="admin-upload-box">
                    {settings.logoUrl && (
                      <img className="admin-upload-preview" src={resolveMediaUrl(settings.logoUrl)} alt="Logo preview" />
                    )}
                    <label className="admin-btn outline">
                      <Upload size={14} /> {uploading ? 'Uploading...' : 'Upload Logo'}
                      <input type="file" accept="image/*" hidden onChange={(e) => handleImageUpload(e, 'logoUrl')} />
                    </label>
                  </div>
                </div>

                <label className="admin-field">
                  Instagram URL
                  <input value={settings.instagramUrl} onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })} />
                </label>
                <label className="admin-field">
                  YouTube URL
                  <input value={settings.youtubeUrl} onChange={(e) => setSettings({ ...settings, youtubeUrl: e.target.value })} />
                </label>
                <label className="admin-field full">
                  SEO Title
                  <input value={settings.seoTitle} onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })} />
                </label>
                <label className="admin-field full">
                  SEO Description
                  <textarea value={settings.seoDescription} onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })} />
                </label>
                <label className="admin-field full" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <input
                    type="checkbox"
                    checked={Boolean(settings.showBanner)}
                    onChange={(e) => setSettings({ ...settings, showBanner: e.target.checked })}
                  />
                  Show top announcement banner on public website
                </label>
              </div>
              <div className="admin-modal-actions">
                <button type="submit" className="admin-btn primary" disabled={saving}>
                  {saving ? <><Loader2 size={15} className="spin" /> Saving...</> : 'Save Settings'}
                </button>
              </div>
            </form>
          )}
        </main>
      </div>

      {/* Shared CRUD Modal */}
      {modalType && (
        <div className="admin-modal-backdrop" onClick={() => setModalType(null)}>
          <form className="admin-modal-card" onSubmit={handleModalSubmit} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <h3>{editingId ? 'Edit' : 'Add'} {modalType}</h3>
              <button type="button" className="admin-icon-btn" onClick={() => setModalType(null)}><X size={16} /></button>
            </div>

            {modalType === 'product' && (
              <div className="admin-form-grid">
                <label className="admin-field">Product Name *<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
                <label className="admin-field">Brand *<input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} required /></label>
                <label className="admin-field">Category *<input value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} placeholder="Cleanser, Serum, Moisturizer..." required /></label>
                <label className="admin-field">Price ($) *<input type="number" step="0.01" min="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></label>
                <label className="admin-field">Skin Types (comma separated)<input value={form.skinTypes} onChange={(e) => setForm({ ...form, skinTypes: e.target.value })} /></label>
                <label className="admin-field">Concerns (comma separated)<input value={form.concerns} onChange={(e) => setForm({ ...form, concerns: e.target.value })} /></label>
                <label className="admin-field full">Ingredients (comma separated)<input value={form.ingredients} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} /></label>
                <label className="admin-field full">Short Note<input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></label>
                <label className="admin-field full">Full Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
                <label className="admin-field">Availability<select value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })}><option value="in_stock">In Stock</option><option value="out_of_stock">Out of Stock</option><option value="discontinued">Discontinued</option></select></label>
                <label className="admin-field">Buy URL<input value={form.buyUrl} onChange={(e) => setForm({ ...form, buyUrl: e.target.value })} placeholder="https://..." /></label>
                <div className="admin-field full">
                  <span>Product Image Upload</span>
                  <div className="admin-upload-box">
                    {form.imageUrl && <img className="admin-upload-preview" src={resolveMediaUrl(form.imageUrl)} alt="Preview" />}
                    <label className="admin-btn outline">
                      <Upload size={14} /> {uploading ? 'Uploading...' : 'Upload Image'}
                      <input type="file" accept="image/*" hidden onChange={(e) => handleImageUpload(e, 'imageUrl')} />
                    </label>
                    <input
                      style={{ flex: 1, height: 38, border: '1px solid #dfdace', borderRadius: 8, padding: '0 10px', fontSize: 12 }}
                      value={form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                      placeholder="Or paste image URL..."
                    />
                  </div>
                </div>
              </div>
            )}

            {modalType === 'category' && (
              <div className="admin-form-grid">
                <label className="admin-field">Category Name *<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
                <label className="admin-field">Type<select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}><option value="product">Product</option><option value="concern">Concern</option><option value="ingredient">Ingredient</option><option value="article">Article</option></select></label>
                <label className="admin-field full">Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
              </div>
            )}

            {modalType === 'ingredient' && (
              <div className="admin-form-grid">
                <label className="admin-field">Name *<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
                <label className="admin-field">Also Known As<input value={form.alsoKnownAs} onChange={(e) => setForm({ ...form, alsoKnownAs: e.target.value })} /></label>
                <label className="admin-field">Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>Hydrators</option><option>Actives</option><option>Barrier</option><option>Protection</option></select></label>
                <label className="admin-field">Skin Types<input value={form.skinTypes} onChange={(e) => setForm({ ...form, skinTypes: e.target.value })} /></label>
                <label className="admin-field full">Summary<textarea value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} /></label>
                <label className="admin-field full">Benefits (comma separated)<input value={form.benefits} onChange={(e) => setForm({ ...form, benefits: e.target.value })} /></label>
                <label className="admin-field">Pairs Well With<input value={form.pairsWellWith} onChange={(e) => setForm({ ...form, pairsWellWith: e.target.value })} /></label>
                <label className="admin-field">Use Carefully With<input value={form.useCarefullyWith} onChange={(e) => setForm({ ...form, useCarefullyWith: e.target.value })} /></label>
                <label className="admin-field full">Precautions<input value={form.precautions} onChange={(e) => setForm({ ...form, precautions: e.target.value })} /></label>
              </div>
            )}

            {modalType === 'article' && (
              <div className="admin-form-grid">
                <label className="admin-field full">Title *<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
                <label className="admin-field">Category<input value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} /></label>
                <label className="admin-field">Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="published">Published</option><option value="draft">Draft</option><option value="scheduled">Scheduled</option></select></label>
                <label className="admin-field full">Summary<input value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} /></label>
                <label className="admin-field full">Content (separate paragraphs with blank line)<textarea style={{ minHeight: 130 }} value={form.bodyText} onChange={(e) => setForm({ ...form, bodyText: e.target.value })} /></label>
                <div className="admin-field full">
                  <span>Cover Image Upload</span>
                  <div className="admin-upload-box">
                    {form.imageUrl && <img className="admin-upload-preview" src={resolveMediaUrl(form.imageUrl)} alt="Article preview" />}
                    <label className="admin-btn outline">
                      <Upload size={14} /> {uploading ? 'Uploading...' : 'Upload Image'}
                      <input type="file" accept="image/*" hidden onChange={(e) => handleImageUpload(e, 'imageUrl')} />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {modalType === 'knowledge' && (
              <div className="admin-form-grid">
                <label className="admin-field full">Title *<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
                <label className="admin-field">Category<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></label>
                <label className="admin-field">Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="approved">Approved</option><option value="draft">Draft</option></select></label>
                <label className="admin-field full">Keywords (comma separated)<input value={form.keywords} onChange={(e) => setForm({ ...form, keywords: e.target.value })} /></label>
                <label className="admin-field full">AI Answer *<textarea style={{ minHeight: 120 }} value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} required /></label>
                <label className="admin-field">Source Name<input value={form.sourceName} onChange={(e) => setForm({ ...form, sourceName: e.target.value })} /></label>
                <label className="admin-field">Source URL<input value={form.sourceUrl} onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })} placeholder="https://..." /></label>
              </div>
            )}

            <div className="admin-modal-actions">
              <button type="button" className="admin-btn outline" onClick={() => setModalType(null)}>Cancel</button>
              <button type="submit" className="admin-btn primary" disabled={saving || uploading}>
                {saving ? <><Loader2 size={14} className="spin" /> Saving...</> : editingId ? 'Save Changes' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { allCategoryList, matchesCategory } from '../data/categoryData';
import { profileAPI, jobAPI } from '../api';

const Icon = ({ name, size = 20, color = 'currentColor' }) => {
  const icons = {
    search: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    code: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
    mobile: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>,
    brain: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.04z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.04z"/></svg>,
    palette: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.49 2 2 6.49 2 12s4.49 10 10 10c1.38 0 2.5-1.12 2.5-2.5 0-.61-.23-1.21-.64-1.67-.38-.43-.6-.98-.6-1.57 0-1.24 1.01-2.26 2.26-2.26H18c2.21 0 4-1.79 4-4 0-4.42-4.03-8-10-8z"/></svg>,
    edit: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    video: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>,
    chart: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
    cloud: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M18 10h-1.26A8 8 0 1 0 3 16.3"/><path d="M16 16l-4-4-4 4"/><line x1="12" y1="12" x2="12" y2="21"/></svg>,
    lockShield: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><circle cx="12" cy="12" r="3"/></svg>,
    arrowRight: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
    arrowLeft: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
  };
  return icons[name] || null;
};

const DOMAIN_GROUPS = [
  'All Categories',
  'Tech & Engineering',
  'AI & Data',
  'Design & Creative',
  'Writing & Marketing',
  'Cloud & Security',
];

const CategoriesPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, user } = useAuth();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [activeGroup, setActiveGroup] = useState('All Categories');
  const [liveFreelancers, setLiveFreelancers] = useState([]);
  const [liveJobs, setLiveJobs] = useState([]);
  const [loadingLive, setLoadingLive] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    let active = true;
    const loadMarketplaceData = async () => {
      try {
        const [freelancersRes, jobsRes] = await Promise.allSettled([
          profileAPI.getFreelancersList({ _skipAuthRedirect: true }),
          jobAPI.getJobs({ status: 'active' }, { _skipAuthRedirect: true }),
        ]);
        if (!active) return;
        if (freelancersRes.status === 'fulfilled' && freelancersRes.value?.data?.success) {
          setLiveFreelancers(freelancersRes.value.data.data || []);
        }
        if (jobsRes.status === 'fulfilled' && jobsRes.value?.data?.success) {
          setLiveJobs(jobsRes.value.data.data || []);
        }
      } catch {
        // Gracefully ignore if backend is unavailable
      } finally {
        if (active) setLoadingLive(false);
      }
    };
    loadMarketplaceData();
    return () => {
      active = false;
    };
  }, []);

  const handleQueryChange = (val) => {
    setQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val.trim() }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allCategoryList.filter((cat) => {
      if (activeGroup !== 'All Categories' && cat.domainGroup !== activeGroup) {
        return false;
      }
      if (!q) return true;
      return (
        cat.displayTitle.toLowerCase().includes(q) ||
        cat.summary.toLowerCase().includes(q) ||
        cat.skills.some((s) => s.toLowerCase().includes(q)) ||
        cat.services.some((s) => s.toLowerCase().includes(q)) ||
        cat.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, activeGroup]);

  const handleDashboardNav = (roleTarget) => {
    if (isAuthenticated) {
      navigate(user?.role === 'freelancer' ? '/freelancer/dashboard' : '/dashboard');
    } else if (roleTarget === 'client') {
      navigate('/register?role=client');
    } else {
      navigate('/login');
    }
  };

  return (
    <div style={{
      fontFamily: "'DM Sans', system-ui, sans-serif",
      color: '#0f172a',
      background: '#ffffff',
      minHeight: '100vh',
      lineHeight: 1.5,
    }}>
      <style>{`
        .fh-heading { font-family: 'Outfit', system-ui, sans-serif; }
        .fh-btn-cyan {
          background: linear-gradient(135deg, #06b6d4 0%, #0284c7 100%);
          color: #ffffff;
          border: none;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 14px rgba(6, 182, 212, 0.25);
        }
        .fh-btn-cyan:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(6, 182, 212, 0.35);
        }
        .fh-cat-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 24px;
          cursor: pointer;
          transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .fh-cat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 14px 30px -6px rgba(6, 182, 212, 0.16);
          border-color: #67e8f9;
        }
      `}</style>

      {/* Header */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid #e2e8f0',
      }}>
        <div style={{
          padding: '14px 40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          maxWidth: 1400,
          margin: '0 auto',
        }}>
          <div onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #06b6d4 0%, #2563eb 100%)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 800,
              fontSize: 16,
              boxShadow: '0 4px 12px rgba(6, 182, 212, 0.3)',
            }}>
              F
            </div>
            <span className="fh-heading" style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
              Freelance<span style={{ color: '#06b6d4' }}>Hub</span>
            </span>
          </div>

          <nav style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
            <span onClick={() => navigate('/')} style={{ fontSize: 14.5, fontWeight: 500, color: '#475569', cursor: 'pointer' }}>Home</span>
            <span onClick={() => handleDashboardNav()} style={{ fontSize: 14.5, fontWeight: 500, color: '#475569', cursor: 'pointer' }}>Find Freelancers</span>
            <span onClick={() => handleDashboardNav()} style={{ fontSize: 14.5, fontWeight: 500, color: '#475569', cursor: 'pointer' }}>Find Jobs</span>
            <span style={{ fontSize: 14.5, fontWeight: 700, color: '#06b6d4', cursor: 'pointer' }}>Categories</span>
            <span onClick={() => navigate('/#how-it-works')} style={{ fontSize: 14.5, fontWeight: 500, color: '#475569', cursor: 'pointer' }}>How It Works</span>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {isAuthenticated ? (
              <button
                className="fh-btn-cyan"
                onClick={() => navigate(user?.role === 'freelancer' ? '/freelancer/dashboard' : '/dashboard')}
                style={{ padding: '9px 20px', borderRadius: 8, fontSize: 14 }}
              >
                Go to Dashboard →
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  style={{ background: 'none', border: 'none', color: '#0f172a', fontWeight: 600, fontSize: 14, cursor: 'pointer', padding: '8px 12px' }}
                >
                  Login
                </button>
                <button
                  className="fh-btn-cyan"
                  onClick={() => navigate('/register')}
                  style={{ padding: '9px 22px', borderRadius: 8, fontSize: 14 }}
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero & Search */}
      <section style={{
        background: 'radial-gradient(circle at 50% 0%, rgba(6, 182, 212, 0.1) 0%, #f8fafc 75%)',
        padding: '48px 40px 40px',
        borderBottom: '1px solid #e2e8f0',
      }}>
        <div style={{ maxWidth: 1300, margin: '0 auto' }}>
          <button
            onClick={() => navigate('/#categories')}
            style={{
              background: 'none',
              border: 'none',
              color: '#0891b2',
              fontWeight: 700,
              fontSize: 13.5,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: 0,
              marginBottom: 18,
            }}
          >
            <Icon name="arrowLeft" size={15} color="#0891b2" /> Back to Home
          </button>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 20, marginBottom: 28 }}>
            <div>
              <h1 className="fh-heading" style={{ fontSize: 36, fontWeight: 800, color: '#0f172a', margin: '0 0 8px', letterSpacing: '-0.02em' }}>
                Explore All Talent Categories
              </h1>
              <p style={{ fontSize: 15.5, color: '#64748b', margin: 0, maxWidth: 640 }}>
                Browse {allCategoryList.length} specialized technical, creative, and growth domains. Pick a category to view vetted freelancers, open projects, services, and pricing.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '10px 16px', textAlign: 'center' }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#06b6d4' }}>{allCategoryList.length}</div>
                <div style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>Categories</div>
              </div>
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '10px 16px', textAlign: 'center' }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#0f172a' }}>
                  {loadingLive ? '...' : liveFreelancers.length > 0 ? liveFreelancers.length : '17,790+'}
                </div>
                <div style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>
                  {liveFreelancers.length > 0 ? 'Live Talents' : 'Freelancers'}
                </div>
              </div>
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '10px 16px', textAlign: 'center' }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#10b981' }}>
                  {loadingLive ? '...' : liveJobs.length}
                </div>
                <div style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>Open Jobs</div>
              </div>
            </div>
          </div>

          {/* Search & Domain Filter */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              background: '#ffffff',
              border: '2px solid #06b6d4',
              borderRadius: 14,
              padding: '8px 16px',
              gap: 12,
              maxWidth: 720,
              boxShadow: '0 8px 20px -6px rgba(6, 182, 212, 0.18)',
            }}>
              <Icon name="search" size={20} color="#06b6d4" />
              <input
                type="text"
                placeholder="Search categories, skills (React, Figma, AWS), or services..."
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  fontSize: 14.5,
                  color: '#0f172a',
                  background: 'transparent',
                }}
              />
              {query && (
                <button
                  onClick={() => handleQueryChange('')}
                  style={{
                    background: '#f1f5f9',
                    border: 'none',
                    borderRadius: 8,
                    padding: '4px 10px',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#475569',
                    cursor: 'pointer',
                  }}
                >
                  Clear
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {DOMAIN_GROUPS.map((group) => {
                const isActive = activeGroup === group;
                return (
                  <button
                    key={group}
                    onClick={() => setActiveGroup(group)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 99,
                      border: isActive ? '1.5px solid #06b6d4' : '1px solid #cbd5e1',
                      background: isActive ? '#ecfeff' : '#ffffff',
                      color: isActive ? '#0891b2' : '#475569',
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {group}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section style={{ padding: '48px 40px 70px', maxWidth: 1300, margin: '0 auto' }}>
        {filteredCategories.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '60px 24px',
            background: '#f8fafc',
            borderRadius: 16,
            border: '1px solid #e2e8f0',
          }}>
            <div style={{ fontSize: 36, marginBottom: 10 }}>🔍</div>
            <h3 className="fh-heading" style={{ fontSize: 20, fontWeight: 700, margin: '0 0 8px' }}>
              No matching categories found
            </h3>
            <p style={{ color: '#64748b', fontSize: 14, margin: '0 0 20px' }}>
              Try another keyword like "React", "UI/UX", "AI", or reset the filter.
            </p>
            <button
              className="fh-btn-cyan"
              onClick={() => { handleQueryChange(''); setActiveGroup('All Categories'); }}
              style={{ padding: '10px 22px', borderRadius: 10, fontSize: 14 }}
            >
              Show All Categories
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 22 }}>
            {filteredCategories.map((cat) => {
              const matchedFreelancers = liveFreelancers.filter((f) =>
                matchesCategory([f.role, ...(f.skills || [])], cat)
              ).length;
              const matchedJobs = liveJobs.filter((j) =>
                matchesCategory([j.category, j.title, ...(j.skills || [])], cat)
              ).length;

              return (
                <div
                  key={cat.slug}
                  className="fh-cat-card"
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(`/categories/${cat.slug}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/categories/${cat.slug}`);
                    }
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                      <div style={{
                        width: 46,
                        height: 46,
                        borderRadius: 12,
                        background: '#ecfeff',
                        color: '#06b6d4',
                        display: 'grid',
                        placeItems: 'center',
                      }}>
                        <Icon name={cat.icon} size={22} />
                      </div>
                      <span style={{
                        fontSize: 11.5,
                        fontWeight: 700,
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        color: '#475569',
                        padding: '4px 10px',
                        borderRadius: 99,
                      }}>
                        ★ {cat.rating.replace(' Rating', '')}
                      </span>
                    </div>

                    <h2 className="fh-heading" style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', margin: '0 0 4px' }}>
                      {cat.displayTitle}
                    </h2>
                    <p style={{ fontSize: 12.5, color: '#0891b2', fontWeight: 600, margin: '0 0 10px' }}>
                      {cat.popularCount}
                      {matchedFreelancers > 0 ? ` • ${matchedFreelancers} live online` : ''}
                      {matchedJobs > 0 ? ` • ${matchedJobs} open jobs` : ''}
                    </p>
                    <p style={{ fontSize: 13.5, color: '#64748b', margin: '0 0 16px', lineHeight: 1.5 }}>
                      {cat.summary}
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                      {cat.skills.slice(0, 4).map((skill) => (
                        <button
                          key={skill}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/categories/${cat.slug}?skill=${encodeURIComponent(skill)}`);
                          }}
                          style={{
                            background: '#f1f5f9',
                            border: '1px solid #e2e8f0',
                            color: '#334155',
                            fontSize: 11.5,
                            fontWeight: 600,
                            padding: '4px 10px',
                            borderRadius: 99,
                            cursor: 'pointer',
                          }}
                        >
                          {skill}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{
                    borderTop: '1px solid #f1f5f9',
                    paddingTop: 14,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                    <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>
                      {cat.services.length} Services
                    </span>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: '#06b6d4', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      Explore <Icon name="arrowRight" size={14} color="#06b6d4" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default CategoriesPage;

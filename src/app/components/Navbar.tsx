import { lazy, Suspense, useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { Menu, X, UserCircle } from 'lucide-react';
import { trackCtaClick, trackZaloClick } from '@/lib/analytics';
import { SITE_ZALO_URL } from '@/data/siteContact';
import { AIRPORT_PATH } from '@/data/airportTransfer.mjs';
import type { Session } from '@supabase/supabase-js';

const AuthModal = lazy(() => import('./AuthModal'));

// Read Supabase session from localStorage synchronously to avoid auth flash on hydration
function getStoredSession(): Session | null {
  try {
    const url = import.meta.env.VITE_SUPABASE_URL as string;
    const ref = url?.match(/https?:\/\/([^.]+)/)?.[1];
    if (!ref) return null;
    const raw = localStorage.getItem(`sb-${ref}-auth-token`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session & { expires_at?: number };
    if (!parsed?.access_token) return null;
    if (parsed.expires_at && parsed.expires_at * 1000 < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

const navLinks = [
  { href: '/xe', label: 'Thuê xe tự lái' },
  { href: AIRPORT_PATH, label: 'Xe sân bay' },
  { href: '/di-dau', label: 'Đi đâu' },
  { href: '/lap-ke-hoach-chuyen-di', label: 'Lập chuyến đi' },
  { href: '/thue-xe-thang', label: 'Thuê xe tháng' },
  { href: '/hop-tac', label: 'Hợp tác chủ xe' },
  { href: '/gioi-thieu', label: 'Giới thiệu' },
  { href: '/lien-he', label: 'Liên hệ' },
  { href: '/blog', label: 'Blog', staticPage: true },
  { href: '/tai-khoan', label: 'Tài khoản của tôi' },
];

const desktopNavHrefs = new Set([
  '/xe',
  AIRPORT_PATH,
  '/di-dau',
  '/lap-ke-hoach-chuyen-di',
  '/thue-xe-thang',
  '/blog',
]);

interface NavbarProps {
  collapseAtLg?: boolean;
  reloadDocument?: boolean;
  useServerSnapshot?: boolean;
  campaign?: { links: { href: string; label: string }[]; cta: { href: string; label: string } };
}
export default function Navbar({ collapseAtLg = false, useServerSnapshot = false, reloadDocument = false, campaign }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [session, setSession] = useState<Session | null>(() => useServerSnapshot ? null : getStoredSession());
  const [showAuthModal, setShowAuthModal] = useState(false);
  const needsAuthSubscription = !useServerSnapshot || showAuthModal || Boolean(session);
  const location = useLocation();
  const desktopDisplay = collapseAtLg ? 'hidden lg:flex' : 'hidden md:flex';
  const mobileDisplay = collapseAtLg ? 'lg:hidden' : 'md:hidden';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!useServerSnapshot) return;
    const syncStoredSession = () => setSession(getStoredSession());
    syncStoredSession();
    window.addEventListener('storage', syncStoredSession);
    return () => window.removeEventListener('storage', syncStoredSession);
  }, [useServerSnapshot]);

  useEffect(() => {
    if (!needsAuthSubscription) return;
    let active = true;
    let unsubscribe: (() => void) | undefined;

    void import('@/lib/supabase').then(({ supabase }) => {
      if (!active) return;
      void supabase.auth.getSession().then(({ data }) => {
        if (active) setSession(data.session);
      });
      const { data: listener } = supabase.auth.onAuthStateChange((_e, nextSession) => {
        if (active) setSession(nextSession);
      });
      unsubscribe = () => listener.subscription.unsubscribe();
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [needsAuthSubscription]);

  return (
    <nav aria-label="Điều hướng chính" className={`fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm transition-shadow ${scrolled ? 'shadow-sm' : ''} border-b border-gray-100`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
      >
        Bỏ qua menu
      </a>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" reloadDocument={reloadDocument} className="flex items-center" aria-label="Car Match">
            <img
              src="/brand/carmatch-lockup-navy.png"
              alt="Car Match logo màu navy"
              width="288"
              height="66"
              decoding="async"
              className="h-9 w-auto object-contain"
            />
            <span className="sr-only">Trang chủ Car Match</span>
          </Link>

          {/* Desktop Menu */}
          <div className={`${desktopDisplay} items-center gap-6 lg:gap-8`}>
            {campaign ? campaign.links.map(({ href, label }) => (
              <a className="tet-nav-link" key={href} href={href}>{label}</a>
            )) : navLinks.filter(link => desktopNavHrefs.has(link.href)).map((link) => {
              const className = `text-sm font-medium transition-colors ${
                location.pathname === link.href
                  ? 'text-brand-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`;

              return link.staticPage ? (
                <a key={link.href} href={link.href} className={className}>
                  {link.label}
                </a>
              ) : (
                <Link key={link.href} to={link.href} className={className}>
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* CTA */}
          <div className={`${desktopDisplay} items-center gap-3`} suppressHydrationWarning>
            {campaign ? <a className="tet-btn tet-btn-red" href={campaign.cta.href}>{campaign.cta.label}</a> : <>
            {session ? (
              <Link
                to="/tai-khoan"
                aria-label="Tài khoản"
                className={`p-1 rounded-full transition-colors ${
                  location.pathname === '/tai-khoan' ? 'ring-2 ring-brand-600' : ''
                }`}
              >
                {session.user.user_metadata?.avatar_url ? (
                  <img
                    src={session.user.user_metadata.avatar_url as string}
                    alt="Tài khoản"
                    className="w-7 h-7 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-bold">
                    {((session.user.user_metadata?.full_name as string) ?? session.user.email ?? 'U')[0].toUpperCase()}
                  </div>
                )}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                aria-label="Đăng nhập"
                className="p-2 rounded-full transition-colors text-gray-500 hover:text-gray-800"
              >
                <UserCircle className="w-5 h-5" />
              </button>
            )}
            <a
              href={SITE_ZALO_URL}
              target="_blank"
              rel="me noopener noreferrer"
              onClick={() => trackZaloClick('navbar_desktop')}
              className="hidden px-3 py-2 text-sm font-semibold text-gray-600 transition-colors hover:text-brand-700 lg:inline-flex"
              data-cta="navbar-zalo"
            >
              Hỗ trợ Zalo<span className="sr-only"> từ thanh điều hướng</span>
            </a>
            <Link
              to="/xe"
              onClick={() => trackCtaClick('navbar_direct_booking', { target_path: '/xe' })}
              className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
              data-cta="navbar-direct-booking"
            >
              Đặt xe trực tiếp
            </Link>
            </>}
          </div>

          {campaign && <a className={`${mobileDisplay} tet-nav-mobile-cta`} href={campaign.cta.href}>{campaign.cta.label}</a>}
          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`${mobileDisplay} text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors`}
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div id="mobile-navigation" className={`${mobileDisplay} bg-white border-t border-gray-100`}>
          <div className="px-4 py-3 space-y-1">
            {campaign ? campaign.links.map(({ href, label }) => <a key={href} href={href} onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-11 items-center px-3 text-sm font-semibold">{label}</a>) : <>
            {navLinks.filter(l => l.href !== '/tai-khoan').map((link) => {
              const className = `block px-3 py-2.5 text-sm rounded-lg font-medium transition-colors ${
                location.pathname === link.href
                  ? 'text-brand-600 bg-brand-50'
                  : 'text-gray-700 hover:bg-gray-50'
              }`;

              return link.staticPage ? (
                <a key={link.href} href={link.href} className={className}>
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={className}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* Account link mobile */}
            {session ? (
              <Link
                to="/tai-khoan"
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2.5 text-sm rounded-lg font-medium transition-colors ${
                  location.pathname === '/tai-khoan' ? 'text-brand-600 bg-brand-50' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                Tài khoản của tôi
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); setShowAuthModal(true); }}
                className="block w-full text-left px-3 py-2.5 text-sm rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Đăng nhập
              </button>
            )}

            <div className="grid grid-cols-2 gap-2 pt-3 pb-1">
              <Link
                to="/xe"
                onClick={() => {
                  setMobileMenuOpen(false);
                  trackCtaClick('navbar_mobile_direct_booking', { target_path: '/xe' });
                }}
                className="flex min-h-12 items-center justify-center rounded-full bg-brand-600 px-4 text-center text-sm font-semibold text-white transition-colors hover:bg-brand-700"
              >
                Đặt xe trên web
              </Link>
              <a
                href={SITE_ZALO_URL}
                target="_blank"
                rel="me noopener noreferrer"
                onClick={() => trackZaloClick('navbar_mobile')}
                className="flex min-h-12 items-center justify-center rounded-full border border-gray-200 bg-white px-4 text-center text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
              >
                Hỗ trợ qua Zalo
              </a>
            </div>
            </>}
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <Suspense fallback={null}>
          <AuthModal onClose={() => setShowAuthModal(false)} />
        </Suspense>
      )}
    </nav>
  );
}

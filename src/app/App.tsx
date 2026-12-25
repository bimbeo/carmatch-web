import { AIRPORT_PATH } from '../data/airportTransfer.mjs';
import { Component, lazy, Suspense, useEffect, useLayoutEffect, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router';
import Home from './pages/Home';
import { watchWebsiteCopy } from '../lib/editorialRuntime.mjs';
import { trackPageView } from '../lib/analytics';
import { wave2LocalRentalAreas } from '../data/localRentalExpansionAreas';

import driverServices from '../data/driverServices.json';
import rentalResources from '../data/rentalResources.json';
import internationalPages from '../data/internationalPages.json';
const InternationalRental = lazy(() => import('./pages/InternationalRental'));
import rentalPages from '../data/rentalPages.json';
const DriverService = lazy(() => import('./pages/DriverService'));
const RentalPlanner = lazy(() => import('./pages/RentalPlanner'));
const HanoiAirportTransfer = lazy(() => import('./pages/HanoiAirportTransfer'));
const BusinessMonthly = lazy(() => import('./pages/BusinessMonthly'));
const RentalResources = lazy(() => import('./pages/RentalResources'));
const HandoverChecklist = lazy(() => import('./pages/HandoverChecklist'));
const Fleet = lazy(() => import('./pages/Fleet'));
const CarDetail = lazy(() => import('./pages/CarDetail'));
const GoWhere = lazy(() => import('./pages/GoWhere'));
const GoWhereCollection = lazy(() => import('./pages/GoWhereCollection'));
const GoWhereDetail = lazy(() => import('./pages/GoWhereDetail'));
const TripFinder = lazy(() => import('./pages/TripFinder'));
const B2B = lazy(() => import('./pages/B2B'));
const ElectricRental = lazy(() => import('./pages/ElectricRental'));
const SevenSeatRental = lazy(() => import('./pages/SevenSeatRental'));
const LocalRental = lazy(() => import('./pages/LocalRental'));
const About = lazy(() => import('./pages/About'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const Partner = lazy(() => import('./pages/Partner'));
const TetOwnerPartnership = lazy(() => import('./pages/TetOwnerPartnership'));
const AirportTransfer = lazy(() => import('./pages/AirportTransfer'));
const TetRental = lazy(() => import('./pages/TetRental'));
const BookingConfirm = lazy(() => import('./pages/BookingConfirm'));
const Policy = lazy(() => import('./pages/Policy'));
const FAQ = lazy(() => import('./pages/FAQ'));
const Contact = lazy(() => import('./pages/Contact'));
const Account = lazy(() => import('./account/Pilot'));
const ReEngagement = lazy(() => import('./pages/ReEngagement'));

const chunkReloadKey = 'carmatch-chunk-reload-attempted';

function LegacyAdminRedirect() {
  const destination = window.location.hostname === 'localhost'
    ? 'http://localhost:5173/website-conversion'
    : 'https://app.carmatch.vn/website-conversion';

  useEffect(() => {
    window.location.replace(destination);
  }, [destination]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-6 text-center">
      <div>
        <p className="text-gray-700 font-medium mb-4">Đang mở trang Chuyển đổi website trong app Car Match…</p>
        <a className="text-brand-600 font-semibold underline" href={destination}>Mở ngay</a>
      </div>
    </div>
  );
}

function isRecoverableChunkError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Loading chunk/i.test(message);
}

async function clearStaleAppCache({ resetReloadAttempt = false } = {}) {
  if (resetReloadAttempt) sessionStorage.removeItem(chunkReloadKey);

  if ('serviceWorker' in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((registration) => registration.unregister()));
  }

  if ('caches' in window) {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));
  }
}

function reloadFresh() {
  void clearStaleAppCache({ resetReloadAttempt: true }).finally(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('_cm_refresh', Date.now().toString());
    window.location.replace(url.toString());
  });
}

class AppErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    if (!isRecoverableChunkError(error)) return;

    if (sessionStorage.getItem(chunkReloadKey)) return;

    sessionStorage.setItem(chunkReloadKey, '1');
    void clearStaleAppCache().finally(() => window.location.reload());
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="min-h-screen flex items-center justify-center bg-white px-6 text-center">
        <div>
          <p className="text-gray-700 font-medium mb-4">Trang vừa được cập nhật. Tải lại để tiếp tục.</p>
          <button
            type="button"
            onClick={reloadFresh}
            className="px-5 py-2.5 rounded-full bg-brand-600 text-white font-semibold"
          >
            Tải lại trang
          </button>
        </div>
      </div>
    );
  }
}

function ScrollToTop() {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useLayoutEffect(() => {
    if (hash) {
      requestAnimationFrame(() => {
        const target = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (target) {
          target.scrollIntoView({ block: 'start' });
          return;
        }

        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      });
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname, search, hash]);

  return null;
}

function RouteAnalytics() {
  const { pathname, search } = useLocation();
  useEffect(() => pathname === '/tai-khoan' ? undefined : watchWebsiteCopy(pathname), [pathname]);

  useEffect(() => {
    if (pathname === '/admin' || pathname === '/tai-khoan') return;
    trackPageView({
      page_path: `${pathname}${search}`,
      page_title: document.title,
    });
  }, [pathname, search]);

  return null;
}

export default function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <RouteAnalytics />
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" /></div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/xe" element={<Fleet />} />
            <Route path="/en/hanoi-airport-transfer" element={<HanoiAirportTransfer />} />
            {internationalPages.map(page => (
              <Route key={page.key} path={page.path} element={<InternationalRental key={page.key} page={page} />} />
            ))}
            <Route path="/thue-xe-thang-cho-doanh-nghiep-ha-noi" element={<BusinessMonthly />} />
            {rentalResources.map(page => (
              <Route key={page.key} path={page.path} element={<RentalResources key={page.key} page={page} />} />
            ))}
            <Route path="/tai-lieu/checklist-nhan-tra-xe-tu-lai" element={<HandoverChecklist />} />
            {rentalPages.map(page => (
              <Route key={page.key} path={page.path} element={<RentalPlanner key={page.key} page={page} />} />
            ))}
            {driverServices.map(page => (
              <Route key={page.path} path={page.path} element={<DriverService key={page.path} page={page} />} />
            ))}
            <Route path={AIRPORT_PATH} element={<AirportTransfer />} />
            <Route path="/xe/:slug" element={<CarDetail />} />
            <Route path="/di-dau" element={<GoWhere />} />
            <Route path="/di-dau/chu-de/:slug" element={<GoWhereCollection />} />
            <Route path="/di-dau/:slug" element={<GoWhereDetail />} />
            <Route path="/lap-ke-hoach-chuyen-di" element={<TripFinder />} />
            <Route path="/lap-ke-hoach-chuyen-di/:slug" element={<TripFinder />} />
            <Route path="/thue-xe-thang" element={<B2B />} />
            <Route path="/thue-xe-dien-ha-noi" element={<ElectricRental />} />
            <Route path="/thue-xe-7-cho-tu-lai-ha-noi" element={<SevenSeatRental />} />
            <Route path="/thue-xe-tu-lai-vinhomes-ocean-park" element={<LocalRental areaSlug="vinhomes-ocean-park" />} />
            <Route path="/thue-xe-tu-lai-vinhomes-smart-city" element={<LocalRental areaSlug="vinhomes-smart-city" />} />
            <Route path="/thue-xe-tu-lai-times-city" element={<LocalRental areaSlug="times-city" />} />
            <Route path="/thue-xe-tu-lai-ecopark" element={<LocalRental areaSlug="ecopark" />} />
            <Route path="/thue-xe-tu-lai-the-manor" element={<LocalRental areaSlug="the-manor-central-park" />} />
            {wave2LocalRentalAreas.map((area) => (
              <Route key={area.path} path={area.path} element={<LocalRental areaSlug={area.slug} />} />
            ))}
            <Route path="/gioi-thieu" element={<About />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/hop-tac" element={<Partner />} />
            <Route path="/hop-tac-chu-xe-cho-thue-tet" element={<TetOwnerPartnership />} />
            <Route path="/thue-xe-tu-lai-tet-ha-noi" element={<TetRental />} />
            <Route path="/dat-xe" element={<BookingConfirm />} />
            <Route path="/chinh-sach" element={<Policy />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/lien-he" element={<Contact />} />
            <Route path="/tai-khoan" element={<Account />} />
            <Route path="/chao-ban" element={<ReEngagement />} />
            <Route path="/admin" element={<LegacyAdminRedirect />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppErrorBoundary>
  );
}

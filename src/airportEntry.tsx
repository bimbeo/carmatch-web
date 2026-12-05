import { Suspense, useEffect } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import AirportTransfer from './app/pages/AirportTransfer';
import { trackPageView } from './lib/analytics';
import { scheduleWebVitalsTracking } from './lib/webVitals';
import './styles/airportEntry.css';

function AirportEntry() {
  useEffect(() => {
    trackPageView({ page_title: document.title });
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return <BrowserRouter><Suspense fallback={null}><AirportTransfer /></Suspense></BrowserRouter>;
}

const root = document.getElementById('root');
if (root?.dataset.prerendered === 'airport-transfer') {
  hydrateRoot(root, <AirportEntry />);
  scheduleWebVitalsTracking();
}

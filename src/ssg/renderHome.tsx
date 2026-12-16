import React from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router';
import AirportTransfer from '../app/pages/AirportTransfer';
import { AIRPORT_PATH } from '../data/airportTransfer.mjs';
import Home from '../app/pages/Home';
import Fleet from '../app/pages/Fleet';
import B2B from '../app/pages/B2B';
import ElectricRental from '../app/pages/ElectricRental';
import RentalPlanner from '../app/pages/RentalPlanner';
import HanoiAirportTransfer from '../app/pages/HanoiAirportTransfer';
import DriverService, { type DriverPage } from '../app/pages/DriverService';
import BusinessMonthly from '../app/pages/BusinessMonthly';
import servicePages from '../data/servicePages.json';
import internationalPages from '../data/internationalPages.json';
import rentalResources from '../data/rentalResources.json';
import RentalResources from '../app/pages/RentalResources';
import InternationalRental from '../app/pages/InternationalRental';
import HandoverChecklist from '../app/pages/HandoverChecklist';
import guide from '../data/handoverChecklist.json';
import type rentalPages from '../data/rentalPages.json';
import SevenSeatRental from '../app/pages/SevenSeatRental';
import LocalRental from '../app/pages/LocalRental';
import type { LocalHubSlug } from '../data/localHubsData';
import Contact from '../app/pages/Contact';
import About from '../app/pages/About';
import Partner from '../app/pages/Partner';
import TetOwnerPartnership from '../app/pages/TetOwnerPartnership';
import TetRental from '../app/pages/TetRental';
import CarDetail from '../app/pages/CarDetail';
import GoWhere from '../app/pages/GoWhere';
import GoWhereCollection from '../app/pages/GoWhereCollection';
import GoWhereDetail from '../app/pages/GoWhereDetail';
import TripFinder from '../app/pages/TripFinder';
import type { TravelContentState } from '../lib/travelContent';

type GlobalWithTravelContent = typeof globalThis & {
  __CM_INITIAL_TRAVEL_CONTENT__?: TravelContentState;
};

function withInitialTravelContent(travelContent: TravelContentState | undefined, render: () => string) {
  if (!travelContent) return render();

  const globalStore = globalThis as GlobalWithTravelContent;
  const previous = globalStore.__CM_INITIAL_TRAVEL_CONTENT__;
  globalStore.__CM_INITIAL_TRAVEL_CONTENT__ = travelContent;

  try {
    return render();
  } finally {
    if (previous) {
      globalStore.__CM_INITIAL_TRAVEL_CONTENT__ = previous;
    } else {
      delete globalStore.__CM_INITIAL_TRAVEL_CONTENT__;
    }
  }
}

export function renderHome(vehicles: unknown[]) {
  globalThis.__CM_INITIAL_VEHICLES__ = vehicles as typeof globalThis.__CM_INITIAL_VEHICLES__;

  try {
    return renderToString(
      <MemoryRouter initialEntries={['/']}>
        <Home />
      </MemoryRouter>,
    );
  } finally {
    delete globalThis.__CM_INITIAL_VEHICLES__;
  }
}

export function renderMonthlyRental(vehicles: unknown[]) {
  globalThis.__CM_INITIAL_VEHICLES__ = vehicles as typeof globalThis.__CM_INITIAL_VEHICLES__;

  try {
    return renderToString(
      <MemoryRouter initialEntries={['/thue-xe-thang']}>
        <B2B />
      </MemoryRouter>,
    );
  } finally {
    delete globalThis.__CM_INITIAL_VEHICLES__;
  }
}

export function renderElectricRental(vehicles: unknown[]) {
  globalThis.__CM_INITIAL_VEHICLES__ = vehicles as typeof globalThis.__CM_INITIAL_VEHICLES__;

  try {
    return renderToString(
      <MemoryRouter initialEntries={['/thue-xe-dien-ha-noi']}>
        <ElectricRental />
      </MemoryRouter>,
    );
  } finally {
    delete globalThis.__CM_INITIAL_VEHICLES__;
  }
}

export function renderChecklist() {
  return renderToString(<MemoryRouter initialEntries={[guide.path]}><HandoverChecklist /></MemoryRouter>);
}

export function renderRentalPlanner(page: typeof rentalPages[number], vehicles: unknown[]) {
  globalThis.__CM_INITIAL_VEHICLES__ = vehicles as typeof globalThis.__CM_INITIAL_VEHICLES__;
  try {
    return renderToString(
      <MemoryRouter initialEntries={[page.path]}>
        <RentalPlanner page={page} />
      </MemoryRouter>,
    );
  } finally {
    delete globalThis.__CM_INITIAL_VEHICLES__;
  }
}

export function renderSevenSeatRental(vehicles: unknown[]) {
  globalThis.__CM_INITIAL_VEHICLES__ = vehicles as typeof globalThis.__CM_INITIAL_VEHICLES__;

  try {
    return renderToString(
      <MemoryRouter initialEntries={['/thue-xe-7-cho-tu-lai-ha-noi']}>
        <SevenSeatRental />
      </MemoryRouter>,
    );
  } finally {
    delete globalThis.__CM_INITIAL_VEHICLES__;
  }
}

export function renderLocalRental(areaSlug: LocalHubSlug, routePath: string, vehicles: unknown[]) {
  globalThis.__CM_INITIAL_VEHICLES__ = vehicles as typeof globalThis.__CM_INITIAL_VEHICLES__;

  try {
    return renderToString(
      <MemoryRouter initialEntries={[routePath]}>
        <React.Suspense fallback={null}>
          <LocalRental areaSlug={areaSlug} />
        </React.Suspense>
      </MemoryRouter>,
    );
  } finally {
    delete globalThis.__CM_INITIAL_VEHICLES__;
  }
}

export function renderFleet(vehicles: unknown[]) {
  globalThis.__CM_INITIAL_VEHICLES__ = vehicles as typeof globalThis.__CM_INITIAL_VEHICLES__;

  try {
    return renderToString(
      <MemoryRouter initialEntries={['/xe']}>
        <Fleet />
      </MemoryRouter>,
    );
  } finally {
    delete globalThis.__CM_INITIAL_VEHICLES__;
  }
}

export function renderContact() {
  return renderToString(
    <MemoryRouter initialEntries={['/lien-he']}>
      <Contact />
    </MemoryRouter>,
  );
}

export function renderAbout() {
  return renderToString(
    <MemoryRouter initialEntries={['/gioi-thieu']}>
      <About />
    </MemoryRouter>,
  );
}

export function renderPartner() {
  return renderToString(
    <MemoryRouter initialEntries={['/hop-tac']}>
      <Partner />
    </MemoryRouter>,
  );
}

export function renderTetOwnerPartnership() {
  return renderToString(
    <MemoryRouter initialEntries={['/hop-tac-chu-xe-cho-thue-tet']}>
      <React.Suspense fallback={null}><TetOwnerPartnership /></React.Suspense>
    </MemoryRouter>,
  );
}

export function renderTetRental(vehicles: unknown[]) {
  globalThis.__CM_INITIAL_VEHICLES__ = vehicles as typeof globalThis.__CM_INITIAL_VEHICLES__;
  try {
    return renderToString(
      <MemoryRouter initialEntries={['/thue-xe-tu-lai-tet-ha-noi']}>
        <React.Suspense fallback={null}><TetRental /></React.Suspense>
      </MemoryRouter>,
    );
  } finally {
    delete globalThis.__CM_INITIAL_VEHICLES__;
  }
}

export function renderCarDetail(routePath: string, vehicles: unknown[]) {
  globalThis.__CM_INITIAL_VEHICLES__ = vehicles as typeof globalThis.__CM_INITIAL_VEHICLES__;

  try {
    return renderToString(
      <MemoryRouter initialEntries={[routePath]}>
        <Routes>
          <Route path="/xe/:slug" element={<CarDetail />} />
        </Routes>
      </MemoryRouter>,
    );
  } finally {
    delete globalThis.__CM_INITIAL_VEHICLES__;
  }
}

export function renderGoWhere(travelContent?: TravelContentState) {
  return withInitialTravelContent(travelContent, () => renderToString(
    <MemoryRouter initialEntries={['/di-dau']}>
      <GoWhere />
    </MemoryRouter>,
  ));
}

export function renderGoWhereDetail(routePath: string, travelContent?: TravelContentState) {
  return withInitialTravelContent(travelContent, () => renderToString(
    <MemoryRouter initialEntries={[routePath]}>
      <Routes>
        <Route path="/di-dau/:slug" element={<GoWhereDetail />} />
      </Routes>
    </MemoryRouter>,
  ));
}

export function renderGoWhereCollection(routePath: string, travelContent?: TravelContentState) {
  return withInitialTravelContent(travelContent, () => renderToString(
    <MemoryRouter initialEntries={[routePath]}>
      <Routes>
        <Route path="/di-dau/chu-de/:slug" element={<GoWhereCollection />} />
      </Routes>
    </MemoryRouter>,
  ));
}

export function renderTripFinder(routePath: string, vehicles: unknown[], travelContent: TravelContentState) {
  globalThis.__CM_INITIAL_VEHICLES__ = vehicles as typeof globalThis.__CM_INITIAL_VEHICLES__;

  try {
    return withInitialTravelContent(travelContent, () => renderToString(
      <MemoryRouter initialEntries={[routePath]}>
        <Routes>
          <Route path="/lap-ke-hoach-chuyen-di" element={<TripFinder />} />
          <Route path="/lap-ke-hoach-chuyen-di/:slug" element={<TripFinder />} />
        </Routes>
      </MemoryRouter>,
    ));
  } finally {
    delete globalThis.__CM_INITIAL_VEHICLES__;
  }
}


export function renderDriverService(page: DriverPage) {
  return renderToString(<MemoryRouter initialEntries={[page.path]}><DriverService page={page} /></MemoryRouter>);
}

export function renderServicePage(path: string, vehicles: unknown[]) {
  const resource = rentalResources.find(page => page.path === path);
  const international = internationalPages.find(page => page.path === path);
  globalThis.__CM_INITIAL_VEHICLES__ = vehicles as typeof globalThis.__CM_INITIAL_VEHICLES__;
  try {
    return renderToString(
      <MemoryRouter initialEntries={[path]}>
        {resource ? <RentalResources page={resource} /> : international ? <InternationalRental page={international} />
          : path === servicePages.english.path ? <HanoiAirportTransfer /> : <BusinessMonthly />}
      </MemoryRouter>,
    );
  } finally {
    delete globalThis.__CM_INITIAL_VEHICLES__;
  }
}

export function renderAirportTransfer() {
  return renderToString(
    <MemoryRouter initialEntries={[AIRPORT_PATH]}>
      <React.Suspense fallback={null}><AirportTransfer /></React.Suspense>
    </MemoryRouter>,
  );
}

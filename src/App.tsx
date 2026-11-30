import { Fragment } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { SiteLayout } from './components/Layout';
import { CalmHome } from './pages/home/CalmHome';
import { DefaultHome } from './pages/home/DefaultHome';
import { ExploreHome } from './pages/home/ExploreHome';
import { StandardHome } from './pages/home/StandardHome';
import * as P from './pages/SitePages';
import { AdminPage } from './pages/study/AdminPage';
import { DonePage, IntroPage, PreferencePage, QuestionnairePage, StartPage } from './pages/study/StudyPages';
import { RunProvider, useRun } from './study/RunContext';
import { TaskPanel } from './study/TaskPanel';
import { UrlParams } from './study/UrlParams';

function Home() {
  const { variant } = useRun();
  const C = { default: DefaultHome, calm: CalmHome, standard: StandardHome, explore: ExploreHome }[variant];
  return <C />;
}

/** Keeps participants on the right step (e.g. browser Back cannot reopen the intro mid-task). */
function Guard() {
  const { run } = useRun();
  const { pathname } = useLocation();
  if (!run || pathname === '/admin' || pathname === '/start') return null;
  if (run.phase === 'tasks' && pathname.startsWith('/study')) return <Navigate to="/" replace />;
  const expected = run.phase === 'intro' || run.phase === 'questionnaire' || run.phase === 'preference' ? `/study/${run.phase}` : null;
  if (expected && pathname !== expected) return <Navigate to={expected} replace />;
  return null;
}

function Site() {
  const { siteKey } = useRun();
  // siteKey changes at every task start, remounting the site so menus, carousels and search reset.
  return (
    <Fragment key={siteKey}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="products" element={<P.ProductsHub />} />
          <Route path="products/:slug" element={<P.CategoryPage />} />
          <Route path="buy" element={<P.BuyHub />} />
          <Route path="buy/shop" element={<P.ShopPage />} />
          <Route path="buy/dealers" element={<P.DealersPage />} />
          <Route path="support" element={<P.SupportHub />} />
          <Route path="support/demo-videos" element={<P.DemoVideos />} />
          <Route path="support/troubleshooting" element={<P.TroubleshootingIndex />} />
          <Route path="support/troubleshooting/:slug" element={<P.TroubleshootingCategory />} />
          <Route path="support/product-registration" element={<P.RegistrationPage />} />
          <Route path="support/service-appointment" element={<P.ServiceAppointment />} />
          <Route path="support/warranty" element={<P.WarrantyPage />} />
          <Route path="support/haismart" element={<P.HaismartPage />} />
          <Route path="support/manuals" element={<P.ManualsIndex />} />
          <Route path="support/manuals/:slug" element={<P.ManualsCategory />} />
          <Route path="about" element={<P.AboutHub />} />
          <Route path="about/:slug" element={<P.AboutPage />} />
          <Route path="news/:id" element={<P.NewsPage />} />
          <Route path="search" element={<P.SearchPage />} />
          <Route path="*" element={<P.NotFound />} />
        </Route>
        <Route path="start" element={<StartPage />} />
        <Route path="study/intro" element={<IntroPage />} />
        <Route path="study/questionnaire" element={<QuestionnairePage />} />
        <Route path="study/preference" element={<PreferencePage />} />
        <Route path="study/done" element={<DonePage />} />
        <Route path="admin" element={<AdminPage />} />
      </Routes>
    </Fragment>
  );
}

export default function App() {
  return (
    <RunProvider>
      <UrlParams />
      <Guard />
      <Site />
      <TaskPanel />
    </RunProvider>
  );
}

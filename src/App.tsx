/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { AppPage, ModalKind } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthTrialModal } from './components/AuthTrialModal';
import { ProductLandingPage } from './pages/ProductLandingPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { LiveDemoPage } from './pages/LiveDemoPage';
import { PricingPage } from './pages/PricingPage';
import { DocumentationPage } from './pages/DocumentationPage';

const VALID_PAGES: AppPage[] = [
  'product',
  'features',
  'live-demo',
  'pricing',
  'documentation',
];

function getInitialPage(): AppPage {
  const hash = window.location.hash.replace('#', '') as AppPage;
  return VALID_PAGES.includes(hash) ? hash : 'product';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>(getInitialPage);
  const [modalKind, setModalKind] = useState<ModalKind>(null);

  useEffect(() => {
    const onHashChange = () => {
      const next = window.location.hash.replace('#', '') as AppPage;
      if (VALID_PAGES.includes(next)) {
        setCurrentPage(next);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (page: AppPage) => {
    setCurrentPage(page);
    if (window.location.hash !== `#${page}`) {
      window.history.pushState(null, '', `#${page}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface font-sans">
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenModal={setModalKind}
      />

      <main className="w-full pt-16 flex-1 bg-background relative">
        {currentPage === 'product' && (
          <ProductLandingPage
            onNavigate={handleNavigate}
            onOpenModal={setModalKind}
          />
        )}
        {currentPage === 'features' && (
          <FeaturesPage
            onNavigate={handleNavigate}
            onOpenModal={setModalKind}
          />
        )}
        {currentPage === 'live-demo' && (
          <LiveDemoPage
            onNavigate={handleNavigate}
            onOpenModal={setModalKind}
          />
        )}
        {currentPage === 'pricing' && (
          <PricingPage onOpenModal={setModalKind} />
        )}
        {currentPage === 'documentation' && (
          <DocumentationPage
            onNavigate={handleNavigate}
            onOpenModal={setModalKind}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} onOpenModal={setModalKind} />

      <AuthTrialModal
        modalKind={modalKind}
        onClose={() => setModalKind(null)}
        onSwitchKind={setModalKind}
        onNavigate={handleNavigate}
      />
    </div>
  );
}

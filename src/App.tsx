import { useEffect, useState } from 'react';
import { ExplorerPage, type ExplorerTab } from './components/ExplorerPage';
import { LandingPage } from './components/LandingPage';

const VALID_TABS: ExplorerTab[] = [
  'antibiotic',
  'pathogen',
  'matrix',
  'antibiogram',
  'combos',
  'fungi',
  'quiz',
];

interface RouteState {
  view: 'landing' | 'explorer';
  tab?: ExplorerTab;
  antibioticId?: string;
  pathogenId?: string;
  view3d?: boolean;
}

function parseHash(): RouteState {
  const hash = window.location.hash || '#/';
  if (hash.startsWith('#/explorer')) {
    const qIdx = hash.indexOf('?');
    if (qIdx !== -1) {
      const params = new URLSearchParams(hash.slice(qIdx + 1));
      const tabParam = params.get('tab') as ExplorerTab | null;
      const tab: ExplorerTab =
        tabParam && VALID_TABS.includes(tabParam) ? tabParam : 'antibiotic';
      return {
        view: 'explorer',
        tab,
        antibioticId: params.get('drug') ?? undefined,
        pathogenId: params.get('bug') ?? undefined,
        view3d: params.get('mode') !== '2d',
      };
    }
    return { view: 'explorer', tab: 'antibiotic', view3d: true };
  }
  return { view: 'landing' };
}

export function App() {
  const [route, setRoute] = useState<RouteState>(parseHash);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleOpenExplorer = (opts?: {
    tab?: ExplorerTab;
    antibioticId?: string;
    pathogenId?: string;
    view3d?: boolean;
  }) => {
    const params = new URLSearchParams();
    if (opts?.tab) params.set('tab', opts.tab);
    if (opts?.antibioticId) params.set('drug', opts.antibioticId);
    if (opts?.pathogenId) params.set('bug', opts.pathogenId);
    if (opts?.view3d === false) params.set('mode', '2d');
    const qs = params.toString();
    window.location.hash = qs ? `#/explorer?${qs}` : '#/explorer';
    setRoute({
      view: 'explorer',
      tab: opts?.tab ?? 'antibiotic',
      antibioticId: opts?.antibioticId,
      pathogenId: opts?.pathogenId,
      view3d: opts?.view3d ?? true,
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleBackToLanding = () => {
    window.location.hash = '#/';
    setRoute({ view: 'landing' });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (route.view === 'landing') {
    return <LandingPage onOpenExplorer={handleOpenExplorer} />;
  }

  return (
    <ExplorerPage
      key={`${route.tab}-${route.antibioticId}-${route.pathogenId}-${route.view3d}`}
      initialTab={route.tab}
      initialAntibioticId={route.antibioticId}
      initialPathogenId={route.pathogenId}
      initialView3D={route.view3d}
      onBackToLanding={handleBackToLanding}
    />
  );
}

export default App;

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Layout } from './components/Layout';
import { Hoje } from './pages/Hoje';
import { Estudar } from './pages/Estudar';
import { Revisao } from './pages/Revisao';
import { lazy, Suspense } from 'react';
import { Sessao } from './pages/Sessao';
import { Caderno } from './pages/Caderno';
import { CadernoChat } from './pages/CadernoChat';
import { EditarErro } from './pages/EditarErro';
import { NovoSimulado } from './pages/NovoSimulado';
import { NovaRedacao } from './pages/NovaRedacao';
import { Materia } from './pages/Materia';
import { ThemeSync } from './components/ThemeSync';

// Recharts is heavy and only the Progresso page uses it: load that page on demand.
const Progresso = lazy(() => import('./pages/Progresso').then((m) => ({ default: m.Progresso })));
// The Edital tab and its settings screens are visited rarely; keeping them out of the main chunk
// keeps startup lean. All chunks are precached, so they load instantly, offline too.
const Edital = lazy(() => import('./pages/Edital').then((m) => ({ default: m.Edital })));
const ImportarEdital = lazy(() => import('./pages/ImportarEdital').then((m) => ({ default: m.ImportarEdital })));
const AjustesProva = lazy(() => import('./pages/AjustesProva').then((m) => ({ default: m.AjustesProva })));
const PlanosSemanais = lazy(() => import('./pages/PlanosSemanais').then((m) => ({ default: m.PlanosSemanais })));

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeSync />
      {/* BASE_URL is "/" locally and "/rumo-tjsp/" on GitHub Pages (set by the deploy build). */}
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Hoje />} />
            <Route path="estudar" element={<Estudar />} />
            {/* One subject page under both tabs, so the tab bar follows where it was opened. */}
            <Route path="estudar/:subjectId" element={<Materia />} />
            <Route path="edital/:subjectId" element={<Materia />} />
            <Route path="revisao" element={<Revisao />} />
            <Route path="revisao/caderno" element={<Caderno />} />
            <Route
              path="progresso"
              element={
                <Suspense fallback={null}>
                  <Progresso />
                </Suspense>
              }
            />
            <Route
              path="edital"
              element={
                <Suspense fallback={null}>
                  <Edital />
                </Suspense>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
          <Route path="sessao" element={<Sessao />} />
          <Route path="revisao/caderno/:subjectId" element={<CadernoChat />} />
          <Route path="revisao/erro/:id" element={<EditarErro />} />
          <Route path="progresso/simulado" element={<NovoSimulado />} />
          <Route path="progresso/redacao" element={<NovaRedacao />} />
          <Route
            path="edital/importar"
            element={
              <Suspense fallback={null}>
                <ImportarEdital />
              </Suspense>
            }
          />
          <Route
            path="edital/ajustes"
            element={
              <Suspense fallback={null}>
                <AjustesProva />
              </Suspense>
            }
          />
          <Route
            path="edital/planos"
            element={
              <Suspense fallback={null}>
                <PlanosSemanais />
              </Suspense>
            }
          />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

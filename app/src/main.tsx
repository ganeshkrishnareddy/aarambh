import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import './index.css';
import App from './App';
import Check from './pages/Check';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import SchemeDetail from './pages/SchemeDetail';
import Schemes from './pages/Schemes';
import { ProfileProvider } from './state/profile';

const to = (path: string) => <Navigate to={path} replace />;

// The checker and schemes load with the first page; guides, exams and tools load when opened.
const router = createBrowserRouter([
  {
    element: <App />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/check', element: <Check /> },
      { path: '/schemes', element: <Schemes /> },
      { path: '/schemes/:slug', element: <SchemeDetail /> },
      { path: '/documents', lazy: () => import('./pages/Documents').then((m) => ({ Component: m.DocumentsList })) },
      { path: '/documents/:id', lazy: () => import('./pages/Documents').then((m) => ({ Component: m.DocumentDetail })) },
      { path: '/services', lazy: () => import('./pages/Services').then((m) => ({ Component: m.default })) },
      { path: '/scholarships', lazy: () => import('./pages/Scholarships').then((m) => ({ Component: m.default })) },
      { path: '/exams', lazy: () => import('./pages/Exams').then((m) => ({ Component: m.ExamsList })) },
      { path: '/exams/:id', lazy: () => import('./pages/Exams').then((m) => ({ Component: m.ExamDetail })) },
      { path: '/tools/rank-predictor', lazy: () => import('./pages/RankPredictor').then((m) => ({ Component: m.default })) },
      { path: '/tools/photo-resizer', lazy: () => import('./pages/PhotoResizer').then((m) => ({ Component: m.default })) },
      { path: '/how-we-verify', lazy: () => import('./pages/HowWeVerify').then((m) => ({ Component: m.default })) },
      { path: '/passport', lazy: () => import('./pages/Passport').then((m) => ({ Component: m.default })) },
      { path: '/free-services', lazy: () => import('./pages/FreeServices').then((m) => ({ Component: m.default })) },
      { path: '/deadlines', lazy: () => import('./pages/Deadlines').then((m) => ({ Component: m.default })) },
      { path: '/resources', lazy: () => import('./pages/Resources').then((m) => ({ Component: m.default })) },
      { path: '/contact', lazy: () => import('./pages/Contact').then((m) => ({ Component: m.default })) },
      { path: '/about', lazy: () => import('./pages/About').then((m) => ({ Component: m.default })) },
      // Old URLs from the first Aarambh (also 301-redirected by Firebase Hosting).
      { path: '/legal/*', element: to('/about#privacy') },
      { path: '/my-data', element: to('/about#my-data') },
      { path: '/help', element: to('/contact') },
      { path: '/feedback', element: to('/contact') },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProfileProvider>
      <RouterProvider router={router} />
    </ProfileProvider>
  </StrictMode>,
);

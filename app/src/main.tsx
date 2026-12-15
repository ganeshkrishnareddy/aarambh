import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import './index.css';
import App from './App';
import Check from './pages/Check';
import Home from './pages/Home';
import HowWeVerify from './pages/HowWeVerify';
import NotFound from './pages/NotFound';
import SchemeDetail from './pages/SchemeDetail';
import Schemes from './pages/Schemes';
import { ProfileProvider } from './state/profile';

const router = createBrowserRouter([
  {
    element: <App />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/check', element: <Check /> },
      { path: '/schemes', element: <Schemes /> },
      { path: '/schemes/:slug', element: <SchemeDetail /> },
      { path: '/how-we-verify', element: <HowWeVerify /> },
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

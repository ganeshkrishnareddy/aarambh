import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import './index.css';
import { routes } from './routes';
import { ProfileProvider } from './state/profile';

const router = createBrowserRouter(routes);
const app = (
  <StrictMode>
    <ProfileProvider>
      <RouterProvider router={router} />
    </ProfileProvider>
  </StrictMode>
);

// Each page ships prerendered HTML for search engines and fast first paint. Keep it on screen
// until the router has loaded the page's code, then let React take over, so there is no blank flash.
const root = createRoot(document.getElementById('root')!);
if (router.state.initialized) root.render(app);
else {
  const stop = router.subscribe((s) => {
    if (!s.initialized) return;
    stop();
    root.render(app);
  });
}

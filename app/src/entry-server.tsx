// Build-time renderer: turns a URL into the page's HTML, using the same routes as the app.
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router';
import { routes } from './routes';
import { ProfileProvider } from './state/profile';

export async function render(path: string): Promise<string> {
  const handler = createStaticHandler(routes);
  const context = await handler.query(new Request('https://aarambh.sbs' + path));
  if (context instanceof Response) return '';
  const router = createStaticRouter(handler.dataRoutes, context);
  return renderToString(
    <StrictMode>
      <ProfileProvider>
        <StaticRouterProvider router={router} context={context} hydrate={false} />
      </ProfileProvider>
    </StrictMode>,
  );
}

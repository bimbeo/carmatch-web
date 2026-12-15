import { createRoot } from 'react-dom/client';
import SpecialRequest from './app/components/SpecialRequest';

// Direct blog visits use standalone HTML. Scope app styles to this form only.
const host = document.getElementById('hoi-gia');
if (host?.dataset.styles) {
  const shadow = host.attachShadow({ mode: 'open' });
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = host.dataset.styles;
  const mount = document.createElement('div');
  css.onload = () => createRoot(mount).render(<SpecialRequest kind="ownCar" />);
  shadow.append(css, mount);
}

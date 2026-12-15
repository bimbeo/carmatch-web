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
  // Tailwind's @property defaults do not cross the shadow boundary.
  const controls = document.createElement('style');
  controls.textContent = `
    section, input, select, textarea { border-style: solid; }
    input, select, textarea, button { border-radius: 0.75rem; scroll-margin-block: 7rem; }
    :is(input, select, textarea, button, a):focus-visible {
      outline: 2px solid #4338ca;
      outline-offset: 2px;
    }
  `;
  shadow.append(css, controls, mount);
}

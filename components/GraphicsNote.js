import { useEffect, useState } from 'react';
import { useHome } from '../lib/i18n';

const STORE = 'graphics-note';

// Which browser this is, as far as the way to its graphics setting goes. Phones,
// tablets and Safari have no such setting.
function whichBrowser() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return null;
  const agent = window.navigator.userAgent;
  if (/Firefox\//.test(agent)) return { firefox: true, address: 'about:preferences' };
  if (/Edg\//.test(agent)) return { address: 'edge://settings/system' };
  if (/Chrome\//.test(agent)) return { address: 'chrome://settings/system' };
  return null;
}

// Tells visitors whose browser draws without the graphics card how to turn it on.
// Web pages may not link to a browser's settings, so the address is there to copy.
export default function GraphicsNote() {
  const home = useHome();
  const words = home.graphics;
  const [browser, setBrowser] = useState(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORE)) return;
    } catch {
      // storage is blocked: show it every time
    }
    setBrowser(whichBrowser());
  }, []);

  if (!browser) return null;
  const hide = () => {
    setBrowser(null);
    try {
      window.localStorage.setItem(STORE, 'hidden');
    } catch {
      // it comes back next time
    }
  };
  // The setting goes by its name in the language of the browser, not of the page.
  const language = window.navigator.language.slice(0, 2);
  const name = words.setting[language] || words.setting.en;

  return (
    <div className="graphics-note">
      <p>
        {words.lighter} {browser.firefox ? words.firefox : words.chrome(name)}
      </p>
      <p>
        <code>{browser.address}</code>
        <button type="button" onClick={hide}>
          {words.hide}
        </button>
      </p>
    </div>
  );
}

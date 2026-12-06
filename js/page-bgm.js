/**
 * Standalone page BGM — same 124 BPM Conductor as the 3D stage.
 * Browsers require a gesture; the first click starts audio if the visitor
 * previously enabled BGM anywhere on the site.
 */
import { Conductor } from './conductor.js';

const STORAGE = 'bnb-page-bgm';
const conductor = new Conductor();
conductor.setVolume(0.48);

function init() {
  const btn = document.querySelector('[data-bgm]');
  if (!btn) return;
  const label = btn.querySelector('[data-bgm-label]');
  const sync = () => {
    const on = !!conductor.audioOn;
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', String(on));
    if (label) label.textContent = on ? 'BGM 켜기' : 'BGM 끄기';
  };
  let pending = false;
  try { pending = localStorage.getItem(STORAGE) === 'on'; } catch { /* ignore */ }
  const persist = (on) => { try { localStorage.setItem(STORAGE, on ? 'on' : 'off'); } catch { /* ignore */ } };

  const resume = async (e) => {
    if (e.target.closest('[data-bgm]')) return;
    document.removeEventListener('pointerdown', resume);
    pending = false;
    if (!conductor.audioOn) await conductor.setAudio(true);
    sync();
  };
  if (pending) document.addEventListener('pointerdown', resume);

  btn.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (pending) { pending = false; document.removeEventListener('pointerdown', resume); }
    if (conductor.audioOn) {
      await conductor.setAudio(false);
      persist(false);
    } else {
      await conductor.setAudio(true);
      persist(true);
    }
    sync();
  });

  sync();
  setInterval(() => conductor.update(), 250);
  window.__PAGE_BGM = { conductor, toggle: () => btn.click() };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

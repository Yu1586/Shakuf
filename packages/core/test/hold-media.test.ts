// @vitest-environment jsdom
/**
 * "Stop animations" keeps media paused after the first sweep. jsdom has no
 * playback, so this drives the events; real playback and real clicks are
 * covered in a browser (synthetic events are never `isTrusted`).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, unmount } from '../src/index.js';
import type { A11yWidget } from '../src/index.js';

let w: A11yWidget;
let pause: ReturnType<typeof vi.spyOn>;

const addVideo = (): HTMLVideoElement => document.body.appendChild(document.createElement('video'));
const fire = (el: Element, type: string): boolean => el.dispatchEvent(new Event(type));

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '<main><p>x</p></main>';
  pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  w = mount();
});
afterEach(() => {
  unmount();
  vi.restoreAllMocks();
});

describe('stopMotion holds media paused', () => {
  it('pauses media that starts, or is added, after the setting went on', () => {
    w.setPrefs({ stopMotion: 1 });
    const v = addVideo();
    fire(v, 'play');
    expect(pause).toHaveBeenCalledTimes(1);
    expect(pause.mock.contexts[0]).toBe(v);
  });

  it('leaves playback alone before the setting, after reset and after destroy', () => {
    const v = addVideo();
    fire(v, 'play');
    w.setPrefs({ stopMotion: 1 });
    w.reset();
    fire(v, 'play');
    w.setPrefs({ stopMotion: 1 });
    unmount();
    fire(v, 'play');
    expect(pause).not.toHaveBeenCalled();
  });

  it('does not take a scripted click for the visitor', () => {
    w.setPrefs({ stopMotion: 1 });
    const v = addVideo();
    v.click();
    fire(v, 'play');
    expect(pause).toHaveBeenCalledTimes(1);
  });

  it('ends a play-on-pause loop by hiding the third pause from the site', () => {
    const v = addVideo();
    const site = vi.fn(() => void fire(v, 'play'));
    v.addEventListener('pause', site);
    pause.mockImplementation(() => void fire(v, 'pause'));
    w.setPrefs({ stopMotion: 1 });
    fire(v, 'play');
    expect(pause).toHaveBeenCalledTimes(3);
    expect(site).toHaveBeenCalledTimes(2);
  });
});

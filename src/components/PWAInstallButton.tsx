import React, {useState} from 'react';
import {Download, Share, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="gloss-btn-glass inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-medium text-amber-200 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="h-3 w-3" aria-hidden="true" />
        <span>Install</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="gloss-btn-glass inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-medium text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Share className="h-3 w-3" aria-hidden="true" />
          <span>Install</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="glass-panel w-full max-w-sm rounded-2xl p-5 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <h3 id="ios-install-title" className="text-sm font-bold text-slate-50">
                  Install HM Pan Mahal on iOS
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                  aria-label="Close instructions"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-xs text-slate-300">
                <li>1. Tap the Share button in Safari.</li>
                <li>2. Select Add to Home Screen.</li>
                <li>3. Tap Add to use HM Pan Mahal offline.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="gloss-btn-gold mt-4 h-8 w-full rounded-lg text-xs font-semibold cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

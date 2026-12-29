import React, { useState, useEffect } from 'react';
import { Download, Share } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export default function PWAInstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
    } else {
      setShowGuide(true);
    }
  };

  if (isInstalled) {
    return null;
  }

  return (
    <>
      <button
        onClick={handleInstallClick}
        className="inline-flex items-center gap-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs px-2.5 sm:px-3.5 py-2 rounded-xl shadow-md transition-all cursor-pointer min-h-[44px] whitespace-nowrap shrink-0"
        title="Install University-Tutors App"
      >
        <Download className="w-4 h-4 shrink-0 text-orange-200" />
        <span className="font-sans">Install App</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-gray-100 text-left">
            <div className="flex items-center gap-3 mb-3">
              <img
                src="/pwa-192x192.png?v=3"
                alt="University Tutors App Icon"
                width={48}
                height={48}
                className="w-12 h-12 rounded-xl border border-orange-100 shadow-xs shrink-0 object-contain bg-white"
              />
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {isIOS ? 'Install on iPhone & iPad' : 'Install University Tutors App'}
                </h3>
                <p className="text-xs text-gray-500">Add to Home Screen for instant access</p>
              </div>
            </div>

            {isIOS ? (
              <ol className="mt-3 space-y-2.5 text-xs text-gray-700 list-decimal list-inside leading-relaxed">
                <li>
                  Tap the <strong className="text-gray-900">Share</strong> button <Share className="inline w-3.5 h-3.5 text-blue-600 mx-0.5 align-text-bottom" /> in Safari.
                </li>
                <li>
                  Scroll down and tap <strong className="text-gray-900">Add to Home Screen</strong>.
                </li>
                <li>
                  Confirm by tapping <strong className="text-gray-900">Add</strong> in the top-right corner.
                </li>
              </ol>
            ) : (
              <ol className="mt-3 space-y-2.5 text-xs text-gray-700 list-decimal list-inside leading-relaxed">
                <li>
                  Tap your browser menu (<strong className="text-gray-900">⋮</strong> three dots in Chrome/Edge).
                </li>
                <li>
                  Select <strong className="text-gray-900">Install app</strong> or <strong className="text-gray-900">Add to Home screen</strong>.
                </li>
                <li>
                  Enjoy full-screen offline access just like a native app!
                </li>
              </ol>
            )}

            <button
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold py-2.5 text-xs transition shadow-md cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}

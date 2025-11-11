
import React, { useState, useEffect } from 'react';
import { ShareIcon, CloseIcon } from './icons';

const InstallPwaPrompt: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
    const isInStandaloneMode = () => ('standalone' in window.navigator) && (window.navigator.standalone);
    const hasDismissed = () => localStorage.getItem('pwaInstallDismissed') === 'true';

    if (isIOS() && !isInStandaloneMode() && !hasDismissed()) {
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('pwaInstallDismissed', 'true');
    setIsVisible(false);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm rounded-lg shadow-lg bg-gray-800 border border-gray-700 text-white p-4 animate-fade-in-up">
      <div className="flex items-start">
        <div className="flex-1">
          <p className="text-sm font-semibold">Install the App</p>
          <p className="text-xs text-gray-400 mt-1">
            For the best experience, add this app to your Home Screen. Tap the{' '}
            <ShareIcon className="inline-block h-4 w-4 mx-px" /> button below, then scroll down and tap 'Add to Home Screen'.
          </p>
        </div>
        <button
          onClick={handleDismiss}
          className="ml-4 p-1 rounded-full text-gray-400 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
          aria-label="Dismiss"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default InstallPwaPrompt;

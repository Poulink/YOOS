import { useState, useEffect } from 'react';
import { AppState, DeviceType, UserSettings } from './types';
import { WelcomeScreen } from './components/WelcomeScreen';
import { WarningScreen } from './components/WarningScreen';
import { SetupScreen } from './components/SetupScreen';
import { OSLoading } from './components/OSLoading';
import { Desktop } from './components/Desktop';

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem('yoos_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.step === 'desktop') parsed.step = 'booting';
        return parsed;
      }
    } catch (e) {}
    return {
      step: 'welcome',
      deviceType: null,
      tourCompleted: false,
      settings: {
        username: '',
        language: 'ru',
        theme: 'dark',
        wifi: null,
        disk: null
      }
    };
  });

  useEffect(() => {
    localStorage.setItem('yoos_state', JSON.stringify(state));
  }, [state]);

  const handleDeviceSelected = (deviceType: DeviceType) => {
    setState(prev => ({ ...prev, deviceType, step: 'warnings' }));
  };

  const handleWarningsComplete = () => {
    setState(prev => ({ ...prev, step: 'setup' }));
  };

  const handleSetupComplete = (settings: UserSettings) => {
    setState(prev => ({ ...prev, settings, step: 'installing' }));
  };

  const handleInstallComplete = () => {
    setState(prev => ({ ...prev, step: 'booting' }));
  };

  const handleBootComplete = () => {
    setState(prev => ({ ...prev, step: 'desktop' }));
  };

  const handleTourComplete = () => {
    setState(prev => ({ ...prev, tourCompleted: true }));
  };

  // Safe checks
  if (state.step === 'welcome') {
    return <WelcomeScreen onComplete={handleDeviceSelected} />;
  }

  if (state.step === 'warnings') {
    return <WarningScreen onComplete={handleWarningsComplete} />;
  }

  if (state.step === 'setup' && state.deviceType) {
    return <SetupScreen deviceType={state.deviceType} onComplete={handleSetupComplete} />;
  }

  if (state.step === 'installing' && state.deviceType) {
    return <OSLoading 
             deviceType={state.deviceType} 
             isInstalling={true} 
             onComplete={handleInstallComplete} 
             settings={state.settings}
           />;
  }

  if (state.step === 'booting' && state.deviceType) {
    return <OSLoading 
             deviceType={state.deviceType} 
             isInstalling={false} 
             onComplete={handleBootComplete} 
             settings={state.settings}
           />;
  }

  const handleSettingsChange = (newSettings: UserSettings) => {
    setState(prev => ({ ...prev, settings: newSettings }));
  };

  const handleResetAllData = () => {
    localStorage.removeItem('yoos_state');
    localStorage.removeItem('yoos_files');
    setState({
      step: 'welcome',
      deviceType: null,
      tourCompleted: false,
      settings: {
        username: '',
        language: 'ru',
        theme: 'dark',
        wifi: null,
        disk: null
      }
    });
  };

  if (state.step === 'desktop' && state.deviceType) {
    return <Desktop 
             deviceType={state.deviceType} 
             settings={state.settings} 
             isFirstRun={!state.tourCompleted}
             onTourComplete={handleTourComplete}
             onSettingsChange={handleSettingsChange}
             onResetAllData={handleResetAllData}
           />;
  }

  return null;
}

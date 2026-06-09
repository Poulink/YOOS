import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './Button';
import { LANGUAGES, WIFI_NETWORKS } from '../data';
import { UserSettings, DeviceType } from '../types';
import { User, Globe, Palette, Wifi, Check, ChevronRight, HardDrive } from 'lucide-react';

interface SetupScreenProps {
  deviceType: DeviceType;
  onComplete: (settings: UserSettings) => void;
}

type SetupStage = 'name' | 'lang' | 'theme' | 'wifi' | 'disk';

export function SetupScreen({ deviceType, onComplete }: SetupScreenProps) {
  const osName = deviceType === 'pc' ? 'YOQOS' : 'YOOS';
  const [stage, setStage] = useState<SetupStage>('name');
  const [settings, setSettings] = useState<UserSettings>({
    username: '',
    language: 'ru',
    theme: 'dark',
    wifi: null,
    disk: null
  });

  const nextStage = () => {
    if (stage === 'name') {
      if (!settings.username.trim()) return;
      setStage('lang');
    } else if (stage === 'lang') {
      setStage('theme');
    } else if (stage === 'theme') {
      setStage('wifi');
    } else if (stage === 'wifi') {
      setStage('disk');
    } else if (stage === 'disk') {
      onComplete(settings);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col">
      {/* Header */}
      <header className="p-8 pb-4 flex justify-between items-center z-10 relative">
        <div className="text-2xl font-bold tracking-tighter flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-cyan-400 rounded-lg" />
          {osName} Setup
        </div>
        <div className="flex gap-2">
          {['name', 'lang', 'theme', 'wifi', 'disk'].map((s, i) => {
            const stages = ['name', 'lang', 'theme', 'wifi', 'disk'];
            const currentIndex = stages.indexOf(stage);
            const isActive = i === currentIndex;
            const isPast = i < currentIndex;
            
            return (
              <div 
                key={s} 
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  isActive ? 'w-12 bg-blue-500' : isPast ? 'w-6 bg-white/40' : 'w-6 bg-white/10'
                }`} 
              />
            );
          })}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 relative overflow-y-auto">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="w-full max-w-2xl relative z-10">
          <AnimatePresence mode="wait">
            
            {/* NAME STAGE */}
            {stage === 'name' && (
              <motion.div
                key="name"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                className="space-y-8 p-1 sm:p-4"
              >
                <div className="space-y-4 text-center sm:text-left">
                  <div className="inline-flex p-3 bg-white/5 rounded-2xl border border-white/10 mx-auto sm:mx-0">
                    <User className="w-8 h-8 text-blue-400" />
                  </div>
                  <h1 className="text-4xl font-semibold">Как к вам обращаться?</h1>
                  <p className="text-gray-400 text-lg">Это имя будет использоваться для создания учетной записи пользователя в {osName}.</p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4 mt-8 items-stretch sm:items-center">
                  <input
                    type="text"
                    autoFocus
                    value={settings.username}
                    onChange={e => setSettings({ ...settings, username: e.target.value })}
                    onKeyDown={e => e.key === 'Enter' && settings.username.trim() && nextStage()}
                    placeholder="Ваше имя"
                    className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-xl outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/20 transition-all placeholder:text-gray-600"
                  />
                  <Button 
                     disabled={!settings.username.trim()}
                     onClick={nextStage}
                     className="px-6 py-4 rounded-2xl flex items-center justify-center gap-2 text-base font-semibold shrink-0"
                  >
                    <span>Продолжить</span>
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* LANGUAGE STAGE */}
            {stage === 'lang' && (
              <motion.div
                key="lang"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                className="space-y-8"
              >
                <div className="space-y-4">
                  <div className="inline-flex p-3 bg-white/5 rounded-2xl border border-white/10">
                    <Globe className="w-8 h-8 text-blue-400" />
                  </div>
                  <h1 className="text-4xl font-semibold">Выберите язык</h1>
                  <p className="text-gray-400 text-lg">Язык интерфейса системы можно будет изменить позже.</p>
                </div>

                <div className="grid gap-4 mt-8">
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setSettings({ ...settings, language: lang.code });
                        setTimeout(nextStage, 300); // Auto advance
                      }}
                      className={`w-full flex items-center justify-between p-6 rounded-2xl border transition-all duration-300 text-left ${
                        settings.language === lang.code 
                          ? 'border-blue-500 bg-blue-500/10' 
                          : 'border-white/10 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <span className="text-xl">{lang.label}</span>
                      {settings.language === lang.code && <Check className="w-6 h-6 text-blue-500" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* THEME STAGE */}
            {stage === 'theme' && (
               <motion.div
                 key="theme"
                 initial={{ opacity: 0, x: 40 }}
                 animate={{ opacity: 1, x: 0 }}
                 exit={{ opacity: 0, x: -40 }}
                 className="space-y-8"
               >
                 <div className="space-y-4">
                   <div className="inline-flex p-3 bg-white/5 rounded-2xl border border-white/10">
                     <Palette className="w-8 h-8 text-blue-400" />
                   </div>
                   <h1 className="text-4xl font-semibold">Оформление</h1>
                   <p className="text-gray-400 text-lg">Выберите предпочтительную тему для {osName}.</p>
                 </div>
 
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
                    {/* Light Theme Card */}
                    <button
                      onClick={() => {
                        setSettings({ ...settings, theme: 'light' });
                        setTimeout(nextStage, 400);
                      }}
                      className={`relative aspect-video rounded-2xl border-2 transition-all p-1 overflow-hidden ${
                        settings.theme === 'light' ? 'border-blue-500' : 'border-transparent hover:border-white/20'
                      }`}
                    >
                      <div className="absolute inset-0 bg-gray-100 dark:bg-gray-200">
                        {/* Mock UI lines */}
                        <div className="h-6 bg-white w-full shadow-sm flex items-center px-4">
                           <div className="flex gap-1">
                             <div className="w-2 h-2 rounded-full bg-red-400"></div>
                             <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
                             <div className="w-2 h-2 rounded-full bg-green-400"></div>
                           </div>
                        </div>
                        <div className="p-4 flex gap-4">
                           <div className="w-24 h-32 bg-white rounded-lg shadow-sm border border-gray-200 p-2 space-y-2">
                              <div className="h-2 w-12 bg-gray-200 rounded"></div>
                              <div className="h-2 w-8 bg-gray-200 rounded"></div>
                           </div>
                           <div className="w-full space-y-2">
                             <div className="h-24 bg-blue-50 rounded-xl border border-blue-100"></div>
                           </div>
                        </div>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center bg-black/10 opacity-0 hover:opacity-100 transition-opacity backdrop-blur-sm">
                         <span className="bg-black text-white px-4 py-2 rounded-full font-medium">Светлая</span>
                      </div>
                      {settings.theme === 'light' && (
                        <div className="absolute bottom-4 right-4 bg-blue-500 p-1.5 rounded-full text-white shadow-lg">
                          <Check className="w-5 h-5" />
                        </div>
                      )}
                    </button>

                    {/* Dark Theme Card */}
                    <button
                      onClick={() => {
                        setSettings({ ...settings, theme: 'dark' });
                        setTimeout(nextStage, 400);
                      }}
                      className={`relative aspect-video rounded-2xl border-2 transition-all p-1 overflow-hidden ${
                        settings.theme === 'dark' ? 'border-blue-500' : 'border-transparent hover:border-white/20'
                      }`}
                    >
                      <div className="absolute inset-0 bg-gray-900">
                        {/* Mock UI lines */}
                        <div className="h-6 bg-black/50 w-full border-b border-white/10 flex items-center px-4">
                           <div className="flex gap-1">
                             <div className="w-2 h-2 rounded-full bg-red-500"></div>
                             <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                             <div className="w-2 h-2 rounded-full bg-green-500"></div>
                           </div>
                        </div>
                        <div className="p-4 flex gap-4">
                           <div className="w-24 h-32 bg-black/40 border border-white/10 rounded-lg p-2 space-y-2">
                              <div className="h-2 w-12 bg-white/10 rounded"></div>
                              <div className="h-2 w-8 bg-white/10 rounded"></div>
                           </div>
                           <div className="w-full space-y-2">
                             <div className="h-24 bg-blue-900/30 rounded-xl border border-blue-500/20"></div>
                           </div>
                        </div>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center bg-white/10 opacity-0 hover:opacity-100 transition-opacity backdrop-blur-sm">
                         <span className="bg-white text-black px-4 py-2 rounded-full font-medium">Темная</span>
                      </div>
                      {settings.theme === 'dark' && (
                        <div className="absolute bottom-4 right-4 bg-blue-500 p-1.5 rounded-full text-white shadow-lg">
                          <Check className="w-5 h-5" />
                        </div>
                      )}
                    </button>
                 </div>
               </motion.div>
            )}

            {/* WIFI STAGE */}
            {stage === 'wifi' && (
              <motion.div
                key="wifi"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                className="space-y-8"
              >
                <div className="space-y-4">
                  <div className="inline-flex p-3 bg-white/5 rounded-2xl border border-white/10">
                    <Wifi className="w-8 h-8 text-blue-400" />
                  </div>
                  <h1 className="text-4xl font-semibold">Подключение к сети</h1>
                  <p className="text-gray-400 text-lg">Выберите сеть для загрузки компонентов.</p>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden mt-8 max-h-[300px] overflow-y-auto">
                  {WIFI_NETWORKS.map((wifi, i) => (
                    <button
                      key={wifi}
                      onClick={() => setSettings({ ...settings, wifi })}
                      className={`w-full flex items-center justify-between p-4 px-6 border-b border-white/5 transition-all outline-none 
                        ${settings.wifi === wifi ? 'bg-blue-500/20' : 'hover:bg-white/10'} 
                        ${i === WIFI_NETWORKS.length - 1 ? 'border-b-0' : ''}`}
                    >
                      <div className="flex items-center gap-4">
                        <Wifi className={`w-5 h-5 ${settings.wifi === wifi ? 'text-blue-400' : 'text-gray-400'}`} />
                        <span className="text-lg">{wifi}</span>
                      </div>
                      {settings.wifi === wifi && <Check className="w-5 h-5 text-blue-500" />}
                    </button>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-4">
                   <button 
                     onClick={() => nextStage()} 
                     className="text-gray-500 hover:text-white transition-colors"
                   >
                     Пропустить
                   </button>
                   <Button 
                      onClick={() => nextStage()}
                      disabled={settings.wifi === null}
                   >
                     Подключиться и продолжить
                   </Button>
                </div>
              </motion.div>
            )}

            {/* DISK STAGE */}
            {stage === 'disk' && (
              <motion.div
                key="disk"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                className="space-y-8"
              >
                <div className="space-y-4">
                  <div className="inline-flex p-3 bg-white/5 rounded-2xl border border-white/10">
                    <HardDrive className="w-8 h-8 text-blue-400" />
                  </div>
                  <h1 className="text-4xl font-semibold">Где установить {osName}?</h1>
                  <p className="text-gray-400 text-lg">Выберите накопитель для установки системных компонентов.</p>
                </div>

                <div className="grid gap-4 mt-8">
                  {[
                    { id: 'disk0', name: 'Системный раздел (Рекомендуется)', size: '256 GB NVMe SSD', type: 'Primary' },
                    { id: 'disk1', name: 'Внешний накопитель', size: '1.02 TB USB-C', type: 'Secondary' }
                  ].map(disk => (
                    <button
                      key={disk.id}
                      onClick={() => setSettings({ ...settings, disk: disk.name })}
                      className={`w-full flex items-center justify-between p-6 rounded-2xl border transition-all duration-300 text-left ${
                        settings.disk === disk.name 
                          ? 'border-blue-500 bg-blue-500/10 shadow-[0_0_20px_rgba(37,99,235,0.2)]' 
                          : 'border-white/10 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <HardDrive className={`w-8 h-8 ${settings.disk === disk.name ? 'text-blue-400' : 'text-gray-400'}`} />
                        <div>
                           <div className="text-lg font-medium">{disk.name}</div>
                           <div className="text-sm opacity-60">{disk.size} • {disk.type}</div>
                        </div>
                      </div>
                      {settings.disk === disk.name && <Check className="w-6 h-6 text-blue-500" />}
                    </button>
                  ))}
                </div>

                <div className="flex justify-end pt-4">
                   <Button 
                      onClick={() => nextStage()}
                      disabled={settings.disk === null}
                   >
                     Начать установку
                   </Button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DeviceType, UserSettings } from '../types';

interface OSLoadingProps {
  deviceType: DeviceType;
  isInstalling: boolean;
  onComplete: () => void;
  settings: UserSettings;
}

export function OSLoading({ deviceType, isInstalling, onComplete, settings }: OSLoadingProps) {
  const osName = deviceType === 'pc' ? 'YOQOS' : 'YOOS';
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState(isInstalling ? 'Подготовка к установке...' : 'Запуск системы...');

  useEffect(() => {
    if (!isInstalling) {
      // Fast boot
      const timeouts = [
        setTimeout(() => setStatus('Инициализация сеанса...'), 800),
        setTimeout(() => setStatus('Добро пожаловать'), 1600),
        setTimeout(onComplete, 2200),
      ];
      return () => timeouts.forEach(clearTimeout);
    }

    // Elegant Installer Sequence
    const PHASES = [
      { p: 10, msg: 'Анализ конфигурации оборудования...' },
      { p: 25, msg: `Форматирование: ${settings?.disk || 'Системный раздел'}...` },
      { p: 40, msg: 'Копирование файлов ядра AOS...' },
      { p: 55, msg: 'Установка основных пакетов интерфейса...' },
      { p: 70, msg: 'Настройка защищенного профиля пользователя...' },
      { p: 85, msg: settings?.wifi ? `Подключение к сети ${settings.wifi}...` : 'Интеграция автономного ключа...' },
      { p: 95, msg: 'Оптимизация производительности...' },
      { p: 100, msg: 'Установка завершена. Перезагрузка...' },
    ];

    let currentPhase = 0;
    
    // Total installation time approx 8 seconds for smoothness
    const interval = setInterval(() => {
       setProgress(prev => {
         const targetP = PHASES[currentPhase].p;
         const step = prev + (targetP - prev) * 0.1; // Ease towards target
         
         if (Math.abs(targetP - step) < 1) {
            if (currentPhase < PHASES.length - 1) {
              currentPhase++;
              setStatus(PHASES[currentPhase].msg);
            } else if (step >= 99) {
              clearInterval(interval);
              setTimeout(onComplete, 1000);
            }
         }
         return step;
       });
    }, 50);

    return () => clearInterval(interval);
  }, [isInstalling, settings, onComplete]);

  // SVG Circular values
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="min-h-screen bg-[#020202] text-white flex flex-col items-center justify-center p-6 w-full relative">
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[20%] left-[20%] w-[600px] h-[600px] bg-blue-600/10 blur-[150px] rounded-full pointer-events-none" />
        <div className="absolute bottom-[20%] right-[20%] w-[400px] h-[400px] bg-cyan-600/10 blur-[120px] rounded-full pointer-events-none" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.05 }}
        className="relative z-10 flex flex-col items-center"
      >
        <div className="relative mb-8">
           {isInstalling && (
             <svg className="w-80 h-80 transform -rotate-90">
               {/* Background Circle */}
               <circle
                 cx="160"
                 cy="160"
                 r={radius}
                 className="stroke-white/5"
                 strokeWidth="4"
                 fill="none"
               />
               {/* Animated Progress Circle */}
               <motion.circle
                 cx="160"
                 cy="160"
                 r={radius}
                 className="stroke-blue-500"
                 strokeWidth="4"
                 strokeLinecap="round"
                 fill="none"
                 strokeDasharray={circumference}
                 animate={{ strokeDashoffset }}
                 transition={{ ease: "linear", duration: 0.1 }}
               />
             </svg>
           )}

           <div className={`absolute inset-0 flex items-center justify-center ${!isInstalling && 'relative w-64 h-64'}`}>
              <div className="w-32 h-32 bg-gradient-to-tr from-blue-600 to-cyan-400 rounded-[2.5rem] flex items-center justify-center shadow-[0_0_100px_rgba(37,99,235,0.4)]">
                <span className="text-5xl font-bold tracking-tighter text-white">Y<span className="opacity-70">O</span></span>
              </div>
           </div>
        </div>

        <div className="flex flex-col items-center gap-4 h-24">
           {isInstalling && (
             <div className="text-4xl font-light tracking-tight">{Math.round(progress)}%</div>
           )}
           <div className="h-6">
             <AnimatePresence mode="wait">
                <motion.div
                  key={status}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="text-gray-400 font-medium tracking-wide text-center"
                >
                  {status}
                </motion.div>
             </AnimatePresence>
           </div>
        </div>
      </motion.div>
    </div>
  );
}

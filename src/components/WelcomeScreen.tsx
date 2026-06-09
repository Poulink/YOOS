import { motion } from 'motion/react';
import { Monitor, Smartphone, Cpu } from 'lucide-react';
import { Button } from './Button';
import { DeviceType } from '../types';
import { useEffect, useState } from 'react';

interface WelcomeScreenProps {
  onComplete: (device: DeviceType) => void;
}

export function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const [detectedDevice, setDetectedDevice] = useState<DeviceType | null>(null);
  
  useEffect(() => {
    // Auto detect based on screen width or user agent
    const isMobile = window.innerWidth <= 768 || /Mobi|Android/i.test(navigator.userAgent);
    setDetectedDevice(isMobile ? 'mobile' : 'pc');
  }, []);

  const handleSelect = (device: DeviceType) => {
    onComplete(device);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-gray-900 to-black text-white"
    >
      <div className="max-w-2xl w-full text-center space-y-12">
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="inline-flex items-center justify-center p-4 bg-white/5 rounded-3xl backdrop-blur-xl border border-white/10 mb-6">
            <Cpu className="w-16 h-16 text-blue-500" />
          </div>
          <h1 className="text-5xl font-bold tracking-tight mb-4">
            Добро пожаловать
          </h1>
          <p className="text-xl text-gray-400 max-w-lg mx-auto">
            Официальный установщик операционных систем следующего поколения.
          </p>
        </motion.div>

        {detectedDevice && (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="space-y-6 bg-white/5 p-8 rounded-3xl border border-white/10 backdrop-blur-xl"
          >
            <p className="text-gray-300">
              Мы определили ваше устройство как: <strong className="text-white text-lg">{detectedDevice === 'pc' ? 'Компьютер' : 'Телефон'}</strong>
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Button 
                variant={detectedDevice === 'mobile' ? 'primary' : 'secondary'}
                onClick={() => handleSelect('mobile')}
                className="h-32 flex flex-col items-center justify-center gap-4"
              >
                <Smartphone className="w-8 h-8" />
                <span className="text-lg">Установить YOOS<br/><span className="text-sm opacity-70">(Mobile)</span></span>
              </Button>
              <Button 
                variant={detectedDevice === 'pc' ? 'primary' : 'secondary'}
                onClick={() => handleSelect('pc')}
                className="h-32 flex flex-col items-center justify-center gap-4"
              >
                <Monitor className="w-8 h-8" />
                <span className="text-lg">Установить YOQOS<br/><span className="text-sm opacity-70">(Desktop)</span></span>
              </Button>
            </div>
            
            <p className="text-sm text-gray-500 pt-4">
              Если определение неверное, выберите нужную версию вручную.
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

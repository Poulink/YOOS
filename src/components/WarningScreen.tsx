import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { Button } from './Button';
import { WARNINGS } from '../data';

interface WarningScreenProps {
  onComplete: () => void;
}

export function WarningScreen({ onComplete }: WarningScreenProps) {
  const [index, setIndex] = useState(0);
  const [showJoke, setShowJoke] = useState(false);

  const handleNext = () => {
    setIndex(prev => {
      if (prev < WARNINGS.length - 1) {
        return prev + 1;
      } else {
        setShowJoke(true);
        return prev;
      }
    });
  };

  const handleJokeComplete = async () => {
    // Try to enter fullscreen natively if supported and allowed
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (e) {
      console.log("Fullscreen not available or rejected");
    }
    onComplete();
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 sm:p-6 text-white overflow-y-auto relative">
      {/* Red ambient background to add tension */}
      <motion.div 
        animate={{ opacity: showJoke ? 0 : [0.1, 0.15, 0.1] }}
        transition={{ repeat: Infinity, duration: 4 }}
        className="absolute inset-0 bg-gradient-to-t from-red-900/20 to-black pointer-events-none"
      />

      <AnimatePresence mode="wait">
        {!showJoke ? (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-xl bg-red-950/20 border border-red-500/30 p-8 rounded-3xl backdrop-blur-xl relative z-10"
          >
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-red-500/20 rounded-full">
                <AlertTriangle className="w-12 h-12 text-red-500" />
              </div>
            </div>
            
            <h2 className="text-xl sm:text-3xl font-bold text-center text-red-50 mb-4 min-h-[4rem] flex items-center justify-center">
              {WARNINGS[index]?.title}
            </h2>
            
            <p className="text-gray-300 text-center text-base sm:text-lg leading-relaxed mb-10 min-h-[8rem] flex items-start justify-center overflow-y-auto">
              {WARNINGS[index]?.text}
            </p>

            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                {WARNINGS.map((_, i) => (
                  <div key={i} className={`h-2 rounded-full transition-all duration-300 ${i === index ? 'w-8 bg-red-500' : 'w-2 bg-white/20'}`} />
                ))}
              </div>
              <Button variant="danger" onClick={handleNext}>
                {index === WARNINGS.length - 1 ? "Я понимаю последствия" : "Далее"}
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="joke"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl bg-white/5 border border-white/10 p-10 rounded-3xl backdrop-blur-xl relative z-10 text-center"
          >
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-green-500/20 rounded-full">
                <ShieldCheck className="w-16 h-16 text-green-400" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-white mb-6">
              Выдохните! 😌
            </h2>
            <p className="text-xl text-gray-300 mb-10 leading-relaxed">
              Не переживайте, это всего лишь симулятор.<br/>Ничего реального устанавливаться или удаляться не будет. Ваше устройство в полной безопасности.
            </p>
            <Button variant="primary" onClick={handleJokeComplete} className="w-full text-lg">
              Начать установку симулятора
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

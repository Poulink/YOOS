import { motion, AnimatePresence, useDragControls, useMotionValue } from 'motion/react';
import { DeviceType, UserSettings, FSFile, OsApi } from '../types';
import { 
  Wifi, Battery, Chrome, Folder, 
  Settings, MessageSquare, Phone, Camera, LayoutGrid, X, FileText, Trash2, Power, Search, Globe
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import React from 'react';
import { BrowserApp, FilesApp, SettingsApp, CameraApp, MessagesApp, PhoneApp, ImageViewerApp, StoreApp, WebAppRunner } from './SystemApps';
import { Image as ImageIcon, ShoppingBag, Minus, Maximize, View } from 'lucide-react';

interface DesktopProps {
  deviceType: DeviceType;
  settings: UserSettings;
  isFirstRun: boolean;
  onTourComplete: () => void;
  onSettingsChange: (settings: UserSettings) => void;
  onResetAllData?: () => void;
}

// Defined Available Applications
const AVAILABLE_APPS = [
  { id: 'browser', name: 'Браузер', icon: <Chrome />, component: BrowserApp, color: 'bg-blue-600', w: 1000, h: 700 },
  { id: 'files', name: 'Файлы', icon: <Folder />, component: FilesApp, color: 'bg-blue-500', w: 750, h: 500 },
  { id: 'store', name: 'Магазин', icon: <ShoppingBag />, component: StoreApp, color: 'bg-purple-500', w: 900, h: 600 },
  { id: 'settings', name: 'Настройки', icon: <Settings />, component: SettingsApp, color: 'bg-zinc-600', w: 650, h: 450 },
  { id: 'image-viewer', name: 'Галерея', icon: <ImageIcon />, component: ImageViewerApp, color: 'bg-yellow-500', w: 800, h: 600 },
  { id: 'camera', name: 'Камера', icon: <Camera />, component: CameraApp, color: 'bg-gray-800', w: 600, h: 450 },
  { id: 'messages', name: 'Сообщения', icon: <MessageSquare />, component: MessagesApp, color: 'bg-green-500', w: 400, h: 600 },
  { id: 'phone', name: 'Телефон', icon: <Phone />, component: PhoneApp, color: 'bg-green-500', w: 350, h: 600 },
  { id: 'webapp-runner', name: 'Приложение', icon: <Globe />, component: WebAppRunner, color: 'bg-indigo-500', w: 800, h: 600 },
];

export function Desktop({ deviceType, settings, isFirstRun, onTourComplete, onSettingsChange, onResetAllData }: DesktopProps) {
  const isDark = settings.theme === 'dark';
  const osName = deviceType === 'pc' ? 'YOQOS' : 'YOOS';
  
  const [time, setTime] = useState(new Date());
  const [tourStep, setTourStep] = useState(isFirstRun ? 0 : -1);
  const desktopRef = useRef<HTMLDivElement>(null);

  // OS State
  const [desktopFiles, setDesktopFiles] = useState<FSFile[]>(() => {
    try {
      const saved = localStorage.getItem('yoos_files');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });
  const [appArgs, setAppArgs] = useState<Record<string, any>>({});
  const [isStartOpen, setIsStartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('yoos_files', JSON.stringify(desktopFiles));
  }, [desktopFiles]);

  // App Management
  const [openApps, setOpenApps] = useState<string[]>([]);
  const [activeApp, setActiveApp] = useState<string | null>(null);
  const [minimizedApps, setMinimizedApps] = useState<string[]>([]);

  // Expose system APIs to apps
  const osApi: OsApi = {
    downloadFile: (file) => {
      setDesktopFiles(prev => [...prev, file]);
    },
    setWallpaper: (url) => {
      onSettingsChange({ ...settings, wallpaper: url });
    },
    openFile: (file) => {
      if (file.type === 'image') {
        handleLaunchApp('image-viewer', { file });
      } else if (file.type === 'shortcut' && file.targetApp) {
        handleLaunchApp(file.targetApp, { file });
      } else if (file.targetApp) {
        handleLaunchApp(file.targetApp, { file });
      } else if (file.type === 'url') {
        handleLaunchApp('browser', { file });
      }
    },
    getFiles: () => desktopFiles,
    updateFile: (fileId, updates) => {
      setDesktopFiles(prev => prev.map(f => f.id === fileId ? { ...f, ...updates } : f));
    },
    deleteFile: (fileId) => {
      setDesktopFiles(prev => prev.map(f => f.id === fileId ? { ...f, path: '/Trash' } : f));
    },
    deleteForever: (fileId) => {
       setDesktopFiles(prev => prev.filter(f => f.id !== fileId));
    },
    factoryReset: () => {
       if (onResetAllData) onResetAllData();
    }
  };

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const handleLaunchApp = (appId: string, args?: any) => {
    if (!openApps.includes(appId)) {
      setOpenApps([...openApps, appId]);
    }
    if (minimizedApps.includes(appId)) {
      setMinimizedApps(prev => prev.filter(id => id !== appId));
    }
    if (args) {
      setAppArgs(prev => ({ ...prev, [appId]: args }));
    }
    setActiveApp(appId);
  };

  const handleCloseApp = (appId: string) => {
    setOpenApps(openApps.filter(id => id !== appId));
    setMinimizedApps(prev => prev.filter(id => id !== appId));
    if (activeApp === appId) setActiveApp(null);
  };

  // ----- MOBILE VIEW -----
  if (deviceType === 'mobile') {
    return (
      <div className={`fixed inset-0 h-screen w-screen select-none overflow-hidden font-sans relative ${isDark ? 'bg-zinc-950 text-white' : 'bg-gray-100 text-gray-900'}`}>
        
        {/* Dynamic Wallpaper */}
        <div className="absolute inset-0 z-0 bg-cover bg-center transition-[background-image] duration-1000" style={settings.wallpaper ? { backgroundImage: `url(${settings.wallpaper})` } : {}}>
          {!settings.wallpaper && (
             <div className="absolute inset-0 bg-gradient-to-br from-blue-600/40 via-purple-600/30 to-pink-500/20" />
          )}
          <div className={`absolute inset-0 transition-opacity duration-1000 ${settings.wallpaper ? 'opacity-20 bg-black/20' : isDark ? 'bg-black/40 backdrop-blur-[60px]' : 'bg-white/40 backdrop-blur-[60px]'}`} />
        </div>

        {/* Status Bar */}
        <div className={`relative z-20 flex justify-between items-center px-6 pt-4 pb-2 text-sm font-medium ${isDark ? 'text-white' : 'text-gray-800'}`}>
          <div>{formattedTime}</div>
          <div className="flex items-center gap-2">
            <Wifi className="w-4 h-4" />
            <Battery className="w-4 h-4" />
          </div>
        </div>

        {/* Inner Content Workspace */}
        <div className="relative z-10 px-6 pt-10 flex-col flex h-[calc(100vh-140px)]">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-6 rounded-3xl mb-8 ${isDark ? 'bg-white/10' : 'bg-white/60'} backdrop-blur-xl border ${isDark ? 'border-white/10' : 'border-white/40'}`}
          >
            <h2 className="text-xl font-medium opacity-80 mb-1">Привет, {settings.username}</h2>
            <h1 className="text-3xl font-semibold">{osName} 1.0</h1>
            <p className="text-sm mt-4 opacity-70">Новое поколение мобильных ОС.</p>
          </motion.div>

          <div className="grid grid-cols-4 gap-x-4 gap-y-8 flex-1 content-start overflow-y-auto pb-24">
            {AVAILABLE_APPS.map(app => {
              if (['phone', 'messages', 'browser', 'settings', 'webapp-runner'].includes(app.id)) return null; // These go in dock, mostly
              return <AppIcon key={`sys-${app.id}`} icon={app.icon} label={app.name} color={app.color} onClick={() => handleLaunchApp(app.id)} />
            })}

            {desktopFiles.filter(f => f.path !== '/Trash').map((f) => {
              const isShortcut = f.type === 'shortcut' || f.type === 'url';
              let iconElement = <FileText />;
              let color = 'bg-gray-500';
              
              if (f.type === 'image') { iconElement = <ImageIcon />; color = 'bg-yellow-500'; }
              if (f.type === 'url') { iconElement = <Globe />; color = 'bg-blue-500'; }
              
              if (f.customIcon) {
                  iconElement = <div className="text-3xl font-normal leading-none pointer-events-none text-white font-emoji">{f.customIcon}</div>;
                  color = f.name.includes('Chupepp') ? 'bg-purple-500' : 'bg-indigo-500';
              } else if (f.name === 'Chupepp Games') {
                  iconElement = <div className="text-3xl font-normal leading-none pointer-events-none text-white font-emoji">🎮</div>;
                  color = 'bg-purple-500';
              } else if (isShortcut && f.targetApp) {
                  const targetApp = AVAILABLE_APPS.find(a => a.id === f.targetApp);
                  if (targetApp) {
                     iconElement = targetApp.icon;
                     color = targetApp.color;
                  }
              }
              
              let target = f.targetApp;
              if (f.name === 'Chupepp Games') target = 'webapp-runner';

              return (
                <AppIcon 
                  key={`usr-${f.id}`}
                  icon={iconElement}
                  label={f.name.replace(/\.[^/.]+$/, "")}
                  color={color}
                  onClick={() => {
                    if (isShortcut && target) handleLaunchApp(target, { file: f });
                    else osApi.openFile(f);
                  }}
                />
              )
            })}
          </div>
        </div>

        {/* Dock */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-md z-20">
          <div className={`flex justify-between items-center p-4 rounded-3xl backdrop-blur-2xl border ${isDark ? 'bg-white/10 border-white/10' : 'bg-white/60 border-white/40 shadow-xl'}`}>
            <AppIcon onClick={() => handleLaunchApp('phone')} icon={<Phone />} color="bg-green-500" hideLabel />
            <AppIcon onClick={() => handleLaunchApp('browser')} icon={<Chrome />} color="bg-blue-600" hideLabel />
            <AppIcon onClick={() => handleLaunchApp('messages')} icon={<MessageSquare />} color="bg-blue-400" hideLabel />
            <AppIcon onClick={() => handleLaunchApp('settings')} icon={<Settings />} color="bg-zinc-600" hideLabel />
          </div>
        </div>

        {/* Fullscreen Mobile View active App */}
        <AnimatePresence>
          {activeApp && (
            <WindowMobile 
              key={activeApp}
              app={AVAILABLE_APPS.find(a => a.id === activeApp)!} 
              onClose={() => handleCloseApp(activeApp)}
              settings={settings}
              osApi={osApi}
              args={appArgs[activeApp]}
            />
          )}
        </AnimatePresence>
      </div>
    );
  }

  // ----- PC VIEW -----
  return (
    <div className={`fixed inset-0 h-screen w-screen select-none overflow-hidden font-sans flex flex-col ${isDark ? 'bg-zinc-950 text-white' : 'bg-gray-100 text-gray-900'}`}>
      
      {/* Dynamic Wallpaper */}
      <div className="absolute inset-0 z-0 bg-cover bg-center transition-[background-image] duration-1000" style={settings.wallpaper ? { backgroundImage: `url(${settings.wallpaper})` } : {}}>
         {!settings.wallpaper && (
           <>
             <div className="absolute top-[-20%] right-[10%] w-[800px] h-[800px] bg-blue-600/40 blur-[150px] rounded-full pointer-events-none" />
             <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-purple-600/30 blur-[150px] rounded-full pointer-events-none" />
           </>
         )}
         <div className={`absolute inset-0 transition-opacity duration-1000 ${settings.wallpaper ? 'opacity-20 bg-black/20' : isDark ? 'bg-black/80 backdrop-blur-[80px]' : 'bg-slate-50/70 backdrop-blur-[80px]'}`} />
      </div>

      {/* Desktop Workspace */}
      <div 
        className="flex-1 relative z-10 p-6 flex flex-col flex-wrap gap-6 items-start content-start overflow-hidden" 
        ref={desktopRef}
        onDragOver={(e) => {
          e.preventDefault();
        }}
        onDrop={(e) => {
          e.preventDefault();
          const appId = e.dataTransfer.getData('app-id');
          const fileId = e.dataTransfer.getData('file-id');
          const rect = e.currentTarget.getBoundingClientRect();
          const rawX = e.clientX - rect.left - 40;
          const rawY = e.clientY - rect.top - 40;
          const snapX = Math.round(rawX / 90) * 90;
          const snapY = Math.max(0, Math.round(rawY / 100) * 100);

          if (appId) {
            const app = AVAILABLE_APPS.find(a => a.id === appId);
            if (app) {
              setDesktopFiles(prev => [...prev, {
                id: `shortcut-${app.id}-${Date.now()}`,
                name: app.name,
                type: 'shortcut',
                targetApp: app.id,
                path: '/Desktop',
                x: snapX,
                y: snapY
              }]);
            }
          } else if (fileId) {
            setDesktopFiles(prev => prev.map(f => f.id === fileId ? { ...f, x: snapX, y: snapY } : f));
          }
        }}
      >
         {/* System Apps */}
         {AVAILABLE_APPS.map((app, index) => {
           if (['phone', 'messages', 'browser', 'settings', 'image-viewer', 'webapp-runner'].includes(app.id)) return null; 
           // Calculate initial grid positions if not saved, mostly for standard apps
           const defaultX = 0;
           const defaultY = index * 100;
           return (
             <DesktopIcon 
               key={app.id} 
               id={`sysapp-${app.id}`}
               icon={app.icon} 
               label={app.name} 
               onClick={() => handleLaunchApp(app.id)}
               onDragStart={(e: React.DragEvent) => {
                  e.dataTransfer.setData('app-id', app.id);
               }} 
             />
           );
         })}
         
         {/* Downloaded Files */}
         {desktopFiles.filter(f => f.path !== '/Trash').map((f) => {
            const isShortcut = f.type === 'shortcut' || f.type === 'url';
            let iconElement = <FileText />;
            if (f.type === 'image') iconElement = <ImageIcon className="text-yellow-500" />;
            if (f.type === 'url') iconElement = <Globe className="text-blue-500" />;
            
            if (f.customIcon) {
               iconElement = <div className="text-3xl font-normal leading-none pointer-events-none">{f.customIcon}</div>;
            } else if (f.name === 'Chupepp Games') {
               iconElement = <div className="text-3xl font-normal leading-none pointer-events-none">🎮</div>;
            } else if (isShortcut && f.targetApp) {
               const targetApp = AVAILABLE_APPS.find(a => a.id === f.targetApp);
               if (targetApp) iconElement = targetApp.icon;
            }

            return (
              <DesktopIcon 
                 key={f.id} 
                 id={f.id}
                 icon={iconElement} 
                 label={f.name} 
                 x={f.x}
                 y={f.y}
                 onClick={() => {
                   let target = f.targetApp;
                   if (f.name === 'Chupepp Games') target = 'webapp-runner';
                   
                   if (isShortcut && target) handleLaunchApp(target, { file: f });
                   else osApi.openFile(f);
                 }} 
                 isImage={f.type === 'image'}
                 imageUrl={f.content}
                 onDragStart={(e: React.DragEvent) => {
                    e.dataTransfer.setData('file-id', f.id);
                 }}
              />
            );
         })}

         {/* Recycle Bin Icon */}
         <DesktopIcon 
           id="recycle-bin"
           icon={<Trash2 strokeWidth={1.5} className="w-8 h-8 opacity-80" />} 
           label="Корзина" 
           onClick={() => handleLaunchApp('files', { defaultPath: '/Trash' })}
           onDragOver={(e: React.DragEvent) => e.preventDefault()}
           onDrop={(e: React.DragEvent) => {
             e.stopPropagation();
             const fileId = e.dataTransfer.getData('file-id');
             if (fileId) {
                osApi.deleteFile(fileId);
             }
           }}
         />

        {/* Render Open App Windows */}
        <AnimatePresence>
          {openApps.map(appId => {
            if (minimizedApps.includes(appId)) return null;
            const app = AVAILABLE_APPS.find(a => a.id === appId)!;
            return (
              <WindowPC 
                key={appId} 
                app={app} 
                isActive={activeApp === appId}
                onFocus={() => setActiveApp(appId)}
                onMinimize={() => setMinimizedApps(prev => [...prev, appId])}
                onClose={() => handleCloseApp(appId)}
                desktopRef={desktopRef}
                settings={settings}
                osApi={osApi}
                args={appArgs[appId]}
              />
            )
          })}
        </AnimatePresence>
      </div>

      {/* Taskbar */}
      <div className={`relative z-50 h-16 backdrop-blur-2xl border-t flex items-center justify-between px-4 ${isDark ? 'bg-zinc-950/80 border-white/10' : 'bg-white/80 border-gray-200'}`}>
        
        {/* Start Menu Overlay */}
        <AnimatePresence>
          {isStartOpen && (
            <motion.div 
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="absolute bottom-20 left-4 w-96 max-h-[80vh] rounded-3xl backdrop-blur-3xl shadow-2xl overflow-hidden shadow-blue-900/10 z-50 flex flex-col"
              style={{ backgroundColor: isDark ? 'rgba(24, 24, 27, 0.85)' : 'rgba(255, 255, 255, 0.85)', border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)' }}
            >
              <div className="p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center text-white font-bold text-xl ring-2 ring-white/20">
                    {settings?.username?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{settings?.username}</h3>
                    <p className="text-xs opacity-60">Администратор</p>
                  </div>
                  <button className="p-3 ml-auto rounded-xl hover:bg-red-500/10 text-red-500 transition-colors">
                    <Power className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="relative mb-6">
                  <input 
                    type="text" 
                    placeholder="Поиск программ..." 
                    className={`w-full h-10 pl-10 pr-4 rounded-xl text-sm outline-none transition-colors ${isDark ? 'bg-black/20 focus:bg-black/40' : 'bg-black/5 focus:bg-black/10'}`}
                  />
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
                </div>

                <div className="grid grid-cols-4 gap-y-6">
                  {AVAILABLE_APPS.filter(app => app.id !== 'webapp-runner').map(app => (
                    <div 
                      key={`start-${app.id}`} 
                      className="flex flex-col items-center gap-2 cursor-pointer group"
                      onClick={() => {
                        handleLaunchApp(app.id);
                        setIsStartOpen(false);
                      }}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('app-id', app.id);
                        e.dataTransfer.effectAllowed = 'copy';
                        setIsStartOpen(false);
                      }}
                    >
                      <div className={`w-12 h-12 ${app.color} rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition-transform`}>
                        {React.cloneElement(app.icon, { className: "w-6 h-6 pointer-events-none" })}
                      </div>
                      <span className="text-[10px] font-medium opacity-80 group-hover:opacity-100 text-center">{app.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Left side: Start & pinned */}
        <div className="flex items-center gap-2">
           <button 
             onClick={() => setIsStartOpen(!isStartOpen)}
             className={`w-12 h-12 flex items-center justify-center rounded-xl transition-all ${isStartOpen ? 'bg-black/10 dark:bg-white/10' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
           >
              <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-md ring-2 ring-white/20 flex items-center justify-center">
                <span className="text-white text-[10px] font-bold">Y</span>
              </div>
           </button>
           <div className={`w-px h-6 mx-2 ${isDark ? 'bg-white/10' : 'bg-black/10'}`} />
           {AVAILABLE_APPS.filter(app => app.id !== 'webapp-runner').map(app => (
             <button 
                key={app.id} 
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('app-id', app.id);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                onClick={() => handleLaunchApp(app.id)}
                className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all relative ${activeApp === app.id ? 'bg-black/10 dark:bg-white/10 shadow-inner' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
              >
                {React.cloneElement(app.icon, { className: "w-5 h-5 pointer-events-none" })}
                {openApps.includes(app.id) && <div className="absolute -bottom-1 w-1 h-1 bg-blue-500 rounded-full" />}
             </button>
           ))}
        </div>

        {/* Right side: Sys tray */}
        <div className="flex items-center gap-4 text-sm font-medium">
           <div className="flex gap-3 px-3 py-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer">
              <Wifi className="w-4 h-4 opacity-80" />
              <Battery className="w-4 h-4 opacity-80" />
           </div>
           <div className="px-3 py-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer text-center">
              <div>{formattedTime}</div>
              <div className="text-[10px] opacity-60">YOQOS OS</div>
           </div>
        </div>
      </div>
    </div>
  );
}

// ----- WINDOW MANAGEMENT COMPONENTS -----

function WindowPC({ app, isActive, onFocus, onMinimize, onClose, desktopRef, settings, osApi, args }: any) {
  const dragControls = useDragControls();
  const [isMaximized, setIsMaximized] = useState(false);
  const [size, setSize] = useState({ w: app.w || 800, h: app.h || 600 });
  
  // Create motion values to track position so we can reset it on maximize
  const x = useMotionValue(40);
  const y = useMotionValue(40);
  const lastPos = React.useRef({ x: 40, y: 40 });

  React.useEffect(() => {
    if (isMaximized) {
      lastPos.current = { x: x.get(), y: y.get() };
      x.set(0);
      y.set(0);
    } else {
      x.set(lastPos.current.x);
      y.set(lastPos.current.y);
    }
  }, [isMaximized, x, y]);

  return (
    <motion.div
      drag={!isMaximized}
      dragControls={dragControls}
      dragListener={false}
      dragConstraints={desktopRef}
      dragMomentum={false}
      onPointerDown={onFocus}
      style={{ x, y }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ 
        opacity: 1, 
        scale: 1,
        width: isMaximized ? '100%' : size.w,
        height: isMaximized ? '100%' : size.h,
      }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`absolute top-0 left-0 bg-white dark:bg-zinc-900 border shadow-2xl overflow-hidden flex flex-col 
      ${isMaximized ? 'rounded-none z-50' : `rounded-2xl ${isActive ? 'z-40' : 'z-10'}`}
      ${isActive ? 'border-blue-500/30 dark:border-blue-500/50 shadow-blue-900/20' : 'border-black/5 dark:border-white/10 shadow-black/20'}`}
    >
      {/* Title Bar Context */}
      <div
        onPointerDown={(e) => {
           if (!isMaximized) dragControls.start(e);
        }}
        onDoubleClick={() => setIsMaximized(!isMaximized)}
        className="h-[48px] bg-slate-100 dark:bg-zinc-950 border-b border-black/5 dark:border-white/5 flex items-center justify-between px-4 cursor-grab active:cursor-grabbing select-none shrink-0"
      >
        <div className="flex items-center gap-3 text-sm font-medium text-gray-700 dark:text-gray-300 pointer-events-none">
          {React.cloneElement(app.icon, { className: "w-4 h-4" })}
          {app.name}
        </div>
        <div className="flex gap-2.5">
          <button 
            onClick={(e) => { e.stopPropagation(); onMinimize(); }}
            onPointerDown={(e) => e.stopPropagation()} 
            className="w-3.5 h-3.5 rounded-full bg-yellow-400 hover:bg-yellow-500 flex items-center justify-center group transition-colors"
          >
             <Minus className="w-2.5 h-2.5 text-yellow-900/50 opacity-0 group-hover:opacity-100" />
          </button>
          <button 
             onClick={(e) => { e.stopPropagation(); setIsMaximized(!isMaximized); }}
             onPointerDown={(e) => e.stopPropagation()} 
             className="w-3.5 h-3.5 rounded-full bg-green-400 hover:bg-green-500 flex items-center justify-center group transition-colors"
          >
             <Maximize className="w-2.5 h-2.5 text-green-900/50 opacity-0 group-hover:opacity-100" />
          </button>
          <button 
            onClick={onClose} 
            onPointerDown={(e) => e.stopPropagation()} 
            className="w-3.5 h-3.5 rounded-full bg-red-400 hover:bg-red-500 flex items-center justify-center group transition-colors"
          >
            <X className="w-2.5 h-2.5 text-red-900/50 opacity-0 group-hover:opacity-100" />
          </button>
        </div>
      </div>
      
      {/* App Body */}
      <div className="flex-1 overflow-hidden relative isolate">
         <app.component settings={settings} osApi={osApi} args={args} />
      </div>

      {/* Resize Handle */}
      {!isMaximized && (
        <div 
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize z-50"
          onPointerDown={(e) => {
            e.stopPropagation();
            const startX = e.clientX;
            const startY = e.clientY;
            const startW = size.w;
            const startH = size.h;
            
            const handlePointerMove = (moveEvt: PointerEvent) => {
               setSize({
                 w: Math.max(300, startW + (moveEvt.clientX - startX)),
                 h: Math.max(200, startH + (moveEvt.clientY - startY))
               });
            };
            const handlePointerUp = () => {
               document.removeEventListener('pointermove', handlePointerMove);
               document.removeEventListener('pointerup', handlePointerUp);
            };
            document.addEventListener('pointermove', handlePointerMove);
            document.addEventListener('pointerup', handlePointerUp);
          }}
        />
      )}
    </motion.div>
  )
}

function WindowMobile({ app, onClose, settings, osApi, args }: any) {
  return (
    <motion.div
      initial={{ y: "100%", opacity: 0.5 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: "100%", opacity: 0.5 }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="absolute inset-0 z-50 bg-white dark:bg-zinc-950 flex flex-col"
    >
      <div className="flex-1 overflow-hidden mt-8 rounded-t-3xl border-t border-black/5 dark:border-white/10 shadow-2xl relative isolate">
          <app.component settings={settings} osApi={osApi} args={args} />
      </div>
      {/* iOS-Style Home Indicator to Close App */}
      <div 
        className="h-8 flex items-center justify-center bg-white dark:bg-zinc-900 cursor-pointer pb-2" 
        onClick={onClose}
      >
        <div className="w-32 h-1.5 rounded-full bg-black/20 dark:bg-white/20 hover:bg-black/40 dark:hover:bg-white/40 transition-colors" />
      </div>
    </motion.div>
  )
}

// ----- HELPERS -----

function AppIcon({ icon, label, color, hideLabel, onClick }: any) {
  return (
    <div className="flex flex-col items-center gap-2 group cursor-pointer" onClick={onClick}>
      <motion.button 
        whileTap={{ scale: 0.9 }}
        className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center text-white shadow-lg overflow-hidden relative`}
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent pointer-events-none" />
        {icon}
      </motion.button>
      {!hideLabel && (
        <span 
          className="text-[11.5px] font-semibold text-white text-center line-clamp-2 w-full break-all whitespace-normal leading-tight group-hover:scale-105 transition-transform"
          style={{ 
            textShadow: '0 1px 2px rgba(0, 0, 0, 0.9), 0 2px 4px rgba(0, 0, 0, 0.75), 0 0 10px rgba(0, 0, 0, 0.5)' 
          }}
        >
          {label}
        </span>
      )}
    </div>
  );
}

function DesktopIcon({ id, icon, label, onClick, isImage, imageUrl, x, y, onDragStart, onDrop, onDragOver }: any) {
  const style = x !== undefined && y !== undefined ? { position: 'absolute' as any, left: x, top: y } : {};
  return (
    <div 
      onClick={onClick} 
      draggable
      onDragStart={onDragStart}
      onDrop={onDrop}
      onDragOver={onDragOver}
      style={style}
      className={`flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-white/30 dark:hover:bg-white/10 transition-colors cursor-pointer w-20 group text-center shrink-0 z-10 ${x !== undefined ? 'absolute' : ''}`}
    >
      <div className="w-14 h-14 flex items-center justify-center text-blue-600 dark:text-blue-400 bg-white/70 dark:bg-black/40 rounded-xl border border-white/40 dark:border-white/10 shadow-sm group-hover:scale-105 transition-transform backdrop-blur-md overflow-hidden shrink-0 pointer-events-none">
         {isImage && imageUrl ? (
           <img src={imageUrl} alt={label} className="w-full h-full object-cover" />
         ) : (
           icon
         )}
      </div>
      <span 
        className="text-[11px] text-white font-semibold leading-tight line-clamp-2 w-full break-normal whitespace-normal tracking-wide pointer-events-none"
        style={{ 
          textShadow: '0 1px 2px rgba(0, 0, 0, 0.9), 0 2px 4px rgba(0, 0, 0, 0.75), 0 0 10px rgba(0, 0, 0, 0.5)' 
        }}
      >
        {label}
      </span>
    </div>
  );
}

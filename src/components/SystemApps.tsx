import React, { useState, useEffect } from 'react';
import { Globe, Folder, Settings, Search, FileText, Wifi, Lock, Shield, HardDrive, Cpu, Image as ImageIcon, Camera, MessageSquare, Phone, ArrowLeft, Download, Wallpaper, ChevronLeft, ChevronRight, LayoutGrid, X, Trash2, Store } from 'lucide-react';
import { UserSettings, OsApi, FSFile } from '../types';

export function ImageViewerApp({ osApi, args }: { osApi?: OsApi; args?: any }) {
  const file: FSFile = args?.file;
  const [showControls, setShowControls] = useState(false);

  if (!file) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full bg-zinc-100 dark:bg-zinc-900 text-gray-500 p-8 text-center">
        <ImageIcon className="w-16 h-16 mb-4 opacity-50 text-yellow-500" />
        <h2 className="text-xl font-semibold mb-2">Галерея</h2>
        <p className="text-sm">Выберите изображение с рабочего стола для просмотра.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full bg-zinc-100 dark:bg-zinc-900 text-slate-900 dark:text-gray-100 relative overflow-hidden">
      <div 
        className={`absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent z-20 flex justify-between items-center transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      >
        <div className="text-white font-medium drop-shadow-md truncate max-w-[50%]">{file.name}</div>
        <button 
          onClick={(e) => { e.stopPropagation(); osApi?.setWallpaper(file.content); setShowControls(false); }}
          className="px-4 py-2 bg-blue-600/90 text-white text-sm font-medium rounded-xl hover:bg-blue-500 active:scale-95 transition-all shadow-lg backdrop-blur-md border border-white/20"
        >
          Установить как обои
        </button>
      </div>
      <div 
        className="flex-1 flex items-center justify-center overflow-hidden p-0 bg-black/90 relative group cursor-pointer"
        onClick={() => setShowControls(!showControls)}
      >
        {/* Subtle decorative background for images */}
        <div className="absolute inset-0 pointer-events-none transition-all duration-300" style={{ backgroundImage: `url(${file.content})`, backgroundSize: 'cover', filter: 'blur(100px)', opacity: showControls ? 0.3 : 0.6 }} />
        <img 
          src={file.content} 
          alt={file.name} 
          className={`max-w-full max-h-full object-contain relative z-10 shadow-2xl transition-transform duration-300 ${showControls ? 'scale-95' : 'scale-100'}`} 
        />
        
        {/* Hint for interaction */}
        {!showControls && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/60 backdrop-blur-md rounded-full text-white/80 text-xs font-medium pointer-events-none z-10">
             Нажмите на фото для действий
          </div>
        )}
      </div>
    </div>
  );
}

export function CameraApp() {
  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-black text-white relative">
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
        <Camera className="w-6 h-6 opacity-50" />
      </div>
      <div className="w-[80%] h-[60%] border-2 border-white/20 rounded-3xl mb-8 flex justify-center items-center">
        <span className="text-white/30 text-sm">ВИДОИСКАТЕЛЬ НЕДОСТУПЕН В WEB</span>
      </div>
      <div className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center cursor-pointer hover:bg-white transition-colors">
        <div className="w-12 h-12 rounded-full bg-white transition-transform active:scale-90" />
      </div>
    </div>
  );
}

export function MessagesApp() {
  return (
    <div className="flex flex-col h-full w-full bg-white dark:bg-zinc-950 text-slate-900 dark:text-gray-100 p-6">
      <h2 className="text-2xl font-bold mb-6">Сообщения</h2>
      <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
        <MessageSquare className="w-16 h-16 mb-4 opacity-20" />
        <p>Нет сообщений</p>
      </div>
    </div>
  );
}

export function PhoneApp() {
  return (
    <div className="flex flex-col items-center justify-end h-full w-full bg-white dark:bg-zinc-950 text-slate-900 dark:text-gray-100 p-8 pb-12">
      <div className="flex-1 w-full flex flex-col items-center justify-center mb-8">
        <div className="text-4xl font-light mb-2">Набор номера</div>
      </div>
      <div className="grid grid-cols-3 gap-6 max-w-xs w-full">
        {['1','2','3','4','5','6','7','8','9','*','0','#'].map(num => (
          <button key={num} className="w-full aspect-square rounded-full flex items-center justify-center text-2xl font-medium bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 active:scale-95 transition-all text-black dark:text-white">
            {num}
          </button>
        ))}
      </div>
      <button className="mt-8 w-16 h-16 rounded-full bg-green-500 text-white flex items-center justify-center shadow-lg shadow-green-500/30 hover:bg-green-600 active:scale-90 transition-all">
        <Phone className="w-8 h-8 fill-current" />
      </button>
    </div>
  );
}

export function BrowserApp({ settings, osApi, args }: { settings: UserSettings; osApi?: OsApi; args?: any }) {
  const [query, setQuery] = useState('');
  
  // URL History
  const [urlHistory, setUrlHistory] = useState<string[]>([]);
  const [urlIndex, setUrlIndex] = useState(-1);

  const [iframeError, setIframeError] = useState(false);
  const [searchMode, setSearchMode] = useState<'web' | 'images'>('images'); // defaults to images as mostly images are needed
  
  const currentUrl = urlIndex >= 0 ? urlHistory[urlIndex] : '';

  const navigateTo = (newUrl: string) => {
    const newHistory = urlHistory.slice(0, urlIndex + 1);
    newHistory.push(newUrl);
    setUrlHistory(newHistory);
    setUrlIndex(newHistory.length - 1);
    setIframeError(false);
  };
  
  useEffect(() => {
    if (args?.file?.type === 'url' && args?.file?.content) {
      setQuery(args.file.content);
      navigateTo(args.file.content);
      setSearchMode('web');
    } else if (args?.url) {
      setQuery(args.url);
      navigateTo(args.url);
      setSearchMode('web');
    }
  }, [args]);
  
  const [isSearchingImages, setIsSearchingImages] = useState(false);
  const [imageResults, setImageResults] = useState<any[]>([]);
  const [selectedImage, setSelectedImage] = useState<any | null>(null);
  
  // Touch swipe state
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const handleTouchStartImage = (e: React.TouchEvent) => {
    setTouchStartX(e.changedTouches[0].clientX);
  };

  const handleTouchEndImage = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;

    if (diff > 50) {
      navigateSelectedImage('next');
    } else if (diff < -50) {
      navigateSelectedImage('prev');
    }
    setTouchStartX(null);
  };

  const goBack = () => {
    if (urlIndex > 0) {
      setUrlIndex(urlIndex - 1);
      setIframeError(false);
    } else {
      setUrlIndex(-1);
    }
  };

  const goForward = () => {
    if (urlIndex < urlHistory.length - 1) {
      setUrlIndex(urlIndex + 1);
      setIframeError(false);
    }
  };

  const navigateSelectedImage = (direction: 'next' | 'prev', e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!selectedImage || imageResults.length === 0) return;
    const currentIndex = imageResults.findIndex(img => img.id === selectedImage.id);
    if (currentIndex === -1) return;
    let nextIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (nextIndex < 0) nextIndex = imageResults.length - 1;
    if (nextIndex >= imageResults.length) nextIndex = 0;
    setSelectedImage(imageResults[nextIndex]);
  };

  const performImageSearch = async (q: string) => {
    setIsSearchingImages(true);
    try {
      const qEncoded = encodeURIComponent(q + ' filetype:bitmap');
      const res = await fetch(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${qEncoded}&gsrlimit=40&prop=imageinfo&iiprop=url|thumburl&iiurlwidth=600&format=json&origin=*`);
      const data = await res.json();
      const pages = data?.query?.pages;
      if (pages) {
        let results = Object.values(pages).map((p: any) => {
          const info = p.imageinfo?.[0];
          return {
            id: p.pageid,
            title: p.title.replace('File:', '').replace(/\.[^/.]+$/, ""),
            url: info?.url,
            thumburl: info?.thumburl || info?.url
          };
        }).filter((img: any) => img.url && (img.url.toLowerCase().match(/\.(jpg|jpeg|png)$/i)));
        setImageResults(results);
      } else {
        setImageResults([]);
      }
    } catch (e) {
      console.error(e);
      setImageResults([]);
    }
    setIsSearchingImages(false);
  };

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;
    
    setSelectedImage(null);
    let targetUrl = query.trim();

    const isImageUrl = targetUrl.match(/^https?:\/\/.*\.(jpeg|jpg|gif|png|webp)(\?|#|$)/i);
    if (isImageUrl) {
       setSelectedImage({ id: 'url', url: targetUrl, thumburl: targetUrl, title: 'Изображение по ссылке' });
       navigateTo('yo://imagesearch');
       return;
    }
    
    targetUrl = targetUrl.toLowerCase();
    
    if (targetUrl === 'yo://wallpapers' || targetUrl.includes('wallpapers')) {
      navigateTo('yo://wallpapers');
    } else if (searchMode === 'images') {
      navigateTo('yo://imagesearch');
      performImageSearch(query);
    } else {
      if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
        if (targetUrl.includes('.')) {
          targetUrl = 'https://' + targetUrl;
        } else {
          targetUrl = 'https://www.google.com/search?igu=1&q=' + encodeURIComponent(query);
        }
      }
      navigateTo(targetUrl);
    }
  };

  const downloadWallpaper = (imgUrl: string, name: string) => {
    osApi?.downloadFile({
      id: Date.now().toString() + Math.random().toString(36).substring(7),
      name: name + '.jpg',
      type: 'image',
      content: imgUrl,
      path: '/Desktop',
    });
    // Give visual feedback using ID
    const btn = document.getElementById(`btn-dl-${name}`);
    if (btn) {
      btn.innerText = 'Загружено';
      btn.classList.add('bg-green-500');
      btn.classList.remove('bg-blue-500');
      setTimeout(() => {
        btn.innerText = 'Скачать';
        btn.classList.remove('bg-green-500');
        btn.classList.add('bg-blue-500');
      }, 2000);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-slate-50 dark:bg-zinc-900 text-slate-900 dark:text-gray-100 relative">
      {/* Navbar/Address bar */}
      <div className="h-24 border-b border-black/5 dark:border-white/10 bg-white dark:bg-zinc-800/80 flex flex-col justify-center px-4 backdrop-blur-md z-20 shrink-0 gap-2">
        <div className="flex items-center gap-2 sm:gap-4">
           {selectedImage ? (
             <button onClick={() => setSelectedImage(null)} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full active:scale-95 transition-all text-gray-500 shrink-0">
               <ArrowLeft className="w-5 h-5" />
             </button>
           ) : (
             <div className="flex items-center gap-1 shrink-0">
               <button 
                 onClick={goBack} 
                 disabled={urlIndex <= 0}
                 className={`p-2 rounded-full transition-all ${urlIndex <= 0 ? 'text-gray-300 dark:text-gray-600' : 'text-gray-500 hover:bg-black/5 dark:hover:bg-white/10 active:scale-95'}`}
               >
                 <ChevronLeft className="w-5 h-5" />
               </button>
               <button 
                 onClick={goForward} 
                 disabled={urlIndex >= urlHistory.length - 1}
                 className={`p-2 rounded-full transition-all ${urlIndex >= urlHistory.length - 1 ? 'text-gray-300 dark:text-gray-600' : 'text-gray-500 hover:bg-black/5 dark:hover:bg-white/10 active:scale-95'}`}
               >
                 <ChevronRight className="w-5 h-5" />
               </button>
             </div>
           )}
           <form onSubmit={handleSearch} className="flex-1 relative">
             <input 
               value={query}
               onChange={(e) => setQuery(e.target.value)}
               placeholder="Поиск или веб-адрес..."
               className="w-full bg-slate-100 dark:bg-zinc-950/50 rounded-xl h-10 pl-10 pr-10 text-sm outline-none border border-transparent focus:border-blue-500/50 transition-colors placeholder:text-gray-500 min-w-0"
             />
             <Search className="w-4 h-4 text-gray-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
             {currentUrl && !currentUrl.startsWith('yo://') && !selectedImage && (
               <button 
                 type="button"
                 onClick={() => downloadWallpaper(currentUrl, query.split('?')[0].split('/').pop() || 'download')}
                 className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 hover:bg-black/10 dark:hover:bg-white/10 rounded-lg text-blue-500 transition-colors"
                 title="Скачать по ссылке"
               >
                 <Download className="w-4 h-4 hidden sm:block" />
                 <Download className="w-5 h-5 sm:hidden" />
               </button>
             )}
           </form>
        </div>
        {!selectedImage && (
          <div className="flex gap-4 ml-2 sm:ml-20">
            <button 
              onClick={() => setSearchMode('images')}
              className={`text-sm font-medium pb-1.5 border-b-2 transition-colors ${searchMode === 'images' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
            >
              Изображения
            </button>
            <button 
              onClick={() => setSearchMode('web')}
              className={`text-sm font-medium pb-1.5 border-b-2 transition-colors ${searchMode === 'web' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
            >
              Сайты
            </button>
          </div>
        )}
      </div>
      
      {/* Body */}
      <div className="flex-1 overflow-hidden relative bg-white dark:bg-zinc-950">
        {!currentUrl ? (
          <div className="p-8 h-full overflow-y-auto w-full">
            <div className="text-center mb-10 mt-8">
              <Globe className="w-16 h-16 mx-auto mb-4 text-blue-500 opacity-80" />
              <h2 className="text-2xl font-semibold mb-2">Глобальный поиск</h2>
              <p className="text-gray-500 text-sm">Ищите фотографии со всего мира или вводите веб-адреса.</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
              <button 
                onClick={() => { 
                  setQuery('nature'); 
                  setSearchMode('images'); 
                  navigateTo('yo://imagesearch'); 
                  performImageSearch('nature'); 
                }}
                className="p-6 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl flex flex-col items-center justify-center gap-3 hover:bg-yellow-500/20 active:scale-95 transition-all group"
              >
                <ImageIcon className="w-10 h-10 text-yellow-500 group-hover:scale-110 transition-transform" />
                <span className="font-medium text-center">Природа (Фото)</span>
              </button>
            </div>
          </div>
        ) : selectedImage ? (
          <div className="h-full w-full bg-black flex flex-col isolate relative overflow-y-auto overflow-x-hidden">
             
             {/* Left/Right Navigation controls for Images */}
             {imageResults.length > 1 && (
               <>
                 <button 
                   onClick={(e) => navigateSelectedImage('prev', e)}
                   className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white z-20 transition-all opacity-50 hover:opacity-100"
                 >
                   <ChevronLeft className="w-8 h-8" />
                 </button>
                 <button 
                   onClick={(e) => navigateSelectedImage('next', e)}
                   className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white z-20 transition-all opacity-50 hover:opacity-100"
                 >
                   <ChevronRight className="w-8 h-8" />
                 </button>
               </>
             )}

             {/* Full Image Viewer with Controls matching user request */}
             <div 
               className="flex-1 min-h-[50vh] flex items-center justify-center relative p-4 sm:p-8"
               onTouchStart={handleTouchStartImage}
               onTouchEnd={handleTouchEndImage}
             >
               <img src={selectedImage.url} alt={selectedImage.title} className="max-w-full max-h-full object-contain rounded-xl shadow-2xl" draggable={false} />
             </div>
             
             <div className="bg-zinc-900 border-t border-white/10 p-6 shrink-0 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 z-10 w-full">
               <div className="text-white relative w-full md:w-auto">
                 <h3 className="font-medium text-lg leading-tight truncate max-w-full">{selectedImage.title}</h3>
                 <p className="text-sm text-gray-400">Источник: Wikimedia Commons</p>
               </div>
               <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
                 <button 
                   id={`btn-dl-${selectedImage.title}`}
                   onClick={() => downloadWallpaper(selectedImage.url, selectedImage.title)}
                   className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 active:scale-95 transition-all rounded-xl text-white font-medium"
                 >
                   <Download className="w-4 h-4" /> Скачать
                 </button>
                 <button 
                   onClick={() => osApi?.setWallpaper(selectedImage.url)}
                   className="flex items-center justify-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 active:scale-95 transition-all rounded-xl text-white font-medium border border-white/10"
                 >
                   <Wallpaper className="w-4 h-4" /> На обои
                 </button>
               </div>
             </div>
          </div>
        ) : currentUrl === 'yo://imagesearch' ? (
          <div className="h-full overflow-y-auto p-4 sm:p-6 bg-zinc-50 dark:bg-zinc-950 w-full relative">
            {isSearchingImages && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/80 dark:bg-zinc-950/80 backdrop-blur-sm">
                <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mb-4" />
                <span className="text-gray-500 font-medium">Поиск изображений...</span>
              </div>
            )}
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {imageResults.map(img => (
                <div 
                  key={img.id} 
                  onClick={() => setSelectedImage(img)}
                  className="relative group rounded-xl overflow-hidden shadow-sm border border-black/5 dark:border-white/10 aspect-square bg-zinc-200 dark:bg-zinc-800 cursor-pointer"
                >
                  <img src={img.thumburl || img.url} alt={img.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                  <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                     <span className="text-white text-xs font-medium truncate block">{img.title}</span>
                  </div>
                </div>
              ))}
            </div>
            
            {!isSearchingImages && imageResults.length === 0 && (
               <div className="text-center text-gray-400 mt-20">Нет результатов.</div>
            )}
            
          </div>
        ) : currentUrl === 'yo://wallpapers' ? (
          <div className="h-full overflow-y-auto p-4 sm:p-6 bg-zinc-100 dark:bg-black w-full">
            <h1 className="text-2xl font-bold mb-6 px-2 text-slate-800 dark:text-zinc-100">YOQOS Wallpapers HUB</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
               {[
                 { id: 1, src: 'https://images.unsplash.com/photo-1707343843437-caacff5cfa74?q=80&w=800&auto=format&fit=crop', name: 'abstract-purple.jpg' },
                 { id: 2, src: 'https://images.unsplash.com/photo-1506744012022-edb4b1db8453?q=80&w=800&auto=format&fit=crop', name: 'mountains.jpg' },
                 { id: 3, src: 'https://images.unsplash.com/photo-1531306728370-e2ebd9d7bb99?q=80&w=800&auto=format&fit=crop', name: 'space-stars.jpg' },
                 { id: 4, src: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=800&auto=format&fit=crop', name: 'neon-waves.jpg' },
                 { id: 5, src: 'https://images.unsplash.com/photo-1542401886-65d6c6127130?q=80&w=800&auto=format&fit=crop', name: 'desert-night.jpg' },
                 { id: 6, src: 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?q=80&w=800&auto=format&fit=crop', name: 'alpine-lake.jpg' }
               ].map(img => (
                 <div key={img.id} className="relative group rounded-2xl overflow-hidden shadow-sm border border-black/5 dark:border-white/10 aspect-[4/3] bg-zinc-200 dark:bg-zinc-800">
                   <img src={img.src} alt={img.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
                   
                   {/* Overlay */}
                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                     <span className="text-white text-sm font-medium mb-3 pr-4 drop-shadow-md truncate leading-tight">{img.name}</span>
                     <button 
                        id={`btn-${img.name}`}
                        onClick={(e) => { e.stopPropagation(); downloadWallpaper(img.src, img.name); }}
                        className="w-full py-2 bg-blue-500/90 backdrop-blur-md text-white text-sm font-medium rounded-xl hover:bg-blue-400 shrink-0 shadow-lg active:scale-95 transition-all text-center border border-white/20"
                     >
                        Скачать
                     </button>
                   </div>
                 </div>
               ))}
            </div>
          </div>
        ) : (
          <div className="w-full h-full relative group">
            {iframeError && (
              <div className="absolute inset-0 flex items-center justify-center bg-zinc-50 dark:bg-zinc-900 flex-col p-6 text-center z-10">
                 <Shield className="w-12 h-12 text-yellow-500 mb-4" />
                 <h3 className="font-semibold text-lg mb-2">Соединение заблокировано</h3>
                 <p className="text-gray-500 text-sm max-w-sm">Сайт {currentUrl} ограничивает встраивание. Попробуйте поискать другой ресурс или используйте yo://wallpapers.</p>
              </div>
            )}
            
            {/* Hint for downloading images */}
            {searchMode === 'web' && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 px-4 py-2 bg-black/70 text-white text-xs rounded-full backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg text-center">
                 💡 В целях безопасности интернета, некоторые сайты открывают ссылки в новых вкладках<br/>вашего реального браузера. Это стандартное поведение окна.
              </div>
            )}

            <iframe 
              src={currentUrl} 
              className="w-full h-full border-none bg-white" 
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
              onError={() => setIframeError(true)}
              onLoad={() => setIframeError(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export function FilesApp({ osApi, args }: { osApi?: OsApi; args?: any }) {
  const [currentPath, setCurrentPath] = useState(args?.defaultPath || '/Desktop');

  useEffect(() => {
    if (args?.defaultPath) {
      setCurrentPath(args.defaultPath);
    }
  }, [args?.defaultPath]);

  const files = (osApi?.getFiles() || []).filter(f => f.path === currentPath);

  const getIcon = (type: string) => {
    switch (type) {
      case 'image': return <ImageIcon className="text-yellow-500 w-8 h-8" />;
      case 'shortcut': return <Cpu className="text-blue-500 w-8 h-8" />;
      default: return <FileText className="text-gray-500 w-8 h-8" />;
    }
  };

  return (
    <div className="flex h-full w-full bg-white dark:bg-zinc-900 text-slate-900 dark:text-gray-100">
      {/* Sidebar */}
      <div className="w-48 xl:w-56 border-r border-black/5 dark:border-white/10 p-4 space-y-2 bg-slate-50 dark:bg-zinc-950">
        <div className="text-xs font-semibold text-gray-500 mb-4 px-2 tracking-wider">ИЗБРАННОЕ</div>
        <div 
          onClick={() => setCurrentPath('/Desktop')}
          className={`flex items-center gap-3 text-sm font-medium p-2.5 rounded-xl cursor-pointer transition-colors ${currentPath === '/Desktop' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
        >
          <LayoutGrid className="w-4 h-4" /> <span>Рабочий стол</span>
        </div>
        <div 
          onClick={() => setCurrentPath('/Trash')}
          className={`flex items-center gap-3 text-sm font-medium p-2.5 rounded-xl cursor-pointer transition-colors ${currentPath === '/Trash' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
        >
          <Trash2 className="w-4 h-4" /> <span>Корзина</span>
        </div>
      </div>
      
      {/* Main Grid */}
      <div className="flex-1 flex flex-col items-start p-8 overflow-y-auto">
        <div className="flex items-center justify-between w-full mb-8">
           <h2 className="text-2xl font-semibold flex items-center gap-3">
             {currentPath === '/Trash' ? <Trash2 className="w-6 h-6 text-gray-400" /> : <LayoutGrid className="w-6 h-6 text-gray-400" />}
             {currentPath === '/Desktop' ? 'Рабочий стол' : currentPath === '/Trash' ? 'Корзина' : currentPath}
           </h2>
           {currentPath === '/Trash' && files.length > 0 && (
             <button 
                onClick={() => {
                   files.forEach(f => osApi?.deleteForever(f.id));
                }}
                className="text-sm px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-colors"
             >
                Очистить корзину
             </button>
           )}
        </div>
        
        {files.length === 0 ? (
          <div className="flex-1 w-full flex items-center justify-center text-gray-400 flex-col gap-4">
             {currentPath === '/Trash' ? <Trash2 className="w-16 h-16 opacity-30" /> : <Folder className="w-16 h-16 opacity-30" />}
             <p>Здесь пока пусто</p>
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-6 gap-y-10 w-full content-start">
            {files.map(f => (
              <div 
                key={f.id} 
                className="flex flex-col items-center gap-3 p-4 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer group text-center relative"
                onClick={() => {
                  if (currentPath !== '/Trash') {
                     osApi?.openFile(f);
                  }
                }}
              >
                <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform overflow-hidden shrink-0">
                  {f.type === 'image' && f.content ? (
                    <img src={f.content} alt={f.name} className="w-full h-full object-cover" />
                  ) : (
                    getIcon(f.type)
                  )}
                </div>
                <span className="text-xs font-medium line-clamp-2 w-full break-words">{f.name}</span>
                
                {/* Context menu overlay for Trash */}
                {currentPath === '/Trash' && (
                  <div className="absolute inset-x-0 -bottom-8 flex gap-1 justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                     <button title="Восстановить" onClick={(e) => { e.stopPropagation(); osApi?.updateFile(f.id, { path: '/Desktop' }); }} className="p-1.5 bg-green-500 text-white rounded-md hover:bg-green-600"><ArrowLeft className="w-3 h-3" /></button>
                     <button title="Удалить навсегда" onClick={(e) => { e.stopPropagation(); osApi?.deleteForever(f.id); }} className="p-1.5 bg-red-500 text-white rounded-md hover:bg-red-600"><X className="w-3 h-3" /></button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { Laptop, Moon, Sun, Monitor } from 'lucide-react';

export function SettingsApp({ settings, osApi }: { settings: UserSettings; osApi?: OsApi }) {
  const [activeTab, setActiveTab] = useState('system');
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  return (
    <div className="flex flex-col sm:flex-row h-full w-full bg-white dark:bg-zinc-900 text-slate-900 dark:text-gray-100">
      {/* Sidebar */}
      <div className="w-full sm:w-48 xl:w-64 border-b sm:border-b-0 sm:border-r border-black/5 dark:border-white/10 p-4 space-y-1 bg-slate-50 dark:bg-zinc-950 shrink-0 overflow-x-auto flex sm:block items-center sm:items-stretch gap-2 sm:gap-0 hide-scrollbar">
        <div className="flex items-center justify-center gap-3 mb-0 sm:mb-8 p-2 whitespace-nowrap shrink-0">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center text-white font-bold text-lg">
            {settings?.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="hidden sm:block">
            <div className="font-semibold text-sm truncate w-24">{settings?.username}</div>
            <div className="text-xs text-blue-500">Администратор</div>
          </div>
        </div>

        <div onClick={() => setActiveTab('system')} className={`flex items-center gap-2 sm:gap-3 text-sm font-medium p-3 rounded-xl cursor-pointer transition-colors whitespace-nowrap shrink-0 ${activeTab === 'system' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}>
          <Laptop className={`w-4 h-4 ${activeTab === 'system' ? 'text-blue-500' : ''}`} /> <span className="hidden sm:inline">Система</span>
        </div>
        <div onClick={() => setActiveTab('network')} className={`flex items-center gap-2 sm:gap-3 text-sm font-medium p-3 rounded-xl cursor-pointer transition-colors whitespace-nowrap shrink-0 ${activeTab === 'network' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}>
          <Wifi className={`w-4 h-4 ${activeTab === 'network' ? 'text-blue-500' : ''}`} /> <span className="hidden sm:inline">Сеть и интернет</span>
        </div>
        <div onClick={() => setActiveTab('personalization')} className={`flex items-center gap-2 sm:gap-3 text-sm font-medium p-3 rounded-xl cursor-pointer transition-colors whitespace-nowrap shrink-0 ${activeTab === 'personalization' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}>
          <Monitor className={`w-4 h-4 ${activeTab === 'personalization' ? 'text-blue-500' : ''}`} /> <span className="hidden sm:inline">Персонализация</span>
        </div>
        <div onClick={() => setActiveTab('security')} className={`flex items-center gap-2 sm:gap-3 text-sm font-medium p-3 rounded-xl cursor-pointer transition-colors whitespace-nowrap shrink-0 ${activeTab === 'security' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}>
          <Shield className={`w-4 h-4 ${activeTab === 'security' ? 'text-blue-500' : ''}`} /> <span className="hidden sm:inline">Безопасность</span>
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 p-4 sm:p-8 space-y-8 overflow-y-auto">
        {activeTab === 'system' && (
           <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
             <h1 className="text-3xl font-semibold mb-6 flex items-center gap-3">
               <Laptop className="w-8 h-8 text-blue-500" /> О системе
             </h1>
             <div className="bg-slate-50 dark:bg-zinc-800/50 border border-black/5 dark:border-white/10 rounded-3xl p-8 mb-6 relative overflow-hidden">
                <div className="absolute right-0 top-0 w-64 h-64 bg-blue-500/10 blur-3xl rounded-full" />
                <h2 className="text-2xl font-bold mb-2 relative z-10">YOQOS 1.0</h2>
                <p className="text-gray-500 mb-8 relative z-10">Сборка 22H2 (OS Build 19045.YOQOS)</p>
                
                <div className="grid grid-cols-2 gap-y-4 text-sm relative z-10">
                   <div className="text-gray-500">Процессор</div>
                   <div className="font-medium">Quantum Core i9 14th Gen @ 5.2GHz</div>
                   <div className="text-gray-500">Оперативная память</div>
                   <div className="font-medium">64.0 ГБ (Доступно: 63.8 ГБ)</div>
                   <div className="text-gray-500">Тип системы</div>
                   <div className="font-medium">64-разрядная операционная система</div>
                   <div className="text-gray-500">Организация</div>
                   <div className="font-medium">YOQOS Foundation</div>
                </div>
             </div>
           </div>
        )}

        {activeTab === 'network' && (
           <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
             <h1 className="text-3xl font-semibold mb-6">Настройки Сети</h1>
             <div className="bg-slate-50 dark:bg-zinc-800/50 border border-black/5 dark:border-white/10 rounded-2xl p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-blue-500/20 text-blue-500 dark:text-blue-400 rounded-xl">
                    <Wifi className="w-6 h-6" />
                  </div>
                  <div>
                     <h3 className="text-lg font-medium">{settings?.wifi || 'Автономный режим'}</h3>
                     <p className="text-sm text-green-600 dark:text-green-400">
                       {settings?.wifi ? 'Подключено, защищено' : 'Локальная сеть недоступна'}
                     </p>
                  </div>
                </div>
                <div className="h-px w-full bg-black/5 dark:bg-white/10 mb-6" />
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">IP-Адрес</span>
                    <span className="font-mono bg-black/5 dark:bg-white/10 px-2 py-1 rounded">192.168.1.104</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">DNS Сервер</span>
                    <span className="font-mono bg-black/5 dark:bg-white/10 px-2 py-1 rounded">1.1.1.1</span>
                  </div>
                </div>
             </div>
           </div>
        )}

        {activeTab === 'personalization' && (
           <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
             <h1 className="text-3xl font-semibold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-500">Персонализация</h1>
             
             <h3 className="font-medium text-lg mb-4">Тема оформления</h3>
             <div className="grid grid-cols-2 gap-4 mb-8">
                <button className={`p-4 rounded-2xl flex flex-col items-center gap-3 border-2 transition-all ${settings.theme === 'light' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-transparent bg-slate-50 dark:bg-zinc-800/50 hover:bg-black/5'}`}>
                   <Sun className="w-8 h-8 text-yellow-500" />
                   <span className="font-medium">Светлая</span>
                </button>
                <button className={`p-4 rounded-2xl flex flex-col items-center gap-3 border-2 transition-all ${settings.theme === 'dark' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-transparent bg-slate-50 dark:bg-zinc-800/50 hover:bg-black/5'}`}>
                   <Moon className="w-8 h-8 text-blue-500" />
                   <span className="font-medium">Тёмная</span>
                </button>
             </div>
             
             <h3 className="font-medium text-lg mb-4">Фон рабочего стола</h3>
             <div className="aspect-video w-full rounded-2xl bg-black overflow-hidden relative border border-white/10 shadow-lg">
                {settings.wallpaper ? (
                  <img src={settings.wallpaper} alt="Wallpaper" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500" />
                )}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-sm">
                   <p className="text-white font-medium">Измените обои через приложение Браузер</p>
                </div>
             </div>
           </div>
        )}

        {activeTab === 'security' && (
           <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
             <h1 className="text-3xl font-semibold mb-6 flex items-center gap-3">
               <Shield className="w-8 h-8 text-green-500" /> Безопасность
             </h1>
             <div className="bg-green-500/10 border border-green-500/20 text-green-700 dark:text-green-400 p-6 rounded-2xl flex items-start gap-4">
                <Shield className="w-8 h-8 shrink-0" />
                <div>
                   <h3 className="font-semibold text-lg mb-1">Устройство защищено</h3>
                   <p className="text-sm opacity-80">Поиск угроз: вирусов нет.<br/>Последняя проверка: сегодня, {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                </div>
             </div>

             <div className="mt-8 bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 p-6 rounded-2xl flex flex-col gap-4">
                <div className="flex items-start gap-4">
                  <Trash2 className="w-8 h-8 shrink-0 text-red-500" />
                  <div>
                     <h3 className="font-semibold text-lg mb-1">Стереть все данные (Factory Reset)</h3>
                     <p className="text-sm opacity-80">Это действие полностью очистит настройки системы, файлы, обои и вернет устройство к экрану первоначальной настройки.</p>
                  </div>
                </div>
                
                <div className="flex justify-end gap-3 mt-2">
                   {showConfirmReset ? (
                      <>
                         <button 
                           onClick={() => setShowConfirmReset(false)}
                           className="px-4 py-2 text-sm font-medium rounded-xl bg-slate-200 dark:bg-zinc-800 text-slate-800 dark:text-gray-200 hover:bg-slate-300 dark:hover:bg-zinc-700 transition-colors"
                         >
                           Отмена
                         </button>
                         <button 
                           onClick={() => osApi?.factoryReset?.()}
                           className="px-4 py-2 text-sm font-medium rounded-xl bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-950/20 transition-colors"
                         >
                           Да, стереть всё
                         </button>
                      </>
                   ) : (
                      <button 
                        onClick={() => setShowConfirmReset(true)}
                        className="px-4 py-2 text-sm font-medium rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-600 dark:text-red-400 transition-colors border border-red-500/35"
                      >
                        Стереть все данные
                      </button>
                   )}
                </div>
             </div>
           </div>
        )}
      </div>
    </div>
  );
}

export function StoreApp({ osApi }: { osApi?: OsApi }) {
  const [downloading, setDownloading] = useState<string | null>(null);

  const handleInstall = (appData: any) => {
    setDownloading(appData.id);
    setTimeout(() => {
      osApi?.downloadFile({
        id: `url-${appData.id}-${Date.now()}`,
        name: appData.name,
        type: 'url',
        targetApp: 'webapp-runner',
        content: appData.url, 
        path: '/Desktop',
        customIcon: appData.icon
      });
      setDownloading(null);
    }, 2000);
  };

  const handleLaunch = (appData: any) => {
    const filesList = osApi?.getFiles() || [];
    const file = filesList.find((f: any) => f.name === appData.name && f.path !== '/Trash');
    if (file) {
      osApi?.openFile(file);
    }
  };

  const storeApps = [
    {
      id: 'chupepp-games',
      name: 'Chupepp Games',
      url: 'https://chupepro.github.io/FishOnlReb/launcherlite.html',
      icon: '🎮',
      author: 'Chupepp',
      description: 'Игровая платформа с множеством мини-игр и развлечений.',
      color: 'bg-purple-500'
    }
  ];

  const files = osApi?.getFiles() || [];

  return (
    <div className="flex h-full w-full bg-slate-50 dark:bg-zinc-900 text-slate-900 dark:text-gray-100 flex-col">
      <div className="h-16 border-b border-black/5 dark:border-white/10 flex items-center px-6 gap-4 bg-white/50 dark:bg-zinc-800/50 backdrop-blur-md shrink-0">
        <Store className="w-6 h-6 text-purple-500" />
        <h1 className="text-xl font-semibold">Магазин приложений</h1>
      </div>
      <div className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {storeApps.map(app => {
             const isInstalled = files.some((f: any) => f.name === app.name && f.path !== '/Trash');
             return (
               <div key={app.id} className="bg-white dark:bg-zinc-800 rounded-3xl p-6 shadow-sm border border-black/5 dark:border-white/10 flex flex-col items-start gap-4 hover:shadow-md transition-shadow">
                 <div className={`w-16 h-16 rounded-2xl ${app.color} flex items-center justify-center text-3xl shadow-inner`}>
                   {app.icon}
                 </div>
                 <div>
                   <h3 className="text-lg font-semibold">{app.name}</h3>
                   <p className="text-sm text-gray-500">{app.author}</p>
                 </div>
                 <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 min-h-[40px]">{app.description}</p>
                 
                 {isInstalled ? (
                   <div className="flex gap-2 w-full mt-auto">
                     <button 
                       onClick={() => handleLaunch(app)}
                       className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-medium flex-1 transition-colors active:scale-95 flex justify-center items-center gap-2"
                     >
                       Открыть
                     </button>
                     <button 
                       onClick={() => {
                         const file = (osApi?.getFiles() || []).find((f: any) => f.name === app.name && f.path !== '/Trash');
                         if (file) {
                           osApi?.deleteForever?.(file.id);
                         }
                       }}
                       className="px-3 py-2.5 bg-red-100 hover:bg-red-200 dark:bg-red-950/40 dark:hover:bg-red-950/60 text-red-600 dark:text-red-400 rounded-xl font-medium transition-colors flex items-center justify-center"
                       title="Удалить"
                     >
                       <Trash2 className="w-5 h-5" />
                     </button>
                   </div>
                 ) : (
                   <button 
                     onClick={() => handleInstall(app)}
                     disabled={downloading === app.id}
                     className="mt-auto px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-medium w-full transition-colors active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex justify-center items-center gap-2"
                   >
                     {downloading === app.id ? (
                       <>
                         <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Установка...
                       </>
                     ) : 'Скачать на Рабочий стол'}
                   </button>
                 )}
               </div>
             );
          })}
        </div>
      </div>
    </div>
  );
}

export function WebAppRunner({ args }: { args?: any }) {
  const url = args?.file?.content || args?.url;
  
  if (!url) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-white dark:bg-zinc-900 text-gray-500 gap-4">
        <Globe className="w-16 h-16 opacity-20" />
        <p>Не удалось загрузить приложение: URL не найден.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-white dark:bg-black">
      <iframe
        src={url}
        className="w-full h-full border-none bg-white"
        title="Web App"
        sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads allow-pointer-lock"
        allow="camera; microphone; fullscreen; display-capture; autoplay"
      />
    </div>
  );
}
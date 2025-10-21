
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Frame } from './types.ts';
import { FRAMES } from './constants.ts';

type View = 'landing' | 'editor' | 'camera';

// --- Helper Functions --- //
const wrapText = (
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) => {
  const words = text.split(' ');
  let line = '';
  
  const originalTextAlign = context.textAlign;
  context.textAlign = 'center';

  const lines = [];
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = context.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      lines.push(line);
      line = words[n] + ' ';
    } else {
      line = testLine;
    }
  }
  lines.push(line);

  const totalTextHeight = lines.length * lineHeight;
  const startY = y - totalTextHeight / 2 + lineHeight / 2;

  lines.forEach((line, index) => {
    context.fillText(line.trim(), x, startY + index * lineHeight);
  });

  context.textAlign = originalTextAlign;
};


// --- SVG Icon Components --- //
const CameraIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h3l2-2h6l2 2h3v16H4V4zm8 14c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm0-8c1.65 0 3 1.35 3 3s-1.35 3-3 3-3-1.35-3-3 1.35-3 3-3z" /></svg>
);
const UploadIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M5 4h14v2H5V4zm0 10h4v6h6v-6h4l-7-7-7 7zm8-2v6h-2v-6H9.83L12 9.83 14.17 12H13z" /></svg>
);
const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" /></svg>
);
const ShareIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3s3-1.34 3-3-1.34-3-3-3z" /></svg>
);
const CopyIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z" /></svg>
);
const InstagramIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
);
const FacebookIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2m13 2h-2.5a3.5 3.5 0 0 0-3.5 3.5V11h-2v3h2v7h3v-7h3v-3h-3V8.5A1.5 1.5 0 0 1 15.5 7H18V5z"></path></svg>
);
const WhatsAppIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zM12.04 20.1c-1.55 0-3.05-.4-4.38-1.15l-.31-.18-3.26.85.87-3.18-.2-.33c-.82-1.38-1.26-2.95-1.26-4.58 0-4.54 3.7-8.24 8.24-8.24 4.54 0 8.24 3.7 8.24 8.24s-3.7 8.24-8.24 8.24zm4.52-6.14c-.25-.12-1.47-.72-1.7-.8-.23-.08-.39-.12-.56.12-.17.25-.64.8-.79.96-.15.17-.29.19-.54.06-.25-.12-1.06-.39-2.02-1.25-.75-.66-1.25-1.48-1.4-1.73-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.43s-.56-1.34-.76-1.84c-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.22.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.75 2.49 1.08 2.49.72 2.94.69.45-.03 1.47-.6 1.67-1.18.21-.58.21-1.08.14-1.18-.05-.12-.2-.18-.44-.3z"></path></svg>
);
const TwitterIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
);


const CopyToClipboardButton: React.FC<{ text: string }> = ({ text }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <button onClick={handleCopy} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-slate-200 transition-colors">
      {copied ? (
        <span className="text-sm text-green-600 font-semibold">Copiado!</span>
      ) : (
        <CopyIcon className="w-5 h-5 text-slate-500" />
      )}
    </button>
  );
};

const DonationCard: React.FC = () => (
  <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200 mt-8">
    <h3 className="text-2xl font-bold text-slate-800 mb-4">💳 Donaciones</h3>
    <p className="text-slate-600 mb-6">Tu donación voluntaria llegará a instituciones confiables que apoyan a los afectados.</p>
    <div className="space-y-4 text-slate-700">
      <p className="font-semibold text-lg">❤️ Cruz Roja Mexicana IAP</p>
      <div className="relative">
        <p className="font-mono bg-slate-100 p-3 rounded-lg text-sm pr-12">
          <span className="font-sans font-medium text-slate-500">Cuenta:</span> 0404040406
        </p>
        <CopyToClipboardButton text="0404040406" />
      </div>
      <div className="relative">
        <p className="font-mono bg-slate-100 p-3 rounded-lg text-sm pr-12 break-all">
          <span className="font-sans font-medium text-slate-500">CLABE:</span> 012180004040404062
        </p>
        <CopyToClipboardButton text="012180004040404062" />
      </div>
      <p><span className="font-medium">Banco:</span> BBVA Bancomer</p>
    </div>
  </div>
);

interface ShareModalProps {
    isOpen: boolean;
    onClose: () => void;
    onDownload: () => void;
    onGenericShare: () => void;
    isProcessing: boolean;
    canShare: boolean;
    shareUrl: string;
    shareText: string;
}

const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, onDownload, onGenericShare, isProcessing, canShare, shareUrl, shareText }) => {
    if (!isOpen) return null;

    const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`;
    const twitterShareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}&hashtags=NorteDeVeracruz,SelfiesQueDanVida`;
    const whatsappShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`;

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center transform transition-all" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-slate-800">¡Lista para compartir!</h2>
                <p className="text-slate-600 mt-2 mb-6">¡Gracias por tu apoyo! Ahora, inspiremos a otros a unirse. Cada selfie cuenta.</p>
                
                <div className="space-y-4">
                   {/* Primary Action: Share the generated image */}
                   {canShare && (
                        <button 
                            onClick={onGenericShare} 
                            disabled={isProcessing} 
                            className="w-full flex items-center justify-center p-4 bg-green-600 text-white rounded-xl font-bold text-lg hover:bg-green-700 transition-transform hover:scale-105 shadow-lg disabled:bg-slate-400 disabled:scale-100"
                        >
                           {isProcessing ? 'Procesando...' : <><ShareIcon className="w-6 h-6 mr-3" /> Compartir Ahora</>}
                        </button>
                   )}
                   
                   {/* Secondary Action: Download the image */}
                    <button onClick={onDownload} className="w-full flex items-center justify-center p-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-transform hover:scale-105 border border-slate-300">
                        <DownloadIcon className="w-5 h-5 mr-2" />
                        Guardar imagen
                    </button>

                    <div className="relative flex py-3 items-center">
                        <div className="flex-grow border-t border-slate-200"></div>
                        <span className="flex-shrink mx-4 text-slate-400 text-sm font-medium">O INVITA A OTROS</span>
                        <div className="flex-grow border-t border-slate-200"></div>
                    </div>

                    {/* Tertiary Action: Share the campaign link */}
                    <div className="text-slate-600 text-center bg-slate-50 p-4 rounded-lg">
                        <p className="font-semibold mb-3">Comparte el enlace de la campaña:</p>
                        <div className="flex justify-center space-x-3">
                            <a href={facebookShareUrl} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-white border border-slate-200 hover:bg-slate-100 text-blue-600 flex items-center justify-center transition-transform hover:scale-110" aria-label="Compartir en Facebook">
                                <FacebookIcon className="w-7 h-7" />
                            </a>
                             <a href={twitterShareUrl} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 flex items-center justify-center transition-transform hover:scale-110" aria-label="Compartir en Twitter/X">
                                <TwitterIcon className="w-6 h-6" />
                            </a>
                            <a href={whatsappShareUrl} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-white border border-slate-200 hover:bg-slate-100 text-green-500 flex items-center justify-center transition-transform hover:scale-110" aria-label="Compartir en WhatsApp">
                                <WhatsAppIcon className="w-7 h-7" />
                            </a>
                        </div>
                    </div>
                </div>

                <button onClick={onClose} className="mt-6 text-sm text-slate-500 hover:text-slate-700 font-semibold">Cerrar</button>
            </div>
        </div>
    );
};


const App: React.FC = () => {
  const [view, setView] = useState<View>('landing');
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [selectedFrame, setSelectedFrame] = useState<Frame>(FRAMES[0]);
  const [location, setLocation] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [locationSuggestions, setLocationSuggestions] = useState<string[]>([]);
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState<boolean>(false);
  const [isFetchingSuggestions, setIsFetchingSuggestions] = useState<boolean>(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [canShare, setCanShare] = useState<boolean>(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const debounceTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    // Feature detection for Web Share API.
    if (navigator.share) {
      setCanShare(true);
    }
  }, []);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          if (!response.ok) throw new Error('Failed to fetch location');
          const data = await response.json();
          const city = data.address.city || data.address.town || data.address.village || '';
          const state = data.address.state || '';
          if (city && state) {
            setLocation(`${city}, ${state}`);
          } else {
            setLocation('Ubicación desconocida');
          }
        } catch (error) {
          console.error("Error fetching location name:", error);
          setLocation('');
        }
      },
      (error) => {
        console.warn(`Geolocation error: ${error.message}`);
        setLocation('');
      },
      { enableHighAccuracy: true }
    );
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImageSrc(e.target?.result as string);
        setView('editor');
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileUpload = () => fileInputRef.current?.click();
  const openCamera = () => setView('camera');

  const drawCanvas = useCallback(() => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx || !imageSrc) return;

      const img = new Image();
      img.src = imageSrc;
      img.onload = () => {
        const canvasWidth = 1080;
        const canvasHeight = 1080;
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;

        const imgRatio = img.width / img.height;
        const canvasRatio = canvasWidth / canvasHeight;
        let sx, sy, sWidth, sHeight;

        if (imgRatio > canvasRatio) {
          sHeight = img.height;
          sWidth = sHeight * canvasRatio;
          sx = (img.width - sWidth) / 2;
          sy = 0;
        } else {
          sWidth = img.width;
          sHeight = sWidth / canvasRatio;
          sx = 0;
          sy = (img.height - sHeight) / 2;
        }
        ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, canvasWidth, canvasHeight);
        
        ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
        ctx.shadowBlur = 7;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;

        const topGradient = ctx.createLinearGradient(0, 0, canvasWidth, 0);
        topGradient.addColorStop(0, selectedFrame.gradientColors[0] + 'E6');
        topGradient.addColorStop(1, selectedFrame.gradientColors[1] + 'E6');
        ctx.fillStyle = topGradient;
        ctx.fillRect(0, 0, canvasWidth, 100);

        ctx.fillStyle = 'white';
        ctx.font = 'bold 36px Poppins';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const locationText = `📍 ${location.toUpperCase() || 'MI CORAZÓN'}`;
        ctx.fillText(locationText, canvasWidth / 2, 50);

        const bottomGradient = ctx.createLinearGradient(0, 0, canvasWidth, 0);
        bottomGradient.addColorStop(0, selectedFrame.gradientColors[0] + 'E6');
        bottomGradient.addColorStop(1, selectedFrame.gradientColors[1] + 'E6');
        ctx.fillStyle = bottomGradient;
        ctx.fillRect(0, canvasHeight - 160, canvasWidth, 160);
        
        ctx.fillStyle = 'white';
        ctx.font = 'bold 48px Poppins';
        const mainText = `${selectedFrame.emoji} ${selectedFrame.text}`;
        wrapText(ctx, mainText, canvasWidth / 2, canvasHeight - 80, canvasWidth - 80, 52);
        
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
      };
  }, [imageSrc, location, selectedFrame]);

  useEffect(() => {
    if (view === 'editor' && imageSrc) {
        drawCanvas();
    }
  }, [view, imageSrc, location, selectedFrame, drawCanvas]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        alert("No se pudo acceder a la cámara. Por favor, asegúrate de haber otorgado los permisos en tu navegador.");
        setView('landing');
      }
    };

    if (view === 'camera') {
      startCamera();
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [view]);

  const handleTakePicture = () => {
    const video = videoRef.current;
    if (!video) return;

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = video.videoWidth;
    tempCanvas.height = video.videoHeight;
    const ctx = tempCanvas.getContext('2d');
    if (!ctx) return;
    
    ctx.translate(tempCanvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height);
    
    const dataUrl = tempCanvas.toDataURL('image/png');
    setImageSrc(dataUrl);
    setView('editor');
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'selfie-que-da-vida.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  };

  const handleGenericShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !navigator.share) {
        alert('Tu navegador no soporta la función de compartir. ¡Por favor, guarda la imagen y compártela manualmente!');
        return;
    }

    setIsProcessing(true);
    canvas.toBlob(async (blob) => {
        if (blob) {
            try {
                const file = new File([blob], 'selfie-que-da-vida.png', { type: 'image/png' });
                await navigator.share({
                    title: '🇲🇽 Selfies que dan vida',
                    text: `¡Yo estoy con el #NorteDeVeracruz! Súmate y apoya a las familias afectadas.`,
                    files: [file],
                });
            } catch (error) {
                console.error('Error al compartir:', error);
                // Don't show an error if the user cancelled the share operation
                if ((error as DOMException).name !== 'AbortError') {
                    alert('Hubo un error al intentar compartir. Por favor, guarda la imagen y compártela manualmente.');
                }
            }
        } else {
          alert('No se pudo generar la imagen para compartir. Por favor, intenta de nuevo.');
        }
        setIsProcessing(false);
        setIsShareModalOpen(false);
    }, 'image/png');
  };

  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocation(value);

    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    if (value.trim().length < 2) {
      setLocationSuggestions([]);
      setIsLocationDropdownOpen(false);
      return;
    }

    setIsFetchingSuggestions(true);
    setIsLocationDropdownOpen(true);

    debounceTimeoutRef.current = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            value
          )}&countrycodes=mx&limit=5`
        );
        if (!response.ok) throw new Error('API request failed');
        const data = await response.json();
        const suggestions = data.map((item: any) => item.display_name);
        setLocationSuggestions(suggestions);
      } catch (error) {
        console.error("Error fetching location suggestions:", error);
        setLocationSuggestions([]);
      } finally {
        setIsFetchingSuggestions(false);
      }
    }, 300);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setLocation(suggestion);
    setLocationSuggestions([]);
    setIsLocationDropdownOpen(false);
  };

  const reset = () => {
    setImageSrc(null);
    setView('landing');
  };

  if (view === 'camera') {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50">
        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover"></video>
        <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/60 to-transparent flex justify-center items-center">
          <button onClick={() => setView('landing')} className="absolute left-6 py-2 px-4 text-white font-semibold rounded-lg bg-black/40 backdrop-blur-sm hover:bg-black/60 transition-colors">
            Cancelar
          </button>
          <button 
            onClick={handleTakePicture} 
            className="w-20 h-20 bg-white rounded-full border-4 border-slate-300 transition-transform active:scale-95 shadow-lg" 
            aria-label="Tomar foto"
          />
        </div>
      </div>
    );
  }

  if (view === 'editor') {
    const shareUrl = window.location.href;
    const shareText = '¡Yo estoy con el #NorteDeVeracruz! Súmate y apoya a las familias afectadas. Crea tu selfie aquí:';
    
    return (
      <>
      <ShareModal 
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        onDownload={handleDownload}
        onGenericShare={handleGenericShare}
        isProcessing={isProcessing}
        canShare={canShare}
        shareUrl={shareUrl}
        shareText={shareText}
      />
      <div className="bg-slate-100 min-h-screen p-4 flex flex-col items-center">
        <div className="w-full max-w-md mx-auto">
          <button onClick={reset} className="text-slate-600 font-semibold mb-4">&larr; Volver</button>
          
          <div className="bg-white p-4 rounded-2xl shadow-lg border border-slate-200">
             <canvas ref={canvasRef} className="w-full h-auto rounded-lg" />
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-lg border border-slate-200 mt-4">
            <label className="block text-sm font-bold text-slate-600 mb-2">📍 Tu ubicación (editable)</label>
             <div className="relative">
                <input
                    type="text"
                    value={location}
                    onChange={handleLocationChange}
                    onBlur={() => {
                        setTimeout(() => setIsLocationDropdownOpen(false), 200);
                    }}
                    placeholder="Ej: Poza Rica, Veracruz"
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
                    autoComplete="off"
                />
                {isLocationDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-20 max-h-48 overflow-y-auto">
                        {isFetchingSuggestions ? (
                            <div className="p-3 text-slate-500">Buscando...</div>
                        ) : locationSuggestions.length > 0 ? (
                            locationSuggestions.map((suggestion, index) => (
                                <div
                                    key={index}
                                    onMouseDown={() => handleSuggestionClick(suggestion)}
                                    className="p-3 hover:bg-slate-100 cursor-pointer text-slate-700"
                                >
                                    {suggestion}
                                </div>
                            ))
                        ) : (
                            <div className="p-3 text-slate-500">No se encontraron resultados.</div>
                        )}
                    </div>
                )}
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-lg border border-slate-200 mt-4">
            <h3 className="text-sm font-bold text-slate-600 mb-3">✨ Elige un marco</h3>
            <div className="flex overflow-x-auto space-x-3 py-2 -mx-4 px-4">
                {FRAMES.map(frame => (
                    <button 
                        key={frame.id}
                        onClick={() => setSelectedFrame(frame)}
                        className={`flex-shrink-0 w-24 rounded-lg border-2 transition-all text-center ${selectedFrame.id === frame.id ? `${frame.borderColor} scale-105` : 'border-transparent opacity-70 hover:opacity-100'}`}
                    >
                      <div className={`h-full p-3 rounded-md bg-gradient-to-br ${frame.gradientClasses} ${frame.textColor} flex flex-col items-center justify-center`}>
                        <span className="text-2xl">{frame.emoji}</span>
                        <p className="text-xs font-semibold mt-1 whitespace-normal">{frame.text.split(' ')[0]}</p>
                      </div>
                    </button>
                ))}
            </div>
          </div>


          <div className="grid grid-cols-2 gap-4 mt-6">
            <button onClick={handleDownload} className="flex items-center justify-center p-4 bg-slate-600 text-white rounded-xl font-bold hover:bg-slate-700 transition-transform hover:scale-105 shadow-md">
              <DownloadIcon className="w-6 h-6 mr-2" />
              Guardar
            </button>
            <button onClick={() => setIsShareModalOpen(true)} className="flex items-center justify-center p-4 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-transform hover:scale-105 shadow-md">
               <ShareIcon className="w-6 h-6 mr-2" /> Compartir
            </button>
          </div>
        </div>
      </div>
      </>
    );
  }

  return (
    <>
      <div 
        className="fixed inset-0 bg-cover bg-center opacity-10 -z-10" 
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1567483981735-4924b1175a1e2?q=80&w=2070&auto=format&fit=crop')" }}
        aria-hidden="true"
      />
      <main className="relative z-10 p-4 sm:p-6 text-slate-800 max-w-2xl mx-auto">
        <header className="text-center my-8">
          <div className="text-6xl mb-2" aria-label="Bandera de México">🇲🇽</div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900">
            Selfies que dan vida
          </h1>
          <p className="mt-4 text-lg text-slate-600 max-w-xl mx-auto">
            Apoya a las familias afectadas por las inundaciones en el norte de Veracruz.
          </p>
        </header>

        <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
          <p className="text-center text-slate-700 font-semibold mb-4">
            Cada selfie que compartes se transforma en ayuda. ¡Unámonos por Veracruz!
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button onClick={openCamera} className="flex flex-col items-center justify-center p-6 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 transition-transform hover:scale-105 shadow-md">
                  <CameraIcon className="w-10 h-10 mb-2"/>
                  Tomar Selfie
              </button>
              <button onClick={triggerFileUpload} className="flex flex-col items-center justify-center p-6 bg-sky-500 text-white rounded-xl font-bold hover:bg-sky-600 transition-transform hover:scale-105 shadow-md">
                  <UploadIcon className="w-10 h-10 mb-2"/>
                  Subir Foto
              </button>
          </div>
        </div>
        
        <div className="mt-10">
          <h2 className="text-2xl font-bold text-center text-slate-800 mb-6">¿Cómo funciona?</h2>
          <div className="space-y-4">
              <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-lg">1</div>
                  <div>
                      <h3 className="font-semibold text-slate-800">Toma o selecciona una foto</h3>
                      <p className="text-slate-600">Puedes tomarte una selfie o elegir una imagen desde tu galería.</p>
                  </div>
              </div>
              <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-lg">2</div>
                  <div>
                      <h3 className="font-semibold text-slate-800">Agrega un marco solidario</h3>
                      <p className="text-slate-600">Elige un mensaje de apoyo y muestra tu ubicación para inspirar a más personas.</p>
                  </div>
              </div>
              <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-lg">3</div>
                  <div>
                      <h3 className="font-semibold text-slate-800">Comparte y difunde</h3>
                      <p className="text-slate-600">Guarda o comparte tu selfie en redes para correr la voz.</p>
                  </div>
              </div>
          </div>
        </div>

        <div className="mt-10 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-800 p-6 rounded-r-lg shadow-md">
            <h3 className="font-bold text-xl mb-2">Un pequeño gesto, un gran impacto</h3>
            <p className="text-emerald-700">
                Te invitamos a que dones $1. Somos millones de mexicanos; imagina que todos donáramos al menos un peso. 
                Sugerimos donar en la cuenta de la Cruz Roja, sin embargo, te invitamos a donar a donde tú quieras hacerlo. 
                ¡La solidaridad mexicana no tiene fronteras!
            </p>
        </div>

        <DonationCard />
        
        <footer className="text-center text-sm text-slate-500 mt-12 pb-6">
          <p>Una iniciativa ciudadana para apoyar al #NorteDeVeracruz.</p>
          <p>Poza Rica, Álamo, Tuxpan, El Higo, Tempoal, Ilamatlán y alrededores.</p>
        </footer>
        
        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
      </main>
    </>
  );
};

export default App;
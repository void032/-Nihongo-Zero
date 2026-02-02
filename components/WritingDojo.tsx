import React, { useRef, useState, useEffect } from 'react';
import { Eraser, Check, ArrowRight, RotateCw, PenTool, Volume2, Loader2 } from 'lucide-react';
import { HiraganaChar } from '../types';
import { gradeHandwriting, generatePronunciation } from '../services/geminiService';

interface WritingDojoProps {
  char: HiraganaChar;
  onComplete: () => void;
}

const WritingDojo: React.FC<WritingDojoProps> = ({ char, onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [grading, setGrading] = useState(false);
  const [result, setResult] = useState<{ status: 'Pass' | 'Retry'; feedback: string } | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Reset state and clear canvas when character changes
  useEffect(() => {
    setResult(null);
    setGrading(false);
    setIsDrawing(false);
    
    const canvas = canvasRef.current;
    if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.beginPath();
        }
    }
  }, [char]);

  // Initialize Canvas and Handle Resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const updateCanvasSize = () => {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        
        // Ensure accurate pixel mapping
        const newWidth = Math.round(rect.width * dpr);
        const newHeight = Math.round(rect.height * dpr);

        if (canvas.width !== newWidth || canvas.height !== newHeight) {
            canvas.width = newWidth;
            canvas.height = newHeight;
            
            // Re-apply context settings as resizing resets them
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = 'black';
            // Use a slightly thinner line relative to canvas size to prevent "blobbing"
            // that makes it hard for AI to recognize strokes.
            ctx.lineWidth = Math.max(5, newWidth / 35);
        }
    };

    // Use ResizeObserver for robust sizing updates
    const resizeObserver = new ResizeObserver(() => {
        updateCanvasSize();
    });
    
    resizeObserver.observe(canvas);
    
    // Initial setup
    updateCanvasSize();

    return () => resizeObserver.disconnect();
  }, [char]);

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    let x, y;

    // Use native offsetX/Y for mouse events if available (more accurate)
    if (!('touches' in e) && 'nativeEvent' in e) {
        const native = e.nativeEvent as MouseEvent;
        // Check if offsetX is supported and valid
        if (typeof native.offsetX === 'number') {
             // Map CSS pixels to Internal Pixels
             // We use clientWidth/Height to exclude borders if any, though standard canvas usually doesn't have borders
             const scaleX = canvas.width / (canvas.clientWidth || rect.width);
             const scaleY = canvas.height / (canvas.clientHeight || rect.height);
             
             return {
                 x: native.offsetX * scaleX,
                 y: native.offsetY * scaleY
             };
        }
    }

    // Fallback for Touch or if offsetX missing
    let clientX, clientY;
    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('changedTouches' in e && e.changedTouches.length > 0) {
       clientX = e.changedTouches[0].clientX;
       clientY = e.changedTouches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    x = (clientX - rect.left) * scaleX;
    y = (clientY - rect.top) * scaleY;

    return { x, y };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (result && result.status === 'Pass') return;

    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e, canvas);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e, canvas);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.closePath();
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setResult(null);
  };

  const handleCheck = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    setGrading(true);
    const dataUrl = canvas.toDataURL('image/png');
    const grade = await gradeHandwriting(dataUrl, char.char, char.romaji);
    
    setResult(grade);
    setGrading(false);

    if (grade.status === 'Pass') {
       // @ts-ignore
       if (window.confetti) window.confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }
  };

  const playPronunciation = async () => {
    if (isPlayingAudio) return;
    setIsPlayingAudio(true);

    try {
        // Try Gemini TTS first (raw PCM)
        const base64Audio = await generatePronunciation(char.char);
        
        if (base64Audio) {
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
            
            // Decode Base64
            const binaryString = atob(base64Audio);
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }
            
            // Convert to 16-bit PCM float data
            // PCM data from Gemini is 16-bit little-endian
            const int16 = new Int16Array(bytes.buffer);
            const buffer = audioContext.createBuffer(1, int16.length, 24000);
            const channelData = buffer.getChannelData(0);
            for (let i = 0; i < int16.length; i++) {
                channelData[i] = int16[i] / 32768.0;
            }
            
            const source = audioContext.createBufferSource();
            source.buffer = buffer;
            source.connect(audioContext.destination);
            source.start();
            
            source.onended = () => {
                setIsPlayingAudio(false);
                audioContext.close();
            };
        } else {
            throw new Error("No audio returned from API");
        }
    } catch (e) {
        console.warn("Falling back to browser speech", e);
        // Fallback
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(char.char);
            utterance.lang = 'ja-JP';
            utterance.rate = 0.8;
            utterance.onend = () => setIsPlayingAudio(false);
            window.speechSynthesis.speak(utterance);
        } else {
            setIsPlayingAudio(false);
        }
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-lg mx-auto animate-fade-in">
      <div className="mb-6 flex flex-col items-center">
        <div className="flex items-center gap-4">
            <h2 className="text-5xl font-bold mb-1 font-serif text-gray-800">{char.char}</h2>
            <button 
              onClick={playPronunciation}
              disabled={isPlayingAudio}
              className={`p-3 rounded-full transition-all active:scale-95 shadow-sm ${
                isPlayingAudio 
                    ? 'bg-green-100 text-green-600' 
                    : 'bg-gray-50 hover:bg-gray-100 text-gray-400 hover:text-green-600'
              }`}
              aria-label="Listen to pronunciation"
              title="Listen"
            >
              {isPlayingAudio ? <Loader2 size={24} className="animate-spin" /> : <Volume2 size={24} />}
            </button>
        </div>
        <p className="text-gray-500 uppercase tracking-widest text-sm font-semibold mt-1">{char.romaji}</p>
      </div>

      <div 
        ref={containerRef}
        className="relative w-full aspect-square bg-white rounded-2xl shadow-lg border-2 border-gray-100 overflow-hidden mb-6"
      >
        {/* Stroke Guide Overlay (Faded) */}
        <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none select-none">
          <span className="text-[200px] font-serif">{char.char}</span>
        </div>

        <canvas
          ref={canvasRef}
          className="w-full h-full touch-none cursor-crosshair block"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />
        
        {grading && (
            <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center z-10 backdrop-blur-sm">
                <div className="animate-spin text-green-600 mb-2"><RotateCw size={32} /></div>
                <p className="font-medium text-green-800">Sensei is grading...</p>
            </div>
        )}

        {result && (
            <div className={`absolute bottom-4 left-4 right-4 p-4 rounded-xl backdrop-blur-md border ${
                result.status === 'Pass' ? 'bg-green-50/90 border-green-200 text-green-800' : 'bg-red-50/90 border-red-200 text-red-800'
            }`}>
                <div className="flex items-center gap-2 font-bold mb-1">
                    {result.status === 'Pass' ? <Check size={20}/> : <RotateCw size={20}/>}
                    {result.status}
                </div>
                <p className="text-sm">{result.feedback}</p>
            </div>
        )}
      </div>

      <div className="flex gap-4 w-full">
        <button 
          onClick={clearCanvas}
          disabled={grading}
          className="flex-1 py-3 px-4 bg-gray-100 text-gray-600 rounded-xl font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
        >
          <Eraser size={20} /> Clear
        </button>
        
        {result?.status === 'Pass' ? (
             <button 
             onClick={onComplete}
             className="flex-[2] py-3 px-4 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-green-200"
           >
             Next Character <ArrowRight size={20} />
           </button>
        ) : (
            <button 
            onClick={handleCheck}
            disabled={grading}
            className="flex-[2] py-3 px-4 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-gray-200"
            >
            <PenTool size={18} /> Check My Writing
            </button>
        )}
      </div>
    </div>
  );
};

export default WritingDojo;
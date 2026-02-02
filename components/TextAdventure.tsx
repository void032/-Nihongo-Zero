import React, { useState, useEffect } from 'react';
import { generateAdventureScenario } from '../services/geminiService';
import { Sparkles, MapPin, RefreshCw } from 'lucide-react';
import { HiraganaGroup } from '../types';

interface TextAdventureProps {
  unlockedGroups: HiraganaGroup[];
}

const TextAdventure: React.FC<TextAdventureProps> = ({ unlockedGroups }) => {
  const [loading, setLoading] = useState(true);
  const [scenario, setScenario] = useState<{ scenario: string; options: { label: string; correct: boolean; value: string }[] } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadScenario = async () => {
    setLoading(true);
    setFeedback(null);
    const allChars = unlockedGroups.flatMap(g => g.chars.map(c => c.char));
    const result = await generateAdventureScenario(allChars);
    setScenario(result);
    setLoading(false);
  };

  useEffect(() => {
    loadScenario();
  }, []);

  const handleChoice = (isCorrect: boolean) => {
    if (isCorrect) {
      setFeedback("Correct! You advance safely.");
      // @ts-ignore
      if (window.confetti) window.confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      setTimeout(loadScenario, 2000);
    } else {
      setFeedback("That doesn't seem right... Try again?");
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 flex flex-col min-h-[500px]">
      <div className="bg-gray-900 p-6 text-white relative overflow-hidden">
        <div className="relative z-10 flex items-center justify-between">
           <div className="flex items-center gap-2 text-green-400 font-bold uppercase tracking-wider text-sm">
             <MapPin size={16} /> Tokyo Side Street
           </div>
           <Sparkles size={16} className="text-yellow-400" />
        </div>
        {/* Abstract pattern bg */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl transform translate-x-10 -translate-y-10"></div>
      </div>

      <div className="flex-1 p-8 flex flex-col justify-center">
        {loading ? (
          <div className="flex flex-col items-center text-gray-400">
            <RefreshCw className="animate-spin mb-4" size={32} />
            <p>The world is forming...</p>
          </div>
        ) : (
          <>
            <p className="text-xl text-gray-800 leading-relaxed font-medium mb-8">
              {scenario?.scenario}
            </p>

            <div className="space-y-4">
              {scenario?.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleChoice(opt.correct)}
                  className="w-full p-4 border-2 border-gray-100 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all group text-left flex items-center justify-between"
                >
                  <span className="text-gray-600 font-medium group-hover:text-green-800">{opt.label}</span>
                  <span className="text-2xl font-bold bg-white px-3 py-1 rounded-lg border border-gray-200 shadow-sm group-hover:border-green-200">
                    {opt.value}
                  </span>
                </button>
              ))}
            </div>

            {feedback && (
               <div className={`mt-6 text-center font-bold p-3 rounded-lg ${feedback.includes('Correct') ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                 {feedback}
               </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default TextAdventure;

import React, { useState } from 'react';
import { HiraganaGroup } from '../types';
import { CheckCircle, XCircle, ArrowRight } from 'lucide-react';

interface GatekeeperQuizProps {
  group: HiraganaGroup;
  onPass: () => void;
}

const GatekeeperQuiz: React.FC<GatekeeperQuizProps> = ({ group, onPass }) => {
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // Hardcoded simple generation for stability, could be AI in V2
  const generateQuestions = () => {
    return group.chars.map((char, index) => {
        // Create distractions from the same group
        const distractions = group.chars
            .filter(c => c.romaji !== char.romaji)
            .sort(() => 0.5 - Math.random())
            .slice(0, 3)
            .map(c => c.char);
        
        const options = [...distractions, char.char].sort(() => 0.5 - Math.random());

        return {
            id: index,
            question: `Which character is "${char.romaji}"?`,
            correctAnswer: char.char,
            options
        };
    }).sort(() => 0.5 - Math.random()); // Shuffle questions
  };

  const [questions] = useState(generateQuestions());

  const handleAnswer = (answer: string) => {
    if (selectedOption) return; // Prevent double click
    setSelectedOption(answer);
    
    const correct = answer === questions[currentQ].correctAnswer;
    if (correct) {
        setScore(prev => prev + 1);
        // @ts-ignore
        if (window.confetti) window.confetti({ particleCount: 30, spread: 50, origin: { y: 0.8 }, colors: ['#4ade80'] });
    }

    setTimeout(() => {
        if (currentQ < questions.length - 1) {
            setCurrentQ(curr => curr + 1);
            setSelectedOption(null);
        } else {
            setShowResult(true);
            if (score + (correct ? 1 : 0) === questions.length) {
                 // @ts-ignore
                if (window.confetti) window.confetti({ particleCount: 200, spread: 100, origin: { y: 0.6 } });
            }
        }
    }, 1500);
  };

  if (showResult) {
    const passed = score === questions.length;
    return (
      <div className="flex flex-col items-center justify-center text-center p-8 bg-white rounded-3xl shadow-xl max-w-md mx-auto border-2 border-gray-50">
        <div className={`mb-6 p-6 rounded-full ${passed ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
          {passed ? <CheckCircle size={64} /> : <XCircle size={64} />}
        </div>
        <h2 className="text-3xl font-bold mb-2 font-serif">{passed ? 'Mastery Achieved!' : 'Keep Practicing'}</h2>
        <p className="text-gray-500 mb-8">
          You scored {score} out of {questions.length}. {passed ? "The gate to the next level is open." : "You need a perfect score to proceed."}
        </p>
        <button
          onClick={passed ? onPass : () => window.location.reload()}
          className={`w-full py-3 px-6 rounded-xl font-bold text-lg transition-all ${
            passed ? 'bg-green-600 text-white hover:bg-green-700 shadow-green-200 shadow-lg' : 'bg-gray-800 text-white hover:bg-gray-900'
          }`}
        >
          {passed ? 'Continue Journey' : 'Try Again'}
        </button>
      </div>
    );
  }

  const question = questions[currentQ];

  return (
    <div className="max-w-md mx-auto w-full">
      <div className="mb-8 flex justify-between items-center px-2">
        <span className="text-sm font-bold text-gray-400 tracking-wider">GATEKEEPER QUIZ</span>
        <span className="text-sm font-bold text-gray-900 bg-gray-100 px-3 py-1 rounded-full">
          {currentQ + 1} / {questions.length}
        </span>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 mb-6">
        <h3 className="text-2xl font-bold text-center text-gray-800 mb-8">
          {question.question}
        </h3>
        
        <div className="grid grid-cols-2 gap-4">
          {question.options.map((opt) => {
            let statusClass = "bg-white border-2 border-gray-100 text-gray-800 hover:border-gray-300";
            if (selectedOption) {
                if (opt === question.correctAnswer) statusClass = "bg-green-500 border-green-500 text-white";
                else if (opt === selectedOption) statusClass = "bg-red-500 border-red-500 text-white";
                else statusClass = "bg-gray-50 border-gray-100 text-gray-300";
            }

            return (
              <button
                key={opt}
                onClick={() => handleAnswer(opt)}
                disabled={!!selectedOption}
                className={`h-24 text-4xl font-serif rounded-2xl transition-all duration-200 ${statusClass}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default GatekeeperQuiz;

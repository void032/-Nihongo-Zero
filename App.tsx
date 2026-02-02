import React, { useState, useEffect } from 'react';
import { Settings, Home, ArrowLeft } from 'lucide-react';
import { HIRAGANA_DATA, INITIAL_STATE } from './constants';
import { UserState, AppView } from './types';
import { saveProgress, loadProgress } from './services/storageService';
import SkillTree from './components/SkillTree';
import WritingDojo from './components/WritingDojo';
import GatekeeperQuiz from './components/GatekeeperQuiz';
import TextAdventure from './components/TextAdventure';
import SettingsModal from './components/SettingsModal';

const App: React.FC = () => {
  const [userState, setUserState] = useState<UserState>(INITIAL_STATE);
  const [view, setView] = useState<AppView>('SKILL_TREE');
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const loaded = loadProgress();
    setUserState(loaded);
  }, []);

  useEffect(() => {
    saveProgress(userState);
  }, [userState]);

  const currentGroup = HIRAGANA_DATA.find(g => g.id === userState.currentGroupId) || HIRAGANA_DATA[0];

  const handleGroupSelect = (groupId: string) => {
    setUserState(prev => ({ ...prev, currentGroupId: groupId }));
    const group = HIRAGANA_DATA.find(g => g.id === groupId);
    // If completed, maybe go to review mode? For now just restart Dojo
    setCurrentCharIndex(0);
    setView('DOJO');
  };

  const handleCharComplete = () => {
    if (currentCharIndex < currentGroup.chars.length - 1) {
      setCurrentCharIndex(prev => prev + 1);
    } else {
      // Finished all chars in group -> Go to Quiz
      setView('QUIZ');
    }
  };

  const handleQuizPass = () => {
    // Unlock next group
    const currentIdx = HIRAGANA_DATA.findIndex(g => g.id === currentGroup.id);
    const nextGroup = HIRAGANA_DATA[currentIdx + 1];
    
    setUserState(prev => {
        const newCompleted = [...new Set([...prev.completedGroups, currentGroup.id])];
        const newUnlocked = [...prev.unlockedGroupIds];
        if (nextGroup && !newUnlocked.includes(nextGroup.id)) {
            newUnlocked.push(nextGroup.id);
        }
        return {
            ...prev,
            completedGroups: newCompleted,
            unlockedGroupIds: newUnlocked,
            xp: prev.xp + 100
        };
    });
    
    setTimeout(() => setView('SKILL_TREE'), 1000);
  };

  const renderContent = () => {
    switch (view) {
      case 'SKILL_TREE':
        return (
          <SkillTree 
            groups={HIRAGANA_DATA} 
            userState={userState}
            onSelectGroup={handleGroupSelect}
            onSelectAdventure={() => setView('ADVENTURE')}
          />
        );
      case 'DOJO':
        return (
          <div className="w-full max-w-2xl mx-auto px-4">
             <div className="flex justify-between items-center mb-6">
                <div className="text-gray-400 text-sm font-bold uppercase tracking-widest">
                    Practice {currentCharIndex + 1} / {currentGroup.chars.length}
                </div>
             </div>
             <WritingDojo 
                char={currentGroup.chars[currentCharIndex]} 
                onComplete={handleCharComplete} 
            />
          </div>
        );
      case 'QUIZ':
        return <GatekeeperQuiz group={currentGroup} onPass={handleQuizPass} />;
      case 'ADVENTURE':
        return (
            <div className="px-4">
                 <div className="text-center mb-6">
                    <h2 className="font-serif text-3xl font-bold">Mini Adventure</h2>
                    <p className="text-gray-500">Use your Japanese skills to survive.</p>
                 </div>
                <TextAdventure unlockedGroups={HIRAGANA_DATA.filter(g => userState.unlockedGroupIds.includes(g.id))} />
            </div>
        );
      default:
        return <div>Unknown View</div>;
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-gray-900 flex flex-col font-sans">
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between sticky top-0 bg-[#fcfcfc]/90 backdrop-blur-sm z-40 border-b border-gray-100">
        <div className="flex items-center gap-4">
          {view !== 'SKILL_TREE' && (
            <button onClick={() => setView('SKILL_TREE')} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <ArrowLeft size={24} className="text-gray-600" />
            </button>
          )}
          <div>
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
                <span className="w-3 h-3 bg-red-600 rounded-full inline-block"></span>
                Nihongo Zero
            </h1>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
                <span className="text-xs text-gray-400 font-bold uppercase">XP</span>
                <span className="text-sm font-bold font-mono">{userState.xp}</span>
            </div>
            <button 
                onClick={() => setIsSettingsOpen(true)}
                className="p-2 text-gray-400 hover:text-gray-900 transition-colors"
            >
                <Settings size={24} />
            </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-screen-md mx-auto py-8">
        {renderContent()}
      </main>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        onUpdateState={(newState) => {
            setUserState(newState);
            setIsSettingsOpen(false);
            setView('SKILL_TREE');
        }}
      />
    </div>
  );
};

export default App;

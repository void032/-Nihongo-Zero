import React from 'react';
import { Lock, Check, Zap, Map } from 'lucide-react';
import { HiraganaGroup, UserState } from '../types';

interface SkillTreeProps {
  groups: HiraganaGroup[];
  userState: UserState;
  onSelectGroup: (id: string) => void;
  onSelectAdventure: () => void;
}

const SkillTree: React.FC<SkillTreeProps> = ({ groups, userState, onSelectGroup, onSelectAdventure }) => {
  const adventureUnlocked = userState.unlockedGroupIds.length >= 2;

  return (
    <div className="py-8 px-4 w-full max-w-md mx-auto relative">
      {/* Connecting Line */}
      <div className="absolute left-1/2 top-10 bottom-10 w-1 bg-gray-200 -translate-x-1/2 rounded-full -z-10"></div>

      <div className="space-y-12">
        {groups.map((group, index) => {
          const isUnlocked = userState.unlockedGroupIds.includes(group.id);
          const isCompleted = userState.completedGroups.includes(group.id);
          const isCurrent = userState.currentGroupId === group.id;

          return (
            <div key={group.id} className="relative flex flex-col items-center">
              <button
                onClick={() => isUnlocked && onSelectGroup(group.id)}
                disabled={!isUnlocked}
                className={`w-24 h-24 rounded-full border-4 flex items-center justify-center shadow-xl transition-all duration-300 transform hover:scale-105 z-10 
                  ${isCompleted 
                    ? 'bg-green-500 border-green-600 text-white' 
                    : isUnlocked 
                      ? 'bg-white border-gray-900 text-gray-900' 
                      : 'bg-gray-200 border-gray-300 text-gray-400'
                  }
                `}
              >
                {isCompleted ? (
                  <Check size={32} strokeWidth={3} />
                ) : !isUnlocked ? (
                  <Lock size={24} />
                ) : (
                  <span className="text-2xl font-serif font-bold">{group.chars[0].char}</span>
                )}
              </button>
              
              <div className="mt-3 bg-white/80 backdrop-blur-sm px-4 py-1 rounded-full shadow-sm">
                <span className={`font-bold text-sm ${isUnlocked ? 'text-gray-800' : 'text-gray-400'}`}>
                  {group.name}
                </span>
              </div>
              
              {isCurrent && (
                <div className="absolute -right-4 top-0 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full animate-bounce shadow-sm">
                  Current
                </div>
              )}
            </div>
          );
        })}

        {/* Reward Node */}
        <div className="relative flex flex-col items-center pt-8">
            <button
                onClick={adventureUnlocked ? onSelectAdventure : undefined}
                disabled={!adventureUnlocked}
                className={`w-28 h-28 rounded-2xl flex flex-col items-center justify-center shadow-xl border-4 transition-all duration-300 transform hover:scale-105 z-10
                    ${adventureUnlocked
                        ? 'bg-gradient-to-br from-indigo-500 to-purple-600 border-white text-white shadow-purple-200' 
                        : 'bg-gray-100 border-gray-200 text-gray-300'
                    }
                `}
            >
                {adventureUnlocked ? <Map size={32} className="mb-1" /> : <Lock size={24} />}
                <span className="text-xs font-bold uppercase tracking-wide">Adventure</span>
            </button>
             <div className="mt-3 bg-white/80 backdrop-blur-sm px-4 py-1 rounded-full shadow-sm">
                <span className={`font-bold text-xs ${adventureUnlocked ? 'text-purple-600' : 'text-gray-400'}`}>
                  {adventureUnlocked ? 'Tap to Explore' : 'Unlock 2 Groups'}
                </span>
              </div>
        </div>
      </div>
    </div>
  );
};

export default SkillTree;

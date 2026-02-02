import React, { useState } from 'react';
import { X, Download, Upload, Trash2 } from 'lucide-react';
import { exportProgress, importProgress } from '../services/storageService';
import { UserState } from '../types';
import { INITIAL_STATE } from '../constants';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdateState: (newState: UserState) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onUpdateState }) => {
  const [importStatus, setImportStatus] = useState<string>('');

  if (!isOpen) return null;

  const handleExport = () => {
    const data = exportProgress();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nihongo-zero-save-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const newState = importProgress(content);
      if (newState) {
        onUpdateState(newState);
        setImportStatus('Progress loaded successfully!');
        setTimeout(() => setImportStatus(''), 3000);
      } else {
        setImportStatus('Invalid save file.');
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (confirm("Are you sure you want to reset all progress? This cannot be undone.")) {
      onUpdateState(INITIAL_STATE);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={24} />
        </button>
        
        <h2 className="text-2xl font-bold mb-6 text-gray-800 font-serif">Settings</h2>
        
        <div className="space-y-4">
          <div className="p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
            <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <Download size={18} /> Export Progress
            </h3>
            <p className="text-sm text-gray-500 mb-3">Save your journey to a file.</p>
            <button 
              onClick={handleExport}
              className="w-full py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800"
            >
              Download JSON
            </button>
          </div>

          <div className="p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
            <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <Upload size={18} /> Import Progress
            </h3>
            <p className="text-sm text-gray-500 mb-3">Restore your journey from a file.</p>
            <label className="w-full flex items-center justify-center py-2 border-2 border-dashed border-gray-300 rounded-lg text-sm font-medium text-gray-600 cursor-pointer hover:border-green-500 hover:text-green-600 transition-colors">
              <span>Choose File</span>
              <input type="file" onChange={handleImport} accept=".json" className="hidden" />
            </label>
            {importStatus && <p className={`text-xs mt-2 ${importStatus.includes('Invalid') ? 'text-red-500' : 'text-green-600'}`}>{importStatus}</p>}
          </div>

           <div className="p-4 border border-red-50 rounded-xl hover:bg-red-50 transition-colors group">
            <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2 group-hover:text-red-700">
              <Trash2 size={18} /> Reset Data
            </h3>
            <button 
              onClick={handleReset}
              className="w-full py-2 text-red-600 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-100"
            >
              Reset All Progress
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;


import React from 'react';
import { GradeLevel, Subject, QuestionType, UserPreferences, Language, Difficulty } from '../types';
import { BrainCircuit, Play, BookOpen } from 'lucide-react';

interface ControlsProps {
  prefs: UserPreferences;
  setPrefs: React.Dispatch<React.SetStateAction<UserPreferences>>;
  onGenerate: () => void;
  onViewNotes: () => void;
  isLoading: boolean;
}

const Controls: React.FC<ControlsProps> = ({ prefs, setPrefs, onGenerate, onViewNotes, isLoading }) => {
  
  const handleChange = (field: keyof UserPreferences, value: string | number) => {
    setPrefs(prev => ({ ...prev, [field]: value }));
  };

  const isEn = prefs.language === Language.EN;

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[80vh] py-10 px-4">
      
      {/* Hero Section */}
      <div className="text-center mb-8 animate-fade-in">
        <div className="inline-flex items-center justify-center p-4 bg-indigo-600 rounded-2xl shadow-2xl shadow-indigo-500/30 mb-6">
          <BrainCircuit className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-indigo-400 mb-4 tracking-tight">
          Alexandre.s
        </h1>
        <p className="text-lg md:text-xl text-slate-400 max-w-xl mx-auto">
          {isEn 
            ? "Your advanced secondary school study companion." 
            : "Votre compagnon d'étude avancé pour le secondaire."}
        </p>
      </div>

      {/* Card Form */}
      <div className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden">
        
        {/* Background blobs for card */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] -z-10" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px] -z-10" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          
          {/* Language */}
          <div className="col-span-1 md:col-span-2">
             <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Language / Langue</label>
             </div>
             <div className="grid grid-cols-2 gap-2 bg-black/20 p-1 rounded-xl">
                <button 
                  onClick={() => handleChange('language', Language.EN)}
                  className={`py-3 rounded-lg text-sm font-bold transition-all ${prefs.language === Language.EN ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                >
                  English
                </button>
                <button 
                  onClick={() => handleChange('language', Language.FR)}
                  className={`py-3 rounded-lg text-sm font-bold transition-all ${prefs.language === Language.FR ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                >
                  Français
                </button>
             </div>
          </div>

          {/* Grade */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {isEn ? "Grade Level" : "Niveau Scolaire"}
            </label>
            <select
              value={prefs.grade}
              onChange={(e) => handleChange('grade', e.target.value)}
              className="w-full bg-black/20 border border-white/10 text-white text-sm rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 block p-4 transition-all"
            >
              {Object.values(GradeLevel).map((grade) => (
                <option key={grade} value={grade}>{grade}</option>
              ))}
            </select>
          </div>

          {/* Subject */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
               {isEn ? "Subject" : "Matière"}
            </label>
            <select
              value={prefs.subject}
              onChange={(e) => handleChange('subject', e.target.value)}
              className="w-full bg-black/20 border border-white/10 text-white text-sm rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 block p-4 transition-all"
            >
              {Object.values(Subject).map((subj) => (
                <option key={subj} value={subj}>{subj}</option>
              ))}
            </select>
          </div>

          {/* Question Type */}
          <div className="col-span-1 md:col-span-2 space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
               {isEn ? "Question Type" : "Type de Question"}
            </label>
             <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-black/20 p-1 rounded-xl">
               {Object.values(QuestionType).map((qType) => (
                  <button
                    key={qType}
                    onClick={() => handleChange('questionType', qType)}
                    className={`py-3 rounded-lg text-xs md:text-sm font-bold transition-all truncate px-2 ${prefs.questionType === qType ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                  >
                    {qType}
                  </button>
               ))}
             </div>
          </div>

          {/* Topic */}
          <div className="col-span-1 md:col-span-2 space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
               {isEn ? "Topic (Keywords)" : "Sujet (Mots-clés)"}
            </label>
            <input
              type="text"
              value={prefs.topic}
              onChange={(e) => handleChange('topic', e.target.value)}
              placeholder={isEn ? "e.g., Matrices, Binary, Market..." : "ex: Matrices, Binaire, Marché..."}
              className="w-full bg-black/20 border border-white/10 text-white text-sm rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 block p-4 transition-all placeholder-slate-600"
            />
          </div>

          {/* Difficulty */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {isEn ? "Difficulty" : "Difficulté"}
            </label>
            <select
              value={prefs.difficulty}
              onChange={(e) => handleChange('difficulty', e.target.value)}
              className="w-full bg-black/20 border border-white/10 text-white text-sm rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 block p-4 transition-all"
            >
              {Object.values(Difficulty).map((diff) => (
                <option key={diff} value={diff}>{diff}</option>
              ))}
            </select>
          </div>

          {/* Quantity */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
               {isEn ? "No. of Questions" : "Nb. de Questions"}
            </label>
            <div className="bg-black/20 p-4 rounded-xl border border-white/10">
              <input 
                type="number" 
                min="1" 
                value={prefs.quantity} 
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  handleChange('quantity', isNaN(val) ? 1 : val);
                }}
                className="w-full bg-transparent text-white font-mono text-xl font-bold text-center focus:outline-none placeholder-slate-600"
                placeholder="10"
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={onViewNotes}
            className="flex items-center justify-center gap-3 py-4 px-6 rounded-2xl bg-slate-700 hover:bg-slate-600 text-white font-bold transition-all hover:scale-[1.02]"
          >
            <BookOpen className="w-5 h-5" />
            <span>{isEn ? "View Notes" : "Voir les Notes"}</span>
          </button>

          <button
            onClick={onGenerate}
            disabled={isLoading}
            className={`group relative flex items-center justify-center gap-3 text-white font-bold py-4 px-6 rounded-2xl shadow-xl transition-all duration-300 overflow-hidden
              ${isLoading 
                ? 'bg-slate-700 cursor-not-allowed' 
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 hover:scale-[1.02]'
              }`}
          >
            {!isLoading && <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-10" />}
            <Play className="w-5 h-5 fill-current z-20" />
            <span className="z-20 uppercase tracking-wide">
              {isLoading 
                ? (isEn ? "Generating..." : "Génération...") 
                : (isEn ? "Generate Quiz" : "Générer Quiz")}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Controls;

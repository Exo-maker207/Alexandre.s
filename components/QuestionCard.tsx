import React from 'react';
import ReactMarkdown from 'react-markdown';
import { GeneratedQuestion, QuestionType, Language, AppView } from '../types';
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

interface QuestionCardProps {
  data: GeneratedQuestion;
  lang: Language;
  view: AppView;
  userAnswer?: string;
  onAnswerChange?: (val: string) => void;
  index: number;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ 
  data, 
  lang, 
  view, 
  userAnswer = '', 
  onAnswerChange,
  index
}) => {
  const isEn = lang === Language.EN;
  const isResult = view === AppView.RESULTS;
  const isMCQ = data.type === QuestionType.MCQ;

  // Helper to check if option is correct (simple string match)
  const isOptionCorrect = (opt: string) => opt === data.correctAnswer;
  const isOptionSelected = (opt: string) => userAnswer === opt;

  const labels = {
    yourAnswer: isEn ? "Your Answer" : "Votre Réponse",
    correctAnswer: isEn ? "Correct Answer" : "Réponse Correcte",
    explanation: isEn ? "Explanation" : "Explication",
    typeAnswer: isEn ? "Type your answer here..." : "Tapez votre réponse ici...",
    notAnswered: isEn ? "Not Answered" : "Non répondu"
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl overflow-hidden shadow-2xl animate-fade-in mb-8">
      
      {/* Header */}
      <div className={`p-4 flex flex-wrap gap-3 items-center justify-between border-b border-white/10 ${
        isResult 
          ? (isMCQ 
              ? (userAnswer === data.correctAnswer ? 'bg-emerald-500/20' : 'bg-red-500/20')
              : 'bg-blue-500/20')
          : 'bg-black/20'
      }`}>
        <div className="flex gap-2 items-center">
          <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold font-mono">
            {index + 1}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/80 text-white uppercase tracking-wider">
            {data.type}
          </span>
          {isResult && isMCQ && (
            userAnswer === data.correctAnswer 
              ? <span className="flex items-center gap-1 text-emerald-400 font-bold text-sm"><CheckCircle2 className="w-4 h-4"/> {isEn ? "Correct" : "Correct"}</span>
              : <span className="flex items-center gap-1 text-red-400 font-bold text-sm"><XCircle className="w-4 h-4"/> {isEn ? "Incorrect" : "Incorrect"}</span>
          )}
        </div>
        <div className="text-sm text-slate-300 font-mono">
          {data.topic || 'General'} • {data.difficulty}
        </div>
      </div>

      {/* Question Content */}
      <div className="p-6 md:p-8">
        <div className="prose prose-invert max-w-none mb-6">
          <h3 className="text-xl font-bold text-white leading-relaxed">
            <ReactMarkdown>{data.questionText}</ReactMarkdown>
          </h3>
        </div>

        {/* --- MCQ SECTION --- */}
        {isMCQ && data.options && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.options.map((option, idx) => {
              const selected = isOptionSelected(option);
              const correct = isOptionCorrect(option);
              
              let btnClass = "p-4 rounded-xl border-2 text-left transition-all duration-200 flex items-start gap-3 relative overflow-hidden ";

              if (isResult) {
                // Result Mode Styles
                if (correct) {
                  btnClass += "border-emerald-500 bg-emerald-500/20 text-white";
                } else if (selected && !correct) {
                  btnClass += "border-red-500 bg-red-500/20 text-white opacity-80";
                } else {
                  btnClass += "border-white/5 opacity-40 bg-black/20";
                }
              } else {
                // Quiz Mode Styles
                if (selected) {
                  btnClass += "border-indigo-500 bg-indigo-500/30 text-white shadow-lg shadow-indigo-500/20 scale-[1.01]";
                } else {
                  btnClass += "border-white/10 text-slate-300 hover:border-white/30 hover:bg-white/5 active:scale-[0.99]";
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => !isResult && onAnswerChange?.(option)}
                  disabled={isResult}
                  className={btnClass}
                >
                  <span className={`flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold 
                    ${isResult && correct ? 'border-emerald-400 text-emerald-400' : 'border-current opacity-70'}`}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="font-medium text-sm">
                    <ReactMarkdown>{option}</ReactMarkdown>
                  </span>
                  {isResult && correct && <CheckCircle2 className="absolute right-3 top-3 w-5 h-5 text-emerald-400" />}
                  {isResult && selected && !correct && <XCircle className="absolute right-3 top-3 w-5 h-5 text-red-400" />}
                </button>
              );
            })}
          </div>
        )}

        {/* --- TEXT INPUT SECTION (Calculations / State & Explain) --- */}
        {!isMCQ && (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                {labels.yourAnswer}
              </label>
              <textarea
                value={userAnswer}
                onChange={(e) => onAnswerChange?.(e.target.value)}
                readOnly={isResult}
                placeholder={labels.typeAnswer}
                className={`w-full bg-black/20 border rounded-xl p-4 text-white placeholder-slate-600 focus:outline-none focus:ring-2 transition-all resize-y min-h-[100px]
                  ${isResult 
                    ? 'border-white/10 text-slate-300 cursor-default' 
                    : 'border-white/20 focus:border-indigo-500 focus:ring-indigo-500/50'}`}
              />
            </div>
          </div>
        )}

        {/* --- RESULT EXPLANATION SECTION --- */}
        {isResult && (
          <div className="mt-8 pt-6 border-t border-white/10 animate-slide-up space-y-4">
            
            {/* Correct Answer Display (For all types) */}
            <div className="bg-emerald-900/10 border border-emerald-500/30 rounded-xl p-5 relative overflow-hidden">
               <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
               <div className="flex items-center gap-2 mb-2 text-emerald-400 font-bold uppercase text-xs tracking-wider">
                 <CheckCircle2 className="w-4 h-4" /> {labels.correctAnswer}
               </div>
               <div className="text-emerald-100 text-lg font-medium">
                  <ReactMarkdown>{data.correctAnswer}</ReactMarkdown>
               </div>
            </div>

            {/* Explanation */}
            <div className="bg-indigo-900/10 border border-indigo-500/20 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-2 text-indigo-300 font-bold uppercase text-xs tracking-wider">
                 <AlertCircle className="w-4 h-4" /> {labels.explanation}
              </div>
              <div className="text-slate-300 text-sm leading-relaxed">
                <ReactMarkdown>{data.explanation}</ReactMarkdown>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default QuestionCard;

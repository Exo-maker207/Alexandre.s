
import React, { useState, useCallback } from 'react';
import { GradeLevel, Subject, QuestionType, UserPreferences, GeneratedQuestion, Language, AppView, Difficulty } from './types';
import Controls from './components/Controls';
import QuestionCard from './components/QuestionCard';
import { generateQuestions } from './services/geminiService';
import { ArrowLeft, CheckCircle, RotateCcw, RefreshCw, FileText, ExternalLink, AlertTriangle, CloudOff } from 'lucide-react';

// Resource Database
const RESOURCE_LINKS: Record<string, Partial<Record<Subject, string>>> = {
  [GradeLevel.S4]: {
    [Subject.MATHS]: "https://drive.google.com/file/d/1xDujg24Q5S5ZObf-b-k_kUMRzinoOaea/view?usp=sharing",
    [Subject.ECONOMICS]: "https://drive.google.com/file/d/1O8H1LHmBqy2-jIkVmizPdxS3atJvjegf/view?usp=sharing",
    [Subject.ENTREPRENEURSHIP]: "https://drive.google.com/file/d/1SoGfzSvTZd_KnIW2YyUx9B77bt20qsQP/view?usp=sharing",
    [Subject.COMPUTER_SCIENCE]: "https://drive.google.com/file/d/1j_wScsPD3-aD1cNzzr_aA07nJr2hODGH/view?usp=sharing"
  },
  [GradeLevel.S5]: {
    [Subject.MATHS]: "https://drive.google.com/file/d/19cDF11boDAOnZ1UeoX5d9-H5ifLX2Lyi/view?usp=sharing",
    [Subject.COMPUTER_SCIENCE]: "https://drive.google.com/file/d/1Y3mpWJdjv6TlMlEgKrzSpsv1AXThxTNo/view?usp=sharing",
    [Subject.ECONOMICS]: "https://drive.google.com/file/d/1jimzs85GNs9t4iu4mePX26U7ia0RYlaQ/view?usp=sharing",
    [Subject.ENTREPRENEURSHIP]: "https://drive.google.com/file/d/190SihnFe3Oyu71Wq4fatRvOvRNywmcYJ/view?usp=sharing"
  },
  [GradeLevel.S6]: {
    [Subject.MATHS]: "https://drive.google.com/file/d/1Sjf0DkOr8RdGtGVA2jxMeVDkO61bKQE0/view?usp=sharing",
    [Subject.COMPUTER_SCIENCE]: "https://drive.google.com/file/d/1xZMwtB88ohwwCrISTVnABrUmK0GepLiU/view?usp=sharing",
    [Subject.ECONOMICS]: "https://drive.google.com/file/d/1UBfBI7wMKXSG6lq_7wce1lp2fkmOpo5Q/view?usp=sharing",
    [Subject.ENTREPRENEURSHIP]: "https://drive.google.com/file/d/1n1c83Uvro0otIdDDg2LkIBUN0KuvKcLo/view?usp=sharing"
  }
};

const App: React.FC = () => {
  // State: Preferences
  const [preferences, setPreferences] = useState<UserPreferences>({
    grade: GradeLevel.S4,
    subject: Subject.MATHS,
    questionType: QuestionType.MCQ,
    topic: '',
    language: Language.EN,
    quantity: 10,
    difficulty: Difficulty.MEDIUM
  });

  // State: App Flow
  const [view, setView] = useState<AppView>(AppView.HOME);
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // State: User Answers
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});

  const isEn = preferences.language === Language.EN;

  // Handlers
  const handleGenerate = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await generateQuestions(preferences);
      if (data.length === 0) throw new Error("No questions were generated. Please try again.");
      setQuestions(data);
      setUserAnswers({});
      setView(AppView.QUIZ);
    } catch (err) {
      console.error(err);
      setError(isEn ? "Failed to generate questions. Please check your connection." : "Échec de la génération des questions. Vérifiez votre connexion.");
    } finally {
      setLoading(false);
    }
  }, [preferences, isEn]);

  const handleRegenerate = async () => {
    setLoading(true);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      const data = await generateQuestions(preferences);
      if (data.length === 0) throw new Error("No questions were generated.");
      setQuestions(data);
      setUserAnswers({});
      setView(AppView.QUIZ);
    } catch (err) {
      console.error(err);
      setError(isEn ? "Failed to regenerate. Try again." : "Échec de la régénération. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId: string, value: string) => {
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleSubmitQuiz = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setView(AppView.RESULTS);
  };

  const handleReset = () => {
    setQuestions([]);
    setUserAnswers({});
    setError(null);
    setView(AppView.HOME);
  };

  const handleViewNotes = () => {
    setView(AppView.NOTES);
  };

  // Helper to calculate score (MCQ only)
  const calculateScore = () => {
    let correct = 0;
    let totalMCQ = 0;
    questions.forEach(q => {
      if (q.type === QuestionType.MCQ) {
        totalMCQ++;
        if (userAnswers[q.id] === q.correctAnswer) {
          correct++;
        }
      }
    });
    return { correct, totalMCQ };
  };

  // Get current links based on grade
  const currentLinks = RESOURCE_LINKS[preferences.grade] || {};
  const hasLinks = Object.keys(currentLinks).length > 0;

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans selection:bg-indigo-500/30 overflow-x-hidden">
      
      {/* --- Global Background --- */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-900/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-900/20 rounded-full blur-[120px]" />
        <div className="absolute top-[40%] left-[30%] w-[30%] h-[30%] bg-blue-600/10 rounded-full blur-[100px] animate-pulse" />
      </div>

      <main className="relative z-10 min-h-screen flex flex-col">
        
        {/* --- Header (Visible on Quiz/Results/Notes) --- */}
        {view !== AppView.HOME && (
          <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-white/10 p-4">
            <div className="max-w-5xl mx-auto flex justify-between items-center">
              <div className="flex items-center gap-4">
                <button 
                  onClick={handleReset}
                  className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span className="font-semibold text-sm hidden md:inline">
                    {isEn ? "Home" : "Accueil"}
                  </span>
                </button>

                {/* Regenerate Button (Only in Quiz Mode) */}
                {view === AppView.QUIZ && (
                  <button 
                    onClick={handleRegenerate}
                    disabled={loading}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-600/40 hover:text-white transition-all ${loading ? 'animate-pulse opacity-50' : ''}`}
                    title={isEn ? "Generate new questions" : "Générer de nouvelles questions"}
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    <span className="text-xs font-bold uppercase tracking-wider">
                      {isEn ? "Regenerate" : "Régénérer"}
                    </span>
                  </button>
                )}
              </div>

              <div className="font-bold text-lg text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                Alexandre.s
              </div>
            </div>
          </header>
        )}

        {/* --- Main Content Area --- */}
        <div className="flex-1 w-full max-w-5xl mx-auto p-4 md:p-8">
          
          {/* VIEW: CONFIGURATION */}
          {view === AppView.HOME && (
            <>
              {error && (
                <div className="max-w-4xl mx-auto mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-200 animate-fade-in">
                  <CloudOff className="w-5 h-5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <Controls 
                prefs={preferences} 
                setPrefs={setPreferences} 
                onGenerate={handleGenerate} 
                onViewNotes={handleViewNotes}
                isLoading={loading}
              />
            </>
          )}

          {/* VIEW: NOTES */}
          {view === AppView.NOTES && (
             <div className="animate-fade-in">
                <div className="text-center mb-10">
                  <h2 className="text-3xl font-bold text-white mb-2">
                    {isEn ? `Study Notes (${preferences.grade})` : `Notes de Cours (${preferences.grade})`}
                  </h2>
                  <p className="text-slate-400">
                    {isEn ? "Access curated learning modules for your level below." : "Accédez aux modules d'apprentissage pour votre niveau ci-dessous."}
                  </p>
                </div>
                
                {hasLinks ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     {Object.entries(currentLinks).map(([subj, link]) => (
                       <a 
                         key={subj} 
                         href={link} 
                         target="_blank" 
                         rel="noopener noreferrer"
                         className="group p-6 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all hover:scale-[1.01] hover:border-indigo-500/30 shadow-lg"
                       >
                          <div className="flex items-start justify-between mb-4">
                             <div className="p-3 bg-indigo-500/20 rounded-xl text-indigo-300 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                                <FileText className="w-8 h-8" />
                             </div>
                             <ExternalLink className="w-5 h-5 text-slate-500 group-hover:text-white" />
                          </div>
                          <h3 className="text-xl font-bold text-white mb-1">{subj}</h3>
                          <p className="text-sm text-slate-400">{preferences.grade} Module & Guide</p>
                       </a>
                     ))}
                  </div>
                ) : (
                  <div className="text-center p-10 bg-white/5 rounded-2xl border border-white/10 border-dashed">
                    <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-white mb-2">{isEn ? "No Notes Available" : "Aucune Note Disponible"}</h3>
                    <p className="text-slate-400">{isEn ? "There are no notes uploaded for this grade level yet." : "Il n'y a pas encore de notes téléchargées pour ce niveau."}</p>
                  </div>
                )}
             </div>
          )}

          {/* VIEW: QUIZ & RESULTS */}
          {(view === AppView.QUIZ || view === AppView.RESULTS) && (
            <div className="space-y-8 pb-20 animate-fade-in">
              
               {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-200 animate-fade-in">
                  <CloudOff className="w-5 h-5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Results Header: Score */}
              {view === AppView.RESULTS && (
                <div className="bg-gradient-to-br from-emerald-900/50 to-slate-900 border border-emerald-500/30 rounded-2xl p-8 text-center mb-8 relative overflow-hidden shadow-2xl">
                  <div className="absolute inset-0 bg-emerald-500/10 blur-xl"></div>
                  <h2 className="text-3xl font-bold text-white mb-2 relative z-10">
                    {isEn ? "Session Complete!" : "Session Terminée !"}
                  </h2>
                  
                  {preferences.questionType === QuestionType.MCQ ? (
                    <div className="relative z-10">
                      <div className="text-6xl font-black text-emerald-400 mb-2">
                        {calculateScore().correct} <span className="text-2xl text-slate-400">/ {calculateScore().totalMCQ}</span>
                      </div>
                      <p className="text-emerald-200 font-medium">
                        {Math.round((calculateScore().correct / calculateScore().totalMCQ) * 100)}% {isEn ? "Score" : "Score"}
                      </p>
                    </div>
                  ) : (
                    <p className="text-slate-300 relative z-10 max-w-xl mx-auto">
                      {isEn 
                        ? "Review the model answers below." 
                        : "Consultez les réponses modèles ci-dessous."}
                    </p>
                  )}
                  
                  <button 
                    onClick={handleReset}
                    className="mt-6 px-6 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-sm font-semibold transition-all relative z-10 flex items-center gap-2 mx-auto"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {isEn ? "Start New Session" : "Nouvelle Session"}
                  </button>
                </div>
              )}

              {/* Questions List */}
              <div className={`space-y-12 transition-opacity duration-300 ${loading ? 'opacity-50 blur-sm pointer-events-none' : 'opacity-100'}`}>
                {questions.map((q, idx) => (
                  <QuestionCard 
                    key={q.id} 
                    index={idx} 
                    data={q} 
                    lang={preferences.language}
                    view={view}
                    userAnswer={userAnswers[q.id]}
                    onAnswerChange={(val) => handleAnswerChange(q.id, val)}
                  />
                ))}
              </div>

              {/* Submit Button (Only in Quiz Mode) */}
              {view === AppView.QUIZ && questions.length > 0 && !loading && (
                <div className="flex justify-center pt-8 border-t border-white/10">
                  <button 
                    onClick={handleSubmitQuiz}
                    className="px-10 py-4 bg-emerald-600 hover:bg-emerald-500 text-white text-lg font-bold rounded-2xl shadow-lg shadow-emerald-900/50 hover:scale-105 transition-all flex items-center gap-3"
                  >
                    <CheckCircle className="w-6 h-6" />
                    <span>{isEn ? "Submit Answers" : "Soumettre les réponses"}</span>
                  </button>
                </div>
              )}
            </div>
          )}

        </div>

        {/* --- Footer --- */}
        <footer className="p-6 text-center text-sm font-bold tracking-widest text-slate-500 border-t border-white/5 bg-slate-900/80 backdrop-blur-md">
          MADE BY EXO
        </footer>

      </main>
    </div>
  );
};

export default App;

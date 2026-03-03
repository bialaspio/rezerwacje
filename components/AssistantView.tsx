import React, { useState } from 'react';
import { generateTherapyPlan, generateParentMessage } from '../services/geminiService';
import { Patient } from '../types';
import { Bot, Sparkles, Loader2, MessageSquare, ClipboardList } from 'lucide-react';
import ReactMarkdown from 'react-markdown'; // Note: Standard React approach, assuming markdown support isn't strictly required to be complex, but good for Gemini output. Actually, I will just use simple whitespace-pre-wrap for simplicity to avoid extra deps if possible, but user asked for popular libraries. I will implement simple rendering.

interface AssistantViewProps {
  patients: Patient[];
}

export const AssistantView: React.FC<AssistantViewProps> = ({ patients }) => {
  const [mode, setMode] = useState<'PLAN' | 'MESSAGE'>('PLAN');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  // Plan State
  const [selectedAge, setSelectedAge] = useState<string>('5');
  const [diagnosisInput, setDiagnosisInput] = useState('');
  const [interestInput, setInterestInput] = useState('');

  // Message State
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [progressInput, setProgressInput] = useState('');

  const handleGeneratePlan = async () => {
    if (!diagnosisInput) return;
    setLoading(true);
    setResult(null);
    const res = await generateTherapyPlan(parseInt(selectedAge), diagnosisInput, interestInput);
    setResult(res);
    setLoading(false);
  };

  const handleGenerateMessage = async () => {
    if (!selectedPatientId || !progressInput) return;
    const p = patients.find(pt => pt.id === selectedPatientId);
    if (!p) return;
    
    setLoading(true);
    setResult(null);
    const res = await generateParentMessage(`${p.firstName} ${p.lastName}`, progressInput);
    setResult(res);
    setLoading(false);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="text-center space-y-2 mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-brand-400 to-brand-600 rounded-2xl mx-auto flex items-center justify-center text-white shadow-lg mb-4">
            <Bot size={32} />
        </div>
        <h2 className="text-3xl font-bold text-gray-800">Wirtualny Asystent Logopedy</h2>
        <p className="text-gray-500">Wykorzystaj sztuczną inteligencję do planowania terapii i komunikacji</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex border-b border-gray-100">
          <button 
            onClick={() => { setMode('PLAN'); setResult(null); }}
            className={`flex-1 py-4 font-medium text-sm flex items-center justify-center gap-2 transition-colors ${mode === 'PLAN' ? 'bg-brand-50 text-brand-700 border-b-2 border-brand-500' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <ClipboardList size={18} />
            Generator Planu Terapii
          </button>
          <button 
            onClick={() => { setMode('MESSAGE'); setResult(null); }}
            className={`flex-1 py-4 font-medium text-sm flex items-center justify-center gap-2 transition-colors ${mode === 'MESSAGE' ? 'bg-brand-50 text-brand-700 border-b-2 border-brand-500' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <MessageSquare size={18} />
            Wiadomość do Rodzica
          </button>
        </div>

        <div className="p-6 md:p-8">
          {mode === 'PLAN' ? (
            <div className="space-y-4">
               <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Wiek dziecka</label>
                    <input type="number" className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none" value={selectedAge} onChange={e => setSelectedAge(e.target.value)} />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Zainteresowania (opcjonalne)</label>
                    <input type="text" placeholder="np. dinozaury, kosmos, lalki" className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none" value={interestInput} onChange={e => setInterestInput(e.target.value)} />
                  </div>
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Diagnoza / Cel ćwiczeń</label>
                  <textarea 
                    placeholder="np. utrwalanie głoski sz w nagłosie, ćwiczenia oddechowe" 
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none h-24 resize-none" 
                    value={diagnosisInput}
                    onChange={e => setDiagnosisInput(e.target.value)}
                  />
               </div>
               <button 
                disabled={loading || !diagnosisInput}
                onClick={handleGeneratePlan}
                className="w-full py-3 bg-brand-600 text-white rounded-xl font-medium hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all shadow-sm"
               >
                 {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
                 Generuj Plan
               </button>
            </div>
          ) : (
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Wybierz Pacjenta</label>
                    <select 
                        className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white"
                        value={selectedPatientId}
                        onChange={(e) => setSelectedPatientId(e.target.value)}
                    >
                        <option value="">-- Wybierz --</option>
                        {patients.map(p => (
                            <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Opisz postępy / Temat wiadomości</label>
                    <textarea 
                        placeholder="np. dzisiaj udało się pięknie wymówić głoskę R, ale trzeba ćwiczyć w domu pionizację języka" 
                        className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none h-24 resize-none" 
                        value={progressInput}
                        onChange={e => setProgressInput(e.target.value)}
                    />
                </div>
                <button 
                disabled={loading || !selectedPatientId || !progressInput}
                onClick={handleGenerateMessage}
                className="w-full py-3 bg-brand-600 text-white rounded-xl font-medium hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all shadow-sm"
               >
                 {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
                 Generuj Wiadomość
               </button>
            </div>
          )}
        </div>
      </div>

      {result && (
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-brand-100 animation-fade-in">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                    <Sparkles className="text-brand-500" size={20} /> 
                    Wygenerowana Treść
                </h3>
                <button 
                    onClick={() => navigator.clipboard.writeText(result)}
                    className="text-xs font-medium text-brand-600 hover:bg-brand-50 px-3 py-1.5 rounded-lg transition-colors"
                >
                    Kopiuj
                </button>
            </div>
            <div className="prose prose-brand max-w-none text-gray-700 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <pre className="whitespace-pre-wrap font-sans text-sm md:text-base">{result}</pre>
            </div>
        </div>
      )}
    </div>
  );
};
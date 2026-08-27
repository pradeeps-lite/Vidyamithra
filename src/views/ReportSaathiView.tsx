import React, { useState, useEffect } from 'react';
import { LanguageCode } from '../types';
import {
  explainLabParameter,
  AIReportExplanation,
  MEDICAL_AI_DISCLAIMER,
} from '../services/geminiService';
import { getTranslation } from '../services/localization';

interface ReportSaathiViewProps {
  initialParam?: {
    name: string;
    value: number | string;
    unit: string;
    range: string;
  };
  language: LanguageCode;
  onNavigate: (view: string) => void;
}

export const ReportSaathiView: React.FC<ReportSaathiViewProps> = ({
  initialParam,
  language,
  onNavigate,
}) => {
  const [paramName, setParamName] = useState(initialParam?.name || 'Hemoglobin');
  const [paramValue, setParamValue] = useState<string | number>(initialParam?.value || 10.2);
  const [paramUnit, setParamUnit] = useState(initialParam?.unit || 'g/dL');
  const [paramRange, setParamRange] = useState(initialParam?.range || '12.0 - 15.5 g/dL');
  const [explanation, setExplanation] = useState<AIReportExplanation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const t = (key: Parameters<typeof getTranslation>[1]) => getTranslation(language, key);

  const prebuiltTests = [
    { name: 'Hemoglobin', value: 10.2, unit: 'g/dL', range: '12.0 - 15.5 g/dL' },
    { name: 'Fasting Blood Sugar', value: 138, unit: 'mg/dL', range: '70 - 100 mg/dL' },
    { name: 'Total Cholesterol', value: 215, unit: 'mg/dL', range: '125 - 200 mg/dL' },
    { name: 'Platelet Count', value: 220000, unit: '/uL', range: '150,000 - 450,000 /uL' },
    { name: 'Serum Creatinine', value: 0.9, unit: 'mg/dL', range: '0.6 - 1.2 mg/dL' },
  ];

  const handleExplain = async () => {
    setIsLoading(true);
    try {
      const res = await explainLabParameter(paramName, paramValue, paramUnit, paramRange, language);
      setExplanation(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    handleExplain();
  }, [language]);

  const handleSelectPrebuilt = (test: typeof prebuiltTests[0]) => {
    setParamName(test.name);
    setParamValue(test.value);
    setParamUnit(test.unit);
    setParamRange(test.range);
    explainLabParameter(test.name, test.value, test.unit, test.range, language).then(setExplanation);
  };

  const handleSpeech = () => {
    if (!explanation) return;
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      } else {
        const text = `${explanation.plainMeaning} ${explanation.possibleReasons}`;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = language === 'hi' ? 'hi-IN' : language === 'te' ? 'te-IN' : 'en-IN';
        utterance.onend = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
      }
    }
  };

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6 animate-in fade-in duration-150">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-[#006a42] text-white flex items-center justify-center shadow-xs">
              <span className="material-symbols-outlined text-2xl">psychiatry</span>
            </div>
            <div>
              <h1 className="font-['Plus_Jakarta_Sans'] text-2xl sm:text-3xl font-bold text-[#261819]">
                Report Saathi AI Assistant
              </h1>
              <p className="font-['Be_Vietnam_Pro'] text-xs sm:text-sm text-[#5a4042]">
                Plain-language explanations for authorized medical lab test reports
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => onNavigate('journey')}
          className="text-xs font-bold text-[#b31a3c] bg-[#fff0f0] border border-[#e2bebf] px-4 py-2 rounded-xl hover:bg-[#ffe9e9] flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Back to Health Journey
        </button>
      </div>

      {/* Mandatory Safety Guardrail Banner (PRD Section 11 & 12) */}
      <div className="p-4 bg-[#fff8f7] border-2 border-[#b31a3c]/40 rounded-2xl flex items-start gap-3 shadow-xs">
        <div className="p-2 bg-[#ffe9e9] text-[#b31a3c] rounded-xl shrink-0">
          <span className="material-symbols-outlined text-xl fill">shield_with_heart</span>
        </div>
        <div className="text-xs space-y-1">
          <div className="font-bold text-[#b31a3c] uppercase tracking-wide text-[11px]">
            Clinical AI Safety Guardrail
          </div>
          <p className="text-[#5a4042] leading-relaxed">
            {MEDICAL_AI_DISCLAIMER}
          </p>
        </div>
      </div>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Input Selection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-5 shadow-xs space-y-4">
            <h3 className="font-['Plus_Jakarta_Sans'] font-bold text-sm text-[#261819] uppercase tracking-wider">
              Select Lab Investigation
            </h3>

            {/* Prebuilt Chips */}
            <div className="space-y-2">
              {prebuiltTests.map((t) => (
                <button
                  key={t.name}
                  onClick={() => handleSelectPrebuilt(t)}
                  className={`w-full p-3 rounded-xl border text-left text-xs transition-all flex items-center justify-between ${
                    paramName === t.name
                      ? 'border-[#006a42] bg-[#84f9ba]/20 font-bold text-[#002111]'
                      : 'border-[#e2bebf] bg-[#fff8f7] text-[#261819] hover:bg-[#ffe9e9]'
                  }`}
                >
                  <div>
                    <div className="font-semibold">{t.name}</div>
                    <div className="text-[10px] text-[#5a4042] mt-0.5">
                      Sample Value: {t.value} {t.unit} (Ref: {t.range})
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-sm text-[#006a42]">
                    {paramName === t.name ? 'check_circle' : 'chevron_right'}
                  </span>
                </button>
              ))}
            </div>

            {/* Custom Input Form */}
            <div className="border-t border-[#e2bebf]/60 pt-4 space-y-3">
              <div className="text-[11px] font-bold text-[#5a4042]">Or Enter Specific Parameter:</div>
              <div>
                <label className="block text-[11px] font-medium text-[#261819] mb-1">Test Name</label>
                <input
                  type="text"
                  value={paramName}
                  onChange={(e) => setParamName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#e2bebf] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-[#261819] mb-1">Value</label>
                  <input
                    type="text"
                    value={paramValue}
                    onChange={(e) => setParamValue(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#e2bebf] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#261819] mb-1">Unit</label>
                  <input
                    type="text"
                    value={paramUnit}
                    onChange={(e) => setParamUnit(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#e2bebf] rounded-lg"
                  />
                </div>
              </div>

              <button
                onClick={handleExplain}
                disabled={isLoading}
                className="w-full py-2.5 bg-[#006a42] text-white font-['Plus_Jakarta_Sans'] font-bold text-xs rounded-xl hover:bg-[#005232] transition-colors flex items-center justify-center gap-1.5 shadow-xs"
              >
                {isLoading ? (
                  <span>Generating AI Explanation...</span>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-base">psychiatry</span>
                    Explain Parameter
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right: AI Output Cards */}
        <div className="lg:col-span-8 space-y-4">
          {explanation && (
            <div className="bg-white border-2 border-[#006a42]/30 rounded-2xl p-6 shadow-xs space-y-5 animate-in fade-in">
              {/* Header result */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-[#e2bebf]/60 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-lg text-[#261819]">
                      {explanation.parameterName}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        explanation.statusCategory === 'Normal Reference Range'
                          ? 'bg-[#84f9ba]/40 text-[#005232]'
                          : 'bg-[#ffdad6] text-[#ba1a1a]'
                      }`}
                    >
                      {explanation.statusCategory}
                    </span>
                  </div>
                  <div className="text-xs text-[#5a4042] mt-0.5">
                    Observed: <strong>{explanation.observedValue}</strong> (Standard Reference: {explanation.referenceRange})
                  </div>
                </div>

                {/* Voice Narration Button */}
                <button
                  onClick={handleSpeech}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    isSpeaking
                      ? 'bg-[#ba1a1a] text-white border-[#ba1a1a]'
                      : 'bg-[#fff8f7] border-[#e2bebf] text-[#261819] hover:bg-[#ffe9e9]'
                  }`}
                >
                  <span className="material-symbols-outlined text-base">
                    {isSpeaking ? 'stop' : 'volume_up'}
                  </span>
                  {isSpeaking ? 'Stop Audio' : 'Listen Explanation'}
                </button>
              </div>

              {/* 1. Plain Language Meaning */}
              <div className="space-y-1.5">
                <h4 className="font-['Plus_Jakarta_Sans'] font-bold text-xs uppercase tracking-wider text-[#006a42] flex items-center gap-1">
                  <span className="material-symbols-outlined text-base">chat_bubble</span>
                  What This Parameter Means In Simple Words
                </h4>
                <p className="text-sm text-[#261819] leading-relaxed bg-[#fff8f7] p-4 rounded-xl border border-[#e2bebf]">
                  {explanation.plainMeaning}
                </p>
              </div>

              {/* 2. Potential Non-Definitive Reasons */}
              <div className="space-y-1.5">
                <h4 className="font-['Plus_Jakarta_Sans'] font-bold text-xs uppercase tracking-wider text-[#b31a3c] flex items-center gap-1">
                  <span className="material-symbols-outlined text-base">help</span>
                  Possible Context & Influencing Factors
                </h4>
                <p className="text-xs text-[#5a4042] leading-relaxed bg-[#fff0f0] p-4 rounded-xl border border-[#e2bebf]">
                  {explanation.possibleReasons}
                </p>
              </div>

              {/* 3. Safe Diet & Lifestyle Steps */}
              <div className="space-y-1.5">
                <h4 className="font-['Plus_Jakarta_Sans'] font-bold text-xs uppercase tracking-wider text-[#261819] flex items-center gap-1">
                  <span className="material-symbols-outlined text-base text-[#006a42]">nutrition</span>
                  Safe General Health & Dietary Steps
                </h4>
                <ul className="space-y-1.5 bg-[#84f9ba]/10 p-4 rounded-xl border border-[#006a42]/30 text-xs text-[#261819]">
                  {explanation.suggestedNextSteps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-sm text-[#006a42] shrink-0 mt-0.5">check</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 4. Questions to ask your doctor */}
              <div className="space-y-1.5">
                <h4 className="font-['Plus_Jakarta_Sans'] font-bold text-xs uppercase tracking-wider text-[#261819] flex items-center gap-1">
                  <span className="material-symbols-outlined text-base text-[#b31a3c]">question_answer</span>
                  Key Questions to Ask Your Doctor at Your Next Visit
                </h4>
                <div className="space-y-2">
                  {explanation.doctorDiscussionPoints.map((q, idx) => (
                    <div key={idx} className="p-3 bg-[#fff8f7] rounded-xl border border-[#e2bebf] text-xs text-[#261819] flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#ffe9e9] text-[#b31a3c] font-bold text-[10px] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span>"{q}"</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

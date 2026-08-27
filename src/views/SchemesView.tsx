import React, { useState } from 'react';
import { LanguageCode } from '../types';

interface SchemesViewProps {
  onNavigate: (view: string) => void;
  language: LanguageCode;
}

export const SchemesView: React.FC<SchemesViewProps> = ({ onNavigate, language }) => {
  const [selectedScheme, setSelectedScheme] = useState<string | null>('pmjay');

  const schemes = [
    {
      id: 'pmjay',
      title: 'Ayushman Bharat PM-JAY',
      badge: 'Up to ₹5 Lakh / Year',
      category: 'Tertiary Hospitalization & Surgeries',
      summary: 'Provides cashless coverage of up to ₹5,00,000 per family per year for secondary and tertiary care hospitalization across empanelled public and private hospitals.',
      benefits: [
        'Cashless access to 1,949 medical procedures and surgeries',
        '3 days pre-hospitalization and 15 days post-hospitalization expenses covered',
        'Includes all medicines, diagnostic investigations, and ICU bed charges',
      ],
      eligibility: 'SECC 2011 identified families, NFSA Ration card holders, and BPL cardholders.',
      documents: ['Aadhaar Card', 'Ration Card', 'Vaidya Mithra Health ID'],
    },
    {
      id: 'jssk',
      title: 'Janani Shishu Suraksha Karyakram (JSSK)',
      badge: '100% Free Maternal Care',
      category: 'Maternal & Infant Health',
      summary: 'Completely cashless deliveries, C-sections, and treatment for sick newborns up to 1 year of age in all public health institutions.',
      benefits: [
        'Free normal delivery & cesarean sections in public hospitals',
        'Free drugs, consumables, and blood transfusions',
        'Free transport from home to hospital and back (Dial 102)',
      ],
      eligibility: 'All pregnant women delivering in government health facilities and sick infants.',
      documents: ['Mother & Child Protection (MCP) Card', 'Vaidya Mithra Health ID'],
    },
    {
      id: 'dialysis',
      title: 'Pradhan Mantri National Dialysis Program (PMNDP)',
      badge: 'Free Hemodialysis',
      category: 'Chronic Kidney Disease',
      summary: 'Provides 100% free hemodialysis services to BPL patients at all designated District Hospitals under public-private partnership.',
      benefits: [
        'Zero out-of-pocket cost for dialysis sessions',
        'Free monthly renal panel and blood test monitoring',
        'Integrated with District Hospital Nephrology OPD',
      ],
      eligibility: 'All BPL patients diagnosed with End Stage Renal Disease.',
      documents: ['BPL / Antyodaya Card', 'Nephrologist Referral Slip', 'Health ID'],
    },
    {
      id: 'freedrugs',
      title: 'Free Essential Drugs & Diagnostics Service',
      badge: '134+ Free Medicines',
      category: 'Outpatient & Pharmacy',
      summary: 'Universal provision of essential drugs and 63 free diagnostic tests across all PHCs, CHCs, and District Hospitals in the national health network.',
      benefits: [
        'Free chronic disease medicines (Hypertension, Diabetes, Thyroid)',
        'Free essential diagnostic lab tests (CBC, Blood Sugar, Lipid, LFT, KFT)',
        'Free digital X-Ray and Ultrasound at District Hospitals',
      ],
      eligibility: 'Universal — All citizens presenting a valid Doctor OP Slip at government facilities.',
      documents: ['Doctor Outpatient Slip', 'Vaidya Mithra Health QR'],
    },
  ];

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6 animate-in fade-in duration-150">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-['Plus_Jakarta_Sans'] text-2xl sm:text-3xl font-bold text-[#261819]">
            National Healthcare Schemes & Public Benefits
          </h1>
          <p className="font-['Be_Vietnam_Pro'] text-sm text-[#5a4042]">
            Know your entitlements, free medication programs, and cashless hospital coverage
          </p>
        </div>

        <button
          onClick={() => onNavigate('hospitals')}
          className="px-4 py-2 bg-[#b31a3c] text-white text-xs font-bold rounded-xl hover:bg-[#92002a] transition-colors"
        >
          Find Empanelled Hospitals →
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Scheme Cards */}
        <div className="lg:col-span-5 space-y-3">
          {schemes.map((s) => (
            <div
              key={s.id}
              onClick={() => setSelectedScheme(s.id)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                selectedScheme === s.id
                  ? 'border-[#b31a3c] bg-white shadow-md'
                  : 'border-[#e2bebf] bg-white hover:bg-[#fff0f0]'
              }`}
            >
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#ffe9e9] text-[#b31a3c]">
                  {s.badge}
                </span>
                <span className="text-[10px] text-[#5a4042]">{s.category}</span>
              </div>
              <h3 className="font-['Plus_Jakarta_Sans'] font-bold text-base text-[#261819] mt-2">
                {s.title}
              </h3>
              <p className="text-xs text-[#5a4042] line-clamp-2 mt-1">
                {s.summary}
              </p>
            </div>
          ))}
        </div>

        {/* Scheme Deep-Dive Panel */}
        <div className="lg:col-span-7">
          {selectedScheme && (() => {
            const cur = schemes.find((s) => s.id === selectedScheme)!;
            return (
              <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-xs space-y-5 animate-in fade-in">
                <div className="border-b border-[#e2bebf]/60 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#006a42] text-white">
                      {cur.badge}
                    </span>
                    <span className="text-xs text-[#5a4042] font-semibold">{cur.category}</span>
                  </div>
                  <h2 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#261819] mt-2">
                    {cur.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5a4042] mt-2 leading-relaxed">
                    {cur.summary}
                  </p>
                </div>

                <div>
                  <h4 className="font-['Plus_Jakarta_Sans'] font-bold text-xs uppercase tracking-wider text-[#b31a3c] mb-2">
                    Key Entitlements & Cashless Benefits
                  </h4>
                  <ul className="space-y-2 text-xs text-[#261819]">
                    {cur.benefits.map((b, i) => (
                      <li key={i} className="flex items-start gap-2 bg-[#fff8f7] p-2.5 rounded-xl border border-[#e2bebf]">
                        <span className="material-symbols-outlined text-sm text-[#006a42] shrink-0 mt-0.5">check_circle</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-[#fff0f0] rounded-xl border border-[#e2bebf]">
                    <div className="font-bold text-[#b31a3c] text-[10px] uppercase">Eligibility Criteria</div>
                    <div className="text-[#261819] mt-1">{cur.eligibility}</div>
                  </div>

                  <div className="p-3 bg-[#fff0f0] rounded-xl border border-[#e2bebf]">
                    <div className="font-bold text-[#b31a3c] text-[10px] uppercase">Required Documents</div>
                    <ul className="list-disc pl-4 text-[#261819] mt-1 space-y-0.5">
                      {cur.documents.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-3 bg-[#84f9ba]/20 rounded-xl text-[11px] text-[#005232] flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm">verified</span>
                    <span>All services are claimable using your <strong>Vaidya Mithra Health ID QR</strong> at the hospital helpdesk.</span>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};

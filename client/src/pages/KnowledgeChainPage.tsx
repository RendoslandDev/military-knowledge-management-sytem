import { useState } from 'react';
import { KNOWLEDGE_CHAIN } from '../data';

// ── Helpers ───────────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-3">
      {children}
    </p>
  );
}

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white border border-gray-100 rounded-xl ${className}`}>
      {children}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function KnowledgeChainPage() {
  const [activeIdx, setActiveIdx] = useState(2);
  const active = KNOWLEDGE_CHAIN[activeIdx];

  return (
    <div className="p-6 space-y-5">

      {/* ── Top selector pills ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-5 gap-3">
        {KNOWLEDGE_CHAIN.map((step, i) => (
          <button
            key={step.level}
            onClick={() => setActiveIdx(i)}
            className={`bg-white border rounded-xl p-3.5 text-left transition-all duration-150 ${
              activeIdx === i
                ? 'border-gray-300 shadow-sm'
                : 'border-gray-100 opacity-60 hover:opacity-100 hover:border-gray-200'
            }`}
          >
            <div
              className="w-6 h-6 rounded-full text-white text-[10px] font-semibold
                         flex items-center justify-center mb-2.5"
              style={{ background: step.color }}
            >
              {i + 1}
            </div>
            <p className="text-xs font-medium text-gray-900 leading-tight">{step.level}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{step.type}</p>
            <p className="text-[11px] font-medium mt-1.5" style={{ color: step.color }}>
              → {step.gives}
            </p>
          </button>
        ))}
      </div>

      {/* ── Main content ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-5 gap-5">

        {/* Left: chain navigator */}
        <Card className="col-span-2 p-5">
          <SectionLabel>The value chain</SectionLabel>
          <div className="space-y-0">
            {KNOWLEDGE_CHAIN.map((step, i) => (
              <div key={step.level} className="relative pl-8">
                {/* Connecting line */}
                {i < KNOWLEDGE_CHAIN.length - 1 && (
                  <div
                    className="absolute left-[9px] top-6 w-px bg-gray-100"
                    style={{ height: 'calc(100% - 4px)' }}
                  />
                )}
                {/* Step dot */}
                <div
                  className="absolute left-0 top-1.5 w-[18px] h-[18px] rounded-full text-white
                             text-[9px] font-semibold flex items-center justify-center z-10"
                  style={{ background: step.color }}
                >
                  {i + 1}
                </div>

                <button
                  onClick={() => setActiveIdx(i)}
                  className={`w-full text-left rounded-lg px-3 py-2.5 mb-1 transition-colors ${
                    activeIdx === i
                      ? 'bg-gray-50 border border-gray-200'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-medium text-gray-900">{step.level}</span>
                    <span className="text-[11px] text-gray-400">→ gives</span>
                    <span className="text-[11px] font-medium" style={{ color: step.color }}>
                      {step.gives}
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-0.5">{step.type}</p>
                </button>
              </div>
            ))}
          </div>
        </Card>

        {/* Right: detail panel */}
        <div className="col-span-3 space-y-4">

          {/* Main detail card */}
          <Card key={activeIdx} className="p-6">

            {/* Header */}
            <div className="flex items-center gap-3.5 mb-5">
              <div
                className="w-11 h-11 rounded-full text-white text-base font-semibold
                           flex items-center justify-center flex-shrink-0"
                style={{ background: active.color }}
              >
                {activeIdx + 1}
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900">{active.level}</h3>
                <p className="text-xs font-medium mt-0.5" style={{ color: active.color }}>
                  {active.type} → gives {active.gives}
                </p>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-gray-600 leading-relaxed mb-5">
              {active.description}
            </p>

            {/* Outputs */}
            <div className="mb-5">
              <SectionLabel>This stage produces</SectionLabel>
              <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                {active.outputs.map(output => (
                  <div key={output} className="flex items-center gap-2 text-sm text-gray-700">
                    <div
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ background: active.color }}
                    />
                    {output}
                  </div>
                ))}
              </div>
            </div>

            {/* Military context callout */}
            <div
              className="px-4 py-3.5 rounded-lg"
              style={{
                background: `${active.color}10`,
                border: `1px solid ${active.color}25`,
              }}
            >
              <p className="text-[11px] font-semibold mb-1.5" style={{ color: active.color }}>
                In military context
              </p>
              <p className="text-xs text-gray-600 leading-relaxed">
                {active.militaryContext}
              </p>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100">
              <button
                onClick={() => setActiveIdx(i => Math.max(0, i - 1))}
                disabled={activeIdx === 0}
                className="h-8 px-3.5 text-xs font-medium text-gray-500 border border-gray-200
                           rounded-lg hover:bg-gray-50 transition-colors
                           disabled:opacity-30 disabled:cursor-not-allowed"
              >
                ← Previous
              </button>
              <span className="text-xs text-gray-400">
                {activeIdx + 1} of {KNOWLEDGE_CHAIN.length}
              </span>
              <button
                onClick={() => setActiveIdx(i => Math.min(KNOWLEDGE_CHAIN.length - 1, i + 1))}
                disabled={activeIdx === KNOWLEDGE_CHAIN.length - 1}
                className="h-8 px-3.5 text-xs font-medium text-gray-700 border border-gray-200
                           rounded-lg hover:bg-gray-50 transition-colors
                           disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Next →
              </button>
            </div>
          </Card>

          {/* Three knowledge types */}
          <Card className="p-5">
            <SectionLabel>Three types of knowledge this system manages</SectionLabel>
            <div className="grid grid-cols-3 gap-3">
              {[
                {
                  type: 'Explicit',
                  icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
                  desc: 'Documented SOPs, manuals, and doctrine. Stored, searched, and shared directly through the repository.',
                },
                {
                  type: 'Tacit',
                  icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
                  desc: 'Know-how from experience. Converted to explicit through field reports and structured debriefs.',
                },
                {
                  type: 'Institutional',
                  icon: 'M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z',
                  desc: "Collective memory. Preserved through the KMS even as personnel rotate across years.",
                },
              ].map(({ type, icon, desc }) => (
                <div key={type} className="bg-gray-50 border border-gray-100 rounded-xl p-3.5">
                  <div className="w-7 h-7 rounded-lg bg-white border border-gray-200
                                  flex items-center justify-center mb-2.5">
                    <svg className="w-3.5 h-3.5 text-gray-500" fill="none" viewBox="0 0 24 24"
                      stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                      <path d={icon} />
                    </svg>
                  </div>
                  <p className="text-xs font-medium text-gray-800 mb-1">{type} knowledge</p>
                  <p className="text-[11px] text-gray-400 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Purpose statement */}
          <div className="bg-white border border-gray-100 border-l-2 rounded-xl p-5"
            style={{ borderLeftColor: active.color }}>
            <p className="text-sm text-gray-600 leading-relaxed">
              <span className="font-medium text-gray-900">The KMS is not a filing system.</span>{' '}
              It is the infrastructure that converts raw experience into permanent organisational
              capability — turning what one person knows today into what every person can access,
              apply, and build upon tomorrow.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
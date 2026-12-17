// src/components/views/EducationView.jsx

import React, { useState } from 'react';
import { ChevronDown, ArrowRight, X } from 'lucide-react';
import Tabs from '../ui/Tabs';
import Card from '../ui/Card';
import Button from '../ui/Button';

const FAQS = [
  {
    q: 'What causes stammering?',
    a: 'Stammering is linked to subtle differences in how speech-timing networks in the brain coordinate muscles, alongside genetics. It is not caused by anxiety or low confidence, though stress can make blocks feel stronger.',
  },
  {
    q: 'Can stammering improve with daily practice?',
    a: 'Yes. Many people gain much greater ease and confidence using gentle onset, slower pacing, diaphragmatic breathing, and block modification over consistent daily practice.',
  },
  {
    q: 'Why do I stammer more when tired or stressed?',
    a: 'Stress raises muscle tension in the jaw, throat, and diaphragm, while fatigue leaves less mental energy for calm pacing. Rest and slow breathing help reset that tension.',
  },
  {
    q: 'How long before I notice meaningful progress?',
    a: 'Think in months rather than days. Commit to 100 days to build the daily habit, 6 months for stronger speech control, and a year to carry that ease into everyday conversations.',
  },
  {
    q: 'Should I also work with a speech therapist?',
    a: 'If stammering affects your daily life significantly, pairing your self-practice here with a qualified speech-language therapist gives the strongest support.',
  },
];

const ARTICLES = [
  {
    id: 3,
    tag: 'Roadmap',
    title: 'Realistic stammering practice timeline',
    preview:
      'Improvement happens in months, not days. Understand the 100-day habit rule and calm long-term milestones.',
    content:
      "When practicing speech techniques, realistic expectations keep you calm and consistent. Progress is measured in months rather than days.\n\nFirst 30 days: Build a gentle daily routine and notice muscle tension in your jaw and breathing.\n\n60 to 100 days: You feel more comfortable managing blocks and easing into words.\n\n6 months: Speech management skills feel more natural in everyday situations.\n\n1 year+: Fluency skills carry into real-life conversations with less struggle and greater ease.",
  },
  {
    id: 1,
    tag: 'Science',
    title: 'The neurobiology of stammering',
    preview:
      'Research shows subtle differences in speech-timing pathways. Understanding this helps remove guilt and focus on practice.',
    content:
      "Stammering is neurodevelopmental. Brain imaging shows subtle differences in white-matter tracts connecting language planning areas to motor execution.\n\nBecause of this timing sensitivity, rushing makes speech harder. Because of neuroplasticity, practicing slow, gentle onsets and relaxed breathing builds smoother pathways over time.",
  },
  {
    id: 2,
    tag: 'Mindset',
    title: 'The iceberg of stuttering',
    preview:
      'The audible block is only the tip. Beneath the surface live fear and avoidance that gentle acceptance helps melt away.',
    content:
      "Psychologist Joseph Sheehan compared stuttering to an iceberg. Above the surface are audible repetitions and blocks. Below the surface sit fear, tension, and avoiding words.\n\nTrue speech practice addresses both: easing physical tension while communicating openly without hiding your voice.",
  },
];

const EducationView = () => {
  const [activeTab, setActiveTab] = useState('articles');
  const [openFaq, setOpenFaq] = useState(null);
  const [readingArticle, setReadingArticle] = useState(null);

  if (readingArticle) {
    return (
      <div className="max-w-[720px] mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <span className="px-3 py-1 rounded-full bg-primary-soft text-primary-text text-[13px] font-semibold">
            {readingArticle.tag}
          </span>
          <Button variant="secondary" onClick={() => setReadingArticle(null)}>
            <X size={18} strokeWidth={1.75} />
            <span>Close</span>
          </Button>
        </div>

        <Card className="p-6 sm:p-10 space-y-6">
          <h1 className="text-[26px] lg:text-[34px] font-bold font-display text-text leading-[1.25]">
            {readingArticle.title}
          </h1>
          <div className="reading-prose text-[18px] text-text space-y-5">
            {readingArticle.content.split('\n\n').map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
          <div className="pt-4 border-t border-border">
            <Button variant="primary" onClick={() => setReadingArticle(null)}>
              Close article
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const featured = ARTICLES[0];
  const rest = ARTICLES.slice(1);

  return (
    <div className="max-w-[1040px] mx-auto space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] lg:text-[34px] font-bold font-display text-text leading-[1.25]">
            Learn
          </h1>
          <p className="text-[14px] text-muted">
            Calm, evidence-based guides on speech and confidence.
          </p>
        </div>

        <Tabs
          value={activeTab}
          onChange={setActiveTab}
          ariaLabel="Learn sections"
          items={[
            { value: 'articles', label: 'Articles' },
            { value: 'faq', label: 'Questions' },
          ]}
        />
      </div>

      {activeTab === 'articles' ? (
        <div className="space-y-5">
          {/* Featured Article */}
          <Card
            onClick={() => setReadingArticle(featured)}
            className="p-6 sm:p-8 space-y-4"
          >
            <span className="inline-block px-3 py-1 rounded-full bg-primary-soft text-primary-text text-[13px] font-semibold">
              {featured.tag}
            </span>
            <h2 className="text-[22px] sm:text-[26px] font-bold font-display text-text leading-snug">
              {featured.title}
            </h2>
            <p className="text-[16px] text-muted max-w-2xl leading-relaxed">{featured.preview}</p>
            <div className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-primary-text pt-1">
              <span>Read article</span>
              <ArrowRight size={16} strokeWidth={1.75} />
            </div>
          </Card>

          {/* Remaining 2 Columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rest.map((article) => (
              <Card
                key={article.id}
                onClick={() => setReadingArticle(article)}
                className="flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <span className="inline-block px-3 py-0.5 rounded-full bg-surface-soft text-muted text-[12px] font-semibold">
                    {article.tag}
                  </span>
                  <h3 className="text-[20px] font-semibold font-display text-text leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-[15px] text-muted leading-relaxed">{article.preview}</p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary-text">
                  <span>Read</span>
                  <ArrowRight size={15} strokeWidth={1.75} />
                </div>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <Card className="p-0 overflow-hidden divide-y divide-border">
          {FAQS.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div key={index}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="w-full px-5 sm:px-6 py-4 min-h-14 text-left flex items-center justify-between gap-4 hover:bg-surface-soft/50 transition cursor-pointer"
                >
                  <span className="text-[17px] font-semibold font-display text-text">{faq.q}</span>
                  <ChevronDown
                    size={18}
                    strokeWidth={1.75}
                    className={`text-muted shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 text-[16px] text-muted leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
};

export default EducationView;

import { useState, useMemo } from 'react';
import { useApp } from '../hooks/useApp';
import { DOCUMENTS } from '../data';
// import { categoryBadgeClass } from '../utils';
import { SearchInput, Select, CategoryBadge, StatusBadge, EmptyState, Avatar } from '../components/UI';

const CATEGORIES: { label: string; value: string }[] = [
  { label: 'All Categories', value: 'All' },
  ...Array.from(new Set(DOCUMENTS.map(d => d.category))).map(c => ({ label: c, value: c })),
];

const CLASSIFICATIONS: { label: string; value: string }[] = [
  { label: 'All Classifications', value: 'All' },
  { label: 'Unclassified', value: 'Unclassified' },
  { label: 'Restricted', value: 'Restricted' },
  { label: 'Confidential', value: 'Confidential' },
];

const STATUSES: { label: string; value: string }[] = [
  { label: 'All Statuses', value: 'All' },
  { label: 'Published', value: 'published' },
  { label: 'Under Review', value: 'review' },
  { label: 'Draft', value: 'draft' },
];

export default function KnowledgeBase() {
  const { setDetailDoc } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [classification, setClassification] = useState('All');
  const [status, setStatus] = useState('All');

  const filtered = useMemo(() => DOCUMENTS.filter(doc => {
    const matchSearch = search === '' ||
      doc.title.toLowerCase().includes(search.toLowerCase()) ||
      doc.id.toLowerCase().includes(search.toLowerCase()) ||
      doc.author.toLowerCase().includes(search.toLowerCase()) ||
      doc.keywords.some(k => k.toLowerCase().includes(search.toLowerCase()));
    const matchCat = category === 'All' || doc.category === category;
    const matchCls = classification === 'All' || doc.classification === classification;
    const matchSt = status === 'All' || doc.status === status;
    return matchSearch && matchCat && matchCls && matchSt;
  }), [search, category, classification, status]);

  return (
    <div className="p-6 space-y-4 page-fade">
      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search title, ID, author, keywords…"
          className="flex-1"
        />
        <Select value={category} onChange={setCategory} options={CATEGORIES} className="w-44" />
        <Select value={classification} onChange={setClassification} options={CLASSIFICATIONS} className="w-40" />
        <Select value={status} onChange={setStatus} options={STATUSES} className="w-36" />
        <button className="btn-primary flex-shrink-0">+ Add Document</button>
      </div>

      {/* Count */}
      <p className="text-xs text-gray-400">
        {filtered.length} document{filtered.length !== 1 ? 's' : ''} found
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState message="No documents match your search criteria." />
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {filtered.map(doc => (
            <article
              key={doc.id}
              className="card cursor-pointer hover:border-p-300 hover:shadow-sm transition-all duration-150 group"
              onClick={() => setDetailDoc(doc)}
            >
              <div className="p-4">
                {/* Header */}
                <div className="flex items-center justify-between mb-2.5">
                  <CategoryBadge cat={doc.category} />
                  <span className="text-[10px] font-mono font-bold text-gray-400 group-hover:text-p-600 transition-colors">
                    {doc.id}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-sm font-bold text-gray-900 mb-1.5 leading-snug group-hover:text-p-700 transition-colors">
                  {doc.title}
                </h3>

                {/* Summary */}
                <p className="text-xs text-gray-500 mb-3 line-clamp-2 leading-relaxed">
                  {doc.summary}
                </p>

                {/* Keywords */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {doc.keywords.slice(0, 3).map(k => (
                    <span key={k} className="badge badge-gray text-[10px]">#{k}</span>
                  ))}
                </div>

                {/* Footer */}
                <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Avatar name={doc.authorInitials} size="xs" />
                    <div>
                      <p className="text-[11px] font-medium text-gray-700">{doc.author}</p>
                      <p className="text-[10px] text-gray-400">{doc.date}</p>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-xs text-gray-500">👁 {doc.views}</p>
                    <StatusBadge status={doc.status} />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

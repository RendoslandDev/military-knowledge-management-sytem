import type { Document } from '../types';
import { Modal, ModalHeader, Avatar, CategoryBadge, StatusBadge } from './UI';

interface DocDetailProps {
  doc: Document;
  onClose: () => void;
}

export default function DocDetail({ doc, onClose }: DocDetailProps) {
  return (
    <Modal onClose={onClose} maxWidth="720px">
      <ModalHeader title="" onClose={onClose}>
        <CategoryBadge cat={doc.category} />
        <span className="text-xs font-mono font-bold text-gray-400">{doc.id}</span>
        <span className="badge badge-gray">{doc.classification}</span>
      </ModalHeader>

      {/* Meta strip */}
      <div className="px-6 py-3 bg-p-50 border-b border-gray-100 grid grid-cols-4 gap-4">
        {([
          ['Author', doc.author],
          ['Date', doc.date],
          ['Views', String(doc.views)],
          ['Downloads', String(doc.downloads)],
        ] as [string, string][]).map(([label, value]) => (
          <div key={label}>
            <p className="section-label mb-0.5">{label}</p>
            <p className="text-xs font-bold text-gray-800">{value}</p>
          </div>
        ))}
      </div>

      {/* Body */}
      <div className="px-6 py-5">
        {/* Author row */}
        <div className="flex items-center gap-3 mb-4">
          <Avatar name={doc.authorInitials} size="md" />
          <div>
            <p className="text-sm font-bold text-gray-900">{doc.author}</p>
            <p className="text-xs text-gray-400">{doc.date} · v{doc.version}</p>
          </div>
        </div>

        {/* Keywords */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {doc.keywords.map(k => (
            <span key={k} className="badge badge-green">#{k}</span>
          ))}
        </div>

        {/* Title */}
        <h2 className="font-display text-2xl text-gray-900 mb-3 leading-tight">{doc.title}</h2>

        {/* Summary callout */}
        <div className="p-3.5 bg-p-50 rounded-xl border border-p-100 mb-4">
          <p className="section-label text-p-600 mb-1.5">Summary</p>
          <p className="text-sm text-gray-700 leading-relaxed">{doc.summary}</p>
        </div>

        {/* Body */}
        <p className="text-sm text-gray-600 leading-relaxed">{doc.body}</p>

        {/* Actions */}
        <div className="mt-6 pt-4 border-t border-gray-100 flex items-center gap-2 flex-wrap">
          <button className="btn-primary btn-sm">📥 Download PDF</button>
          <button className="btn-outline btn-sm">🔗 Share</button>
          <button className="btn-outline btn-sm">✏️ Edit</button>
          <div className="ml-auto flex items-center gap-2">
            <StatusBadge status={doc.status} />
            <button className="btn-ghost btn-sm text-amber-600">🚩 Flag for Review</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

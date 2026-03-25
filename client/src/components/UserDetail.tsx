import type { User } from '../types';
import { Modal, ModalHeader, ProgressBar, StatusBadge } from './UI';
import { initials } from '../utils';

interface UserDetailProps {
  user: User;
  onClose: () => void;
}

export default function UserDetail({ user, onClose }: UserDetailProps) {
  const userInitials = initials(user.name);

  return (
    <Modal onClose={onClose} maxWidth="500px">
      <ModalHeader title="User Profile" onClose={onClose} />

      <div className="p-6">
        {/* Avatar + identity */}
        <div className="flex items-center gap-4 mb-5">
          <div className="w-14 h-14 rounded-full bg-p-100 text-p-800 font-bold text-lg flex items-center justify-center flex-shrink-0">
            {userInitials}
          </div>
          <div>
            <p className="text-base font-bold text-gray-900">{user.name}</p>
            <p className="text-sm text-p-600 font-semibold">{user.rank} · {user.role}</p>
            <p className="text-xs text-gray-400">{user.unit}</p>
          </div>
          <div className="ml-auto">
            <StatusBadge status={user.status} />
          </div>
        </div>

        {/* Info tiles */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {([
            ['Service No.', user.id],
            ['Email', user.email],
            ['Clearance', user.clearanceLevel],
            ['Joined', user.joined],
            ['Last Active', user.lastActive],
            ['Status', user.status],
          ] as [string, string][]).map(([label, value]) => (
            <div key={label} className="bg-p-50 rounded-lg p-3">
              <p className="section-label mb-0.5">{label}</p>
              <p className="text-xs font-semibold text-gray-800 truncate">{value}</p>
            </div>
          ))}
        </div>

        {/* Progress */}
        <div className="mb-5">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-gray-500 font-semibold">Training Progress</span>
            <span className="font-bold text-p-600">{user.progress}%</span>
          </div>
          <ProgressBar value={user.progress} />
          <p className="text-xs text-gray-400 mt-1.5">
            {user.coursesCompleted} of {user.coursesEnrolled} courses completed
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button className="btn-primary flex-1">View Full Profile</button>
          <button className="btn-outline">Reset Password</button>
          <button className="btn-danger">Deactivate</button>
        </div>
      </div>
    </Modal>
  );
}

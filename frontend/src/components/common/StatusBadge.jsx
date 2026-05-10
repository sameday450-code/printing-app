import { getStatusColor, getStatusLabel } from '../../utils/helpers';

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusColor(status)}`}>
      {getStatusLabel(status)}
    </span>
  );
}

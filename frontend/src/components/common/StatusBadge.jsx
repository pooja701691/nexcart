export default function StatusBadge({ status, isActive }) {
  if (status) {
    const styles = {
      ACTIVE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      INACTIVE: 'bg-gray-100 text-gray-700 border-gray-200',
      MAINTENANCE: 'bg-amber-100 text-amber-800 border-amber-200',
    };
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
          styles[status] || 'bg-gray-100 text-gray-700 border-gray-200'
        }`}
      >
        {status}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        isActive
          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
          : 'bg-red-100 text-red-700 border-red-200'
      }`}
    >
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
}

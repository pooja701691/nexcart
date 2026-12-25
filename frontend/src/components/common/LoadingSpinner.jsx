export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <div className="w-9 h-9 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-gray-500 font-medium">{text}</p>
    </div>
  );
}

export default function StatusBadge({ status }) {
  const map = {
    pending:    'bg-yellow-100 text-yellow-700',
    processing: 'bg-blue-100 text-blue-700',
    done:       'bg-green-100 text-green-700',
    failed:     'bg-red-100 text-red-700',
  }
  return (
    <span className={`badge ${map[status] || 'bg-gray-100 text-gray-600'}`}>
      {status === 'processing' && (
        <span className="inline-block w-2 h-2 rounded-full bg-blue-500 animate-pulse mr-1" />
      )}
      {status}
    </span>
  )
}

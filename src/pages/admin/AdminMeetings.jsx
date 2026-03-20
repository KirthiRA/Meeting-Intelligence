import { useEffect, useState } from 'react'
import Layout from '../../components/shared/Layout'
import StatusBadge from '../../components/shared/StatusBadge'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { FileText, Trash2, ExternalLink } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

export default function AdminMeetings() {
  const [meetings, setMeetings] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const load = () => {
    api.get('/admin/meetings')
      .then(r => setMeetings(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const deleteMeeting = async (id) => {
    if (!confirm('Delete this meeting?')) return
    try {
      await api.delete(`/admin/meetings/${id}`)
      toast.success('Meeting deleted')
      load()
    } catch {
      toast.error('Failed to delete')
    }
  }

  const filtered = meetings.filter(m =>
    m.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">All Meetings</h1>
        <p className="text-gray-500 mt-1">View and manage all meetings on the platform</p>
      </div>

      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input max-w-sm"
          placeholder="Search meetings..."
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Title</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Uploaded</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(m => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <FileText size={15} className="text-gray-300 flex-shrink-0" />
                      <span className="font-medium text-gray-900 truncate max-w-xs">{m.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4"><StatusBadge status={m.status} /></td>
                  <td className="px-6 py-4 text-gray-400 text-xs font-mono">{m.user_id?.slice(0, 8)}…</td>
                  <td className="px-6 py-4 text-gray-400 text-xs">
                    {formatDistanceToNow(new Date(m.created_at), { addSuffix: true })}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/meetings/${m.id}`}
                        className="text-indigo-500 hover:text-indigo-700 transition-colors"
                      >
                        <ExternalLink size={14} />
                      </Link>
                      <button
                        onClick={() => deleteMeeting(m.id)}
                        className="text-red-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <FileText size={32} className="mx-auto mb-2 text-gray-300" />
              No meetings found
            </div>
          )}
        </div>
      )}
    </Layout>
  )
}

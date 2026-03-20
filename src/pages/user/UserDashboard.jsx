import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Layout from '../../components/shared/Layout'
import StatusBadge from '../../components/shared/StatusBadge'
import api from '../../utils/api'
import { Upload, FileAudio, Clock, CheckCircle, ChevronRight, Search } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

export default function UserDashboard() {
  const { user, profile } = useAuth()
  const [meetings, setMeetings] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!user) return
    api.get('/meetings/', { params: { user_id: user.id } })
      .then(r => setMeetings(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [user])

  const stats = {
    total: meetings.length,
    done: meetings.filter(m => m.status === 'done').length,
    processing: meetings.filter(m => m.status === 'processing').length,
  }

  const filtered = meetings.filter(m =>
    m.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <Layout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back{profile?.name ? `, ${profile.name.split(' ')[0]}` : ''}
        </h1>
        <p className="text-gray-500 mt-1">Here are your meeting transcriptions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Meetings', value: stats.total, icon: FileAudio, color: 'indigo' },
          { label: 'Processed', value: stats.done, icon: CheckCircle, color: 'green' },
          { label: 'Processing', value: stats.processing, icon: Clock, color: 'blue' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl bg-${color}-50 flex items-center justify-center`}>
              <Icon size={22} className={`text-${color}-600`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search + Upload */}
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search meetings..."
            className="input pl-9"
          />
        </div>
        <Link to="/upload" className="btn-primary flex items-center gap-2">
          <Upload size={16} />
          Upload Meeting
        </Link>
      </div>

      {/* Meetings list */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-16">
          <FileAudio size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No meetings yet</p>
          <p className="text-gray-400 text-sm mt-1">Upload your first meeting recording to get started</p>
          <Link to="/upload" className="btn-primary inline-flex items-center gap-2 mt-4">
            <Upload size={16} />
            Upload Meeting
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(meeting => (
            <Link
              key={meeting.id}
              to={`/meetings/${meeting.id}`}
              className="card flex items-center gap-4 hover:border-indigo-200 hover:shadow-md transition-all group"
            >
              <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
                <FileAudio size={18} className="text-indigo-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">{meeting.title}</p>
                <p className="text-sm text-gray-400 mt-0.5">
                  {formatDistanceToNow(new Date(meeting.created_at), { addSuffix: true })}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={meeting.status} />
                <ChevronRight size={16} className="text-gray-300 group-hover:text-indigo-400 transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  )
}

import { useEffect, useState } from 'react'
import Layout from '../../components/shared/Layout'
import api from '../../utils/api'
import { Users, FileText, CheckCircle, AlertCircle, Clock, Loader } from 'lucide-react'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(r => setStats(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const cards = stats ? [
    { label: 'Total Users', value: stats.total_users, icon: Users, color: 'indigo', bg: 'bg-indigo-50' },
    { label: 'Total Meetings', value: stats.total_meetings, icon: FileText, color: 'purple', bg: 'bg-purple-50' },
    { label: 'Processed', value: stats.status_breakdown.done, icon: CheckCircle, color: 'green', bg: 'bg-green-50' },
    { label: 'Processing', value: stats.status_breakdown.processing, icon: Loader, color: 'blue', bg: 'bg-blue-50' },
    { label: 'Failed', value: stats.status_breakdown.failed, icon: AlertCircle, color: 'red', bg: 'bg-red-50' },
  ] : []

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Platform-wide overview</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="card flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center`}>
                <Icon size={22} className={`text-${color}-600`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
                <p className="text-sm text-gray-500">{label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 card bg-amber-50 border-amber-200">
        <p className="font-medium text-amber-800 text-sm">Admin Quick Links</p>
        <div className="flex gap-3 mt-3">
          <a href="/admin/users" className="btn-secondary text-sm">Manage Users</a>
          <a href="/admin/meetings" className="btn-secondary text-sm">View All Meetings</a>
        </div>
      </div>
    </Layout>
  )
}

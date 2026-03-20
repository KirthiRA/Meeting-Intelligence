import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Layout from '../../components/shared/Layout'
import StatusBadge from '../../components/shared/StatusBadge'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import {
  FileAudio, Clock, CheckSquare, Tag, TrendingUp, ArrowLeft,
  Copy, Download, RefreshCw, Trash2, ChevronDown, ChevronUp
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

export default function MeetingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('summary')
  const [showFullTranscript, setShowFullTranscript] = useState(false)

  const load = () => {
    api.get(`/meetings/${id}`)
      .then(r => setData(r.data))
      .catch(() => toast.error('Meeting not found'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [id])

  // Auto-refresh while processing
  useEffect(() => {
    if (data?.meeting?.status === 'processing' || data?.meeting?.status === 'pending') {
      const interval = setInterval(load, 5000)
      return () => clearInterval(interval)
    }
  }, [data?.meeting?.status])

  const copyTranscript = () => {
    navigator.clipboard.writeText(data?.transcript?.full_text || '')
    toast.success('Copied to clipboard')
  }

  const downloadTxt = () => {
    const content = [
      `Title: ${data.meeting.title}`,
      `Date: ${new Date(data.meeting.created_at).toLocaleString()}`,
      '',
      '--- SUMMARY ---',
      data.summary?.short_summary || '',
      '',
      '--- ACTION ITEMS ---',
      ...(JSON.parse(data.summary?.action_items || '[]').map(a => `• ${a}`)),
      '',
      '--- KEYWORDS ---',
      JSON.parse(data.summary?.keywords || '[]').join(', '),
      '',
      '--- FULL TRANSCRIPT ---',
      data.transcript?.full_text || '',
    ].join('\n')

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${data.meeting.title}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const deleteMeeting = async () => {
    if (!confirm('Delete this meeting? This cannot be undone.')) return
    await api.delete(`/meetings/${id}`)
    toast.success('Meeting deleted')
    navigate('/dashboard')
  }

  const parsedList = (jsonStr) => {
    try { return JSON.parse(jsonStr || '[]') } catch { return [] }
  }

  const sentimentColor = {
    positive: 'text-green-600 bg-green-50',
    negative: 'text-red-600 bg-red-50',
    neutral: 'text-gray-600 bg-gray-50',
  }

  if (loading) return (
    <Layout>
      <div className="flex justify-center py-24">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
      </div>
    </Layout>
  )

  if (!data) return <Layout><p className="text-gray-500">Meeting not found.</p></Layout>

  const { meeting, transcript, summary } = data
  const isProcessing = meeting.status === 'pending' || meeting.status === 'processing'

  return (
    <Layout>
      {/* Header */}
      <div className="mb-6">
        <button onClick={() => navigate('/dashboard')} className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-700 mb-4 transition-colors">
          <ArrowLeft size={15} />
          Back to Dashboard
        </button>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{meeting.title}</h1>
            <div className="flex items-center gap-3 mt-2">
              <StatusBadge status={meeting.status} />
              <span className="text-sm text-gray-400">
                {formatDistanceToNow(new Date(meeting.created_at), { addSuffix: true })}
              </span>
              {meeting.duration_seconds && (
                <span className="text-sm text-gray-400 flex items-center gap-1">
                  <Clock size={13} /> {Math.round(meeting.duration_seconds / 60)} min
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {!isProcessing && transcript && (
              <>
                <button onClick={copyTranscript} className="btn-secondary flex items-center gap-1.5">
                  <Copy size={14} /> Copy
                </button>
                <button onClick={downloadTxt} className="btn-secondary flex items-center gap-1.5">
                  <Download size={14} /> Download
                </button>
              </>
            )}
            <button onClick={deleteMeeting} className="btn-secondary flex items-center gap-1.5 text-red-500 hover:text-red-700">
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Processing state */}
      {isProcessing && (
        <div className="card text-center py-16 mb-6">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4" />
          <p className="font-medium text-gray-700">Processing your meeting...</p>
          <p className="text-sm text-gray-400 mt-1">This usually takes 1–5 minutes. Page refreshes automatically.</p>
        </div>
      )}

      {/* Failed state */}
      {meeting.status === 'failed' && (
        <div className="card bg-red-50 border-red-200 text-center py-8 mb-6">
          <p className="font-medium text-red-700">Processing failed</p>
          <p className="text-sm text-red-500 mt-1">Please try uploading the file again.</p>
        </div>
      )}

      {/* Content tabs */}
      {meeting.status === 'done' && (
        <>
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit mb-6">
            {['summary', 'transcript'].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all capitalize ${
                  tab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {tab === 'summary' && summary && (
            <div className="space-y-5">
              {/* Short summary */}
              <div className="card">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-semibold text-gray-900">Summary</h2>
                  {summary.sentiment && (
                    <span className={`badge text-xs font-medium capitalize ${sentimentColor[summary.sentiment]}`}>
                      {summary.sentiment}
                    </span>
                  )}
                </div>
                <p className="text-gray-600 leading-relaxed">{summary.short_summary}</p>
              </div>

              {/* Action items */}
              {parsedList(summary.action_items).length > 0 && (
                <div className="card">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckSquare size={17} className="text-indigo-600" />
                    <h2 className="font-semibold text-gray-900">Action Items</h2>
                  </div>
                  <ul className="space-y-2">
                    {parsedList(summary.action_items).map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                        <span className="w-5 h-5 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs flex-shrink-0 mt-0.5 font-medium">
                          {i + 1}
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Keywords */}
              {parsedList(summary.keywords).length > 0 && (
                <div className="card">
                  <div className="flex items-center gap-2 mb-3">
                    <Tag size={17} className="text-indigo-600" />
                    <h2 className="font-semibold text-gray-900">Keywords</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {parsedList(summary.keywords).map((kw, i) => (
                      <span key={i} className="badge bg-gray-100 text-gray-700">{kw}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'transcript' && transcript && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900">Full Transcript</h2>
                <button onClick={copyTranscript} className="btn-secondary flex items-center gap-1.5 text-xs">
                  <Copy size={13} /> Copy all
                </button>
              </div>
              <div className={`relative ${!showFullTranscript ? 'max-h-96 overflow-hidden' : ''}`}>
                <p className="text-gray-600 leading-relaxed text-sm whitespace-pre-wrap">
                  {transcript.full_text}
                </p>
                {!showFullTranscript && (
                  <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent" />
                )}
              </div>
              <button
                onClick={() => setShowFullTranscript(!showFullTranscript)}
                className="mt-3 flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
              >
                {showFullTranscript ? <><ChevronUp size={15} /> Show less</> : <><ChevronDown size={15} /> Show full transcript</>}
              </button>
            </div>
          )}
        </>
      )}
    </Layout>
  )
}

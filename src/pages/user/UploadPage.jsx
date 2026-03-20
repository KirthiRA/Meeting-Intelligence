import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Layout from '../../components/shared/Layout'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import { Upload, FileAudio, X, CheckCircle } from 'lucide-react'

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'ta', label: 'Tamil' },
  { code: 'hi', label: 'Hindi' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'es', label: 'Spanish' },
  { code: 'zh', label: 'Chinese' },
  { code: 'ja', label: 'Japanese' },
]

export default function UploadPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const fileRef = useRef()

  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')
  const [language, setLanguage] = useState('en')
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  const handleFile = (f) => {
    const allowed = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'video/mp4', 'audio/mp4', 'audio/webm']
    if (!allowed.includes(f.type)) {
      toast.error('Please upload an audio or video file (mp3, wav, mp4, ogg)')
      return
    }
    if (f.size > 500 * 1024 * 1024) {
      toast.error('File too large. Max 500MB.')
      return
    }
    setFile(f)
    if (!title) setTitle(f.name.replace(/\.[^/.]+$/, ''))
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file || !title.trim()) return

    const formData = new FormData()
    formData.append('file', file)
    formData.append('title', title)
    formData.append('language', language)
    formData.append('user_id', user.id)

    setUploading(true)
    try {
      const res = await api.post('/meetings/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      toast.success('Meeting uploaded! Processing started.')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const formatSize = (bytes) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  }

  return (
    <Layout>
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Upload Meeting</h1>
        <p className="text-gray-500 mb-8">Upload an audio or video recording to transcribe and summarize</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Drop zone */}
          <div
            className={`card border-2 border-dashed cursor-pointer transition-colors text-center py-12 ${
              dragOver ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300'
            }`}
            onClick={() => fileRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
          >
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              accept="audio/*,video/mp4"
              onChange={e => e.target.files[0] && handleFile(e.target.files[0])}
            />
            {file ? (
              <div className="flex items-center justify-center gap-3">
                <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                  <CheckCircle size={24} className="text-green-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-900">{file.name}</p>
                  <p className="text-sm text-gray-400">{formatSize(file.size)}</p>
                </div>
                <button
                  type="button"
                  onClick={e => { e.stopPropagation(); setFile(null) }}
                  className="ml-2 text-gray-400 hover:text-red-500"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <>
                <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Upload size={26} className="text-indigo-500" />
                </div>
                <p className="font-medium text-gray-700">Drop your file here or click to browse</p>
                <p className="text-sm text-gray-400 mt-1">MP3, WAV, MP4, OGG — up to 500MB</p>
              </>
            )}
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Title</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="input"
              placeholder="Q2 Planning Meeting"
              required
            />
          </div>

          {/* Language */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
            <select
              value={language}
              onChange={e => setLanguage(e.target.value)}
              className="input"
            >
              {LANGUAGES.map(l => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={!file || !title.trim() || uploading}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3"
          >
            {uploading ? (
              <>
                <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                Uploading...
              </>
            ) : (
              <>
                <Upload size={16} />
                Upload & Process
              </>
            )}
          </button>
        </form>

        {/* Info box */}
        <div className="mt-6 p-4 bg-blue-50 rounded-xl">
          <p className="text-sm text-blue-700 font-medium">What happens next?</p>
          <ul className="text-sm text-blue-600 mt-2 space-y-1 list-disc list-inside">
            <li>Your audio is transcribed using OpenAI Whisper</li>
            <li>AI generates a concise summary with key points</li>
            <li>Action items and keywords are extracted automatically</li>
            <li>Processing typically takes 1–5 minutes depending on file length</li>
          </ul>
        </div>
      </div>
    </Layout>
  )
}

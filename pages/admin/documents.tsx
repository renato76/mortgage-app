import { useState, useEffect } from 'react'
import DocumentUploadForm from '@/components/admin/DocumentUploadForm'

interface Document {
  id: string
  title: string
  source: string
  category: string
  url: string
  dateIngested: string
  chunkCount?: number
}

export default function AdminDocumentsPage() {
  const [token, setToken] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Load documents on auth
  useEffect(() => {
    if (isAuthenticated && token) {
      loadDocuments()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, token])

  async function handleTokenSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!token.trim()) return

    setIsAuthenticated(true)
  }

  async function loadDocuments() {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/documents', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Failed to load documents')
      }

      const data = await response.json()
      setDocuments(data.documents || [])
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load documents')
    } finally {
      setLoading(false)
    }
  }

  async function handleUploadSuccess() {
    setSuccess('Document uploaded successfully!')
    setTimeout(() => setSuccess(null), 3000)
    await loadDocuments()
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this document? This cannot be undone.')) return

    try {
      const response = await fetch(`/api/admin/documents?id=${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Failed to delete document')
      }

      setSuccess('Document deleted successfully!')
      setTimeout(() => setSuccess(null), 3000)
      await loadDocuments()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete document')
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-navy to-teal-dark p-6">
        <div className="max-w-md mx-auto pt-20">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h1 className="text-2xl font-bold text-navy mb-6">Admin Dashboard</h1>
            <form onSubmit={handleTokenSubmit}>
              <label className="block text-sm font-medium text-navy mb-2">
                Admin Token
              </label>
              <input
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Enter admin token"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
                required
              />
              <button
                type="submit"
                className="w-full mt-4 px-4 py-2 bg-teal text-white rounded-lg hover:bg-teal-dark transition-colors font-semibold"
              >
                Sign In
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy to-teal-dark p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Knowledge Base Management</h1>
          <div className="flex justify-between items-center">
            <div className="text-teal text-lg">
              <span className="font-semibold">{documents.length}</span> Documents ·{' '}
              <span className="font-semibold">
                {documents.reduce((sum, doc) => sum + (doc.chunkCount || 0), 0)}
              </span>{' '}
              Chunks
            </div>
            <button
              onClick={() => setIsAuthenticated(false)}
              className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors text-sm"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Success/Error messages */}
        {success && (
          <div className="mb-6 p-4 bg-green-500/20 border border-green-500 text-green-100 rounded-lg">
            {success}
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500 text-red-100 rounded-lg">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upload Form */}
          <div className="lg:col-span-1">
            <DocumentUploadForm
              token={token}
              onSuccess={handleUploadSuccess}
              onError={(err) => setError(err)}
            />
          </div>

          {/* Documents List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-navy to-teal p-4">
                <h2 className="text-white font-semibold">Uploaded Documents</h2>
              </div>

              {loading ? (
                <div className="p-8 text-center text-gray-500">Loading documents...</div>
              ) : documents.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  No documents yet. Upload one to get started.
                </div>
              ) : (
                <div className="divide-y">
                  {documents.map((doc) => (
                    <div key={doc.id} className="p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h3 className="font-semibold text-navy">{doc.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {doc.source} · {doc.category}
                          </p>
                          <p className="text-xs text-gray-500 mt-2">
                            {doc.chunkCount} chunks · Ingested{' '}
                            {new Date(doc.dateIngested).toLocaleDateString()}
                          </p>
                          {doc.url && (
                            <a
                              href={doc.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-teal hover:underline mt-1 inline-block"
                            >
                              View source
                            </a>
                          )}
                        </div>
                        <button
                          onClick={() => handleDelete(doc.id)}
                          className="px-3 py-1 text-sm bg-red-500/20 text-red-600 rounded hover:bg-red-500/30 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

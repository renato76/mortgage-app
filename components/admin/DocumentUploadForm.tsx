import { useState } from 'react'

interface DocumentUploadFormProps {
  token: string
  onSuccess: () => void
  onError: (error: string) => void
}

export default function DocumentUploadForm({
  token,
  onSuccess,
  onError,
}: DocumentUploadFormProps) {
  const [url, setUrl] = useState('')
  const [content, setContent] = useState('')
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('first-time-buyers')
  const [loading, setLoading] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const [useContent, setUseContent] = useState(false)

  const categories = [
    'first-time-buyers',
    'mortgage-application',
    'remortgaging',
    'retirement-mortgages',
    'affordability',
    'property-search',
    'legal-fees',
    'other',
  ]

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLocalError(null)

    if (!useContent && !url.trim()) {
      setLocalError('URL is required')
      return
    }

    if (useContent && !content.trim()) {
      setLocalError('Content is required')
      return
    }

    if (!category) {
      setLocalError('Category is required')
      return
    }

    try {
      setLoading(true)

      const response = await fetch('/api/admin/upload-document', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          url: !useContent ? url.trim() : undefined,
          content: useContent ? content.trim() : undefined,
          title: title.trim() || undefined,
          category,
          source: useContent ? 'Manual Paste' : 'Admin Upload',
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Upload failed')
      }

      setUrl('')
      setContent('')
      setTitle('')
      onSuccess()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload failed'
      setLocalError(message)
      onError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold text-navy mb-4">Add a Document</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {localError && (
          <div className="p-3 bg-red-500/10 border border-red-500 text-red-600 text-sm rounded">
            {localError}
          </div>
        )}

        {/* Toggle between URL and Content mode */}
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="mode"
              checked={!useContent}
              onChange={() => setUseContent(false)}
              disabled={loading}
            />
            <span className="text-sm font-medium text-gray-700">Fetch from URL</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="mode"
              checked={useContent}
              onChange={() => setUseContent(true)}
              disabled={loading}
            />
            <span className="text-sm font-medium text-gray-700">Paste Content</span>
          </label>
        </div>

        {!useContent ? (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              URL *
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/document"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal text-sm text-gray-900"
              required={!useContent}
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">
              Paste a URL to any webpage. We&apos;ll extract the content automatically.
            </p>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Content *
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste the document text here..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal text-sm text-gray-900 font-mono"
              rows={6}
              required={useContent}
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">
              Copy/paste the text content from any website.
            </p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Title (Optional)
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Leave blank to auto-detect from URL"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal text-sm text-gray-900"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category *
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal text-sm text-gray-900"
            disabled={loading}
            required
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat.replace(/-/g, ' ')}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-2 bg-teal text-white rounded-lg hover:bg-teal-dark transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Uploading...' : 'Upload Document'}
        </button>
      </form>

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-900">
        <p className="font-semibold mb-2">How it works:</p>
        <ul className="space-y-1 list-disc list-inside text-xs">
          <li>Fetch from URL: We&apos;ll download and extract text automatically</li>
          <li>Paste Content: Copy/paste text from any website</li>
          <li>Split into chunks and generate embeddings</li>
          <li>Automatically indexed for RAG search</li>
        </ul>
      </div>
    </div>
  )
}

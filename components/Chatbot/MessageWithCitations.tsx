import React from 'react'
import styles from '@/styles/assistant.module.css'

export interface Citation {
  id: string
  title: string
  url?: string
  source: string
  pageNumber?: number
}

interface MessageWithCitationsProps {
  content: string
  citations?: Citation[]
  ragUsed?: boolean
}

/**
 * Renders a message with clickable citation markers [1], [2], etc.
 * and displays a Sources section below if citations exist
 */
export const MessageWithCitations: React.FC<MessageWithCitationsProps> = ({
  content,
  citations = [],
  ragUsed = false,
}) => {
  if (citations.length === 0) {
    return <div>{content}</div>
  }

  // Check if content has citation markers
  const hasCitationMarkers = /\[\d+\]/.test(content)

  // Parse content to find citation markers [1], [2], etc. and make them clickable
  const renderMessageWithLinks = () => {
    // Split by citation markers and reconstruct with clickable links
    const parts: React.ReactNode[] = []
    const regex = /\[(\d+)\]/g
    let lastIndex = 0
    let match

    while ((match = regex.exec(content)) !== null) {
      const citationNum = match[1]
      const citationIndex = parseInt(citationNum) - 1
      const citation = citations[citationIndex]

      // Add text before citation
      if (match.index > lastIndex) {
        parts.push(content.substring(lastIndex, match.index))
      }

      // Add clickable citation link
      parts.push(
        <a
          key={`cite-link-${citationNum}`}
          href={`#cite-${citationNum}`}
          className="inline-block font-semibold text-teal underline underline-offset-2 hover:text-teal-dark transition-colors"
          aria-label={`Citation ${citationNum}: ${citation?.title || 'Source'}`}
        >
          [{citationNum}]
        </a>
      )

      lastIndex = match.index + match[0].length
    }

    // Add remaining text
    if (lastIndex < content.length) {
      parts.push(content.substring(lastIndex))
    }

    return parts
  }

  return (
    <div>
      {/* Message content with clickable citations */}
      <div className="mb-4">{hasCitationMarkers ? renderMessageWithLinks() : content}</div>

      {/* Sources section */}
      {citations.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-navy mb-3">Sources</h3>
          <ul className="space-y-2">
            {citations.map((citation, index) => (
              <li
                key={citation.id}
                id={`cite-${citation.id}`}
                className="text-sm text-gray-700"
              >
                <span className="font-semibold text-teal">[{citation.id}]</span>
                {' '}
                {citation.url ? (
                  <a
                    href={citation.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal underline underline-offset-2 hover:text-teal-dark transition-colors"
                    aria-label={`Open source: ${citation.title}`}
                  >
                    {citation.title}
                  </a>
                ) : (
                  <span>{citation.title}</span>
                )}
                <span className="text-gray-500">
                  {' '} — {citation.source}
                  {citation.pageNumber && `, page ${citation.pageNumber}`}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

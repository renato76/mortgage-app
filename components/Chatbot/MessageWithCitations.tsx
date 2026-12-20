import React from 'react'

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
}

/**
 * Renders a message with clickable citation markers [1], [2], etc.
 * and displays a Sources section below if citations exist
 */
export const MessageWithCitations: React.FC<MessageWithCitationsProps> = ({
  content,
  citations = [],
}) => {
  // Deduplicate citations by URL to avoid showing same source multiple times
  const uniqueCitations = citations.reduce((acc: Citation[], citation) => {
    const exists = acc.some((c) => c.url && c.url === citation.url)
    if (!exists) {
      return [...acc, citation]
    }
    return acc
  }, [])

  if (uniqueCitations.length === 0) {
    return <div>{content}</div>
  }

  // Create a mapping of original citation IDs to deduplicated IDs
  const citationMap = new Map<string, string>()
  citations.forEach((citation, index) => {
    const originalId = String(index + 1)
    const matchingUnique = uniqueCitations.find(
      (u) => u.url === citation.url && u.url
    )
    if (matchingUnique) {
      citationMap.set(originalId, matchingUnique.id)
    }
  })

  // Replace all original citation markers with deduplicated ones
  let updatedContent = content
  citationMap.forEach((newId, oldId) => {
    updatedContent = updatedContent.replace(new RegExp(`\\[${oldId}\\]`, 'g'), `[${newId}]`)
  })

  // Remove consecutive duplicate citation markers (e.g., [1][1] → [1])
  updatedContent = updatedContent.replace(/\[(\d+)\](?:\[\1\])+/g, '[$1]')

  // Check if content has citation markers
  const hasCitationMarkers = /\[\d+\]/.test(updatedContent)

  // Parse content to find citation markers [1], [2], etc. and make them clickable
  const renderMessageWithLinks = () => {
    // Split by citation markers and reconstruct with clickable links
    const parts: React.ReactNode[] = []
    const regex = /\[(\d+)\]/g
    let lastIndex = 0
    let match

    while ((match = regex.exec(updatedContent)) !== null) {
      const citationNum = match[1]
      const citationIndex = parseInt(citationNum) - 1
      const citation = uniqueCitations[citationIndex]

      // Add text before citation
      if (match.index > lastIndex) {
        parts.push(updatedContent.substring(lastIndex, match.index))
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
    if (lastIndex < updatedContent.length) {
      parts.push(updatedContent.substring(lastIndex))
    }

    return parts
  }

  return (
    <div>
      {/* Message content with clickable citations */}
      <div className="mb-4">{hasCitationMarkers ? renderMessageWithLinks() : updatedContent}</div>

      {/* Sources section */}
      {uniqueCitations.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-navy mb-3">Sources</h3>
          <ul className="space-y-2">
            {uniqueCitations.map((citation) => (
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

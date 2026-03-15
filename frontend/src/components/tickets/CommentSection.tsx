import { useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { Trash2, Lock } from 'lucide-react'
import { useComments, useAddComment, useDeleteComment } from '../../hooks/useComments'
import { useAuth } from '../../store/auth'
import Button from '../ui/Button'
import LoadingSpinner from '../ui/LoadingSpinner'
import clsx from 'clsx'

interface CommentSectionProps {
  ticketId: string
}

export default function CommentSection({ ticketId }: CommentSectionProps) {
  const { user } = useAuth()
  const isStaff =
    user?.role === 'ADMIN' || user?.role === 'AGENT' || user?.role === 'DEVELOPER'

  const { data: comments, isLoading } = useComments(ticketId)
  const addComment = useAddComment()
  const deleteComment = useDeleteComment()

  const [content, setContent] = useState('')
  const [internal, setInternal] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) {
      setError('Comment cannot be empty.')
      return
    }
    setError('')
    await addComment.mutateAsync({ ticketId, body: { content: content.trim(), internal } })
    setContent('')
    setInternal(false)
  }

  const handleDelete = async (commentId: string) => {
    if (!confirm('Delete this comment?')) return
    await deleteComment.mutateAsync({ ticketId, commentId })
  }

  if (isLoading) return <LoadingSpinner />

  return (
    <div className="space-y-4">
      <h2 className="text-base font-semibold text-gray-900">
        Comments ({comments?.length ?? 0})
      </h2>

      {/* Comment list */}
      <div className="space-y-3">
        {comments?.map((comment) => {
          const isOwn = comment.author.id === user?.userId
          const canDelete = isOwn || user?.role === 'ADMIN'

          return (
            <div
              key={comment.id}
              className={clsx(
                'rounded-lg border p-4',
                comment.internal
                  ? 'bg-yellow-50 border-yellow-200'
                  : 'bg-white border-gray-200'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center text-xs font-bold text-primary-700">
                    {comment.author.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-900">
                      {comment.author.name}
                    </span>
                    {comment.internal && (
                      <span className="ml-2 inline-flex items-center gap-1 text-xs text-yellow-700">
                        <Lock size={11} /> Internal note
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-gray-400">
                    {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                  </span>
                  {canDelete && (
                    <button
                      onClick={() => handleDelete(comment.id)}
                      disabled={deleteComment.isPending}
                      className="text-gray-400 hover:text-red-500 transition-colors p-1 rounded"
                      aria-label="Delete comment"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-2 text-sm text-gray-700 whitespace-pre-wrap">{comment.content}</p>
            </div>
          )
        })}

        {comments?.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-6">No comments yet.</p>
        )}
      </div>

      {/* Add comment form */}
      <form onSubmit={handleSubmit} className="space-y-3 border-t border-gray-200 pt-4">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          placeholder="Write a comment..."
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-y"
        />
        {error && <p className="text-xs text-red-600">{error}</p>}

        <div className="flex items-center justify-between">
          {isStaff && (
            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={internal}
                onChange={(e) => setInternal(e.target.checked)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              Internal note (staff only)
            </label>
          )}
          <div className={isStaff ? '' : 'ml-auto'}>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={addComment.isPending}
            >
              Post Comment
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}

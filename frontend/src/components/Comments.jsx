import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, errorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { formatDate } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Textarea } from './ui/textarea';
import { Underline } from 'lucide-react';

function CommentForm({ slug, parentId = null, onDone }) {
  const [body, setBody] = useState('');
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () =>
      api.post(`/stories/${slug}/comments`, {
        body,
        parent_id: parentId,
      }),
    onSuccess: () => {
      setBody('');
      queryClient.invalidateQueries({ queryKey: ['comments', slug] });
      onDone?.();
    },
    onError: e => toast.error(errorMessage(e)),
  });

  return (
    <div className="space-y-2">
      <Textarea
        value={body}
        onChange={e => setBody(e.target.value)}
        maxLength={2000}
        placeholder={parentId ? 'Write a reply...' : 'What are your thoughts?'}
      />
      <Button
        size="sm"
        disabled={!body.trim() || mutation.isPending}
        onClick={() => mutation.mutate()}
      >
        {parentId ? 'Reply' : 'Respond'}
      </Button>
    </div>
  );
}

function CommentItem({ comment, slug, storyAuthorId, depth = 0 }) {
  const me = useAuthStore(s => s.user);
  const [replying, setReplying] = useState(false);
  const queryClient = useQueryClient();

  const remove = useMutation({
    mutationFn: () => api.delete(`/comments/${comment.id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', slug] });
    },
    onError: e => toast.error(errorMessage(e)),
  });

  // The API enforces who may delete; this only decides whether to show the button.
  const canDelete =
    me && (me.id === comment.user?.id || me.id === storyAuthorId);

  return (
    <div className={depth > 0 && depth < 5 ? 'ml-6 border-1 pl-4' : ''}>
      <div className="space-y-1 py-3">
        <p className="text-sm">
          <Link
            className="font-medium hover:underline"
            to={`/u/${comment?.user?.username}`}
          >
            {comment.user?.name}
          </Link>
          <span className="text-muted-foreground">
            . {formatDate(comment?.created_at)}
          </span>
        </p>
        {/* Plain text rendering: React escapes it, so comments cannot inject HTML. */}
        <p className="whitespace-pre-wrap">{comment?.body}</p>
        <div className="flex gap-3 text-sm text-muted-foreground">
          {me && (
            <button
              className="hover:underline"
              onClick={() => setReplying(!replying)}
            >
              Reply
            </button>
          )}
          {canDelete && (
            <button className="hover:underline" onClick={() => remove.mutate()}>
              Delete
            </button>
          )}
        </div>
        {replying && (
          <CommentForm
            slug={slug}
            parentId={comment?.id}
            onDone={() => setReplying(false)}
          />
        )}
      </div>
      {comment.replies?.map(reply => (
        <CommentItem
          key={reply.id}
          comment={reply}
          slug={slug}
          storyAuthorId={storyAuthorId}
          depth={depth + 1}
        />
      ))}
    </div>
  );
}

export default function Comments({ slug, storyAuthorId }) {
  const token = useAuthStore(s => s.token);
  const { data: comments = [] } = useQuery({
    queryKey: ['comments', slug],
    queryFn: () => api.get(`/stories/${slug}/comments`).then(r => r.data.data),
  });

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">Responses</h2>
      {token ? (
        <CommentForm slug={slug} />
      ) : (
        <p className="text-sm text-muted-foreground">
          <Link className="underline" to="/login">
            Login In
          </Link>{' '}
          to join the conversation
        </p>
      )}
      {comments.map(c => (
        <CommentItem
          key={c.id}
          comment={c}
          slug={slug}
          storyAuthorId={storyAuthorId}
        />
      ))}
    </section>
  );
}

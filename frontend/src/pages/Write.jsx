import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, errorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Editor from '@/components/Editor';

const empty = {
  title: '',
  subtitle: '',
  content: '',
  access: 'free',
  tags: '',
  publish_at: '',
};

export default function Write() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [ready, setReady] = useState(!id);

  const { data: existing } = useQuery({
    queryKey: ['my-story', id],
    queryFn: () => api.get(`/my/stories/${id}`).then(r => r.data.data),
    enabled: !!id,
  });

  useEffect(() => {
    if (!existing) return;
    setForm({
      title: existing.title,
      subtitle: existing.subtitle ?? '',
      content: existing.content ?? '',
      access: existing.access,
      tags: existing.tags?.map(t => t.name).join(', ') ?? '',
      publish_at: '',
    });
    setReady(true);
  }, [existing]);

  const save = useMutation({
    mutationFn: ({ status }) => {
      const payload = {
        title: form.title,
        subtitle: form.subtitle || null,
        content: form.content,
        access: form.access,
        status,
        tags: form.tags
          .split(',')
          .map(t => t.trim())
          .filter(Boolean),
        publish_at:
          status === 'scheduled' && form.publish_at
            ? new Date(form.publish_at).toISOString()
            : null,
      };
      return id
        ? api.put(`/my/stories/${id}`, payload)
        : api.post('/my/stories', payload);
    },
    onSuccess: (res, { status }) => {
      const story = res.data.data;
      ['stories', 'my-stories', 'my-story', 'story'].forEach(key =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      );
      toast.success(
        {
          draft: 'Draft saved',
          scheduled: 'Story scheduled',
          published: 'Story published',
        }[status],
      );
      navigate(status === 'published' ? `/story/${story.slug}` : '/my-stories');
    },
    onError: e => {
      setErrors(e.response?.data?.errors ?? {});
      toast.error(errorMessage(e));
    },
  });

  const set = key => e => setForm({ ...form, [key]: e.target.value });

  if (!ready) return <p>Loading your story...</p>;

  return (
    <div className="space-y-4">
      <Input
        className="h-14 border-0 text-3xl font-bold shadow-none focus-visible:ring-0"
        placeholder="Title"
        value={form.title}
        onChange={set('title')}
      />
      {errors.title && (
        <p className="text-sm text-destructive">{errors.title[0]}</p>
      )}
      <Input
        placeholder="Subtitle (optional)"
        value={form.subtitle}
        onChange={set('subtitle')}
      />

      <Editor
        key={existing?.id ?? 'new'}
        content={form.content}
        onChange={html => setForm(f => ({ ...f, content: html }))}
      />
      {errors.content && (
        <p className="text-sm text-destructive">{errors.content[0]}</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="tags">Topics (comma separated, max 5)</Label>
          <Input
            id="tags"
            placeholder="laravel, react, startups"
            value={form.tags}
            onChange={set('tags')}
          />
          {errors.tags && (
            <p className="text-sm text-destructive">{errors.tags[0]}</p>
          )}
        </div>
        <div className="space-y-1">
          <Label htmlFor="access">Who can read the full story?</Label>
          <select
            id="access"
            value={form.access}
            onChange={set('access')}
            className="h-9 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="free">Everyone (Free)</option>
            <option value="member">Premium members only</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3 border-t pt-4">
        <Button
          variant="outline"
          disabled={save.isPending}
          onClick={() => save.mutate({ status: 'draft' })}
        >
          Save as draft
        </Button>
        <Button
          disabled={save.isPending}
          onClick={() => save.mutate({ status: 'published' })}
        >
          Publish now
        </Button>
        <div className="ml-auto flex items-end gap-2">
          <div className="space-y-1">
            <Label htmlFor="publish_at">Schedule for</Label>
            <Input
              id="publish_at"
              type="datetime-local"
              value={form.publish_at}
              onChange={set('publish_at')}
            />
          </div>
          <Button
            variant="secondary"
            disabled={save.isPending || !form.publish_at}
            onClick={() => save.mutate({ status: 'scheduled' })}
          >
            Schedule
          </Button>
        </div>
      </div>
      {errors.publish_at && (
        <p className="text-sm text-destructive">{errors.publish_at[0]}</p>
      )}
      <p className="text-xs text-muted-foreground">
        Saving an already published story as a draft will unpublish it.
      </p>
    </div>
  );
}

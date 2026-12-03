import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, errorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/ui/button';

export default function BookmarkButton({ story }) {
  const token = useAuthStore(s => s.token);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(!!story.is_bookmarked);

  useEffect(() => {
    (setSaved(!!story.is_bookmarked), [story.is_bookmarked]);
  });

  const mutation = useMutation({
    mutationFn: () =>
      api.post(`/stories/${story.slug}/bookmark`).then(r => r.data.data),
    onSuccess: d => {
      setSaved(d.bookmarked);
      toast.success(
        d.bookmarked
          ? 'Saved to your reading list'
          : 'Removed from your reading list',
      );
      queryClient.invalidateQueries({ queryKey: ['reading-list'] });
    },
    onError: e => toast.error(errorMessage(e)),
  });

  return (
    <Button
      variant="outline"
      disabled={mutation.isPending}
      onClick={() => (token ? mutation.mutate() : navigate('/login'))}
    >
      {saved ? '🔖 Saved' : '🔖 Save'}
    </Button>
  );
}

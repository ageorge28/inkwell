import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, errorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/ui/button';

export default function ClapButton({ story }) {
  const token = useAuthStore(s => s.token);
  const navigate = useNavigate();
  const [claps, setClaps] = useState({
    mine: story.my_claps ?? 0,
    total: story.claps_count,
  });

  useEffect(() => {
    setClaps({
      mine: story.my_claps ?? 0,
      total: story.claps_count,
    });
  }, [story.my_claps, story.claps_count]);

  const mutation = useMutation({
    mutationFn: () =>
      api.post(`/stories/${story.slug}/clap`, { count: 1 }).then(r => r.data),
    onSuccess: d => setClaps({ mine: d.my_claps, total: d.claps_count }),
    onError: e => toast.errorMessage(errorMessage(e)),
  });

  const onClick = () => {
    if (!token) return navigate('/login');
    if (claps.mine >= 50)
      return toast.info('You have reached the 50 clap limit for this story');
    mutation.mutate();
  };

  return (
    <Button
      variant={claps.mine > 0 ? 'default' : 'outline'}
      onClick={onClick}
      disabled={mutation.isPending}
    >
      {claps.total}
      {claps.mine > 0 && (
        <span className="ml-1 text-xs opacity-80">(you: {claps.mine})</span>
      )}
    </Button>
  );
}

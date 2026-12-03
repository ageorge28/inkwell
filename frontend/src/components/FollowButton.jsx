import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, errorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components//ui/button';

export default function FollowButton({ username }) {
  const { token, user: me } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ['profile', username, me?.id ?? 'guest'],
    queryFn: () => api.get(`/users/${username}`).then(r => r.data.data),
  });

  const toggle = useMutation({
    mutationFn: () => api.post(`/users/${username}/follow`).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', username] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
    onError: e => toast.error(errorMessage(e)),
  });

  // never offer follow on yourself
  if (!profile || me?.id === profile.id) return null;

  return (
    <Button
      size="sm"
      variant={profile.is_following ? 'outline' : 'default'}
      disabled={toggle.isPending}
      onClick={() => (token ? toggle.mutate() : navigate('/login'))}
    >
      {profile.is_following ? 'Following' : 'Follow'}
    </Button>
  );
}

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import FollowButton from '@/components/FollowButton';
import StoryList from '@/components/StoryList';

export default function Profile() {
  const { username } = useParams();
  const me = useAuthStore(s => s.user);

  const {
    data: profile,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['profile', username, me?.id ?? 'guest'],
    queryFn: () => api.get(`/users/${username}`).then(r => r.data.data),
  });

  if (isLoading) return <Skeleton className="h-32 w-full" />;
  if (isError) return <p>Writer not found.</p>;

  return (
    <div className="space-y-6">
      <header className="flex items-start gap-4 border-b pb-6">
        <Avatar className="h-16 w-16">
          <AvatarFallback>{profile?.name[0]}</AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-1">
          <h1 className="text-2xl font-bold">{profile.name}</h1>
          <p className="text-sm text-muted-foreground">
            @{profile.username} . {profile.followers_count} followers .{' '}
            {profile.stories_count} stories
          </p>
          {profile.bio && <p>{profile.bio}</p>}
        </div>
        <FollowButton username={username} />
      </header>
      <StoryList
        queryKey={['profile-stories', username]}
        url={`/users/${username}/stories`}
        emptyText="No published stories yet."
      />
    </div>
  );
}

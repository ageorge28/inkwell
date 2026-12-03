import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { formatDate } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import PaywallBanner from '@/components/PaywallBanner';
import ClapButton from '@/components/ClapButton';
import BookmarkButton from '@/components/BookmarkButton';
import FollowButton from '@/components/FollowButton';
import Comments from '@/components/Comments';

export default function StoryPage() {
  const { slug } = useParams();
  const userId = useAuthStore(s => s.user?.id);

  const {
    data: story,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['story', slug, userId ?? 'guest'],
    queryFn: () => api.get(`/stories/${slug}`).then(r => r.data.data),
  });

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (isError)
    return <p className="py-20 text-center">This story could not be found.</p>;

  return (
    <article className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-3">
        <h1 className="text-4xl font-bold leading-tight">{story.title}</h1>
        {story.subtitle && (
          <p className="text-xl text-muted-foreground">{story.subtitle}</p>
        )}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            <Link
              className="font-medium text-foreground hover:underline"
              to={`/u/${story.author?.username}`}
            >
              {story.author?.name}
            </Link>{' '}
            . {story.read_time_label} . {formatDate(story.published_at)}
            {story.access === 'member' && (
              <Badge className="ml-2" variant="secondary">
                * Member-only
              </Badge>
            )}
          </p>
          <FollowButton username={story.author?.username} />
        </div>
      </header>

      {story.cover_image && (
        <img src={story.cover_image} alt="" className="w-full rounded-lg" />
      )}

      {/* The server already sanitized this HTML (HTMLPurifier), so it is safe to render. */}
      <div className="relative">
        <div
          className="prose prose-neutral max-w-none"
          dangerouslySetInnerHTML={{ __html: story.content }}
        />
        {story.is_locked && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent" />
        )}
      </div>

      {story.is_locked && <PaywallBanner />}

      <div className="flex items-center gap-3 border-y py-3">
        <ClapButton story={story} />
        <BookmarkButton story={story} />
      </div>

      <Comments slug={story.slug} storyAuthorId={story.author?.id} />
    </article>
  );
}

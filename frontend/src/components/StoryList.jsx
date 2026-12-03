import { useInfiniteQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import StoryCard from './StoryCard';

export default function StoryList({
  queryKey,
  url,
  params = {},
  emptyText = 'Nothing here yet.',
  editable = false,
}) {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
  } = useInfiniteQuery({
    queryKey: [...queryKey, params],
    queryFn: ({ pageParam }) =>
      api
        .get(url, { params: { ...params, page: pageParam } })
        .then(r => r.data),
    initialPageParam: 1,
    getNextPageParam: last =>
      last.meta.current_page < last.meta.last_page
        ? last.meta.current_page + 1
        : undefined,
  });

  if (isLoading) {
    return;
    <div className="space-y-6">
      {[1, 2, 3].map(i => (
        <Skeleton key={i} className="h-24 w-full" />
      ))}
    </div>;
  }
  if (isError)
    return (
      <p className="text-destructive">
        We could not load stories. Please refresh.
      </p>
    );

  const stories = data.pages.flatMap(page => page.data);
  if (stories.length === 0)
    return (
      <p className="py-10 text-center text-muted-foreground">{emptyText}</p>
    );

  return (
    <div>
      {stories.map(story => (
        <StoryCard key={story.id} story={story} editable={editable} />
      ))}
      {hasNextPage && (
        <Button
          className="mt-6"
          variant="outline"
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
        >
          {isFetchingNextPage ? 'Loading...' : 'Load more'}
        </Button>
      )}
    </div>
  );
}

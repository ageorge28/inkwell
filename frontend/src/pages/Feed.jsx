// Stories from authors you follow
import StoryList from '@/components/StoryList';

export default function Feed() {
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Your feed</h1>
      <StoryList
        queryKey={['feed']}
        url="/feed"
        emptyText="Follow some writers to fill your feed"
      />
    </div>
  );
}

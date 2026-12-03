// Bookmarked list
import StoryList from '@/components/StoryList';
export default function ReadingList() {
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Reading List</h1>
      <StoryList
        queryKey={['reading-list']}
        url="/reading-list"
        emptyText="Bookmark stories to read them later"
      />
    </div>
  );
}

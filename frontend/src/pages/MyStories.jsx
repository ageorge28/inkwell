// My own stories that are drafts, scheduled and published
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import StoryList from '@/components/StoryList';

export default function MyStories() {
  const [status, setStatus] = useState(undefined);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Stories</h1>
        <Button asChild>
          <Link to="/write">New Story</Link>
        </Button>
      </div>
      <div className="flex gap-2">
        {[undefined, 'draft', 'scheduled', 'published'].map(s => (
          <Button
            key={s ?? 'all'}
            size="sm"
            variant={status === s ? 'default' : 'outline'}
            onClick={() => setStatus(s)}
          >
            {s ?? 'all'}
          </Button>
        ))}
      </div>
      <StoryList
        queryKey={['my-stories']}
        url="/my/stories"
        params={{ status }}
        editable
        emptyText="No stories yet."
      />
    </div>
  );
}

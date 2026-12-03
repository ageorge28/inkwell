import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';

export default function StoryCard({ story, editable = false }) {
  return (
    <article className="space-y-2 border-b py-6">
      {story.author && (
        <p className="text-sm text-muted-foreground">
          <Link
            className="font-medium text-foreground hover:underline"
            to={`/u/${story.author.username}`}
          >
            {story.author.name}
          </Link>{' '}
          . {formatDate(story.published_at)}
        </p>
      )}

      <Link to={`/story/${story.slug}`} className="block space-y-1">
        <h2 className="text-xl font-bold leading-snug hover:underline">
          {story.title}
        </h2>
        <p className="text-muted-foreground">{story.excerpt}</p>
      </Link>

      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>{story.read_time_label}</span>
        {story.access === 'member' && (
          <Badge variant="secondary">* Member-only</Badge>
        )}
        {editable && <Badge variant="outline">{story.status}</Badge>}
        {story.tags?.map(t => (
          <Badge key={t.slug} variant="outline">
            {t.name}
          </Badge>
        ))}
        {editable && (
          <Button asChild size="sm" variant="link">
            <Link to={`/write/${story.id}`}>Edit</Link>
          </Button>
        )}
      </div>
    </article>
  );
}

import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import StoryList from '@/components/StoryList';

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tag = searchParams.get('tag') ?? undefined;

  const { data: tags = [] } = useQuery({
    queryKey: ['tags'],
    queryFn: () => api.get('/tags').then(r => r.data),
  });

  return (
    <div className="space-y-6">
      <section className="space-y-2 py-6">
        <h1 className="text-4xl font-bold tracking-tight">
          Stories worth reading.
        </h1>
        <p className="text-muted-foreground">
          Read, write and support the writers you love.
        </p>
      </section>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={tag ? 'outline' : 'default'}
          onClick={() => setSearchParams({})}
        >
          For you
        </Button>
        {tags.map(t => (
          <Button
            key={t.slug}
            size="sm"
            variant={tag === t.slug ? 'default' : 'outline'}
            onClick={() => setSearchParams({ tag: t.slug })}
          >
            {t.name}
          </Button>
        ))}
      </div>

      <StoryList queryKey={['stories']} url="/stories" params={{ tag }} />
    </div>
  );
}

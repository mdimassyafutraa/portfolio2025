import Site from '@/components/Site';
import { getContent } from '@/lib/content';

// Static page, rebuilt at most once a minute and right after every dashboard save.
export const revalidate = 60;

export default async function Home() {
  return <Site content={await getContent()} />;
}

import Link from 'next/link';
import { Container } from '@/components/Container';

export default function NotFound() {
  return (
    <Container size="md">
      <div className="py-24 text-center">
        <h1 className="text-accent text-7xl font-bold sm:text-9xl">404</h1>
        <p className="text-muted mt-4">this page does not exist.</p>
        <Link
          href="/"
          className="border-border hover:border-accent hover:text-accent mt-8 inline-block rounded border px-3 py-1 text-sm transition-colors"
        >
          go home
        </Link>
      </div>
    </Container>
  );
}

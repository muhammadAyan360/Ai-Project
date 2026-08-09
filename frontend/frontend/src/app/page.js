import { redirect } from 'next/navigation';

// The middleware handles authenticated vs unauthenticated state,
// so this page simply redirects to dashboard as the default destination.
export default function Home() {
  redirect('/dashboard');
}

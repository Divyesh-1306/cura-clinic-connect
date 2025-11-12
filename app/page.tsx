import { redirect } from 'next/navigation';

// Make About the main page: immediately redirect "/" to "/about"
export default function Home() {
  redirect('/about');
}

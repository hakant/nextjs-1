'use client';

import { useRouter } from 'next/navigation';

export default function BackButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.push('/')}
      className="mb-6 flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:underline"
    >
      <span>←</span>
      <span>Back to all posts</span>
    </button>
  );
}

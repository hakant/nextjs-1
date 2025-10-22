import BackButton from './BackButton';
import CommentsSection from './CommentsSection';

interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

interface Comment {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
}

async function getPost(id: string): Promise<Post> {
  const res = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`, {
    cache: 'no-store' // or use next: { revalidate: 60 } for ISR
  });
  if (!res.ok) {
    throw new Error('Failed to fetch post');
  }
  return res.json();
}

async function getComments(id: string): Promise<Comment[]> {
  const res = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}/comments`, {
    cache: 'no-store' // or use next: { revalidate: 60 } for ISR
  });
  if (!res.ok) {
    throw new Error('Failed to fetch comments');
  }
  return res.json();
}

export default async function PostDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPost(id);
  const comments = await getComments(id);

  return (
    <div className="font-sans min-h-screen p-8 pb-20 sm:p-20">
      <main className="max-w-4xl mx-auto">
        {/* Back Button */}
        <BackButton />

        {/* Post Details */}
        <article className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 mb-8">
          <div className="flex items-start justify-between mb-4">
            <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-sm font-medium px-3 py-1 rounded">
              Post #{post.id}
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              User ID: {post.userId}
            </span>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6 capitalize">
            {post.title}
          </h1>

          <div className="prose dark:prose-invert max-w-none">
            <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">
              {post.body}
            </p>
          </div>
        </article>

        {/* Comments Section */}
        <CommentsSection postId={Number(id)} initialComments={comments} />
      </main>
    </div>
  );
}
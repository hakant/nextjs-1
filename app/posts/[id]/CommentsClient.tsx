"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

interface Comment {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
  // When the comment was added on the client (ms since epoch)
  createdAt?: number;
}

interface CommentsClientProps {
  postId: number;
  initialComments: Comment[];
}

function storageKey(postId: number): string {
  return `post:${postId}:comments`;
}

export default function CommentsClient({ postId, initialComments }: CommentsClientProps) {
  const [userComments, setUserComments] = useState<Comment[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Load previously saved comments for this post from localStorage
  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem(storageKey(postId)) : null;
      if (raw) {
        const parsed = JSON.parse(raw) as Comment[];
        if (Array.isArray(parsed)) {
          // Backfill missing createdAt for older stored comments (use id if it was Date.now)
          const normalized = parsed.map((c) => ({
            ...c,
            createdAt: typeof c.createdAt === "number" ? c.createdAt : (typeof c.id === "number" ? Number(c.id) : Date.now()),
          }));
          setUserComments(normalized);
        }
      }
    } catch {
      // ignore parsing errors
    }
  }, [postId]);

  const allComments = useMemo(() => {
    // Assign a very old timestamp to fetched comments so user-added ones sort on top
    const fetchedWithDates: Comment[] = initialComments.map((c) => ({ ...c, createdAt: typeof c.createdAt === "number" ? c.createdAt : 0 }));
    const merged = [...userComments, ...fetchedWithDates];
    return merged.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  }, [userComments, initialComments]);

  function validate(): string | null {
    if (!name.trim() || !email.trim() || !body.trim()) return "Please fill in all fields.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email address.";
    return null;
    }

  function persist(comments: Comment[]) {
    try {
      window.localStorage.setItem(storageKey(postId), JSON.stringify(comments));
    } catch {
      // ignore storage errors
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    const newComment: Comment = {
      postId,
      id: Date.now(),
      name: name.trim(),
      email: email.trim(),
      body: body.trim(),
      createdAt: Date.now(),
    };

    const next = [newComment, ...userComments];
    setUserComments(next);
    persist(next);
    setSuccess("Your comment was added.");
    setName("");
    setEmail("");
    setBody("");
  }

  return (
    <section className="mt-8">
      {/* Add Comment Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Add a comment</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Jane Doe"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="jane@example.com"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Comment</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
              placeholder="Write your comment..."
              required
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {success && <p className="text-sm text-green-600">{success}</p>}
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Add Comment
            </button>
          </div>
        </form>
      </div>

      {/* Comments Section */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
          Comments ({allComments.length})
        </h2>

        {allComments.length > 0 ? (
          <div className="space-y-4">
            {allComments.map((comment) => (
              <div key={comment.id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">{comment.name}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{comment.email}</p>
                  </div>
                </div>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{comment.body}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600 dark:text-gray-400">No comments yet.</p>
        )}
      </div>
    </section>
  );
}

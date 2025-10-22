"use client";

import { useEffect, useState } from "react";
import CommentsClient from "./CommentsClient";

interface Comment {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
  // When the comment was added on the client (ms since epoch)
  createdAt?: number;
}

interface CommentsSectionProps {
  postId: number;
  initialComments: Comment[];
}

function storageKey(postId: number): string {
  return `post:${postId}:comments`;
}

export default function CommentsSection({ postId, initialComments }: CommentsSectionProps) {
  const [userComments, setUserComments] = useState<Comment[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load previously saved comments for this post from localStorage
  useEffect(() => {
    const loadUserComments = () => {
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
      } finally {
        setIsLoaded(true);
      }
    };

    // Load user comments immediately
    loadUserComments();

    // Listen for storage changes to update comments when new ones are added
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === storageKey(postId)) {
        loadUserComments();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [postId]);

  // Merge and sort all comments
  const allComments = (() => {
    // Assign a very old timestamp to fetched comments so user-added ones sort on top
    const fetchedWithDates: Comment[] = initialComments.map((c) => ({ ...c, createdAt: typeof c.createdAt === "number" ? c.createdAt : 0 }));
    const merged = [...userComments, ...fetchedWithDates];
    return merged.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  })();

  return (
    <section className="mt-8">
      {/* Add Comment Section */}
      <CommentsClient postId={postId} initialCommentsCount={initialComments.length} isLoaded={isLoaded} />

      {/* Unified Comments List */}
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

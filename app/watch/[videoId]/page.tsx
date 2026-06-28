"use client";

import { use } from "react";
import Link from "next/link";

export default function WatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ videoId: string }>;
  searchParams: Promise<{ title?: string; channel?: string }>;
}) {
  const { videoId } = use(params);
  const { title, channel } = use(searchParams);

  return (
    <main className="max-w-5xl mx-auto w-full px-4 py-6">
      <Link
        href="/"
        className="inline-block text-sm text-gray-500 hover:text-red-600 mb-4 transition-colors"
      >
        ← Back to home
      </Link>

      <div className="aspect-video w-full rounded-xl overflow-hidden bg-black shadow-lg">
        <iframe
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>

      <div className="mt-4">
        {title && (
          <h1 className="text-xl font-semibold leading-snug">
            {decodeURIComponent(title)}
          </h1>
        )}
        {channel && (
          <p className="text-gray-500 mt-1 text-sm">{decodeURIComponent(channel)}</p>
        )}
      </div>
    </main>
  );
}

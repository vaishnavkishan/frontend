"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";

interface VideoScore {
  educational: number;
  clickbait: number;
  positivity: number;
  technicalDepth: number;
  beginnerFriendly: number;
  trustScore: number;
  politics: number;
  fear: number;
  reasoning?: {
    educational: string;
    clickbait: string;
    trust: string;
  };
  classification?: {
    type: string;
    audience: string;
    primaryTopic: string;
    tone: string;
  };
}

interface Video {
  id: string;
  title: string;
  channelTitle: string;
  publishedAt: string;
  thumbnailUrl: string;
  viewCount: string;
  score?: VideoScore;
}

interface ApiResponse {
  videos: Video[];
  nextPageToken?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

function fmtViews(n: string) {
  const v = parseInt(n, 10);
  if (v >= 1e9) return `${(v / 1e9).toFixed(1)}B views`;
  if (v >= 1e6) return `${(v / 1e6).toFixed(1)}M views`;
  if (v >= 1e3) return `${(v / 1e3).toFixed(0)}K views`;
  return `${n} views`;
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function PositivityBadge({ score }: { score: VideoScore }) {
  const v = score.positivity;
  const bg = v >= 70 ? "bg-green-500" : "bg-yellow-500";
  const tooltip = [
    `Positivity: ${score.positivity}`,
    `Trust: ${score.trustScore}`,
    `Clickbait: ${score.clickbait}`,
    `Fear: ${score.fear}`,
    `Politics: ${score.politics}`,
  ].join(" · ");
  return (
    <span
      className={`absolute bottom-2 right-2 ${bg} text-white text-xs font-semibold px-1.5 py-0.5 rounded`}
      title={tooltip}
    >
      {v}
    </span>
  );
}

async function fetchVideos(token?: string): Promise<ApiResponse> {
  const res = await fetch(
    `${API_URL}/api/videos${token ? `?pageToken=${token}` : ""}`
  );
  if (!res.ok) throw new Error("Failed to fetch videos");
  return res.json();
}

export default function HomePage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [nextToken, setNextToken] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [moreLoading, setMoreLoading] = useState(false);
  const [error, setError] = useState(false);

  const loadInitial = useCallback(() => {
    setLoading(true);
    setError(false);
    fetchVideos()
      .then((d) => {
        setVideos(d.videos);
        setNextToken(d.nextPageToken);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  async function loadMore() {
    setMoreLoading(true);
    try {
      const d = await fetchVideos(nextToken);
      setVideos((prev) => [...prev, ...d.videos]);
      setNextToken(d.nextPageToken);
    } finally {
      setMoreLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 h-64 gap-3">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-red-600 border-t-transparent" />
        <p className="text-sm text-gray-400">Analyzing content…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 gap-4">
        <p className="text-gray-600">
          Could not load videos. Please check your connection and try again.
        </p>
        <button
          onClick={loadInitial}
          className="px-5 py-2 bg-red-600 text-white rounded-full font-medium hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <main className="max-w-screen-2xl mx-auto w-full px-4 py-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {videos.map((v) => (
          <Link
            key={v.id}
            href={`/watch/${v.id}?title=${encodeURIComponent(v.title)}&channel=${encodeURIComponent(v.channelTitle)}`}
            className="group flex flex-col rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="relative aspect-video bg-gray-100">
              <Image
                src={v.thumbnailUrl}
                alt={v.title}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />
              {v.score && <PositivityBadge score={v.score} />}
            </div>
            <div className="p-3 flex flex-col gap-1">
              <h3 className="font-medium text-sm leading-snug line-clamp-2 group-hover:text-red-600 transition-colors">
                {v.title}
              </h3>
              <p className="text-xs text-gray-500">{v.channelTitle}</p>
              {v.score?.classification && (
                <p className="text-xs text-blue-400">
                  {v.score.classification.type} · {v.score.classification.audience}
                </p>
              )}
              <p className="text-xs text-gray-400">
                {fmtViews(v.viewCount)} · {fmtDate(v.publishedAt)}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {nextToken && (
        <div className="flex justify-center mt-10">
          <button
            onClick={loadMore}
            disabled={moreLoading}
            className="px-8 py-2.5 bg-red-600 text-white rounded-full font-medium disabled:opacity-50 hover:bg-red-700 transition-colors"
          >
            {moreLoading ? "Loading…" : "Load More"}
          </button>
        </div>
      )}
    </main>
  );
}

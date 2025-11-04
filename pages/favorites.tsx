import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FiBookmark, FiArrowLeft, FiStar, FiX } from 'react-icons/fi';
import SearchBar from '../components/SearchBar';

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<string[]>([]);
  const router = useRouter();

  useEffect(() => {
    const favs = localStorage.getItem('favoriteWords');
    if (favs) {
      try {
        setFavorites(JSON.parse(favs));
      } catch (e) {
        setFavorites([]);
      }
    }
  }, []);

  const removeFavorite = (word: string) => {
    const newFavorites = favorites.filter((w) => w !== word.toLowerCase());
    setFavorites(newFavorites);
    localStorage.setItem('favoriteWords', JSON.stringify(newFavorites));
  };

  const clearAllFavorites = () => {
    setFavorites([]);
    localStorage.removeItem('favoriteWords');
  };

  return (
    <>
      <Head>
        <title>Favorites - LinguaGraph</title>
        <meta name="description" content="Your favorite words" />
      </Head>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
          >
            <FiArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="mb-8">
          <SearchBar />
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <FiBookmark className="w-8 h-8 text-primary-600 dark:text-primary-400" />
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                Favorite Words
              </h1>
              <span className="text-lg text-gray-500 dark:text-gray-400">
                ({favorites.length})
              </span>
            </div>
            {favorites.length > 0 && (
              <button
                onClick={clearAllFavorites}
                className="px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                Clear All
              </button>
            )}
          </div>

          {favorites.length === 0 ? (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-12 text-center border border-gray-200 dark:border-gray-700">
              <FiStar className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                No Favorites Yet
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                Start exploring words and add them to your favorites!
              </p>
              <Link
                href="/"
                className="inline-block px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors"
              >
                Start Searching
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {favorites.map((word) => (
                <div
                  key={word}
                  className="group relative bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-lg transition-all"
                >
                  <button
                    onClick={() => removeFavorite(word)}
                    className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Remove from favorites"
                  >
                    <FiX className="w-5 h-5" />
                  </button>
                  <div className="flex items-center space-x-3 mb-3">
                    <FiStar className="w-5 h-5 text-yellow-500 fill-current" />
                    <h3
                      onClick={() => router.push(`/word/${encodeURIComponent(word)}`)}
                      className="text-xl font-semibold text-gray-900 dark:text-gray-100 hover:text-primary-600 dark:hover:text-primary-400 cursor-pointer transition-colors capitalize"
                    >
                      {word}
                    </h3>
                  </div>
                  <button
                    onClick={() => router.push(`/word/${encodeURIComponent(word)}`)}
                    className="w-full mt-4 px-4 py-2 text-sm bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
                  >
                    View Definition
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}


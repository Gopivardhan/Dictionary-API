import React from 'react';
import Head from 'next/head';
import SearchBar from '../components/SearchBar';
import WordOfTheDay from '../components/WordOfTheDay';

export default function Home() {
  return (
    <>
      <Head>
        <title>LinguaGraph - The Interactive Dictionary</title>
        <meta name="description" content="Explore language through an interactive dictionary with word web visualization" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Welcome to{' '}
            <span className="bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
              LinguaGraph
            </span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Discover the beauty of language through interactive word exploration
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-8 animate-slide-up">
          <SearchBar autoFocus={true} />
          
          <WordOfTheDay />
        </div>
      </div>
    </>
  );
}


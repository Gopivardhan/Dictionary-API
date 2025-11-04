import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FiStar } from 'react-icons/fi';

// Pre-defined list of interesting words for Word of the Day
const WORD_LIST = [
  'serendipity',
  'ephemeral',
  'eloquent',
  'mellifluous',
  'petrichor',
  'resilient',
  'ubiquitous',
  'luminous',
  'effervescent',
  'solitude',
];

interface WordOfTheDayProps {
  word?: string;
}

const WordOfTheDay: React.FC<WordOfTheDayProps> = ({ word }) => {
  const [wordOfTheDay, setWordOfTheDay] = useState<string>('');

  useEffect(() => {
    if (word) {
      setWordOfTheDay(word);
    } else {
      // Get word based on the day of the year to ensure consistency
      const today = new Date();
      const startOfYear = new Date(today.getFullYear(), 0, 0);
      const diff = today.getTime() - startOfYear.getTime();
      const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
      const wordIndex = dayOfYear % WORD_LIST.length;
      setWordOfTheDay(WORD_LIST[wordIndex]);
    }
  }, [word]);

  if (!wordOfTheDay) return null;

  return (
    <div className="bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 rounded-2xl p-6 shadow-lg border border-primary-200 dark:border-primary-800">
      <div className="flex items-center space-x-3 mb-3">
        <FiStar className="w-6 h-6 text-primary-600 dark:text-primary-400 fill-current" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          Word of the Day
        </h2>
      </div>
      <Link
        href={`/word/${wordOfTheDay}`}
        className="block group"
      >
        <p className="text-3xl font-bold text-primary-700 dark:text-primary-400 mb-2 group-hover:text-primary-800 dark:group-hover:text-primary-300 transition-colors">
          {wordOfTheDay}
        </p>
        <p className="text-gray-600 dark:text-gray-400 text-sm">
          Click to explore this word →
        </p>
      </Link>
    </div>
  );
};

export default WordOfTheDay;


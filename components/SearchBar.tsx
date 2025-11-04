import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { FiSearch, FiClock, FiX } from 'react-icons/fi';

interface SearchBarProps {
  autoFocus?: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({ autoFocus = false }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    const history = localStorage.getItem('searchHistory');
    if (history) {
      try {
        setSearchHistory(JSON.parse(history));
      } catch (e) {
        setSearchHistory([]);
      }
    }
  }, []);

  const updateSearchHistory = (word: string) => {
    const trimmedWord = word.trim().toLowerCase();
    if (!trimmedWord) return;

    const history = localStorage.getItem('searchHistory');
    let historyArray: string[] = [];
    
    if (history) {
      try {
        historyArray = JSON.parse(history);
      } catch (e) {
        historyArray = [];
      }
    }

    // Remove the word if it already exists
    historyArray = historyArray.filter((w) => w !== trimmedWord);
    // Add to the beginning
    historyArray.unshift(trimmedWord);
    // Keep only the last 5
    historyArray = historyArray.slice(0, 5);

    localStorage.setItem('searchHistory', JSON.stringify(historyArray));
    setSearchHistory(historyArray);
  };

  const handleSearch = (term?: string) => {
    const word = term || searchTerm.trim().toLowerCase();
    if (!word) return;

    updateSearchHistory(word);
    router.push(`/word/${encodeURIComponent(word)}`);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const removeFromHistory = (word: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const history = localStorage.getItem('searchHistory');
    if (history) {
      try {
        let historyArray = JSON.parse(history);
        historyArray = historyArray.filter((w: string) => w !== word);
        localStorage.setItem('searchHistory', JSON.stringify(historyArray));
        setSearchHistory(historyArray);
      } catch (e) {
        // Ignore errors
      }
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Search for a word..."
          className="w-full px-6 py-4 pl-14 pr-14 text-lg rounded-2xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-primary-500 dark:focus:border-primary-400 transition-colors shadow-lg"
        />
        <FiSearch className="absolute left-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
        {searchTerm && (
          <button
            onClick={() => handleSearch()}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 px-4 py-2 bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 text-white rounded-xl font-medium transition-colors"
          >
            Search
          </button>
        )}
      </div>

      {searchHistory.length > 0 && (
        <div className="mt-4">
          <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400 mb-2">
            <FiClock className="w-4 h-4" />
            <span>Recent Searches</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {searchHistory.map((word) => (
              <button
                key={word}
                onClick={() => handleSearch(word)}
                className="group flex items-center space-x-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 hover:bg-primary-100 dark:hover:bg-primary-900/30 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:text-primary-700 dark:hover:text-primary-400 transition-colors"
              >
                <span>{word}</span>
                <FiX
                  onClick={(e) => removeFromHistory(word, e)}
                  className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;


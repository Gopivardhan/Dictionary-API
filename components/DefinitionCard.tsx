import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { FiVolume2, FiStar, FiChevronDown, FiChevronUp } from 'react-icons/fi';

interface Definition {
  definition: string;
  synonyms: string[];
  antonyms: string[];
  example?: string;
}

interface Meaning {
  partOfSpeech: string;
  definitions: Definition[];
  synonyms: string[];
  antonyms: string[];
}

interface DictionaryEntry {
  word: string;
  phonetic?: string;
  phonetics?: Array<{
    text?: string;
    audio?: string;
  }>;
  meanings: Meaning[];
}

interface DefinitionCardProps {
  data: DictionaryEntry[];
}

const DefinitionCard: React.FC<DefinitionCardProps> = ({ data }) => {
  const router = useRouter();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [expandedMeanings, setExpandedMeanings] = useState<Set<number>>(new Set([0]));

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

  const entry = data[0];
  const word = entry.word;
  const isFavorite = favorites.includes(word.toLowerCase());

  // Get audio URL from phonetics
  const audioUrl = entry.phonetics?.find((p) => p.audio)?.audio || null;

  const playAudio = () => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play().catch((e) => console.error('Error playing audio:', e));
    }
  };

  const toggleFavorite = () => {
    const wordLower = word.toLowerCase();
    let newFavorites: string[];
    
    if (isFavorite) {
      newFavorites = favorites.filter((w) => w !== wordLower);
    } else {
      newFavorites = [...favorites, wordLower];
    }
    
    setFavorites(newFavorites);
    localStorage.setItem('favoriteWords', JSON.stringify(newFavorites));
  };

  const toggleMeaning = (index: number) => {
    const newExpanded = new Set(expandedMeanings);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedMeanings(newExpanded);
  };

  const handleWordClick = (clickedWord: string) => {
    router.push(`/word/${encodeURIComponent(clickedWord.toLowerCase())}`);
  };

  // Note: Synonyms and antonyms are collected in the parent component (WordPage)
  // and passed to WordWebGraph as props

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 md:p-8 border border-gray-200 dark:border-gray-700">
      {/* Word Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex-1">
          <div className="flex items-center space-x-4 mb-2">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100">
              {word}
            </h1>
            <button
              onClick={toggleFavorite}
              className={`p-2 rounded-lg transition-colors ${
                isFavorite
                  ? 'text-yellow-500 hover:text-yellow-600'
                  : 'text-gray-400 hover:text-yellow-500 dark:text-gray-500'
              }`}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <FiStar className={`w-6 h-6 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>
          {entry.phonetic && (
            <div className="flex items-center space-x-3">
              <span className="text-lg text-gray-600 dark:text-gray-400">
                {entry.phonetic}
              </span>
              {audioUrl && (
                <button
                  onClick={playAudio}
                  className="p-2 rounded-full bg-primary-100 dark:bg-primary-900/30 hover:bg-primary-200 dark:hover:bg-primary-900/50 text-primary-700 dark:text-primary-400 transition-colors"
                  aria-label="Play pronunciation"
                >
                  <FiVolume2 className="w-5 h-5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Meanings Accordions */}
      <div className="space-y-4">
        {entry.meanings.map((meaning, meaningIndex) => {
          const isExpanded = expandedMeanings.has(meaningIndex);
          
          return (
            <div
              key={meaningIndex}
              className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden"
            >
              <button
                onClick={() => toggleMeaning(meaningIndex)}
                className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors"
              >
                <span className="text-lg font-semibold text-primary-700 dark:text-primary-400 capitalize">
                  {meaning.partOfSpeech}
                </span>
                {isExpanded ? (
                  <FiChevronUp className="w-5 h-5 text-gray-500" />
                ) : (
                  <FiChevronDown className="w-5 h-5 text-gray-500" />
                )}
              </button>

              <div
                className={`accordion-content ${
                  isExpanded ? 'max-h-[5000px]' : 'max-h-0'
                }`}
              >
                <div className="p-4 space-y-4">
                  {meaning.definitions.map((def, defIndex) => (
                    <div key={defIndex} className="border-l-4 border-primary-500 pl-4">
                      <p className="text-gray-800 dark:text-gray-200 mb-2">
                        {def.definition}
                      </p>
                      {def.example && (
                        <p className="text-gray-600 dark:text-gray-400 italic text-sm mb-3">
                          "{def.example}"
                        </p>
                      )}
                      {(def.synonyms.length > 0 || def.antonyms.length > 0) && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {def.synonyms.length > 0 && (
                            <>
                              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                                Synonyms:
                              </span>
                              {def.synonyms.map((syn, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => handleWordClick(syn)}
                                  className="px-3 py-1 text-sm bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                                >
                                  {syn}
                                </button>
                              ))}
                            </>
                          )}
                          {def.antonyms.length > 0 && (
                            <>
                              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 ml-2">
                                Antonyms:
                              </span>
                              {def.antonyms.map((ant, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => handleWordClick(ant)}
                                  className="px-3 py-1 text-sm bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                                >
                                  {ant}
                                </button>
                              ))}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Meaning-level synonyms/antonyms */}
                  {(meaning.synonyms.length > 0 || meaning.antonyms.length > 0) && (
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex flex-wrap gap-2">
                        {meaning.synonyms.length > 0 && (
                          <>
                            <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                              General Synonyms:
                            </span>
                            {meaning.synonyms.map((syn, idx) => (
                              <button
                                key={idx}
                                onClick={() => handleWordClick(syn)}
                                className="px-3 py-1 text-sm bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                              >
                                {syn}
                              </button>
                            ))}
                          </>
                        )}
                        {meaning.antonyms.length > 0 && (
                          <>
                            <span className="text-sm font-semibold text-gray-600 dark:text-gray-400 ml-2">
                              General Antonyms:
                            </span>
                            {meaning.antonyms.map((ant, idx) => (
                              <button
                                key={idx}
                                onClick={() => handleWordClick(ant)}
                                className="px-3 py-1 text-sm bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                              >
                                {ant}
                              </button>
                            ))}
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DefinitionCard;


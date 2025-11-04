import React from 'react';
import Head from 'next/head';
import { GetServerSideProps } from 'next';
import { useRouter } from 'next/router';
import DefinitionCard from '../../components/DefinitionCard';
import WordWebGraph from '../../components/WordWebGraph';
import SearchBar from '../../components/SearchBar';
import { FiAlertCircle, FiArrowLeft } from 'react-icons/fi';
import Link from 'next/link';

interface DictionaryEntry {
  word: string;
  phonetic?: string;
  phonetics?: Array<{
    text?: string;
    audio?: string;
  }>;
  meanings: Array<{
    partOfSpeech: string;
    definitions: Array<{
      definition: string;
      synonyms: string[];
      antonyms: string[];
      example?: string;
    }>;
    synonyms: string[];
    antonyms: string[];
  }>;
}

interface WordPageProps {
  data: DictionaryEntry[] | null;
  error: string | null;
  word: string;
}

export const getServerSideProps: GetServerSideProps<WordPageProps> = async (context) => {
  const word = context.params?.word as string;

  if (!word) {
    return {
      props: {
        data: null,
        error: 'No word provided',
        word: '',
      },
    };
  }

  try {
    const response = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.toLowerCase().trim())}`
    );

    if (!response.ok) {
      if (response.status === 404) {
        return {
          props: {
            data: null,
            error: `Word "${word}" not found in the dictionary`,
            word,
          },
        };
      }
      return {
        props: {
          data: null,
          error: `Failed to fetch definition for "${word}"`,
          word,
        },
      };
    }

    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      return {
        props: {
          data: null,
          error: `No definition found for "${word}"`,
          word,
        },
      };
    }

    return {
      props: {
        data: data,
        error: null,
        word,
      },
    };
  } catch (error) {
    console.error('Error in getServerSideProps:', error);
    return {
      props: {
        data: null,
        error: 'An error occurred while fetching the word definition',
        word,
      },
    };
  }
};

export default function WordPage({ data, error, word }: WordPageProps) {
  const router = useRouter();

  // Extract synonyms and antonyms for the graph
  let allSynonyms: string[] = [];
  let allAntonyms: string[] = [];

  if (data && data.length > 0) {
    const entry = data[0];
    const synonymsSet = new Set<string>();
    const antonymsSet = new Set<string>();

    entry.meanings.forEach((meaning) => {
      meaning.synonyms.forEach((syn) => synonymsSet.add(syn.toLowerCase()));
      meaning.antonyms.forEach((ant) => antonymsSet.add(ant.toLowerCase()));
      meaning.definitions.forEach((def) => {
        def.synonyms.forEach((syn) => synonymsSet.add(syn.toLowerCase()));
        def.antonyms.forEach((ant) => antonymsSet.add(ant.toLowerCase()));
      });
    });

    allSynonyms = Array.from(synonymsSet);
    allAntonyms = Array.from(antonymsSet);
  }

  return (
    <>
      <Head>
        <title>{error ? 'Word Not Found' : `${word} - LinguaGraph`}</title>
        <meta name="description" content={error ? 'Word not found' : `Definition of ${word}`} />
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

        {error ? (
          <div className="max-w-2xl mx-auto bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-8 text-center">
            <FiAlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-red-700 dark:text-red-400 mb-2">
              Word Not Found
            </h2>
            <p className="text-red-600 dark:text-red-300">{error}</p>
            <p className="mt-4 text-gray-600 dark:text-gray-400">
              Try searching for a different word or check your spelling.
            </p>
          </div>
        ) : data && data.length > 0 ? (
          <div className="max-w-6xl mx-auto space-y-6">
            <DefinitionCard data={data} />
            <WordWebGraph
              word={word.toLowerCase()}
              synonyms={allSynonyms}
              antonyms={allAntonyms}
            />
          </div>
        ) : null}
      </div>
    </>
  );
}


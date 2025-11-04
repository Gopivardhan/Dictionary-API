import type { NextApiRequest, NextApiResponse } from 'next';

interface DictionaryEntry {
  word: string;
  phonetic?: string;
  phonetics?: Array<{
    text?: string;
    audio?: string;
    sourceUrl?: string;
    license?: {
      name: string;
      url: string;
    };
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
  license?: {
    name: string;
    url: string;
  };
  sourceUrls: string[];
}

interface ApiResponse {
  success: boolean;
  data?: DictionaryEntry[];
  error?: string;
}

/**
 * API Route: /api/define/[word]
 * Fetches word definitions from the Free Dictionary API
 * Handles errors gracefully and returns structured responses
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const { word } = req.query;

  if (!word || typeof word !== 'string') {
    return res.status(400).json({ success: false, error: 'Word parameter is required' });
  }

  const encodedWord = encodeURIComponent(word.toLowerCase().trim());

  try {
    const response = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodedWord}`
    );

    if (!response.ok) {
      if (response.status === 404) {
        return res.status(404).json({
          success: false,
          error: `Word "${word}" not found in the dictionary`,
        });
      }
      throw new Error(`API responded with status ${response.status}`);
    }

    const data: DictionaryEntry[] = await response.json();

    // Sanitize and validate the response
    if (!Array.isArray(data) || data.length === 0) {
      return res.status(404).json({
        success: false,
        error: `No definitions found for "${word}"`,
      });
    }

    // Process and sanitize the data
    const sanitizedData = data.map((entry) => ({
      word: entry.word || word,
      phonetic: entry.phonetic || entry.phonetics?.[0]?.text || '',
      phonetics: entry.phonetics || [],
      meanings: entry.meanings.map((meaning) => ({
        partOfSpeech: meaning.partOfSpeech || 'unknown',
        definitions: meaning.definitions.map((def) => ({
          definition: def.definition || '',
          synonyms: def.synonyms || [],
          antonyms: def.antonyms || [],
          example: def.example || undefined,
        })),
        synonyms: meaning.synonyms || [],
        antonyms: meaning.antonyms || [],
      })),
      license: entry.license,
      sourceUrls: entry.sourceUrls || [],
    }));

    return res.status(200).json({
      success: true,
      data: sanitizedData,
    });
  } catch (error) {
    console.error('Error fetching word definition:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch word definition. Please try again later.',
    });
  }
}


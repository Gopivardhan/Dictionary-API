# LinguaGraph: The Interactive Dictionary

A stunning, minimalist, and highly-interactive dictionary application that goes beyond simple search-and-display functionality. Explore language through an interactive word web visualization and seamless navigation between related words.

## Features

- **Dynamic Homepage**: Clean landing page with auto-focus search bar and Word of the Day
- **Multi-Source Definitions**: Comprehensive word definitions with phonetic spellings and audio pronunciation
- **Interactive Word Web**: Visualize word relationships through an interactive graph where synonyms and antonyms are nodes you can explore
- **Clickable Synonyms/Antonyms**: Click any related word to instantly search and discover new meanings
- **Dark/Light Mode**: Beautiful animated theme toggle with persistent preferences
- **Favorite Words**: Bookmark your favorite words for quick access
- **Search History**: Quick access to your 5 most recent searches

## Tech Stack

- **Framework**: Next.js 14 (with SSG/SSR and API routes)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: react-icons
- **State Management**: React Context API
- **Data Visualization**: react-force-graph-2d
- **External API**: [Free Dictionary API](https://dictionaryapi.dev/)

## How to Run

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd "Dictionary API"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.


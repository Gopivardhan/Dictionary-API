import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';

// Dynamically import ForceGraph2D to avoid SSR issues
const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), {
  ssr: false,
});

interface WordWebGraphProps {
  word: string;
  synonyms: string[];
  antonyms: string[];
}

interface GraphNode {
  id: string;
  name: string;
  group: number; // 1 for main word, 2 for synonyms, 3 for antonyms
  val?: number;
}

interface GraphLink {
  source: string | GraphNode;
  target: string | GraphNode;
  color?: string;
}

const WordWebGraph: React.FC<WordWebGraphProps> = ({ word, synonyms, antonyms }) => {
  const router = useRouter();
  const graphRef = useRef<any>();
  const [graphData, setGraphData] = useState<{ nodes: GraphNode[]; links: GraphLink[] }>({
    nodes: [],
    links: [],
  });

  // Build graph data structure
  useEffect(() => {
    const nodes: GraphNode[] = [];
    const links: GraphLink[] = [];

    // Add central node (the main word)
    const centralNode: GraphNode = {
      id: word.toLowerCase(),
      name: word,
      group: 1,
      val: 10,
    };
    nodes.push(centralNode);

    // Add synonym nodes
    synonyms.slice(0, 15).forEach((syn) => {
      // Limit to 15 synonyms to keep graph manageable
      nodes.push({
        id: syn.toLowerCase(),
        name: syn,
        group: 2,
        val: 5,
      });
      links.push({
        source: word.toLowerCase(),
        target: syn.toLowerCase(),
        color: '#3b82f6', // Blue for synonyms
      });
    });

    // Add antonym nodes
    antonyms.slice(0, 10).forEach((ant) => {
      // Limit to 10 antonyms
      nodes.push({
        id: ant.toLowerCase(),
        name: ant,
        group: 3,
        val: 5,
      });
      links.push({
        source: word.toLowerCase(),
        target: ant.toLowerCase(),
        color: '#ef4444', // Red for antonyms
      });
    });

    setGraphData({ nodes, links });
  }, [word, synonyms, antonyms]);

  // Handle node click - navigate to word definition
  const handleNodeClick = useCallback(
    (node: GraphNode) => {
      router.push(`/word/${encodeURIComponent(node.id)}`);
    },
    [router]
  );

  // Color nodes based on group
  const nodeColor = useCallback((node: GraphNode) => {
    if (node.group === 1) {
      return '#0ea5e9'; // Primary color for main word
    } else if (node.group === 2) {
      return '#3b82f6'; // Blue for synonyms
    } else {
      return '#ef4444'; // Red for antonyms
    }
  }, []);

  // Size nodes based on group
  const nodeSize = useCallback((node: GraphNode) => {
    if (node.group === 1) {
      return 12;
    }
    return 6;
  }, []);

  // Only render if we have data
  if (graphData.nodes.length === 0 || (synonyms.length === 0 && antonyms.length === 0)) {
    return null;
  }

  return (
    <div className="w-full bg-gray-50 dark:bg-gray-900 rounded-2xl shadow-xl p-4 md:p-6 border border-gray-200 dark:border-gray-700 mt-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
        Word Web
      </h2>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Explore word relationships. Click any node to search for that word.
      </p>
      <div className="flex items-center space-x-4 mb-4 text-xs">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-primary-500"></div>
          <span className="text-gray-600 dark:text-gray-400">Main Word</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-blue-500"></div>
          <span className="text-gray-600 dark:text-gray-400">Synonyms</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <span className="text-gray-600 dark:text-gray-400">Antonyms</span>
        </div>
      </div>
      <div className="w-full h-[500px] rounded-lg overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
        {typeof window !== 'undefined' && (
          <ForceGraph2D
            ref={graphRef}
            graphData={graphData}
            nodeLabel={(node: GraphNode) => node.name}
            nodeColor={nodeColor}
            nodeVal={nodeSize}
            linkColor={(link: GraphLink) => link.color || '#999'}
            linkWidth={1.5}
            linkDirectionalArrowLength={3}
            linkDirectionalArrowRelPos={1}
            onNodeClick={handleNodeClick}
            nodeCanvasObjectMode={() => 'after'}
            nodeCanvasObject={(node: GraphNode, ctx: CanvasRenderingContext2D, globalScale: number) => {
              const label = node.name;
              const fontSize = node.group === 1 ? 14 / globalScale : 10 / globalScale;
              ctx.font = `${fontSize}px Sans-Serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillStyle = node.group === 1 
                ? '#0ea5e9' 
                : node.group === 2 
                ? '#3b82f6' 
                : '#ef4444';
              ctx.fillText(label, (node as any).x, (node as any).y + 12);
            }}
            cooldownTicks={100}
            onEngineStop={() => {
              // Use zoomToFit to automatically fit all nodes in the canvas
              // Wait a bit to ensure the graph is fully initialized
              setTimeout(() => {
                try {
                  if (graphRef.current && graphRef.current.zoomToFit && typeof graphRef.current.zoomToFit === 'function') {
                    graphRef.current.zoomToFit(400, 20);
                  }
                } catch (error) {
                  // Silently fail if zoomToFit is not available
                  console.debug('zoomToFit not available:', error);
                }
              }, 200);
            }}
            d3Force="charge"
            d3ForceStrength={-300}
          />
        )}
      </div>
    </div>
  );
};

export default WordWebGraph;


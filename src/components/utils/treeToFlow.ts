import type { Node, Edge } from '@xyflow/react';
import type { TreeNode, CustomNodeData, PositionConfig } from '../../types/tree';

/**
 * Default position configuration
 */
const defaultConfig: PositionConfig = {
  horizontalGap: 300,
  verticalGap: 20,
  nodeHeight: 60,
  nodeWidth: 200,
};

/**
 * Calculate X position based on level (depth)
 */
function getXPosition(level: number, config: PositionConfig): number {
  return level * config.horizontalGap;
}

/**
 * Collect all nodes by level (column) for positioning
 */
function collectNodesByLevel(
  node: TreeNode,
  level: number,
  expandedNodes: Set<string>,
  nodesByLevel: Map<number, TreeNode[]>
): void {
  nodesByLevel.set(level, nodesByLevel.get(level) || []);
  nodesByLevel.get(level)!.push(node);

  // Only collect children if this node is expanded
  if (node.children && expandedNodes.has(node.id)) {
    for (const child of node.children) {
      collectNodesByLevel(child, level + 1, expandedNodes, nodesByLevel);
    }
  }
}

/**
 * Calculate positions where all nodes at the same level start from the same Y
 * - All nodes in Level 0 start at Y=10
 * - All nodes in Level 1 start at Y=10
 * - All nodes in Level 2 start at Y=10
 * - Nodes within each level have equal spacing
 */
function calculateFixedPositions(
  treeData: TreeNode,
  expandedNodes: Set<string>,
  config: PositionConfig,
  nodePositions: Map<string, { x: number; y: number }>
): void {
  // Step 1: Collect all visible nodes by level
  const nodesByLevel = new Map<number, TreeNode[]>();
  collectNodesByLevel(treeData, 0, expandedNodes, nodesByLevel);

  // Step 2: Calculate positions - all levels start at Y=10
  const levelStartY = 10; // All levels start from this Y position
  const siblingSpacing = config.nodeHeight + config.verticalGap;

  // Step 3: Assign positions to all nodes
  const levels = Array.from(nodesByLevel.keys());
  if (levels.length === 0) return;
  
  const maxLevel = Math.max(...levels);
  
  for (let level = 0; level <= maxLevel; level++) {
    const nodesInLevel = nodesByLevel.get(level) || [];
    const x = getXPosition(level, config);
    
    // All nodes in this level start at the same Y (levelStartY)
    // Then stack them with equal spacing
    nodesInLevel.forEach((node, index) => {
      const y = levelStartY + (index * siblingSpacing);
      nodePositions.set(node.id, { x, y });
    });
  }
}

/**
 * Get base color for a level
 * Each level has its own unique color (different from previous level)
 * Returns both full color and dull (1 shade lighter) version
 */
function getLevelBaseColor(level: number): { bgFull: string; bgDull: string; textFull: string; textDull: string } {
  const colorPalette = [
    { bgFull: 'bg-blue-700', bgDull: 'bg-blue-400', textFull: 'text-white', textDull: 'text-white' }, // Level 0: Dark blue
    { bgFull: 'bg-blue-300', bgDull: 'bg-blue-200', textFull: 'text-black', textDull: 'text-gray-600' }, // Level 1: Light blue
    { bgFull: 'bg-red-500', bgDull: 'bg-red-300', textFull: 'text-white', textDull: 'text-white' }, // Level 2: Red
    { bgFull: 'bg-blue-700', bgDull: 'bg-blue-400', textFull: 'text-white', textDull: 'text-white' }, // Level 3: Dark blue
    { bgFull: 'bg-gray-500', bgDull: 'bg-gray-300', textFull: 'text-white', textDull: 'text-gray-700' }, // Level 4: Gray
    { bgFull: 'bg-green-500', bgDull: 'bg-green-300', textFull: 'text-white', textDull: 'text-white' }, // Level 5: Green
    { bgFull: 'bg-purple-500', bgDull: 'bg-purple-300', textFull: 'text-white', textDull: 'text-white' }, // Level 6: Purple
  ];
  
  // Cycle through palette for levels beyond defined colors
  return colorPalette[level % colorPalette.length];
}

/**
 * Calculate colors for all nodes based on level
 * Each level has its own color (different from previous level)
 * Stores level color info for each node
 */
function calculateNodeColors(
  node: TreeNode,
  level: number,
  nodeColors: Map<string, { bgFull: string; bgDull: string; textFull: string; textDull: string; level: number }>
): void {
  // Get base colors for this level
  const levelColors = getLevelBaseColor(level);
  nodeColors.set(node.id, { ...levelColors, level });

  // Recursively process children (they will have level + 1, different color)
  if (node.children) {
    for (const child of node.children) {
      calculateNodeColors(child, level + 1, nodeColors);
    }
  }
}

/**
 * Build visible nodes and edges based on expanded state
 * Uses pre-calculated fixed positions so nodes never shift
 */
function buildVisibleNodesAndEdges(
  node: TreeNode,
  level: number,
  expandedNodes: Set<string>,
  nodePositions: Map<string, { x: number; y: number }>,
  visibleNodes: Array<{ node: TreeNode; level: number; y: number }>,
  edges: Array<{ source: string; target: string }>
): void {
  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = expandedNodes.has(node.id);
  const position = nodePositions.get(node.id);

  if (!position) return;

  // Always add the node itself (it's always visible)
  visibleNodes.push({ node, level, y: position.y });

  // Only add children if expanded
  if (hasChildren && isExpanded) {
    for (const child of node.children!) {
      // Create edge from parent to child
      edges.push({ source: node.id, target: child.id });

      // Recursively process child
      buildVisibleNodesAndEdges(
        child,
        level + 1,
        expandedNodes,
        nodePositions,
        visibleNodes,
        edges
      );
    }
  }
}

/**
 * Convert hierarchical tree data to React Flow nodes and edges
 * Pure logic function - no side effects
 */
export function convertTreeToFlowData(
  treeData: TreeNode,
  expandedNodes: Set<string>,
  searchQuery: string = '',
  config: PositionConfig = defaultConfig,
  onToggle?: (nodeId: string) => void
): { nodes: Node<CustomNodeData>[]; edges: Edge[] } {
  // Filter tree based on search query if provided
  const filteredTree = searchQuery
    ? filterTree(treeData, searchQuery.toLowerCase())
    : treeData;

  // If filtered tree is null, return empty result
  if (!filteredTree) {
    return { nodes: [], edges: [] };
  }

  // Step 1: Calculate positions - all nodes at the same level start from Y=10
  // All nodes in each column (level) start at the same Y position
  const nodePositions = new Map<string, { x: number; y: number }>();
  calculateFixedPositions(filteredTree, expandedNodes, config, nodePositions);

  // Step 1.5: Calculate colors based on level (each level has unique color)
  const nodeColors = new Map<string, { bgFull: string; bgDull: string; textFull: string; textDull: string; level: number }>();
  calculateNodeColors(filteredTree, 0, nodeColors);

  // Step 2: Build visible nodes and edges based on expanded state
  // Uses the pre-calculated fixed positions - nodes never shift!
  const visibleNodes: Array<{ node: TreeNode; level: number; y: number }> = [];
  const edges: Array<{ source: string; target: string }> = [];
  buildVisibleNodesAndEdges(
    filteredTree,
    0,
    expandedNodes,
    nodePositions,
    visibleNodes,
    edges
  );

  // Build parent and siblings maps for color logic
  const parentMap = new Map<string, string | null>();
  const siblingsMap = new Map<string, string[]>();
  
  const buildParentAndSiblingsMap = (node: TreeNode, parentId: string | null = null) => {
    parentMap.set(node.id, parentId);
    
    if (parentId) {
      // Find parent node to get siblings
      const findParentNode = (current: TreeNode): TreeNode | null => {
        if (current.id === parentId) return current;
        if (current.children) {
          for (const child of current.children) {
            const found = findParentNode(child);
            if (found) return found;
          }
        }
        return null;
      };
      
      const parentNode = findParentNode(filteredTree);
      if (parentNode && parentNode.children) {
        const siblingIds = parentNode.children.map(child => child.id).filter(id => id !== node.id);
        siblingsMap.set(node.id, siblingIds);
      } else {
        siblingsMap.set(node.id, []);
      }
    } else {
      siblingsMap.set(node.id, []);
    }
    
    if (node.children) {
      for (const child of node.children) {
        buildParentAndSiblingsMap(child, node.id);
      }
    }
  };
  buildParentAndSiblingsMap(filteredTree);

  // Convert to React Flow format
  const nodes: Node<CustomNodeData>[] = visibleNodes.map(({ node, level, y }) => {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = expandedNodes.has(node.id);
    const parentId = parentMap.get(node.id);
    const isParentExpanded = parentId ? expandedNodes.has(parentId) : false;
    const siblingIds = siblingsMap.get(node.id) || [];
    const hasExpandedSibling = siblingIds.some(siblingId => expandedNodes.has(siblingId));
    
    const levelColors = nodeColors.get(node.id) || { 
      bgFull: 'bg-gray-600', 
      bgDull: 'bg-gray-300', 
      textFull: 'text-white', 
      textDull: 'text-black',
      level: level
    };

    // Color logic:
    // 1. Full color if: node is expanded OR parent is expanded (children of expanded node)
    // 2. Dull color if: any sibling is expanded (sibling is expanded, this node is not)
    // 3. Otherwise: full color if expanded, dull color if collapsed
    const shouldUseFull = isExpanded || isParentExpanded;
    const shouldUseDull = !isExpanded && hasExpandedSibling && !isParentExpanded;
    
    const nodeColor = shouldUseFull ? levelColors.bgFull : (shouldUseDull ? levelColors.bgDull : (isExpanded ? levelColors.bgFull : levelColors.bgDull));
    const textColor = shouldUseFull ? levelColors.textFull : (shouldUseDull ? levelColors.textDull : (isExpanded ? levelColors.textFull : levelColors.textDull));

    return {
      id: node.id,
      type: 'custom',
      position: {
        x: getXPosition(level, config),
        y: y,
      },
      data: {
        label: node.name,
        type: node.type,
        expanded: isExpanded,
        hasChildren: hasChildren || false,
        level: level,
        nodeColor: nodeColor,
        textColor: textColor,
        onToggle: onToggle,
      },
    };
  });

  // Convert edges to React Flow format
  const reactFlowEdges: Edge[] = edges.map((edge) => ({
    id: `${edge.source}-${edge.target}`,
    source: edge.source,
    target: edge.target,
    type: 'smoothstep',
  }));

  return { nodes, edges: reactFlowEdges };
}

/**
 * Filter tree based on search query
 * Preserves parent path when child matches
 * Only shows matching nodes and their ancestors
 */
function filterTree(node: TreeNode, searchQuery: string): TreeNode | null {
  // Check if current node matches
  const nodeMatches = node.name.toLowerCase().includes(searchQuery);

  // Filter children recursively
  const filteredChildren: TreeNode[] = [];
  if (node.children) {
    for (const child of node.children) {
      const filteredChild = filterTree(child, searchQuery);
      if (filteredChild) {
        filteredChildren.push(filteredChild);
      }
    }
  }

  // If node matches or has matching descendants, include it
  if (nodeMatches || filteredChildren.length > 0) {
    return {
      ...node,
      // Only include children that match or have matching descendants
      // If node itself matches but no children match, show node without children
      children: filteredChildren.length > 0 ? filteredChildren : undefined,
    };
  }

  return null;
}

/**
 * Get all node IDs that should be expanded for a search result
 */
export function getExpandedNodesForSearch(
  treeData: TreeNode,
  searchQuery: string
): Set<string> {
  const expanded = new Set<string>();

  function traverse(node: TreeNode): boolean {
    const nodeMatches = node.name.toLowerCase().includes(searchQuery.toLowerCase());
    let childMatches = false;

    if (node.children) {
      for (const child of node.children) {
        if (traverse(child)) {
          childMatches = true;
        }
      }
    }

    // If this node or any descendant matches, expand it
    if (nodeMatches || childMatches) {
      expanded.add(node.id);
    }

    return nodeMatches || childMatches;
  }

  traverse(treeData);
  return expanded;
}


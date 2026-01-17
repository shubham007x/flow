/**
 * TreeNode - Represents a node in the hierarchy tree
 * Data is pure JSON - no UI logic
 */
export interface TreeNode {
  id: string;
  name: string;
  type: string; // Can be any string - used for styling only, not layout logic
  children?: TreeNode[]; // Always represents full hierarchy - can have any depth
}

/**
 * UIState - State managed in the component
 * Does NOT touch the data itself
 */
export interface UIState {
  expandedNodeIds: Set<string>; // Which nodes are open
  searchQuery: string; // Text from search input
  activeNodeId: string | null; // (Optional) Selected node
}

/**
 * React Flow Node with custom data
 */
export interface CustomNodeData extends Record<string, unknown> {
  label: string;
  type: string;
  expanded: boolean;
  hasChildren: boolean;
  level: number;
  nodeColor?: string; // Pre-calculated background color (dark for expanded, light for collapsed)
  textColor?: string; // Pre-calculated text color
  onToggle?: (nodeId: string) => void;
}

/**
 * Position configuration for graph layout
 */
export interface PositionConfig {
  horizontalGap: number; // Space between levels (default: 300)
  verticalGap: number; // Space between siblings (default: 20)
  nodeHeight: number; // Height of each node (default: 60)
  nodeWidth: number; // Width of each node (default: 200)
}


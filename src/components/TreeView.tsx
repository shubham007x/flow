import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
import type { Node, Edge } from '@xyflow/react';
import type { TreeNode, CustomNodeData } from '../types/tree';
import { convertTreeToFlowData, getExpandedNodesForSearch } from './utils/treeToFlow';
import CustomNode from './CustomNode';
import SearchBar from './SearchBar';

const nodeTypes = {
  custom: CustomNode,
};

interface TreeViewProps {
  data: TreeNode;
}

/**
 * Find all sibling IDs for a given node
 * Returns empty array if node is root or not found
 */
function findSiblingIds(node: TreeNode, targetId: string, parent: TreeNode | null = null): string[] {
  // If this is the target node, return its siblings
  if (parent && parent.children) {
    const targetIndex = parent.children.findIndex(child => child.id === targetId);
    if (targetIndex !== -1) {
      return parent.children.map(child => child.id);
    }
  }

  // Recursively search in children
  if (node.children) {
    for (const child of node.children) {
      const result = findSiblingIds(child, targetId, node);
      if (result.length > 0) {
        return result;
      }
    }
  }

  return [];
}

/**
 * Inner component that uses React Flow hooks
 * Must be inside ReactFlowProvider
 */
function TreeViewInner({ data }: TreeViewProps) {
  // UI State
  const [expandedNodeIds, setExpandedNodeIds] = useState<Set<string>>(new Set(['root', 'engine'])); // Start with root and engine expanded
  const [searchQuery, setSearchQuery] = useState<string>('');

  // React Flow state
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<CustomNodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  // Handle expand/collapse toggle
  // When expanding a node, collapse all its siblings
  const toggleNode = useCallback((nodeId: string) => {
    setExpandedNodeIds((prev) => {
      const next = new Set(prev);
      
      if (next.has(nodeId)) {
        // Collapsing: just remove this node
        next.delete(nodeId);
      } else {
        // Expanding: collapse all siblings first
        const siblingIds = findSiblingIds(data, nodeId);
        if (siblingIds.length > 0) {
          // Remove all siblings from expanded set
          siblingIds.forEach(siblingId => {
            if (siblingId !== nodeId) {
              next.delete(siblingId);
            }
          });
        }
        // Add this node
        next.add(nodeId);
      }
      
      return next;
    });
  }, [data]);

  // Convert tree data to React Flow nodes/edges
  const flowData = useMemo(() => {
    return convertTreeToFlowData(data, expandedNodeIds, searchQuery, undefined, toggleNode);
  }, [data, expandedNodeIds, searchQuery, toggleNode]);

  // Update nodes and edges when flowData changes
  useEffect(() => {
    setNodes(flowData.nodes);
    setEdges(flowData.edges);
  }, [flowData, setNodes, setEdges]);

  // Listen for custom node toggle events (fallback)
  useEffect(() => {
    const handleNodeToggle = (event: CustomEvent) => {
      const { nodeId } = event.detail;
      toggleNode(nodeId);
    };

    window.addEventListener('nodeToggle' as any, handleNodeToggle as EventListener);
    return () => {
      window.removeEventListener('nodeToggle' as any, handleNodeToggle as EventListener);
    };
  }, [toggleNode]);

  // Handle search with auto-expand
  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);

    if (query.trim()) {
      // Auto-expand nodes that match search
      const expandedForSearch = getExpandedNodesForSearch(data, query);
      setExpandedNodeIds((prev) => {
        const merged = new Set(prev);
        expandedForSearch.forEach((id) => merged.add(id));
        return merged;
      });
    }
  }, [data]);

  return (
    <div className="w-full h-full bg-gray-100 flex flex-col">
      {/* Graph Container */}
      <div className="flex-1 relative w-full h-full flex flex-col">
        {/* Search Bar - Takes space at the top */}
        <div className="p-4">
          <SearchBar value={searchQuery} onChange={handleSearchChange} />
        </div>
        
        {/* React Flow Canvas */}
        <div className="flex-1 relative w-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          onNodeClick={(event: React.MouseEvent<Element, MouseEvent>, node: Node<CustomNodeData>) => {
            // Check if click was on expand/collapse button
            const target = event.target as HTMLElement;
            if (target.closest('button') || target.tagName === 'BUTTON') {
              const nodeId = node.id;
              toggleNode(nodeId);
            }
          }}
          fitView
          minZoom={0.1}
          maxZoom={2}
          className="w-full h-full"
        >
          <Background color="#e5e7eb" gap={16} size={1} />
          <Controls />
          <MiniMap
            nodeColor={(node: Node<CustomNodeData>) => {
              const type = node.data?.type || '';
              const label = node.data?.label || '';
              if (type === 'equipment-type' || (type === 'equipment' && label === 'Engine')) {
                return '#1e40af';
              }
              if (type === 'equipment') {
                return '#93c5fd';
              }
              if (type === 'assembly' || type === 'component') {
                return '#ef4444';
              }
              return '#d1d5db';
            }}
          />
        </ReactFlow>
        </div>
      </div>
    </div>
  );
}

/**
 * Main Tree View Component
 * Wraps inner component with ReactFlowProvider
 */
export default function TreeView({ data }: TreeViewProps) {
  return (
    <ReactFlowProvider>
      <TreeViewInner data={data} />
    </ReactFlowProvider>
  );
}


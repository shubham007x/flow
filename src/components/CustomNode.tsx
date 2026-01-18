import { useCallback } from 'react';
import { Handle, Position } from '@xyflow/react';
import type { CustomNodeData } from '../types/tree';

/**
 * Props for CustomNode component
 */
interface CustomNodeProps {
  data: CustomNodeData;
  id: string;
  selected?: boolean;
}

/**
 * Get node background color based on type
 */
function getNodeColor(type: string, name: string): string {
  // Dark blue: equipment-type or "Engine"
  if (type === 'equipment-type' || (type === 'equipment' && name === 'Engine')) {
    return 'bg-blue-700';
  }

  // Light blue: other equipment types
  if (type === 'equipment') {
    return 'bg-blue-300';
  }

  // Red: assembly and component types
  if (type === 'assembly' || type === 'component') {
    return 'bg-red-500';
  }

  // Default fallback
  return 'bg-gray-300';
}

/**
 * Get text color based on background
 */
function getTextColor(type: string, name: string): string {
  // White text on dark blue and red
  if (type === 'equipment-type' || (type === 'equipment' && name === 'Engine') || type === 'assembly' || type === 'component') {
    return 'text-white';
  }

  // Black text on light blue
  return 'text-black';
}

/**
 * Custom Node Component for React Flow
 * Renders pill-shaped nodes with expand/collapse icons
 */
export default function CustomNode({ data, id }: CustomNodeProps) {
  const { label, type, expanded, hasChildren, onToggle, nodeColor, textColor } = data;

  const handleExpandClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    // Call the toggle callback with node ID
    if (onToggle) {
      onToggle(id);
    } else {
      // Fallback: dispatch custom event
      const event = new CustomEvent('nodeToggle', { 
        detail: { nodeId: id },
        bubbles: true 
      });
      window.dispatchEvent(event);
    }
  }, [id, onToggle]);

  // Use colors from data (pre-calculated based on level and expanded state)
  // Fallback to type-based colors if not provided
  const bgColor = nodeColor || getNodeColor(type, label);
  const textColorFinal = textColor || getTextColor(type, label);

  // Apply opacity/gray scale for collapsed nodes if using type-based colors
  const opacityClass = (!nodeColor && !expanded) ? 'opacity-40' : 'opacity-100';
  const saturationClass = (!nodeColor && !expanded) ? 'grayscale' : '';

  return (
    <div className={`${bgColor} ${textColorFinal} ${opacityClass} ${saturationClass} rounded-lg px-4 py-2 min-w-[200px] relative shadow-md hover:shadow-lg transition-all duration-200`}>
      {/* Input handle on left - hidden */}
      <Handle type="target" position={Position.Left} className="w-0 h-0 opacity-0 pointer-events-none" />

      {/* Node content */}
      <div className="flex items-center justify-between">
        <span className="font-medium text-sm pr-2">{label}</span>

        {/* Expand/collapse icon on right */}
        {hasChildren && (
          <button
            onClick={handleExpandClick}
            className="w-6 h-6 rounded-full bg-white flex items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors flex-shrink-0"
            aria-label={expanded ? 'Collapse' : 'Expand'}
          >
            <span className="text-black text-sm font-bold leading-none ">
              {expanded ? '−' : '+'}
            </span>
          </button>
        )}
      </div>

      {/* Output handle on right - hidden */}
      <Handle type="source" position={Position.Right} className="w-0 h-0 opacity-0 pointer-events-none" />
    </div>
  );
}


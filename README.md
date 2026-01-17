# Vessel Hierarchy Tree

A React TypeScript application for visualizing hierarchical vessel equipment data using React Flow. This project demonstrates a scalable tree hierarchy component with expand/collapse functionality, search, and clean architecture.

## Features

- **Hierarchical Tree Visualization**: Left-to-right tree layout with React Flow
- **Expand/Collapse**: Click +/- icons to expand or collapse nodes
- **Search Functionality**: Filter nodes by name with automatic parent path expansion
- **Scalable Architecture**: Supports any parent type, depth, and number of children
- **Type-based Styling**: Nodes styled by type (equipment-type, equipment, assembly, component)
- **Zoom & Pan**: Built-in React Flow controls for navigation

## Project Structure

```
src/
├── types/
│   └── tree.ts                    # TypeScript definitions (TreeNode, UIState, etc.)
├── data/
│   └── hierarchyData.json         # Pure JSON hierarchy data (no UI logic)
├── components/
│   ├── TreeView.tsx               # Main container component with React Flow
│   ├── CustomNode.tsx             # Custom React Flow node component
│   ├── SearchBar.tsx              # Search input component
│   └── utils/
│       └── treeToFlow.ts          # Graph builder (pure logic: data + state → nodes/edges)
├── App.tsx                        # Root app component
└── index.css                      # TailwindCSS + React Flow styles
```

## Architecture

The implementation follows a clear separation of concerns:

1. **Hierarchy Data** (Pure JSON) - No UI logic, immutable source of truth
2. **UI State** (expandedNodeIds, searchQuery) - Managed in TreeView component
3. **Graph Builder** (treeToFlow.ts) - Pure function converting data + state → nodes/edges
4. **Canvas Renderer** (React Flow) - Renders the diagram
5. **Node UI** (CustomNode) - Renders pill-shaped nodes with icons

### Data Flow

```
JSON Hierarchy Data
  +
UI State (expandedNodeIds, searchQuery)
  ↓
Graph Builder (treeToFlow.ts - pure logic)
  ↓
Nodes[] + Edges[]
  ↓
React Flow Canvas
  ↓
CustomNode Components
```

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to view the application.

## Build

```bash
npm run build
```

## Data Format

The hierarchy data is pure JSON with the following structure:

```typescript
interface TreeNode {
  id: string;
  name: string;
  type: string;  // Used for styling only (equipment-type, equipment, assembly, component)
  children?: TreeNode[];  // Optional array of child nodes
}
```

### Example

```json
{
  "id": "root",
  "name": "Equipments",
  "type": "equipment-type",
  "children": [
    {
      "id": "engine",
      "name": "Engine",
      "type": "equipment",
      "children": [...]
    }
  ]
}
```

## Component Details

### TreeView

Main container component that:
- Manages UI state (expandedNodeIds, searchQuery)
- Converts tree data to React Flow format
- Handles expand/collapse and search interactions
- Configures React Flow canvas with Background, Controls, and MiniMap

### CustomNode

React Flow custom node component that:
- Renders pill-shaped nodes with type-based colors
- Displays expand/collapse icon (+/-) on the right side
- Handles click events for toggling expand/collapse state

**Node Colors:**
- Dark blue (`bg-blue-700`): Root and "Engine" nodes
- Light blue (`bg-blue-300`): Other equipment nodes
- Red (`bg-red-500`): Assembly and component nodes

### treeToFlow Utility

Pure function that:
- Filters tree based on expandedNodeIds (collapsed nodes' children don't exist in graph)
- Calculates hierarchical positioning (X by level, Y by order)
- Centers parent nodes vertically between their children
- Handles dynamic number of children per node
- Supports search filtering with parent path preservation

## Technical Decisions

- **React Flow (`@xyflow/react`)**: Industry-standard library for node-based diagrams
- **TailwindCSS**: Fast styling, matches design specifications
- **TypeScript**: Type safety for data, state, and components
- **Pure Functions**: Graph builder has no side effects, testable
- **State in Single Component**: No global store, keeps state management simple

## Scalability

The system is designed to scale:

- ✅ **Any parent type**: Not limited to "equipment" - supports any type name
- ✅ **Any depth**: Tree depth calculated dynamically (supports 2, 3, 4+ levels)
- ✅ **Any number of children**: Layout algorithm handles 0, 1, 2, 8, 20+ children per node
- ✅ **Type extensibility**: Add new types to color mapping without changing layout logic
- ✅ **No hardcoded assumptions**: Layout uses `level * horizontalGap`, not type names

## Key Principles

1. **Separation of Concerns**: Data ≠ State ≠ Graph ≠ UI
2. **Pure Functions**: Graph builder has no side effects
3. **State Drives Graph**: Graph always reflects current state (no hidden nodes)
4. **Incremental Build**: Foundation → State → Visual → Search → Polish

## License

Private project - All rights reserved

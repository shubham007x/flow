import Sidebar from './components/Sidebar';
import TreeView from './components/TreeView';
import hierarchyData from './data/hierarchyData.json';
import type { TreeNode } from './types/tree';
import './App.css';

function App() {
  return (
    <div className="flex h-full w-full bg-gray-50 overflow-hidden">
      <Sidebar activeItem="fleet-management" />
      <div className="flex-1 overflow-hidden rounded-lg border-gray-200 border-2 m-5">
        <TreeView data={hierarchyData as TreeNode} />
      </div>
    </div>
  );
}

export default App;

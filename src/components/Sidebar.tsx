import {
  LayoutDashboard,
  Calendar,
  Package,
  Clock,
  FileText,
  BarChart3,
  Users,
  List,
  Ship,
  Settings,
  ChevronDown,
  ChevronUp,
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  activeItem?: string;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  hasDropdown?: boolean;
}

const menuItems: MenuItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'planned-maintenance', label: 'Planned Maintenance', icon: Calendar, hasDropdown: true },
  { id: 'spares-inventory', label: 'Spares Inventory', icon: Package, hasDropdown: true },
  { id: 'machinery-running-hrs', label: 'Machinery Running Hrs', icon: Clock, hasDropdown: true },
  { id: 'lube-oil-summary', label: 'Lube Oil Summary', icon: FileText, hasDropdown: true },
  { id: 'library', label: 'Library', icon: BarChart3, hasDropdown: true },
  { id: 'pms-calendar', label: 'PMS Calendar', icon: Calendar, hasDropdown: true },
  { id: 'user-management', label: 'User Management Roles', icon: Users, hasDropdown: true },
  { id: 'reports', label: 'Reports', icon: List, hasDropdown: true },
  { id: 'fleet-management', label: 'Fleet Management', icon: Ship, hasDropdown: true },
  { id: 'settings', label: 'Settings', icon: Settings, hasDropdown: true },
];

export default function Sidebar({ activeItem = 'fleet-management' }: SidebarProps) {
  return (
    <div className="w-64 bg-white h-full flex flex-col border-r border-gray-200 overflow-hidden flex-shrink-0">
      {/* Logo Section */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <img 
            src="/Logo.svg" 
            alt="3S Smart Ship Solutions" 
            className="h-6 w-auto"
          />
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 overflow-hidden py-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activeItem;
          
          return (
            <div
              key={item.id}
              className={`px-3 py-1.5 mx-2 rounded-lg flex items-center justify-between cursor-pointer transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-5 h-5 ${isActive ? 'text-blue-700' : 'text-gray-600'}`} />
                <span className="text-xs font-normal">{item.label}</span>
              </div>
              {item.hasDropdown && (
                <ChevronRight className={`w-4 h-4 ${isActive ? 'text-blue-700' : 'text-gray-400'}`} />
              )}
            </div>
          );
        })}
      </nav>

      {/* User Profile Section */}
      <div className="p-2">
        <div className="flex items-center justify-between cursor-pointer hover:bg-gray-50 rounded-lg p-1.5">
          <div>
            <p className="text-xs font-semibold text-gray-900">shadcn</p>
            <p className="text-xs font-normal text-gray-500">Super Admin</p>
          </div>
          <div className="flex flex-col">
            <ChevronUp className="w-3 h-3 text-gray-400 -mb-1" />
            <ChevronDown className="w-3 h-3 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 p-2 space-y-0.5">
        <div className="text-sm font-bold">
          <span className="text-blue-600">Stream</span>
          <span className="text-green-600">.</span>
        </div>
        <p className="text-xs font-normal text-gray-500 leading-tight">
          powered by <span className="font-semibold text-gray-700">3S</span> Smart Ships Solutions
        </p>
        <p className="text-xs font-normal text-gray-400 leading-tight">version 0.0.1</p>
      </div>
    </div>
  );
}


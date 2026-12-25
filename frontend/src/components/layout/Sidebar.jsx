import { NavLink } from 'react-router-dom';
import {
  FiHome,
  FiBox,
  FiMapPin,
  FiShoppingBag,
  FiX,
} from 'react-icons/fi';

const navItems = [
  { to: '/', label: 'Dashboard', icon: FiHome, end: true },
  { to: '/products', label: 'Products', icon: FiBox },
  { to: '/warehouses', label: 'Warehouses', icon: FiMapPin },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 h-full w-64 bg-white border-r border-gray-200 flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <FiShoppingBag className="text-lg" />
            </div>
            <div>
              <span className="text-lg font-extrabold text-gray-900 tracking-tight">
                Blinkit
              </span>
              <span className="ml-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                ADMIN
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-gray-400 hover:text-gray-600 p-1"
            aria-label="Close sidebar"
          >
            <FiX className="text-xl" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
              >
                <Icon className="text-lg shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-100">
            <p className="text-xs font-bold text-emerald-800">Microservices Connected</p>
            <p className="text-[11px] text-emerald-600 mt-0.5">
              Auth • Product • Warehouse
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

import React from 'react';
import { CityOption, RoleView } from '../types/rootsentry';
import { CITIES } from '../utils/stressEngine';
import { RootSentryMark } from './Icons';

interface HeaderProps {
  activeRole: RoleView;
  onRoleChange: (role: RoleView) => void;
  selectedCityId: CityOption['id'];
  onCityChange: (cityId: CityOption['id']) => void;
  criticalCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeRole,
  onRoleChange,
  selectedCityId,
  onCityChange,
  criticalCount,
}) => {
  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <RootSentryMark className="w-7 h-7 shrink-0" />
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
              ROOTSENTRY
            </span>
          </div>

          {/* Zone 2: Desktop Top Tab Switcher */}
          <nav
            aria-label="Role view switcher"
            className="hidden md:flex items-center p-1 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              onClick={() => onRoleChange('caretaker')}
              className={`min-h-[36px] px-4 py-1.5 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] ${
                activeRole === 'caretaker'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Caretaker Field View
              {criticalCount > 0 && (
                <span className="ml-2 font-mono-data text-xs font-semibold text-red-700">
                  ({criticalCount})
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onRoleChange('admin')}
              className={`min-h-[36px] px-4 py-1.5 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] ${
                activeRole === 'admin'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Admin Impact View
            </button>
          </nav>

          {/* Zone 3: City Selector */}
          <div className="flex items-center shrink-0">
            <label htmlFor="city-selector" className="sr-only">
              Select monitoring city
            </label>
            <select
              id="city-selector"
              value={selectedCityId}
              onChange={(e) => onCityChange(e.target.value as CityOption['id'])}
              className="min-h-[40px] pl-3 pr-8 py-2 text-sm font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#15803D]/30 focus:border-[#15803D] cursor-pointer"
            >
              {CITIES.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mobile Role Tab Switcher (in normal document flow, never sticky) */}
        <div className="md:hidden pb-3">
          <nav
            aria-label="Mobile role view switcher"
            className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              onClick={() => onRoleChange('caretaker')}
              className={`min-h-[44px] px-3 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                activeRole === 'caretaker'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Caretaker Field{criticalCount > 0 ? ` (${criticalCount})` : ''}
            </button>
            <button
              type="button"
              onClick={() => onRoleChange('admin')}
              className={`min-h-[44px] px-3 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                activeRole === 'admin'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Admin Impact
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};

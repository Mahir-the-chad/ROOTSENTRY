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
    <header className="rs-header">
      <div className="rs-header-inner">
        <div className="rs-header-top">
          {/* Brand Wordmark */}
          <div className="rs-brand">
            <RootSentryMark className="rs-icon-brand" />
            <span className="rs-brand-name">ROOTSENTRY</span>
          </div>

          {/* Desktop Role Tab Switcher */}
          <nav aria-label="Role view switcher" className="rs-role-tabs-desktop">
            <button
              type="button"
              onClick={() => onRoleChange('caretaker')}
              className={`rs-role-tab ${activeRole === 'caretaker' ? 'is-active' : ''}`}
            >
              Caretaker Field View
              {criticalCount > 0 && (
                <span className="rs-tab-count">({criticalCount})</span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onRoleChange('admin')}
              className={`rs-role-tab ${activeRole === 'admin' ? 'is-active' : ''}`}
            >
              Admin Impact View
            </button>
          </nav>

          {/* City Selector */}
          <div>
            <label htmlFor="city-selector" className="rs-sr-only">
              Select monitoring city
            </label>
            <select
              id="city-selector"
              value={selectedCityId}
              onChange={(e) => onCityChange(e.target.value as CityOption['id'])}
              className="rs-city-select"
            >
              {CITIES.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mobile Role Tab Switcher */}
        <nav aria-label="Mobile role view switcher" className="rs-role-tabs rs-role-tabs-mobile">
          <button
            type="button"
            onClick={() => onRoleChange('caretaker')}
            className={`rs-role-tab ${activeRole === 'caretaker' ? 'is-active' : ''}`}
          >
            Caretaker Field{criticalCount > 0 ? ` (${criticalCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => onRoleChange('admin')}
            className={`rs-role-tab ${activeRole === 'admin' ? 'is-active' : ''}`}
          >
            Admin Impact
          </button>
        </nav>
      </div>
    </header>
  );
};

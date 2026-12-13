import React from 'react';

interface IconProps {
  className?: string;
}

export const RootSentryMark: React.FC<IconProps> = ({ className = 'rs-icon-brand' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="28" height="28" rx="7" fill="#15803D" />
    <path
      d="M14 6.5C10.5 9.2 9 12.1 9 14.8C9 17.5 11.2 19.5 14 19.5C16.8 19.5 19 17.5 19 14.8C19 12.1 17.5 9.2 14 6.5Z"
      fill="#DCFCE7"
    />
    <path
      d="M14 11.5V22.5M14 19.5L10.5 22M14 19.5L17.5 22"
      stroke="#15803D"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8 22.5H20"
      stroke="#86EFAC"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeDasharray="2 2"
    />
  </svg>
);

export const AlertTriangleIcon: React.FC<IconProps> = ({ className = 'rs-icon-sm' }) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path
      d="M8.57 3.45L2.27 14.37C1.65 15.44 2.42 16.75 3.66 16.75H16.34C17.58 16.75 18.35 15.44 17.73 14.37L11.43 3.45C10.81 2.38 9.19 2.38 8.57 3.45Z"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path d="M10 7.5V11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    <circle cx="10" cy="13.75" r="0.9" fill="currentColor" />
  </svg>
);

export const CheckCircleIcon: React.FC<IconProps> = ({ className = 'rs-icon-sm' }) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.7" />
    <path
      d="M6.8 10.2L8.9 12.3L13.4 7.8"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SlidersIcon: React.FC<IconProps> = ({ className = 'rs-icon-sm' }) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path
      d="M3.5 5.5H16.5M3.5 10H16.5M3.5 14.5H16.5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle cx="7" cy="5.5" r="2" fill="currentColor" />
    <circle cx="13" cy="10" r="2" fill="currentColor" />
    <circle cx="8.5" cy="14.5" r="2" fill="currentColor" />
  </svg>
);

export const ChevronDownIcon: React.FC<IconProps> = ({ className = 'rs-icon-sm' }) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path
      d="M5.5 7.75L10 12.25L14.5 7.75"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DropletIcon: React.FC<IconProps> = ({ className = 'rs-icon-sm' }) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path
      d="M10 2.75C10 2.75 4.75 8.5 4.75 12.25C4.75 15.15 7.1 17.5 10 17.5C12.9 17.5 15.25 15.15 15.25 12.25C15.25 8.5 10 2.75 10 2.75Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

export const CameraIcon: React.FC<IconProps> = ({ className = 'rs-icon-sm' }) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path
      d="M3 7C3 6.17 3.67 5.5 4.5 5.5H6.5L7.6 4H12.4L13.5 5.5H15.5C16.33 5.5 17 6.17 17 7V14.5C17 15.33 16.33 16 15.5 16H4.5C3.67 16 3 15.33 3 14.5V7Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="10" cy="10.75" r="2.75" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

export const RefreshIcon: React.FC<IconProps> = ({ className = 'rs-icon-sm' }) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path
      d="M16.25 10A6.25 6.25 0 1 1 14.4 5.55M16.25 4V7.25H13"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ className = 'rs-icon-sm' }) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path
      d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

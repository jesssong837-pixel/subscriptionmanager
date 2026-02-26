import { useState } from 'react';
import { getServiceInitials } from '../../types';

interface Props {
  name: string;
  color: string;
  website?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE = {
  sm: 'w-8 h-8 rounded-lg text-xs',
  md: 'w-10 h-10 rounded-xl text-sm',
  lg: 'w-11 h-11 rounded-xl text-base',
};

type Stage = 'clearbit' | 'google' | 'favicon' | 'initials';

function getDomain(website: string): string {
  return website
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0];
}

const NEXT_STAGE: Record<Stage, Stage> = {
  clearbit: 'google',
  google:   'favicon',
  favicon:  'initials',
  initials: 'initials',
};

export default function ServiceLogo({ name, color, website, size = 'md', className = '' }: Props) {
  const [stage, setStage] = useState<Stage>(website ? 'clearbit' : 'initials');
  const initials = getServiceInitials(name || '?');

  if (stage !== 'initials' && website) {
    const domain = getDomain(website);

    const src =
      stage === 'clearbit' ? `https://logo.clearbit.com/${domain}` :
      stage === 'google'   ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128` :
                             `https://${domain}/favicon.ico`;

    return (
      <div className={`${SIZE[size]} flex-shrink-0 flex items-center justify-center bg-white border border-gray-100 overflow-hidden ${className}`}>
        <img
          src={src}
          alt={name}
          className="w-full h-full object-contain p-1"
          onError={() => setStage(NEXT_STAGE[stage])}
        />
      </div>
    );
  }

  return (
    <div
      className={`${SIZE[size]} flex-shrink-0 flex items-center justify-center text-white font-bold ${className}`}
      style={{ backgroundColor: color }}
    >
      {initials}
    </div>
  );
}

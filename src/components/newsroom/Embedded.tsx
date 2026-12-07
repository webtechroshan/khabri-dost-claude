import React, { useState } from 'react';
import { PageHead } from './context';
import { MediaLibrary } from './MediaLibrary';
import { EPaperManager } from './EPaperManager';
import { LiveManager } from './LiveManager';

/** Live coverage (editors). */
export const LiveScreen: React.FC = () => <LiveManager />;

/** Media: image library and the e-paper editions. */
export const MediaScreen: React.FC<{ initialTab?: string }> = ({ initialTab }) => {
  const [tab, setTab] = useState<'library' | 'epaper'>(initialTab === 'epaper' ? 'epaper' : 'library');
  return (
    <div className="kd-nr__page">
      <PageHead title="Media" sub="Use only images, videos and PDFs the newsroom has the right to publish." />
      <div className="kd-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'library'} onClick={() => setTab('library')}>
          Image library
        </button>
        <button type="button" role="tab" aria-selected={tab === 'epaper'} onClick={() => setTab('epaper')}>
          E-paper
        </button>
      </div>
      {tab === 'library' ? <MediaLibrary /> : <EPaperManager />}
    </div>
  );
};

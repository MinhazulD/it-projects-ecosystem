import React, { useState } from 'react';
import { Search, Image, Code, File, Download, Filter, Trash2 } from 'lucide-react';
import { SharedFile, AssetType } from '../types';

interface SharedGalleryProps {
  files: SharedFile[];
  onDeleteFile?: (id: string) => void;
  currentUserUsername?: string;
}

export const SharedGallery: React.FC<SharedGalleryProps> = ({
  files,
  onDeleteFile,
  currentUserUsername,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | AssetType>('all');

  const filteredFiles = files.filter((file) => {
    const matchesSearch =
      file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      file.senderUsername.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = activeFilter === 'all' || file.type === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const getFileIcon = (type: AssetType) => {
    switch (type) {
      case 'image':
        return <Image size={18} />;
      case 'json':
        return <Code size={18} />;
      case 'pdf':
        return <File size={18} />;
    }
  };

  const triggerDownload = (file: SharedFile) => {
    let dataUrl = '';
    if (file.type === 'image') {
      dataUrl = file.content;
    } else if (file.type === 'json') {
      dataUrl = `data:application/json;charset=utf-8,${encodeURIComponent(file.content)}`;
    } else {
      dataUrl = `data:application/pdf;charset=utf-8,${encodeURIComponent(file.content)}`;
    }

    const element = document.createElement('a');
    element.setAttribute('href', dataUrl);
    element.setAttribute('download', file.name);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div id="shared-data-panel" className="flex-1 flex flex-col bg-white">
      {/* Gallery Header */}
      <div className="border-b border-black p-4 bg-white flex items-center justify-between">
        <div>
          <h2 className="text-sm font-mono font-bold tracking-tight uppercase flex items-center gap-1.5 text-black">
            <span className="h-2 w-2 bg-black animate-pulse"></span>
            SHARED_DATA_VAULT
          </h2>
          <p className="text-[10px] text-neutral-500 font-mono mt-0.5 uppercase">
            Isolated index of media files, custom parameters, and document briefs with downsampled visual previews.
          </p>
        </div>
        <div className="font-mono text-[9px] text-neutral-400 bg-neutral-100 px-2 py-1 border border-neutral-300">
          SECURE SECTOR INDEX: {filteredFiles.length} ACTIVE ATTACHMENTS
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="border-b border-black p-4 font-mono flex flex-col md:flex-row gap-3">
        {/* Search */}
        <div className="flex-1 flex border border-black">
          <div className="border-r border-black p-2 flex items-center justify-center bg-neutral-50">
            <Search size={14} />
          </div>
          <input
            id="gallery-search-input"
            type="text"
            placeholder="Search files by name or sender username..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-white text-black px-3 py-1.5 text-xs rounded-none focus:outline-none placeholder-neutral-400"
          />
        </div>

        {/* Filter categories */}
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-[10px] font-bold text-neutral-400 uppercase mr-1">Filter:</span>
          {(['all', 'image', 'json', 'pdf'] as const).map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`text-[9px] px-2 py-1 border transition-all uppercase font-bold cursor-pointer ${
                  isActive 
                    ? 'border-black bg-black text-white' 
                    : 'border-neutral-200 bg-white text-neutral-700 hover:border-black hover:text-black'
                }`}
              >
                {filter === 'all' ? 'All Data' : `${filter}s`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid gallery */}
      <div id="shared-data-grid" className="flex-1 overflow-y-auto p-4 bg-neutral-50 scrollbar-thin">
        {filteredFiles.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed border-neutral-300 bg-white font-mono p-8 rounded-none">
            <Filter size={24} className="mx-auto text-neutral-400 mb-2" />
            <h3 className="font-bold text-xs uppercase text-neutral-700">No matching assets found</h3>
            <p className="text-[10px] text-neutral-400 mt-1 max-w-sm mx-auto leading-normal uppercase">
              Expand parameters or upload raw telemetry vectors in World Chat to populate the database indexes.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredFiles.map((file) => {
              const isMine = currentUserUsername && file.senderUsername === currentUserUsername;
              return (
                <div 
                  key={file.id} 
                  className="border-2 border-black bg-white flex flex-col p-4 relative group hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-transform duration-100"
                  style={{ borderRadius: '0px' }}
                >
                  {/* File card top row */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="p-1.5 border border-black bg-neutral-50 text-black">
                      {getFileIcon(file.type)}
                    </span>
                    <div className="text-right font-mono text-[9px] text-neutral-400">
                      <div>{file.sizeKb.toFixed(1)} KB</div>
                      <div className="uppercase">{file.type} FORMAT</div>
                    </div>
                  </div>

                  {/* Primary text details */}
                  <div className="flex-1 font-mono mb-4 text-left">
                    <h4 className="font-bold text-xs text-black truncate max-w-[200px]" title={file.name}>
                      {file.name}
                    </h4>
                    <p className="text-[9px] text-neutral-400 uppercase mt-1">
                      Uploaded by: <span className="text-black font-semibold">@{file.senderUsername}</span>
                    </p>
                    <p className="text-[8px] text-neutral-400 uppercase leading-none mt-0.5">
                      Date: {new Date(file.timestamp).toLocaleString()}
                    </p>
                  </div>

                  {/* Inner preview box */}
                  <div className="mb-4 border border-neutral-200 bg-neutral-50 p-2 overflow-hidden max-h-36 flex items-center justify-center relative rounded-none">
                    {file.type === 'image' && (
                      <img 
                        src={file.content} 
                        alt="Preview" 
                        className="max-h-24 max-w-full object-contain grayscale contrast-125 saturate-0"
                        referrerPolicy="no-referrer"
                      />
                    )}

                    {file.type === 'json' && (
                      <pre className="text-[7.5px] font-mono text-neutral-500 overflow-hidden line-clamp-4 select-none w-full text-left">
                        {file.content}
                      </pre>
                    )}

                    {file.type === 'pdf' && (
                      <div className="flex flex-col items-center gap-1 py-1">
                        <span className="border border-neutral-300 p-2 bg-white flex items-center justify-center font-bold text-[9px] select-none text-neutral-500">
                          PDF/DOC
                        </span>
                        <span className="text-[8px] text-neutral-400 font-bold uppercase truncate max-w-[150px] italic">
                          Aoto Briefing Vector
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Download Action row */}
                  <div className="flex gap-2 font-mono">
                    <button
                      onClick={() => triggerDownload(file)}
                      className="flex-1 border-2 border-black bg-black text-white hover:bg-white hover:text-black font-bold uppercase py-1.5 text-[9px] tracking-wide transition-colors duration-150 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download size={11} />
                      Download Object
                    </button>

                    {isMine && onDeleteFile && (
                      <button
                        onClick={() => onDeleteFile(file.id)}
                        className="border border-neutral-300 hover:border-black text-neutral-500 hover:text-black px-2 py-1.5 flex items-center justify-center transition-colors cursor-pointer"
                        title="Purge artifact"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

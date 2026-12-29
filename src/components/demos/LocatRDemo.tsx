import React, { useCallback, useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import PlayToggle from './PlayToggle';
import { QR_SIZE, SEARCHES, qrPath, search } from './locatr';
import type { StudentRecord } from './locatr';
import { useDemo } from './useDemo';

const LOOK_MS = 1000;
const TYPE_MS = 230;
const OPEN_MS = 800;
const HOLD_MS = 3800;

const FLOORS = ['Upper', 'Lower'] as const;

/** The records room from the front, with the record's floor lit. */
const Building: React.FC<{ floor: StudentRecord['floor'] }> = ({ floor }) => (
  <svg viewBox="0 0 120 92" aria-hidden="true" className="h-full max-h-[110px] w-auto max-w-full">
    <path d="M6 14L60 2l54 12z" fill="#1a1851" />
    {FLOORS.map((name, i) => {
      const lit = name === floor;
      return (
        <g key={name} transform={`translate(10 ${14 + i * 38})`}>
          <rect width="100" height="36" fill={lit ? '#fbb615' : '#f1f5f9'} stroke="#cbd5e1" />
          {[0, 1, 2, 3, 4].map((shelf) => (
            <path key={shelf} d={`M${9 + shelf * 17} 8h13v20h-13zM${9 + shelf * 17} 18h13`} fill="#fff" stroke={lit ? '#1a1851' : '#cbd5e1'} />
          ))}
          {lit && <path d="M43 8h13v10H43z" fill="#1a1851" />}
        </g>
      );
    })}
  </svg>
);

const LocatRDemo: React.FC = () => {
  const [query, setQuery] = useState('');
  const [opened, setOpened] = useState<StudentRecord | null>(null);
  const [turn, setTurn] = useState(0);

  const clear = useCallback(() => {
    setQuery('');
    setOpened(null);
  }, []);
  const reset = useCallback(() => {
    clear();
    setTurn(0);
  }, [clear]);
  const { rootRef, takenOver, autoplaying, running, takeOver, togglePlay } = useDemo(reset);

  const results = search(query);

  useEffect(() => {
    if (!running) return;
    const wanted = SEARCHES[turn];
    const [wait, next]: [number, () => void] = opened
      ? [HOLD_MS, () => { clear(); setTurn((turn + 1) % SEARCHES.length); }]
      : !wanted.startsWith(query)
        ? [LOOK_MS, clear]
        : query.length < wanted.length
          ? [query ? TYPE_MS : LOOK_MS, () => setQuery(wanted.slice(0, query.length + 1))]
          : [OPEN_MS, () => setOpened(search(wanted)[0])];
    const timer = setTimeout(next, wait);
    return () => clearTimeout(timer);
  }, [running, turn, query, opened, clear]);

  const close = () => {
    takeOver();
    setOpened(null);
    rootRef.current?.querySelector('input')?.focus({ preventScroll: true });
  };

  const ring = 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1a1851]';

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label="LocatR demo: search sample students to find where their record is kept"
      tabIndex={-1}
      onClick={takeOver}
      className="relative flex h-full w-full flex-col overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-white text-[#0f172a] outline-none"
    >
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-[#e2e8f0] bg-[#f8fafc] pl-3.5 pr-1.5 select-none">
        <span className="text-[15px] font-extrabold tracking-[-0.03em] text-[#1a1851]">
          Locat<span className="text-[#d97706]">R</span>
        </span>
        <span className="ml-auto text-[11px] text-[#5b6779]">Sample records</span>
        <PlayToggle
          autoplaying={autoplaying}
          onToggle={togglePlay}
          className="text-[#5b6779] hover:text-[#1a1851] focus-visible:outline-2 focus-visible:outline-[#1a1851]"
        />
      </div>

      <div className="relative flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          <label className="m-3 mb-2 flex h-11 shrink-0 items-center gap-2 rounded-[8px] border border-[#cbd5e1] px-3 focus-within:border-[#1a1851] focus-within:outline-1 focus-within:outline-[#1a1851]">
            <Search className="h-4 w-4 shrink-0 stroke-[1.75] text-[#5b6779]" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onFocus={takeOver}
              onChange={(e) => {
                takeOver();
                setQuery(e.target.value);
                setOpened(null);
              }}
              maxLength={24}
              autoComplete="off"
              spellCheck={false}
              aria-label="Search sample students by ID or name"
              placeholder="Search ID or name..."
              // 16px on phones keeps iOS from zooming in
              className="w-full min-w-0 bg-transparent text-[16px] outline-none placeholder:text-[#64748b] sm:text-[13px]"
            />
          </label>
          <ul className="min-h-0 flex-1 px-3">
            {results.map((student) => (
              <li key={student.id}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    takeOver();
                    setOpened(student);
                  }}
                  aria-pressed={opened?.id === student.id}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-[6px] px-2 text-left transition-colors duration-150 cursor-pointer ${ring} ${
                    opened?.id === student.id ? 'bg-[#e8eaf6]' : 'hover:bg-[#f1f5f9]'
                  }`}
                >
                  <span className="shrink-0 font-mono text-[11px] text-[#1a1851]">{student.id}</span>
                  <span className="truncate text-[13px] font-medium">{student.name}</span>
                </button>
              </li>
            ))}
            {results.length === 0 && <li className="px-2 py-4 text-[12px] text-[#5b6779]">No matching students found.</li>}
          </ul>
          <p aria-hidden="true" className="flex h-7 shrink-0 items-center px-5 text-[11px] text-[#5b6779] select-none">
            {takenOver ? 'Try a name or part of an ID' : 'Type in the search box to try it'}
          </p>
        </div>

        {/* The record: beside the list, or over it on phones */}
        <div
          className={`absolute inset-0 z-10 flex-col items-center justify-center gap-2 border-l border-[#e2e8f0] bg-[#f8fafc] p-3 text-center sm:static sm:flex sm:w-[44%] sm:shrink-0 ${
            opened ? 'flex' : 'hidden'
          }`}
        >
          {opened ? (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  close();
                }}
                aria-label="Close record"
                className={`absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-[#5b6779] cursor-pointer sm:hidden ${ring}`}
              >
                <X className="h-4 w-4" />
              </button>
              <div>
                <p className="text-[14px] font-bold leading-tight text-[#1a1851]">{opened.name}</p>
                <p className="text-[11px] text-[#5b6779]">{opened.program}</p>
              </div>
              <div key={opened.id} className="flex min-h-0 w-full flex-1 items-center justify-center animate-in fade-in zoom-in-95 duration-300 motion-reduce:animate-none">
                <Building floor={opened.floor} />
              </div>
              <div className="flex w-full items-center justify-center gap-3">
                <svg viewBox={`-2 -2 ${QR_SIZE + 4} ${QR_SIZE + 4}`} role="img" aria-label="QR code for this sample record" className="h-[84px] w-[84px] shrink-0 bg-white" shapeRendering="crispEdges">
                  <path d={qrPath(opened.qr)} fill="#000" />
                </svg>
                <p className="text-left text-[13px] font-bold leading-tight text-[#1a1851]">
                  {opened.floor === 'Upper' ? '↑' : '↓'} {opened.floor} Floor
                </p>
              </div>
            </>
          ) : (
            <p className="px-4 text-[12px] leading-relaxed text-[#5b6779]">Find a student to see which floor their record is on.</p>
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {takenOver
          ? opened
            ? `${opened.name}, ${opened.floor} Floor.`
            : query && `${results.length} ${results.length === 1 ? 'student' : 'students'} found.`
          : ''}
      </p>
    </div>
  );
};

export default LocatRDemo;

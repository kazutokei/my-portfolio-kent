import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, FileText } from 'lucide-react';
import PlayToggle from './PlayToggle';
import { DOCUMENTS, STAGES, START, TRACK, advance, choose } from './irequest';
import type { RequestState } from './irequest';
import { useDemo } from './useDemo';

const CHOOSE_MS = 1500;
const STEP_MS = 1650;
const DONE_MS = 2200;

const SIDES = [
  { id: 'student', name: 'Student' },
  { id: 'registrar', name: 'Registrar' },
] as const;

const IRequestDemo: React.FC = () => {
  const [state, setState] = useState<RequestState>(START);
  const [message, setMessage] = useState('');
  const actionRef = useRef<HTMLButtonElement>(null);

  const reset = useCallback(() => {
    setState(START);
    setMessage('');
  }, []);
  const { rootRef, takenOver, autoplaying, running, takeOver, togglePlay } = useDemo(reset);

  const { document: chosen, stage } = state;
  const current = stage === null ? null : STAGES[stage];
  const { name, fee } = DOCUMENTS[chosen];

  useEffect(() => {
    if (!running) return;
    const wait = stage === null ? CHOOSE_MS : stage === STAGES.length - 1 ? DONE_MS : STEP_MS;
    const timer = setTimeout(() => setState(advance), wait);
    return () => clearTimeout(timer);
  }, [running, stage, chosen]);

  const say = (next: RequestState) =>
    setMessage(next.stage === null ? 'Choose a document.' : `${DOCUMENTS[next.document].name}: ${STAGES[next.stage].status}.`);

  const pickDocument = (index: number) => {
    takeOver();
    const next = choose(state, index);
    setState(next);
    say(next);
    // The list is about to disappear, so hand its focus to the request
    requestAnimationFrame(() => actionRef.current?.focus({ preventScroll: true }));
  };

  const act = () => {
    takeOver();
    const next = advance(state);
    setState(next);
    say(next);
    if (next.stage === null) rootRef.current?.focus({ preventScroll: true });
  };

  const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a1f63]';

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label="iREQUEST demo: follow a document request from start to finish"
      tabIndex={-1}
      onClick={takeOver}
      className="relative flex h-full w-full flex-col overflow-hidden rounded-[8px] border border-[#e5e7ef] bg-[#f8f9fc] text-[#1f2937] outline-none select-none"
    >
      <div className="flex h-11 shrink-0 items-center border-b border-[#e5e7ef] bg-white pl-3.5 pr-1.5">
        <span className="text-[15px] font-extrabold tracking-[-0.03em] text-[#1a1f63]">
          <span className="text-[#f59e0b]">i</span>REQUEST
        </span>
        <span className="ml-auto text-[11px] text-[#5b6474]">Sample request</span>
        <PlayToggle
          autoplaying={autoplaying}
          onToggle={togglePlay}
          className="text-[#5b6474] hover:text-[#1a1f63] focus-visible:outline-2 focus-visible:outline-[#1a1f63]"
        />
      </div>

      {/* Tracker */}
      <ol className="grid shrink-0 grid-cols-4 px-2 pt-3 sm:px-6">
        {TRACK.map((label, i) => {
          const reached = current !== null && i <= current.track;
          const passed = current !== null && (i < current.track || current.status === 'Released');
          return (
            <li key={label} className="relative flex flex-col items-center gap-1" aria-current={current?.track === i ? 'step' : undefined}>
              {i > 0 && (
                <span aria-hidden="true" className="absolute right-1/2 top-[9px] h-0.5 w-full bg-[#dfe3ee]">
                  <span
                    className={`block h-full origin-left bg-[#1a1f63] transition-transform duration-500 motion-reduce:transition-none ${reached ? '' : 'scale-x-0'}`}
                  />
                </span>
              )}
              <span
                className={`relative z-10 flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors duration-300 ${
                  passed
                    ? 'border-[#1a1f63] bg-[#1a1f63] text-white'
                    : reached
                      ? 'border-[#1a1f63] bg-[#facc15]'
                      : 'border-[#dfe3ee] bg-white'
                }`}
              >
                {passed && <Check className="h-3 w-3 stroke-[3]" />}
              </span>
              <span className={`text-[10px] font-semibold sm:text-[11px] ${reached ? 'text-[#1a1f63]' : 'text-[#6b7280]'}`}>{label}</span>
            </li>
          );
        })}
      </ol>

      <div className="relative m-3 min-h-0 flex-1">
        {/* Two sides, and one request that sits with whoever has to act */}
        <div className={`flex h-full flex-col justify-between sm:grid sm:grid-cols-2 sm:gap-2 ${current ? '' : 'invisible'}`}>
          {SIDES.map((side) => (
            <div key={side.id} className="flex h-11 items-center justify-between gap-2 rounded-[12px] border border-dashed border-[#cfd5e4] px-3 sm:h-auto sm:flex-col sm:items-start sm:p-2.5">
              <span className="text-[11px] font-semibold text-[#5b6474]">{side.name}</span>
              <span className="text-[11px] text-[#5b6474] sm:m-auto sm:px-2 sm:text-center">
                {current && current.side !== side.id ? current.waiting : ''}
              </span>
            </div>
          ))}
        </div>

        {current ? (
          <div
            className={`absolute left-0 top-0 h-[calc(100%-52px)] w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:h-full sm:w-[calc(50%-4px)] sm:p-2 sm:pt-7 ${
              current.side === 'registrar'
                ? 'translate-y-[52px] sm:translate-x-[calc(100%+8px)] sm:translate-y-0'
                : ''
            }`}
          >
            <div className="flex h-full flex-col justify-between gap-1.5 rounded-[10px] border border-[#e5e7ef] bg-white p-2.5 shadow-[0_8px_20px_rgba(26,31,99,0.12)] sm:p-3">
              <div className="flex min-w-0 items-start gap-2.5">
                <FileText className="hidden h-8 w-8 shrink-0 stroke-[1.25] text-[#1a1f63] sm:block" />
                <div className="min-w-0 flex-1">
                  <p aria-hidden="true" className="pb-1 text-[11px] font-semibold text-[#5b6474] sm:hidden">
                    {SIDES.find((side) => side.id === current.side)?.name}
                  </p>
                  <p className="text-[13px] font-bold">{name}</p>
                  <p className="text-[11px] text-[#5b6474]">Total fee ₱{fee}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold sm:hidden ${
                    current.status === 'Released' ? 'bg-[#166534] text-white' : 'bg-[#fef3c7] text-[#7c4a03]'
                  }`}
                >
                  {current.status}
                </span>
              </div>
              <span
                className={`hidden self-start rounded-full px-2.5 py-1 text-[11px] font-bold sm:inline ${
                  current.status === 'Released' ? 'bg-[#166534] text-white' : 'bg-[#fef3c7] text-[#7c4a03]'
                }`}
              >
                {current.status}
              </span>
              <button
                ref={actionRef}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  act();
                }}
                className={`h-11 w-full shrink-0 rounded-[8px] bg-[#1a1f63] text-[13px] font-bold text-white transition-colors duration-150 cursor-pointer hover:bg-[#2a3085] ${ring}`}
              >
                {current.action}
              </button>
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <p className="text-[14px] font-bold text-[#1a1f63]">Which document do you need?</p>
            <div className="grid w-full max-w-[460px] gap-2 sm:grid-cols-3">
              {DOCUMENTS.map((item, i) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    pickDocument(i);
                  }}
                  className={`flex min-h-11 items-center justify-between gap-1 rounded-[10px] border bg-white px-3 py-2 text-left transition-colors duration-150 cursor-pointer hover:border-[#1a1f63] sm:min-h-[92px] sm:flex-col sm:items-start ${ring} ${
                    i === chosen && !takenOver ? 'border-[#1a1f63]' : 'border-[#dfe3ee]'
                  }`}
                >
                  <span className="text-[12px] font-bold leading-snug">{item.name}</span>
                  <span className="text-[11px] text-[#5b6474]">₱{item.fee}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <p
        aria-hidden="true"
        className={`flex h-7 shrink-0 items-start justify-center text-[11px] text-[#5b6474] ${takenOver && current ? 'invisible' : ''}`}
      >
        <span className="pointer-coarse:hidden">Click to try both sides</span>
        <span className="hidden pointer-coarse:inline">Tap to try both sides</span>
      </p>
      <p className="sr-only" aria-live="polite">
        {message}
      </p>
    </div>
  );
};

export default IRequestDemo;

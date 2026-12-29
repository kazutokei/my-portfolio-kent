import React, { useCallback, useEffect, useState } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import { Calendar, Check, Columns3, List, Star } from 'lucide-react';
import { EASE_EDITORIAL } from '../EditorialPrimitives';
import PlayToggle from './PlayToggle';
import { SCRIPT, START, setView, toggleDone, toggleImportant } from './alisto';
import type { DemoTask, TaskState, TaskView } from './alisto';
import { useDemo } from './useDemo';

const STEP_MS = 1700;
const END_MS = 3000;

const VIEWS: { id: TaskView; name: string; Icon: typeof List }[] = [
  { id: 'list', name: 'List', Icon: List },
  { id: 'board', name: 'Board', Icon: Columns3 },
];

const AlistoDemo: React.FC = () => {
  const [state, setState] = useState<TaskState>(START);
  const [step, setStep] = useState(0);
  const [message, setMessage] = useState('');

  const reset = useCallback(() => {
    setState(START);
    setStep(0);
    setMessage('');
  }, []);
  const { rootRef, takenOver, autoplaying, running, takeOver, togglePlay } = useDemo(reset);

  useEffect(() => {
    if (!running) return;
    const finished = step >= SCRIPT.length;
    const timer = setTimeout(
      () => {
        if (finished) return reset();
        setState(SCRIPT[step]);
        setStep(step + 1);
      },
      finished ? END_MS : STEP_MS
    );
    return () => clearTimeout(timer);
  }, [running, step, reset]);

  const { tasks, view } = state;
  const done = tasks.filter((task) => task.done);
  const board = view === 'board';

  const change = (next: TaskState, note: string) => {
    takeOver();
    setState(next);
    setMessage(note);
  };

  const ring = 'focus-visible:outline-2 focus-visible:outline-[#007AFF]';

  const row = (task: DemoTask) => (
    <motion.li
      key={task.id}
      layout="position"
      layoutId={`alisto-${task.id}`}
      // Cards travel on the board; full-width rows would fly past the edge
      transition={{ duration: board ? 0.45 : 0, ease: EASE_EDITORIAL }}
      className={`flex items-center rounded-[10px] border border-[#e2e8f0] pr-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${task.done ? 'bg-[#f8fafc]' : 'bg-white'}`}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={task.done}
        aria-label={task.title}
        onClick={(e) => {
          e.stopPropagation();
          change(toggleDone(state, task.id), `${task.title} ${task.done ? 'is back in To Do' : 'completed'}.`);
        }}
        className={`flex min-h-12 min-w-0 flex-1 items-center gap-2.5 rounded-[10px] py-1 pl-3 text-left cursor-pointer sm:min-h-[50px] ${ring}`}
      >
        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-150 ${
            task.done ? 'border-[#28C858] bg-[#28C858] text-white' : 'border-[#94a3b8] bg-white'
          }`}
        >
          {task.done && <Check className="h-3 w-3 stroke-[3]" />}
        </span>
        <span className="min-w-0">
          <span className={`block text-[12px] font-semibold leading-tight sm:text-[13px] ${task.done ? 'text-[#64748b] line-through' : ''}`}>
            {task.title}
          </span>
          <span className={`mt-0.5 items-center gap-1 text-[11px] text-[#5b6779] ${board ? 'hidden sm:flex' : 'flex'}`}>
            <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{task.due}</span>
          </span>
        </span>
      </button>
      <button
        type="button"
        aria-pressed={task.important}
        aria-label={`Important: ${task.title}`}
        onClick={(e) => {
          e.stopPropagation();
          change(toggleImportant(state, task.id), `${task.title} ${task.important ? 'is no longer' : 'marked as'} important.`);
        }}
        className={`h-11 w-9 shrink-0 items-center justify-center rounded-[8px] cursor-pointer ${ring} ${board ? 'hidden sm:flex' : 'flex'}`}
      >
        <Star className={`h-4 w-4 stroke-[1.75] ${task.important ? 'fill-[#fbbf24] text-[#fbbf24]' : 'text-[#94a3b8]'}`} />
      </button>
    </motion.li>
  );

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label="AListō demo: check off sample tasks in a list or on a board"
      tabIndex={-1}
      onClick={takeOver}
      className="relative flex h-full w-full flex-col overflow-hidden rounded-[8px] border border-[#dbe7f3] bg-[#F6F9FC] text-[#252b42] outline-none select-none"
    >
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-[#e2e8f0] bg-white pl-3.5 pr-1.5">
        <span className="text-[15px] font-extrabold tracking-[-0.03em] text-[#007AFF]">AListō</span>
        <div role="group" aria-label="Layout" className="ml-auto flex">
          {VIEWS.map(({ id, name, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={(e) => {
                e.stopPropagation();
                change(setView(state, id), `${name} view.`);
              }}
              className={`group flex h-11 items-center px-0.5 cursor-pointer outline-none`}
            >
              <span
                className={`flex h-7 items-center gap-1.5 rounded-[7px] px-2.5 text-[12px] font-semibold transition-colors duration-150 group-focus-visible:outline-2 group-focus-visible:outline-[#007AFF] ${
                  view === id ? 'bg-[#e5f1ff] text-[#0057B8]' : 'text-[#5b6779] group-hover:text-[#252b42]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
                {name}
              </span>
            </button>
          ))}
        </div>
        <PlayToggle
          autoplaying={autoplaying}
          onToggle={togglePlay}
          className="text-[#5b6779] hover:text-[#252b42] focus-visible:outline-2 focus-visible:outline-[#007AFF]"
        />
      </div>

      <LayoutGroup id="alisto-demo">
        <div className="min-h-0 flex-1 p-3">
          {board ? (
            <div className="grid h-full grid-cols-2 gap-2">
              {(['To Do', 'Completed'] as const).map((name) => {
                const column = name === 'Completed' ? done : tasks.filter((task) => !task.done);
                return (
                  <div key={name} className="flex min-w-0 flex-col gap-2 rounded-[12px] bg-[#e9eff6] p-2">
                    <p className="flex items-center gap-1.5 px-1 text-[11px] font-semibold">
                      <span className={`h-2 w-2 rounded-full ${name === 'Completed' ? 'bg-[#28C858]' : 'bg-[#007AFF]'}`} />
                      {name}
                    </p>
                    <ul aria-label={name} className="space-y-1.5">{column.map(row)}</ul>
                  </div>
                );
              })}
            </div>
          ) : (
            <ul aria-label="All Tasks" className="mx-auto max-w-[420px] space-y-1.5 animate-in fade-in duration-300 motion-reduce:animate-none">{tasks.map(row)}</ul>
          )}
        </div>
      </LayoutGroup>

      <p aria-hidden="true" className="flex h-8 shrink-0 items-start justify-center text-[11px] text-[#5b6779]">
        {done.length === tasks.length ? (
          'All clear for today'
        ) : takenOver ? (
          `${done.length} of ${tasks.length} done`
        ) : (
          <>
            <span className="pointer-coarse:hidden">Click a task to try it</span>
            <span className="hidden pointer-coarse:inline">Tap a task to try it</span>
          </>
        )}
      </p>
      <p className="sr-only" aria-live="polite">
        {message}
      </p>
    </div>
  );
};

export default AlistoDemo;

export interface DemoTask {
  id: number;
  title: string;
  due: string;
  important: boolean;
  done: boolean;
}

export type TaskView = 'list' | 'board';

export interface TaskState {
  tasks: DemoTask[];
  view: TaskView;
}

export const START: TaskState = {
  view: 'list',
  tasks: [
    { id: 1, title: 'Submit lab report', due: 'Today, 5:00 PM', important: true, done: false },
    { id: 2, title: 'Water the plants', due: 'Today', important: false, done: false },
    { id: 3, title: 'Review pull request', due: 'Tomorrow, 10:00 AM', important: true, done: false },
    { id: 4, title: 'Plan study group', due: 'Friday', important: false, done: false },
  ],
};

const change = (state: TaskState, id: number, edit: (task: DemoTask) => DemoTask): TaskState => ({
  ...state,
  tasks: state.tasks.map((task) => (task.id === id ? edit(task) : task)),
});

export const toggleDone = (state: TaskState, id: number) =>
  change(state, id, (task) => ({ ...task, done: !task.done }));

export const toggleImportant = (state: TaskState, id: number) =>
  change(state, id, (task) => ({ ...task, important: !task.important }));

export const setView = (state: TaskState, view: TaskView): TaskState => ({ ...state, view });

/** What autoplay does, one step at a time. After the last step it starts over. */
export const SCRIPT: ((state: TaskState) => TaskState)[] = [
  (state) => toggleDone(state, 1),
  (state) => toggleDone(state, 2),
  (state) => setView(state, 'board'),
  (state) => toggleDone(state, 3),
];

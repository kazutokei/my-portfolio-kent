export const DOCUMENTS = [
  { name: 'Certification of Grades', fee: 80 },
  { name: 'Evaluation', fee: 50 },
  { name: 'Form 137', fee: 100 },
] as const;

export const TRACK = ['Pending', 'To Pay', 'To Claim', 'Released'] as const;

type Side = 'student' | 'registrar';

/** Each stage waits for one side; `action` is what that side does to move the request on. */
export const STAGES: {
  status: string;
  /** Position on the tracker */
  track: number;
  side: Side;
  action: string;
  /** What the waiting side sees */
  waiting: string;
}[] = [
  { status: 'Pending', track: 0, side: 'registrar', action: 'Approve request', waiting: 'Sent. Waiting for approval.' },
  { status: 'To Pay', track: 1, side: 'student', action: 'Upload payment', waiting: 'Approved. Waiting for payment.' },
  { status: 'Verifying Payment', track: 1, side: 'registrar', action: 'Confirm payment', waiting: 'Receipt sent.' },
  { status: 'To Claim', track: 2, side: 'registrar', action: 'Release document', waiting: 'Paid. Ready to claim.' },
  { status: 'Released', track: 3, side: 'student', action: 'Request another', waiting: 'Document released.' },
];

export interface RequestState {
  document: number;
  /** null while the student is still choosing */
  stage: number | null;
}

export const START: RequestState = { document: 0, stage: null };

export const choose = (state: RequestState, document: number): RequestState =>
  state.stage === null && DOCUMENTS[document] ? { document, stage: 0 } : state;

/** The last stage leads back to choosing, with the next document lined up. */
export function advance({ document, stage }: RequestState): RequestState {
  if (stage === null) return { document, stage: 0 };
  return stage < STAGES.length - 1
    ? { document, stage: stage + 1 }
    : { document: (document + 1) % DOCUMENTS.length, stage: null };
}

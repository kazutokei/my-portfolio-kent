export interface StudentRecord {
  id: string;
  name: string;
  program: string;
  floor: 'Upper' | 'Lower';
  /** Real QR code for this sample record: one hexadecimal number per row */
  qr: string;
}

export const QR_SIZE = 29;
const QR_DIGITS = Math.ceil(QR_SIZE / 4);

// Invented people. The IDs start with zeros so they can't belong to a real student.
export const RECORDS: StudentRecord[] = [
  {
    id: '0000000127',
    name: 'Tessa Amihan',
    program: 'BS Computer Science',
    floor: 'Upper',
    qr: '1fc9ee7f1047ef41175d615d174e665d1744cc5d10486a411fd5557f001dee001df699c4020600cb1a5894df0a82ca1100f189490a9bd9430d73c4170f99bce110ce586e0e8e11cb177498730ca2289a15fd0df20017911a1fdb5357105de91217564df8174a583b175887f9105a3b021fd50353',
  },
  {
    id: '0000000142',
    name: 'Marco Dalisay',
    program: 'BS Civil Engineering',
    floor: 'Lower',
    qr: '1fd0d47f1053074117593d5d175df45d174d6e5d105c83411fd5557f0006180019c51b2f09107d7d0fdce96917b96f58045209000b0d70f50f77e1a1009a4ea80ecd1b271c84b47d0568a8c5048d0ed31deaebfb0015791c1fc7fb51105aaf19175daff11744dd8d17403ccf1059790b1fdacd9a',
  },
  {
    id: '0000000168',
    name: 'Lina Verano',
    program: 'BS Mathematics',
    floor: 'Upper',
    qr: '1fce487f1043cd41174e755d1756b95d1755975d104cc4411fd5557f0009730018ede91808840c340c6ba8181fb604ab15ecf3e31a0daef90360e9d01481f11e0ee57ca915ac3f711ef5ebd91336572015e62ff5001da5151fd8e7501055871b174fabf1174c3281174b21be105a10bd1fd63a94',
  },
  {
    id: '0000000203',
    name: 'Paolo Habagat',
    program: 'BS Information Technology',
    floor: 'Lower',
    qr: '1fc4467f10486a411752515d1749645d1749f45d1047e2411fd5557f00128a001df189c41d2b18cb0ae784df0a8dfd1119e69b490ea6194317e489171d0adfe10f518b6e0123d9cb15dfc4730b259d9a154a7bf200121f1a1fd893571056391017593df8174bb03b175b51f91059eb821fde5f53',
  },
];

/** What autoplay types: part of a name, the end of an ID, part of a name. */
export const SEARCHES = ['ver', '0142', 'tes'];

/** Matches any part of the ID or name, like the app's own search. */
export function search(query: string): StudentRecord[] {
  const wanted = query.trim().toLowerCase();
  return RECORDS.filter(({ id, name }) => id.includes(wanted) || name.toLowerCase().includes(wanted));
}

/** The dark squares of a QR code as one SVG path. */
export function qrPath(qr: string): string {
  let path = '';
  for (let y = 0; y < QR_SIZE; y++) {
    const row = parseInt(qr.slice(y * QR_DIGITS, (y + 1) * QR_DIGITS), 16)
      .toString(2)
      .padStart(QR_SIZE, '0');
    for (let x = 0; x < QR_SIZE; x++) if (row[x] === '1') path += `M${x} ${y}h1v1h-1z`;
  }
  return path;
}

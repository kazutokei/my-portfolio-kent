/** Name Draw's own avatars (from its src/assets/avatars.js), as inline images. */
const image = (background: string, shapes: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="60" fill="${background}"/>${shapes}</svg>`
  )}`;

export const AVATARS = {
  Mia: image(
    '#fff3e0',
    '<polygon points="32,48 40,22 54,38" fill="#fb8c00"/><polygon points="88,48 80,22 66,38" fill="#fb8c00"/><polygon points="36,44 41,28 50,38" fill="#ffccbc"/><polygon points="84,44 79,28 70,38" fill="#ffccbc"/><circle cx="60" cy="62" r="27" fill="#ffa726"/><ellipse cx="60" cy="70" rx="14" ry="10" fill="#ffe0b2"/><circle cx="50" cy="57" r="3" fill="#263238"/><circle cx="70" cy="57" r="3" fill="#263238"/><polygon points="57,65 63,65 60,69" fill="#e65100"/><path d="M54 73 Q60 77 66 73" fill="none" stroke="#263238" stroke-width="2" stroke-linecap="round"/><line x1="28" y1="62" x2="43" y2="64" stroke="#e65100" stroke-width="1.5"/><line x1="28" y1="68" x2="43" y2="68" stroke="#e65100" stroke-width="1.5"/><line x1="92" y1="62" x2="77" y2="64" stroke="#e65100" stroke-width="1.5"/><line x1="92" y1="68" x2="77" y2="68" stroke="#e65100" stroke-width="1.5"/>'
  ),
  Theo: image(
    '#fbe9e7',
    '<polygon points="32,52 36,22 54,40" fill="#e65100"/><polygon points="88,52 84,22 66,40" fill="#e65100"/><polygon points="35,46 38,29 49,40" fill="#ffcc80"/><polygon points="85,46 82,29 71,40" fill="#ffcc80"/><path d="M32 62 Q32 38 60 38 Q88 38 88 62 Q88 86 60 90 Q32 86 32 62Z" fill="#ef6c00"/><path d="M35 66 Q48 64 60 88 Q42 84 35 66Z" fill="#ffffff"/><path d="M85 66 Q72 64 60 88 Q78 84 85 66Z" fill="#ffffff"/><circle cx="49" cy="58" r="3" fill="#263238"/><circle cx="71" cy="58" r="3" fill="#263238"/><circle cx="60" cy="73" r="4" fill="#263238"/>'
  ),
  Luna: image(
    '#fce4ec',
    '<ellipse cx="47" cy="32" rx="8" ry="20" fill="#ffffff" stroke="#e0d6e8" stroke-width="1.5" transform="rotate(-6 47 32)"/><ellipse cx="73" cy="32" rx="8" ry="20" fill="#ffffff" stroke="#e0d6e8" stroke-width="1.5" transform="rotate(6 73 32)"/><ellipse cx="47" cy="33" rx="4" ry="13" fill="#f8bbd0" transform="rotate(-6 47 33)"/><ellipse cx="73" cy="33" rx="4" ry="13" fill="#f8bbd0" transform="rotate(6 73 33)"/><circle cx="60" cy="68" r="25" fill="#ffffff" stroke="#e0d6e8" stroke-width="1.5"/><circle cx="45" cy="70" r="4" fill="#f8bbd0" opacity="0.7"/><circle cx="75" cy="70" r="4" fill="#f8bbd0" opacity="0.7"/><circle cx="50" cy="64" r="3" fill="#263238"/><circle cx="70" cy="64" r="3" fill="#263238"/><polygon points="57,70 63,70 60,74" fill="#ec407a"/><path d="M54 78 Q60 82 66 78" fill="none" stroke="#263238" stroke-width="2" stroke-linecap="round"/>'
  ),
  Omar: image(
    '#e0f2f1',
    '<circle cx="32" cy="52" r="14" fill="#90a4ae"/><circle cx="88" cy="52" r="14" fill="#90a4ae"/><circle cx="32" cy="52" r="8" fill="#eceff1"/><circle cx="88" cy="52" r="8" fill="#eceff1"/><circle cx="60" cy="64" r="26" fill="#b0bec5"/><circle cx="49" cy="59" r="3" fill="#263238"/><circle cx="71" cy="59" r="3" fill="#263238"/><ellipse cx="60" cy="67" rx="5.5" ry="8" fill="#37474f"/><path d="M54 79 Q60 83 66 79" fill="none" stroke="#263238" stroke-width="2" stroke-linecap="round"/>'
  ),
  Kai: image(
    '#e8f5e9',
    '<circle cx="43" cy="43" r="11" fill="#66bb6a"/><circle cx="77" cy="43" r="11" fill="#66bb6a"/><circle cx="43" cy="43" r="6" fill="#ffffff"/><circle cx="77" cy="43" r="6" fill="#ffffff"/><circle cx="43" cy="43" r="3" fill="#263238"/><circle cx="77" cy="43" r="3" fill="#263238"/><ellipse cx="60" cy="67" rx="28" ry="22" fill="#66bb6a"/><ellipse cx="60" cy="74" rx="18" ry="11" fill="#c8e6c9"/><circle cx="42" cy="67" r="4" fill="#ef9a9a" opacity="0.7"/><circle cx="78" cy="67" r="4" fill="#ef9a9a" opacity="0.7"/><path d="M48 70 Q60 80 72 70" fill="none" stroke="#1b5e20" stroke-width="2.2" stroke-linecap="round"/>'
  ),
};

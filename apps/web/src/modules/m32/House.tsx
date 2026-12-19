// 用几何图形表现红砖拱廊和街角穹顶，不作为实景图。
export function House() {
  return (
    <svg
      className="view32"
      aria-hidden="true"
      viewBox="0 0 500 278"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern
          id="brick32"
          width="24"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 0h24M0 6h24M6 0v6m12 0v6"
            stroke="#fcc178"
            opacity=".3"
            strokeWidth="1"
          />
        </pattern>
        <g id="window32">
          <path
            d="M0 36V13A12 12 0 0 1 24 13V36Z"
            fill="#173d40"
            stroke="#ffcd94"
            strokeWidth="3"
          />
          <path d="M3 35V14Q4 3 12 4V35" fill="#547373" />
          <path
            d="M0 14h24M12 1v35M-4 37h32"
            stroke="#f7cb91"
            strokeWidth="2.4"
          />
        </g>
        <g id="wing32">
          <path fill="#b85335" d="M0 0h315v190H0z" />
          <path fill="url(#brick32)" d="M0 0h315v190H0z" />
          <path
            stroke="#ffcc94"
            strokeWidth="5"
            d="M0 3h315M0 56h315M0 109h315M0 181h315"
          />
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i} transform={"translate(" + (12 + 44 * i) + " 11)"}>
              <use href="#window32" />
              <use y="52" href="#window32" />
              <use y="85" href="#window32" transform="scale(1 1.32)" />
            </g>
          ))}
        </g>
        <g id="tree32">
          <path
            d="M0 0l4 128M0 65l-30-33M1 44l29-39"
            fill="none"
            stroke="#492f28"
            strokeWidth="6"
          />
          <circle r="40" fill="#315847" />
          <circle cx="-25" cy="14" r="28" fill="#587052" />
          <circle cx="-16" cy="-17" r="25" fill="#879050" />
          <circle cx="27" cy="8" r="23" fill="#244d44" />
        </g>
      </defs>
      <rect width="500" height="278" fill="#b6d5cb" />
      <circle cx="377" cy="78" r="55" fill="#ffdfa1" />
      <path
        d="M0 84h155q-8-16-39-14-12-35-48-13-15-18-43 5H0M357 99h143V69q-30-17-61 12-21-8-40 5-24-2-42 13"
        fill="#fff2d8"
        opacity=".83"
      />
      <path
        d="M90 27q9 0 11 6 3-6 11-6m10 15q6 0 9 5 2-4 9-5m161-18q8 0 11 5 2-4 9-5"
        stroke="#2a5b52"
        fill="none"
        strokeWidth="2"
      />
      <use href="#wing32" transform="matrix(-.8 .23 0 .97 225 67)" />
      <use href="#wing32" transform="matrix(.92 .225 0 .98 265 66)" />
      <path fill="#622f2f" opacity=".32" d="M0 132l228-65v202H0Z" />
      <rect x="199" y="65" width="90" height="205" fill="#cf6842" />
      <rect x="199" y="65" width="90" height="205" fill="url(#brick32)" />
      <path d="M202 65 Q202 30 244 17 Q286 30 286 65Z" fill="#8b3527" />
      <path
        d="M203 65Q202 30 244 17Q221 42 222 65M225 65Q227 34 244 17V65"
        fill="#d06439"
      />
      <path
        d="M255 65Q257 39 244 17M244 17V5"
        stroke="#76362a"
        fill="none"
        strokeWidth="2"
      />
      <circle cx="244" cy="9" r="3.5" fill="#c59047" />
      <path
        stroke="#ffdaa0"
        strokeWidth="7"
        d="M194 67h100M197 122h94M197 175h94M200 248h88"
      />
      {[0, 1].map((i) => (
        <g key={i} transform={"translate(214 " + (78 + i * 52) + ")"}>
          <use href="#window32" />
          <use x="36" href="#window32" />
        </g>
      ))}
      <use href="#window32" transform="translate(223 185) scale(1.75 2)" />
      <path d="M0 256h500v22H0" fill="#e9b879" />
      <path d="M196 278l30-23h38l43 23" fill="#fff0cb" />
      <use href="#tree32" x="52" y="138" />
      <use href="#tree32" x="457" y="133" />
      <path
        d="M0 259q23-49 58-12 53-13 71 31H0M500 241q-33-20-57 11-56-23-86 26h143"
        fill="#214b40"
      />
      <path
        d="M0 2q98 82 203 66m88 0Q403 92 500 6"
        stroke="#544438"
        fill="none"
        strokeWidth="1.5"
      />
      {[
        [31, 25],
        [60, 41],
        [92, 54],
        [125, 63],
        [156, 68],
        [336, 71],
        [373, 67],
        [410, 59],
        [440, 45],
        [472, 28],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y + 4} r="4" fill="#fff2b8" />
      ))}
    </svg>
  );
}

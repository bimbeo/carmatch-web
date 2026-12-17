export function CarArt({ tone = '#11163e' }) {
  return (
    <svg viewBox="0 0 260 130" fill="none" aria-hidden="true">
      <ellipse cx="132" cy="111" rx="94" ry="9" fill="#cdd3e2" opacity=".65" />
      <path
        d="m38 82 12-32c3-8 10-13 19-13h88c10 0 19 5 24 14l20 31 16 7c7 3 11 9 11 17v5H24v-8c0-9 5-17 14-21Z"
        fill={tone}
      />
      <path d="m68 48 8-2h79c7 0 13 4 17 10l14 22H49l12-25c1-2 4-4 7-5Z" fill="#e8ecf5" />
      <path d="M112 47v31M48 79h142" stroke="#b7c0d6" strokeWidth="2" />
      <path d="M27 93h196" stroke="#0c102e" strokeWidth="4" strokeLinecap="round" />
      <circle cx="69" cy="99" r="15" fill="#20263f" />
      <circle cx="69" cy="99" r="7" fill="#dfe3ed" />
      <circle cx="188" cy="99" r="15" fill="#20263f" />
      <circle cx="188" cy="99" r="7" fill="#dfe3ed" />
      <path d="M32 84h17M204 84h13" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <path d="M91 87h77" stroke="#7f88cf" strokeWidth="2" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}

import { useId } from "react";
export function Brand() {
  const id = useId();
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      className="brandMark"
      aria-hidden="true"
    >
      <defs>
        <mask
          id={id}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="100"
          height="100"
        >
          <rect width="100" height="100" fill="white" />
          <path
            d="M52 54Q51 50 55 51L93 63Q97 65 93 67Q72 71 68 92Q66 97 64 93Z"
            fill="black"
            stroke="black"
            strokeWidth="12.0"
            strokeLinejoin="round"
          />
          <path fill="black" d="M59 59L100 73V100H73Z" />
        </mask>
      </defs>
      <circle
        cx="48"
        cy="48"
        r="31.0"
        fill="none"
        stroke="var(--brand-body,#075342)"
        strokeWidth="16"
        mask={`url(#${id})`}
      />
      <path
        fill="var(--brand-dot,#118765)"
        d="M52 54Q51 50 55 51L93 63Q97 65 93 67Q72 71 68 92Q66 97 64 93Z"
      />
    </svg>
  );
}

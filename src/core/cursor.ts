export type CursorState = "idle" | "hover" | "press" | "busy";
export function pointer(i: number, n: number, state: CursorState = "idle") {
  const paint = ["#076849", "#293055", "#994825"][n];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g stroke-linejoin="round" stroke="white" stroke-width="1.6" fill="${i ? paint : "#182620"}">${state === "hover" ? '<path d="M3 2L23 16L14 17L19 27L13 30L8 19L2 25Z"/><circle cx="5" cy="5" r="3.5" fill="#ffd16a"/>' : state === "press" ? '<path d="M2 2L19 13L12 14L16 23L11 25L7 16L2 21Z"/><circle cx="5" cy="5" r="4" fill="#ffba4b"/>' : '<path d="M2 2L23 16L14 17L19 27L13 30L8 19L2 25Z"/>'}${["", '<path fill="#8ade92" d="M15 16Q13 5 29 5Q28 20 15 16Z"/><path stroke="#145a39" stroke-width="1.2" d="M12 20L24 10"/>', '<path fill="#ffce63" d="M22 5a8 8 0 1 0 8 10Q19 16 22 5Z"/>', '<path fill="#ffbf64" d="M21 3l3 6 7 2-7 3-3 7-3-7-7-3 7-2Z"/>'][i]}${state === "busy" ? '<circle cx="24" cy="23" r="6" fill="white"/><path d="M24 18A5 5 0 1 1 19 23" fill="none" stroke="' + paint + '" stroke-width="3"/>' : ""}</g></svg>`;
}

export function cursorValue(i: number, n: number, state: CursorState = "idle") {
  return i
    ? 'url("data:image/svg+xml,' +
        encodeURIComponent(pointer(i, n, state)) +
        '") 2 2, auto'
    : "auto";
}

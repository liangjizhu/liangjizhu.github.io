import { edge, full, surname } from './sealPaths';

// The name seal. `small` shows only the surname, which stays legible at 30px.
export default function Seal({ small = false, size = 32 }) {
  return (
    <svg className="seal" viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <path className="seal-red" d={edge} />
      <path fill="#fff" d={small ? surname : full} />
    </svg>
  );
}

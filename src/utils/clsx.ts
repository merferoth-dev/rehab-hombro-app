/** Minimal className combiner (subset of the `clsx` package) so we don't need an extra dependency. */
type ClassValue = string | number | boolean | undefined | null;

export default function clsx(...args: ClassValue[]): string {
  return args.filter(Boolean).join(' ');
}

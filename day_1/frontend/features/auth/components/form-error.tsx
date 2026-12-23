export function FormError({ message }: { message: string | null }) {
  return (
    <div role="alert">
      {message ? (
        <p className="mb-5 rounded-md border border-foreground px-3 py-2.5 text-sm">
          {message}
        </p>
      ) : null}
    </div>
  );
}

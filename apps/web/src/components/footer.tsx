export function Footer() {
  return (
    <footer className="flex flex-col sm:flex-row justify-between items-center gap-2 py-4 w-full border-t px-4 lg:px-6 text-center sm:text-left">
      <div className="text-sm text-muted-foreground">
        © {new Date().getFullYear()} SPOIL-SENSE. All rights reserved.
      </div>
    </footer>
  );
}

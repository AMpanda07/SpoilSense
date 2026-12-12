export function Footer() {
  return (
    <footer className="flex justify-between items-center py-4 md:absolute bottom-0 w-full border-t px-4 lg:px-6">
      <div className="text-sm text-muted-foreground">
        © {new Date().getFullYear()} SPOIL-SENSE. All rights reserved.
      </div>
    </footer>
  );
}
export default function Loader({ full = false, label }: { full?: boolean; label?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-5 ${full ? 'min-h-screen bg-ink' : 'py-24'}`}>
      <div className="relative h-16 w-16">
        <div className="absolute inset-0 rounded-full border border-bone/10" />
        <div className="absolute inset-0 animate-spin rounded-full border-t-2 border-tiger" />
        <img src="/brand/tiger.png" alt="" className="absolute inset-3 h-10 w-10 object-contain" />
      </div>
      {label && <p className="label text-mist">{label}</p>}
    </div>
  );
}

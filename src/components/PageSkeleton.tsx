/** Sayfa geçişlerinde gösterilen iskelet yükleme ekranı */
export function PageSkeleton() {
  return (
    <div className="animate-fade-up" aria-busy="true" aria-label="Yükleniyor">
      <div className="mb-7 flex items-center gap-4">
        <div className="skeleton h-12 w-12 rounded-2xl" />
        <div className="space-y-2">
          <div className="skeleton h-6 w-44" />
          <div className="skeleton h-3.5 w-64 max-w-[60vw]" />
        </div>
      </div>
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-[104px] rounded-2xl" />
        ))}
      </div>
      <div className="mb-6 skeleton h-[168px] rounded-2xl" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="skeleton h-72 rounded-2xl" />
        <div className="skeleton h-72 rounded-2xl" />
      </div>
    </div>
  );
}

export default function RoomsLoading() {
  return (
    <div className="bg-slate-50/60 min-h-screen py-6 sm:py-10 pb-20 sm:pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8 animate-pulse">
        {/* Header Skeleton */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="w-28 h-5 rounded-full bg-amber-100 mx-auto" />
          <div className="w-60 sm:w-80 h-8 rounded-xl bg-slate-200 mx-auto" />
          <div className="w-full max-w-md h-3.5 rounded bg-slate-100 mx-auto" />
        </div>

        {/* 3-Column Compact Room Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs flex flex-col"
            >
              <div className="h-44 sm:h-52 w-full bg-slate-200" />
              <div className="p-3.5 sm:p-4 space-y-3">
                <div className="h-4 w-36 bg-slate-200 rounded" />
                <div className="h-3 w-48 bg-amber-100 rounded" />
                <div className="h-3 w-32 bg-slate-100 rounded" />
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div className="h-6 w-20 bg-slate-200 rounded" />
                  <div className="h-8 w-24 bg-amber-200 rounded-xl" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function RoomDetailLoading() {
  return (
    <div className="bg-gray-50 min-h-screen py-4 sm:py-8 pb-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 animate-pulse">
        {/* Breadcrumb Skeleton */}
        <div className="w-40 h-7 rounded-full bg-slate-200" />

        {/* Floating Quick Status Pill */}
        <div className="flex items-center justify-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-700 text-xs font-bold shadow-xs">
            <div className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            <span>Opening Room Details & Live Rates...</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Photo & Details Skeleton */}
          <div className="lg:col-span-7 space-y-4">
            {/* Photo Box */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-2 border border-slate-200 overflow-hidden shadow-sm">
              <div className="h-64 sm:h-80 md:h-96 w-full rounded-2xl bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 animate-shimmer" />
              <div className="flex gap-2 p-2 mt-2">
                <div className="w-16 h-12 rounded-lg bg-slate-200" />
                <div className="w-16 h-12 rounded-lg bg-slate-200" />
                <div className="w-16 h-12 rounded-lg bg-slate-200" />
              </div>
            </div>

            {/* Room Title & Features Skeleton */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200 space-y-4 shadow-xs">
              <div className="h-4 w-32 bg-amber-200/80 rounded" />
              <div className="h-8 w-3/4 bg-slate-300 rounded" />
              <div className="flex gap-2">
                <div className="h-6 w-24 bg-blue-100 rounded-lg" />
                <div className="h-6 w-28 bg-slate-200 rounded-lg" />
                <div className="h-6 w-24 bg-slate-200 rounded-lg" />
              </div>
              <div className="space-y-2 pt-3 border-t border-slate-100">
                <div className="h-3.5 w-full bg-slate-200 rounded" />
                <div className="h-3.5 w-5/6 bg-slate-200 rounded" />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-3">
                <div className="h-8 bg-slate-100 rounded-lg" />
                <div className="h-8 bg-slate-100 rounded-lg" />
                <div className="h-8 bg-slate-100 rounded-lg" />
                <div className="h-8 bg-slate-100 rounded-lg" />
              </div>
            </div>
          </div>

          {/* Right Column: Booking Widget Skeleton */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-amber-200/80 shadow-md space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <div className="h-8 w-28 bg-slate-200 rounded" />
                <div className="h-8 w-24 bg-amber-100 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="h-10 bg-slate-100 rounded-xl" />
                <div className="h-10 bg-slate-100 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="h-10 bg-slate-100 rounded-xl" />
                <div className="h-10 bg-slate-100 rounded-xl" />
              </div>
              <div className="h-20 bg-slate-100 rounded-xl" />
              <div className="h-12 bg-gradient-to-r from-amber-400/50 to-yellow-400/50 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

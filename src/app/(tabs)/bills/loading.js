export default function BillsLoading() {
  return (
    <div className="animate-pulse space-y-6">

      {/* HEADER */}

      <div className="flex items-center justify-between">
        <div className="space-y-3">
          <div className="h-7 w-36 rounded-lg bg-[#E2E8E5]" />

          <div className="h-4 w-56 rounded bg-[#E2E8E5]" />
        </div>

        <div className="h-11 w-32 rounded-xl bg-[#CCFBF1]" />
      </div>

      {/* DATE FILTER */}

      <div className="h-20 rounded-xl border border-[#E2E8E5] bg-white p-4">
        <div className="h-10 w-48 rounded-lg bg-[#F5F9F8]" />
      </div>

      {/* STAT CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="space-y-4 rounded-xl border border-[#E2E8E5] bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 rounded bg-[#E2E8E5]" />

              <div className="h-10 w-10 rounded-xl bg-[#CCFBF1]" />
            </div>

            <div className="h-7 w-32 rounded bg-[#E2E8E5]" />

            <div className="h-3 w-28 rounded bg-[#E2E8E5]" />
          </div>
        ))}
      </div>

      {/* TABLE */}

      <div className="rounded-xl border border-[#E2E8E5] bg-white">
        <div className="space-y-4 p-5">
          <div className="h-6 w-32 rounded bg-[#E2E8E5]" />

          <div className="h-11 w-full rounded-lg bg-[#F5F9F8]" />
        </div>

        <div className="h-12 bg-[#F5F9F8]" />

        {Array.from({ length: 7 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-6 border-b border-[#E2E8E5] p-5"
          >
            <div className="h-9 w-9 rounded-lg bg-[#CCFBF1]" />

            <div className="h-4 flex-1 rounded bg-[#E2E8E5]" />

            <div className="h-4 flex-1 rounded bg-[#E2E8E5]" />

            <div className="hidden h-4 flex-1 rounded bg-[#E2E8E5] md:block" />

            <div className="h-6 w-16 rounded-full bg-[#F5F9F8]" />
          </div>
        ))}
      </div>
    </div>
  );
}
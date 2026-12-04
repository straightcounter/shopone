export default function Loading() {
  return (
    <div className="animate-pulse space-y-6">

      <div className="flex items-center justify-between">
        <div className="space-y-3">
          <div className="h-7 w-32 rounded-lg bg-[#E2E8E5]" />
          <div className="h-4 w-56 rounded-lg bg-[#E2E8E5]" />
        </div>

        <div className="h-11 w-32 rounded-xl bg-[#CCFBF1]" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="space-y-4 rounded-2xl border border-[#E2E8E5] bg-white p-5"
          >
            <div className="h-4 w-32 rounded bg-[#E2E8E5]" />
            <div className="h-8 w-24 rounded bg-[#E2E8E5]" />
            <div className="h-3 w-40 rounded bg-[#E2E8E5]" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E2E8E5] bg-white p-5">
        <div className="mb-6 h-5 w-32 rounded bg-[#E2E8E5]" />

        {[1, 2, 3, 4, 5].map((item) => (
          <div
            key={item}
            className="flex items-center gap-4 border-t border-[#E2E8E5] py-5"
          >
            <div className="h-10 w-10 rounded-xl bg-[#CCFBF1]" />
            <div className="h-4 w-1/4 rounded bg-[#E2E8E5]" />
            <div className="h-4 w-1/4 rounded bg-[#E2E8E5]" />
            <div className="h-4 w-1/5 rounded bg-[#E2E8E5]" />
          </div>
        ))}
      </div>
    </div>
  );
}
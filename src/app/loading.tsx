export default function HomeLoading() {
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8 lg:py-16 animate-pulse">
        {/* Hero skeleton */}
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="space-y-5">
            <div className="h-12 w-4/5 rounded-2xl bg-[#F5F1EB]" />
            <div className="h-12 w-3/5 rounded-2xl bg-[#F5F1EB]" />
            <div className="h-5 w-2/3 rounded-xl bg-[#F5F1EB]" />
            <div className="flex gap-3 pt-2">
              <div className="h-12 w-40 rounded-full bg-[#F5F1EB]" />
              <div className="h-12 w-40 rounded-full bg-[#F5F1EB]" />
            </div>
          </div>
          <div className="aspect-[4/3] w-full rounded-3xl bg-[#F5F1EB]" />
        </div>

        {/* Services cards skeleton */}
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-80 rounded-3xl bg-[#F5F1EB]" />
          <div className="h-80 rounded-3xl bg-[#F5F1EB]" />
          <div className="h-80 rounded-3xl bg-[#F5F1EB]" />
        </div>
      </div>
    </div>
  );
}

export default function ServiceDetailLoading() {
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14 animate-pulse">
        <div className="h-9 w-36 rounded-full bg-[#F5F1EB]" />
        <div className="aspect-[21/9] w-full rounded-3xl bg-[#F5F1EB]" />
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-4">
            <div className="h-10 w-3/4 rounded-2xl bg-[#F5F1EB]" />
            <div className="h-5 w-full rounded-xl bg-[#F5F1EB]" />
            <div className="flex gap-2">
              <div className="h-7 w-20 rounded-full bg-[#F5F1EB]" />
              <div className="h-7 w-20 rounded-full bg-[#F5F1EB]" />
              <div className="h-7 w-20 rounded-full bg-[#F5F1EB]" />
            </div>
          </div>
          <div className="h-36 rounded-3xl bg-[#F5F1EB]" />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 pt-4">
          <div className="h-32 rounded-2xl bg-[#F5F1EB]" />
          <div className="h-32 rounded-2xl bg-[#F5F1EB]" />
          <div className="h-32 rounded-2xl bg-[#F5F1EB]" />
          <div className="h-32 rounded-2xl bg-[#F5F1EB]" />
        </div>
      </div>
    </div>
  );
}

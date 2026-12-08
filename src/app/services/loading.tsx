export default function ServicesLoading() {
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-14 sm:px-6 lg:px-8 animate-pulse">
        <div className="space-y-4">
          <div className="h-6 w-44 rounded-full bg-[#F5F1EB]" />
          <div className="h-10 w-2/3 rounded-2xl bg-[#F5F1EB]" />
          <div className="h-5 w-1/2 rounded-xl bg-[#F5F1EB]" />
        </div>

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-96 rounded-3xl bg-[#F5F1EB]" />
          <div className="h-96 rounded-3xl bg-[#F5F1EB]" />
          <div className="h-96 rounded-3xl bg-[#F5F1EB]" />
        </div>
      </div>
    </div>
  );
}

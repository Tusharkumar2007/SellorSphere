export default function AdminLoading() {
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8 animate-pulse">
        <div className="space-y-4">
          <div className="h-6 w-36 rounded-full bg-[#F5F1EB]" />
          <div className="h-9 w-64 rounded-2xl bg-[#F5F1EB]" />
          <div className="flex flex-wrap gap-2">
            <div className="h-9 w-24 rounded-full bg-[#F5F1EB]" />
            <div className="h-9 w-36 rounded-full bg-[#F5F1EB]" />
            <div className="h-9 w-28 rounded-full bg-[#F5F1EB]" />
            <div className="h-9 w-28 rounded-full bg-[#F5F1EB]" />
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-24 rounded-2xl bg-[#F5F1EB]" />
          <div className="h-24 rounded-2xl bg-[#F5F1EB]" />
          <div className="h-24 rounded-2xl bg-[#F5F1EB]" />
        </div>
      </div>
    </div>
  );
}

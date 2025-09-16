export default function Loading() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <div className="animate-pulse space-y-4 w-full max-w-md px-6">
        <div className="h-8 bg-gray-200 rounded-lg w-3/4 mx-auto"></div>
        <div className="space-y-3">
          <div className="h-32 bg-gray-200 rounded-xl"></div>
          <div className="h-24 bg-gray-200 rounded-xl"></div>
          <div className="h-24 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    </div>
  );
}

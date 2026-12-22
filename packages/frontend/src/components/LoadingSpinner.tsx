const LoadingSpinner = () => {
  return (
    <div className="flex h-full w-full items-center justify-center" role="status" aria-label="Loading">
      <div
        className="
          h-12 w-12 animate-spin rounded-full border-4 border-slate-200
          border-t-blue-600
          dark:border-slate-700 dark:border-t-blue-400
        "
      ></div>
    </div>
  );
};

export default LoadingSpinner;

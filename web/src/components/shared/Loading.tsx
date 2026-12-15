import { Loader } from "lucide-react";

interface LoadingProps {
  message?: string;
  className?: string;
}

const Loading = ({
  message = "Please wait while we fetch your content.",
  className = "",
}: LoadingProps) => {
  return (
    <div
      className={`bg-surface mt-4 flex flex-col items-center justify-center gap-3 rounded-xl p-8 ${className}`}
    >
      <div className="bg-primary flex h-14 w-14 items-center justify-center rounded-full">
        <Loader size={28} className="text-text-primary animate-spin" />
      </div>
      <h4>Loading...</h4>
      <p className="p14">{message}</p>
    </div>
  );
};

export default Loading;

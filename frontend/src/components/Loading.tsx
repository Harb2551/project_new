interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

const Loading: React.FC<LoadingProps> = ({ size = 'md', text = 'Loading...' }) => {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  return (
    <div className="flex flex-col items-center justify-center p-12 animate-fadeInUp">
      <div className="relative">
        <div className={`animate-spin rounded-full border-4 border-cruzo-gray border-t-purple-500 ${sizeClasses[size]}`}></div>
      </div>

      {text && (
        <div className="mt-4 text-center">
          <p className="text-lg font-medium text-cruzo-lightgray">{text}</p>
        </div>
      )}
    </div>
  );
};

export default Loading;

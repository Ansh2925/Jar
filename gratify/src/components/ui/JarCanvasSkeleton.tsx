import React from 'react';

const JarCanvasSkeleton: React.FC = () => {
  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl animate-pulse">
      <div className="text-center space-y-4">
        {/* Jar shape skeleton */}
        <div className="relative mx-auto">
          <div className="w-32 h-40 bg-gradient-to-b from-blue-200 to-blue-300 rounded-t-full rounded-b-lg shadow-lg relative animate-pulse">
            {/* Lid skeleton */}
            <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-36 h-6 bg-gradient-to-r from-yellow-300 to-yellow-400 rounded-lg shadow-md animate-pulse" />
            
            {/* Floating elements skeleton */}
            <div className="absolute top-8 left-8 w-4 h-4 bg-yellow-200 rounded-sm animate-pulse" />
            <div className="absolute top-16 right-6 w-3 h-3 bg-pink-200 rounded-full animate-pulse" />
            <div className="absolute top-24 left-6 w-4 h-3 bg-green-200 rounded-sm animate-pulse" />
            <div className="absolute top-28 right-8 w-3 h-4 bg-purple-200 rounded-sm animate-pulse" />
          </div>
        </div>

        {/* Loading text */}
        <div className="space-y-2">
          <div className="w-32 h-3 bg-gray-200 rounded animate-pulse mx-auto" />
          <div className="w-20 h-2 bg-gray-100 rounded animate-pulse mx-auto" />
        </div>
      </div>

      {/* Loading spinner overlay */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin opacity-50" />
      </div>
    </div>
  );
};

export default JarCanvasSkeleton;

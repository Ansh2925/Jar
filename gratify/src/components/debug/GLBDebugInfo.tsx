'use client';

import { useEffect, useState } from 'react';

export default function GLBDebugInfo() {
  const [fileExists, setFileExists] = useState<boolean | null>(null);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkGLBFile = async () => {
      try {
        console.log('🔍 Checking GLB file accessibility...');
        
        const response = await fetch('/glb/jar_theme_01.glb', {
          method: 'HEAD',
        });
        
        if (response.ok) {
          setFileExists(true);
          const contentLength = response.headers.get('content-length');
          if (contentLength) {
            setFileSize(parseInt(contentLength, 10));
          }
          console.log('✅ GLB file is accessible via HTTP');
        } else {
          setFileExists(false);
          setError(`HTTP ${response.status}: ${response.statusText}`);
          console.error('❌ GLB file not accessible:', response.status, response.statusText);
        }
      } catch (err) {
        setFileExists(false);
        setError(err instanceof Error ? err.message : 'Unknown error');
        console.error('❌ GLB file check failed:', err);
      }
    };

    checkGLBFile();
  }, []);

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 bg-black/80 text-white text-xs p-2 rounded font-mono z-50">
      <div className="font-bold">GLB Debug Info:</div>
      <div>File exists: {fileExists === null ? '⏳ Checking...' : fileExists ? '✅ Yes' : '❌ No'}</div>
      {fileSize && <div>File size: {(fileSize / 1024).toFixed(1)} KB</div>}
      {error && <div className="text-red-300">Error: {error}</div>}
      <div>Path: /glb/jar_theme_01.glb</div>
    </div>
  );
}

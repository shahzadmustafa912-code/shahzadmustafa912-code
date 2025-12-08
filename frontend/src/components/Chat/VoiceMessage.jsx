import React, { useState, useRef } from 'react';
import { FaPlay, FaPause, FaMicrophone } from 'react-icons/fa';

const VoiceMessage = ({ message, isOwn }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef(null);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const currentProgress = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(currentProgress);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setProgress(0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`flex items-center space-x-3 p-3 rounded-lg max-w-xs ${
      isOwn ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-800'
    }`}>
      <button
        onClick={togglePlay}
        className={`p-2 rounded-full ${
          isOwn ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-300 hover:bg-gray-400'
        } transition-colors`}
      >
        {isPlaying ? <FaPause className="w-3 h-3" /> : <FaPlay className="w-3 h-3" />}
      </button>
      
      <div className="flex-1">
        <div className="flex items-center space-x-2 mb-1">
          <FaMicrophone className="w-3 h-3 opacity-70" />
          <div className="flex-1 bg-gray-400 rounded-full h-1">
            <div 
              className={`h-1 rounded-full transition-all duration-100 ${
                isOwn ? 'bg-white' : 'bg-green-500'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <div className="text-xs opacity-80">
          {formatTime(message.duration || 0)}
        </div>
      </div>

      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        src={message.audioURL}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        preload="metadata"
      />
    </div>
  );
};

export default VoiceMessage;
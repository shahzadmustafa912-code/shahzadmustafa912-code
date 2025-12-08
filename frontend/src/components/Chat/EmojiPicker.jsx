import React from 'react';
import EmojiPicker from 'emoji-picker-react';

const CustomEmojiPicker = ({ onEmojiClick, showEmojiPicker, setShowEmojiPicker }) => {
  const handleEmojiClick = (emojiData) => {
    onEmojiClick(emojiData.emoji);
  };

  if (!showEmojiPicker) return null;

  return (
    <div className="absolute bottom-16 left-0 z-50">
      <div className="relative">
        <EmojiPicker 
          onEmojiClick={handleEmojiClick}
          width={350}
          height={400}
          previewConfig={{
            showPreview: false
          }}
          searchDisabled={false}
          skinTonesDisabled={true}
        />
        {/* Close button */}
        <button
          onClick={() => setShowEmojiPicker(false)}
          className="absolute -top-2 -right-2 bg-gray-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-gray-500"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default CustomEmojiPicker;
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useAppStore from '../../store/useAppStore';

interface NoteComposerProps {
  jarId: string;
  onClose?: () => void;
}

type NoteType = 'square' | 'star' | 'heart' | 'cloud';

const NoteComposer: React.FC<NoteComposerProps> = ({ jarId, onClose }) => {
  const [content, setContent] = useState('');
  const [selectedType, setSelectedType] = useState<NoteType>('square');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { addNote, setShowNoteComposer } = useAppStore();

  const noteTypes = [
    { type: 'square' as NoteType, icon: '📝', label: 'Note', color: 'bg-yellow-100 text-yellow-800' },
    { type: 'star' as NoteType, icon: '⭐', label: 'Achievement', color: 'bg-orange-100 text-orange-800' },
    { type: 'heart' as NoteType, icon: '❤️', label: 'Love', color: 'bg-pink-100 text-pink-800' },
    { type: 'cloud' as NoteType, icon: '☁️', label: 'Dream', color: 'bg-blue-100 text-blue-800' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim()) return;

    setIsSubmitting(true);

    try {
      addNote(jarId, {
        content: content.trim(),
        type: selectedType,
      });

      // Clear form
      setContent('');
      setSelectedType('square');
      
      // Close composer
      setShowNoteComposer(false);
      onClose?.();

      // Show success feedback
      console.log('Note added successfully!');
    } catch (error) {
      console.error('Error adding note:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setShowNoteComposer(false);
    onClose?.();
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleClose}
      >
        <motion.div
          className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md mx-auto"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Add Gratitude Note</h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Note Type Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Choose Note Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                {noteTypes.map((noteType) => (
                  <motion.button
                    key={noteType.type}
                    type="button"
                    className={`p-3 rounded-lg border-2 transition-all ${
                      selectedType === noteType.type
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    } ${noteType.color}`}
                    onClick={() => setSelectedType(noteType.type)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="text-2xl mb-1">{noteType.icon}</div>
                    <div className="text-sm font-medium">{noteType.label}</div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Content Input */}
            <div className="mb-6">
              <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
                What are you grateful for?
              </label>
              <textarea
                id="content"
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                placeholder="Express your gratitude here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={280}
                required
              />
              <div className="flex justify-between items-center mt-2">
                <div className="text-xs text-gray-500">
                  {content.length}/280 characters
                </div>
                <div className="text-xs text-gray-500">
                  Press Enter to add line breaks
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <motion.button
                type="submit"
                disabled={!content.trim() || isSubmitting}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="spinner w-4 h-4" />
                    Adding...
                  </div>
                ) : (
                  'Add to Jar'
                )}
              </motion.button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default NoteComposer;

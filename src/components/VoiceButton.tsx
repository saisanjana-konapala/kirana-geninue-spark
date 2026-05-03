import { Mic, MicOff } from 'lucide-react';

interface VoiceButtonProps {
  isRecording?: boolean;
  onClick: () => void;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-24 h-24',
};

const iconSize = {
  sm: 20,
  md: 24,
  lg: 36,
};

const VoiceButton = ({ isRecording = false, onClick, size = 'md' }: VoiceButtonProps) => {
  return (
    <button
      onClick={onClick}
      className={`${sizeMap[size]} rounded-full flex items-center justify-center shadow-xl active:scale-90 transition-all duration-300 ${
        isRecording
          ? 'animate-pulse-ring bg-destructive animate-glow'
          : 'gradient-primary hover:shadow-elegant hover:scale-105'
      }`}
      aria-label={isRecording ? 'Stop recording' : 'Start recording'}
    >
      {isRecording ? (
        <div className="relative">
          <MicOff size={iconSize[size]} className="text-destructive-foreground animate-pulse" />
          <div className="absolute -inset-2 rounded-full border-2 border-destructive-foreground/30 animate-ping" />
        </div>
      ) : (
        <Mic size={iconSize[size]} className="text-primary-foreground drop-shadow-md" />
      )}
    </button>
  );
};

export default VoiceButton;
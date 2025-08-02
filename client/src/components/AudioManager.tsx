import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { Upload, Play, Pause, Volume2, VolumeX, Download, Music, Radio, FileAudio, Scissors } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AudioTrack {
  id: string;
  name: string;
  url: string;
  duration: number;
  volume: number;
  isPlaying: boolean;
  currentTime: number;
}

interface AudioManagerProps {
  onAudioChange?: (tracks: AudioTrack[]) => void;
}

export default function AudioManager({ onAudioChange }: AudioManagerProps) {
  const [audioTracks, setAudioTracks] = useState<AudioTrack[]>([]);
  const [masterVolume, setMasterVolume] = useState(100);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRefs = useRef<{ [key: string]: HTMLAudioElement }>({});
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
  const { toast } = useToast();

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('audio/')) {
        toast({
          title: "Invalid File",
          description: `${file.name} is not an audio file`,
          variant: "destructive"
        });
        continue;
      }

      const url = URL.createObjectURL(file);
      const audio = new Audio(url);
      
      audio.addEventListener('loadedmetadata', () => {
        const newTrack: AudioTrack = {
          id: generateId(),
          name: file.name.replace(/\.[^/.]+$/, ""),
          url,
          duration: audio.duration,
          volume: 100,
          isPlaying: false,
          currentTime: 0
        };

        setAudioTracks(prev => {
          const updated = [...prev, newTrack];
          onAudioChange?.(updated);
          return updated;
        });
      });
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const togglePlayback = (trackId: string) => {
    const track = audioTracks.find(t => t.id === trackId);
    if (!track) return;

    const audio = audioRefs.current[trackId];
    if (!audio) return;

    if (track.isPlaying) {
      audio.pause();
    } else {
      // Pause all other tracks
      Object.values(audioRefs.current).forEach(a => a.pause());
      audio.play();
    }

    setAudioTracks(prev => prev.map(t => ({
      ...t,
      isPlaying: t.id === trackId ? !t.isPlaying : false
    })));
  };

  const updateVolume = (trackId: string, volume: number) => {
    const audio = audioRefs.current[trackId];
    if (audio) {
      audio.volume = (volume / 100) * (masterVolume / 100);
    }

    setAudioTracks(prev => {
      const updated = prev.map(t => t.id === trackId ? { ...t, volume } : t);
      onAudioChange?.(updated);
      return updated;
    });
  };

  const removeTrack = (trackId: string) => {
    const audio = audioRefs.current[trackId];
    if (audio) {
      audio.pause();
      delete audioRefs.current[trackId];
    }

    setAudioTracks(prev => {
      const updated = prev.filter(t => t.id !== trackId);
      onAudioChange?.(updated);
      return updated;
    });
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        
        const newTrack: AudioTrack = {
          id: generateId(),
          name: `Recording ${audioTracks.length + 1}`,
          url,
          duration: 0, // Will be set when metadata loads
          volume: 100,
          isPlaying: false,
          currentTime: 0
        };

        setAudioTracks(prev => {
          const updated = [...prev, newTrack];
          onAudioChange?.(updated);
          return updated;
        });

        setRecordedChunks([]);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      
      toast({
        title: "Recording Started",
        description: "Click stop when finished recording"
      });
    } catch (error) {
      toast({
        title: "Recording Failed",
        description: "Could not access microphone",
        variant: "destructive"
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const exportAudio = async (track: AudioTrack, format: 'mp3' | 'wav') => {
    try {
      const response = await fetch('/api/audio/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          audioUrl: track.url,
          format,
          trackName: track.name
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${track.name}.${format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        toast({
          title: "Export Complete",
          description: `${track.name}.${format} downloaded successfully`
        });
      } else {
        throw new Error('Export failed');
      }
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Could not export audio file",
        variant: "destructive"
      });
    }
  };

  const exportAllStems = async () => {
    if (audioTracks.length === 0) return;

    try {
      const response = await fetch('/api/audio/export-stems', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tracks: audioTracks.map(track => ({
            name: track.name,
            url: track.url,
            volume: track.volume
          }))
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'audio-stems.zip';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        toast({
          title: "Stems Exported",
          description: "All audio stems downloaded as ZIP file"
        });
      }
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Could not export audio stems",
        variant: "destructive"
      });
    }
  };

  // Update audio elements when tracks change
  useEffect(() => {
    audioTracks.forEach(track => {
      if (!audioRefs.current[track.id]) {
        const audio = new Audio(track.url);
        audio.volume = (track.volume / 100) * (masterVolume / 100);
        audioRefs.current[track.id] = audio;

        audio.addEventListener('timeupdate', () => {
          setAudioTracks(prev => prev.map(t => 
            t.id === track.id ? { ...t, currentTime: audio.currentTime } : t
          ));
        });

        audio.addEventListener('ended', () => {
          setAudioTracks(prev => prev.map(t => 
            t.id === track.id ? { ...t, isPlaying: false } : t
          ));
        });
      }
    });
  }, [audioTracks, masterVolume]);

  return (
    <div className="space-y-4">
      {/* Audio Import */}
      <Card className="p-4 bg-dark-bg border-dark-border">
        <h3 className="text-sm font-semibold mb-3 text-radiant-accent flex items-center">
          <Music className="mr-2 h-4 w-4" />
          Audio Import
        </h3>
        
        <div className="space-y-3">
          <div className="flex gap-2">
            <Button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 bg-radiant-primary hover:bg-blue-600"
            >
              <Upload className="mr-2 h-4 w-4" />
              Import Audio
            </Button>
            
            <Button
              onClick={isRecording ? stopRecording : startRecording}
              variant={isRecording ? "destructive" : "outline"}
              className="flex-1"
            >
              {isRecording ? (
                <>
                  <Pause className="mr-2 h-4 w-4" />
                  Stop Recording
                </>
              ) : (
                <>
                  <Radio className="mr-2 h-4 w-4" />
                  Record Audio
                </>
              )}
            </Button>
          </div>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
          
          <p className="text-xs text-gray-400">
            Supports MP3, WAV, M4A, OGG formats
          </p>
        </div>
      </Card>

      {/* Master Controls */}
      {audioTracks.length > 0 && (
        <Card className="p-4 bg-dark-bg border-dark-border">
          <h3 className="text-sm font-semibold mb-3 text-radiant-accent flex items-center">
            <Volume2 className="mr-2 h-4 w-4" />
            Master Controls
          </h3>
          
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Master Volume: {masterVolume}%</label>
              <Slider
                value={[masterVolume]}
                onValueChange={([value]) => {
                  setMasterVolume(value);
                  // Update all audio volumes
                  audioTracks.forEach(track => {
                    const audio = audioRefs.current[track.id];
                    if (audio) {
                      audio.volume = (track.volume / 100) * (value / 100);
                    }
                  });
                }}
                min={0}
                max={100}
                step={5}
                className="w-full"
              />
            </div>
            
            <div className="flex gap-2">
              <Button
                onClick={exportAllStems}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <Scissors className="mr-2 h-4 w-4" />
                Export All Stems
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Audio Tracks */}
      {audioTracks.map((track) => (
        <Card key={track.id} className="p-4 bg-dark-bg border-dark-border">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-white truncate flex-1">
                {track.name}
              </h4>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-gray-400 hover:text-red-400"
                onClick={() => removeTrack(track.id)}
              >
                ×
              </Button>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => togglePlayback(track.id)}
                className="w-8 h-8 p-0"
              >
                {track.isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>
              
              <div className="flex-1">
                <Progress 
                  value={track.duration > 0 ? (track.currentTime / track.duration) * 100 : 0}
                  className="h-2"
                />
              </div>
              
              <span className="text-xs text-gray-400 min-w-[40px]">
                {Math.floor(track.currentTime)}s
              </span>
            </div>
            
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Volume: {track.volume}%</label>
              <Slider
                value={[track.volume]}
                onValueChange={([value]) => updateVolume(track.id, value)}
                min={0}
                max={100}
                step={5}
                className="w-full"
              />
            </div>
            
            <div className="flex gap-2">
              <Button
                onClick={() => exportAudio(track, 'mp3')}
                size="sm"
                variant="outline"
                className="flex-1"
              >
                <Download className="mr-1 h-3 w-3" />
                MP3
              </Button>
              <Button
                onClick={() => exportAudio(track, 'wav')}
                size="sm"
                variant="outline"
                className="flex-1"
              >
                <FileAudio className="mr-1 h-3 w-3" />
                WAV
              </Button>
            </div>
          </div>
        </Card>
      ))}
      
      {audioTracks.length === 0 && (
        <Card className="p-8 bg-dark-bg border-dark-border border-dashed">
          <div className="text-center text-gray-400">
            <Music className="mx-auto h-12 w-12 mb-4 opacity-50" />
            <p className="text-sm">No audio tracks imported</p>
            <p className="text-xs mt-1">Click "Import Audio" or "Record Audio" to get started</p>
          </div>
        </Card>
      )}
    </div>
  );
}
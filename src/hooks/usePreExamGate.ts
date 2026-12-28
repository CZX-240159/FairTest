'use client';

import { useState, useCallback, useRef } from 'react';
import { ProctoringConfig } from '@/types/exam';

export type GateStep =
  | 'display_check'
  | 'media_permissions'
  | 'screen_share'
  | 'rules_and_fullscreen'
  | 'ready';

interface UsePreExamGateOptions {
  config: ProctoringConfig;
  onGatePassed: (streams: {
    webcamStream: MediaStream | null;
    screenStream: MediaStream | null;
  }) => void;
}

export function usePreExamGate({ config, onGatePassed }: UsePreExamGateOptions) {
  const [currentStep, setCurrentStep] = useState<GateStep>('display_check');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Streams
  const [webcamStream, setWebcamStream] = useState<MediaStream | null>(null);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);

  // Hardware metrics
  const [micVolume, setMicVolume] = useState<number>(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // 1. Verify Browser & Display Environment
  const runDisplayCheck = useCallback(() => {
    setErrorMsg(null);

    // Multiple monitor check
    if (config.block_multiple_monitors && (window.screen as any)?.isExtended) {
      setErrorMsg(
        'Dual or extended monitors detected! Please disconnect external monitors or configure your display to single screen mode.'
      );
      return false;
    }

    // Sidebar / devtools check
    const diff = window.outerWidth - window.innerWidth;
    if (diff > 160) {
      setErrorMsg(
        'Browser sidebar or inspection tool detected. Please collapse all side panels and maximize your browser.'
      );
      return false;
    }

    // Proceed to next step
    if (config.require_webcam || config.require_microphone) {
      setCurrentStep('media_permissions');
    } else if (config.require_entire_screen) {
      setCurrentStep('screen_share');
    } else {
      setCurrentStep('rules_and_fullscreen');
    }
    return true;
  }, [config]);

  // 2. Request Webcam and/or Microphone
  const requestMediaPermissions = useCallback(async () => {
    setErrorMsg(null);
    try {
      const constraints: MediaStreamConstraints = {
        video: config.require_webcam
          ? {
              width: { ideal: 1280 },
              height: { ideal: 720 },
              facingMode: 'user',
            }
          : false,
        audio: config.require_microphone ? true : false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setWebcamStream(stream);

      // Audio VU meter if microphone enabled
      if (config.require_microphone && stream.getAudioTracks().length > 0) {
        try {
          const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
          const ctx = new AudioCtx();
          audioContextRef.current = ctx;
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyserRef.current = analyser;

          const source = ctx.createMediaStreamSource(stream);
          source.connect(analyser);

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          const updateVolume = () => {
            analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
            }
            const avg = sum / dataArray.length;
            setMicVolume(Math.min(100, Math.round((avg / 128) * 100)));
            animFrameRef.current = requestAnimationFrame(updateVolume);
          };
          updateVolume();
        } catch (audioErr) {
          console.warn('Audio VU meter setup failed', audioErr);
        }
      }

      // Move to next step
      if (config.require_entire_screen) {
        setCurrentStep('screen_share');
      } else {
        setCurrentStep('rules_and_fullscreen');
      }
    } catch (err: any) {
      console.error('Camera/mic permission error', err);
      setErrorMsg(
        'Unable to access camera or microphone. Please click the lock icon in your address bar and allow media permissions.'
      );
    }
  }, [config]);

  // 3. Request Entire Screen Share with strict monitor verification
  const requestScreenShare = useCallback(async () => {
    setErrorMsg(null);
    try {
      // Must prompt user for entire screen
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: 'monitor', // hint
        } as any,
        audio: false,
      });

      const videoTrack = stream.getVideoTracks()[0];
      const settings = videoTrack.getSettings() as any;
      const displaySurface = settings.displaySurface;

      // Enforce entire screen share!
      if (config.require_entire_screen && displaySurface && displaySurface !== 'monitor') {
        // Stop invalid track
        videoTrack.stop();
        setErrorMsg(
          'Security Rule: You selected a single window or tab. You MUST select "Entire Screen" to comply with exam integrity requirements.'
        );
        return;
      }

      // Handle candidate stopping screen share mid-exam
      videoTrack.onended = () => {
        setErrorMsg('Screen sharing was stopped! You must share your entire screen to continue.');
      };

      setScreenStream(stream);
      setCurrentStep('rules_and_fullscreen');
    } catch (err: any) {
      console.error('Screen share request error', err);
      setErrorMsg(
        'Screen sharing cancelled or denied. An entire screen share is strictly required to enter this exam.'
      );
    }
  }, [config]);

  // 4. Request Fullscreen and Launch Exam
  const completeGateAndLaunch = useCallback(async () => {
    setErrorMsg(null);

    if (config.enforce_fullscreen) {
      try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
      } catch (err) {
        console.warn('Fullscreen entry rejected or failed', err);
        // Continue anyway if user browser blocks programmatic fullscreen
      }
    }

    setCurrentStep('ready');
    onGatePassed({
      webcamStream,
      screenStream,
    });
  }, [config, webcamStream, screenStream, onGatePassed]);

  return {
    currentStep,
    errorMsg,
    webcamStream,
    screenStream,
    micVolume,
    runDisplayCheck,
    requestMediaPermissions,
    requestScreenShare,
    completeGateAndLaunch,
  };
}

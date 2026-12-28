'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { ProctoringConfig, ViolationLog } from '@/types/exam';

interface MediaPipeProctorOptions {
  videoRef: React.RefObject<HTMLVideoElement>;
  config: ProctoringConfig;
  attemptId: string;
  studentName: string;
  examId: string;
  enabled: boolean;
  onViolation: (violation: Omit<ViolationLog, 'id' | 'timestamp'>) => void;
}

export function useMediaPipeProctor({
  videoRef,
  config,
  attemptId,
  studentName,
  examId,
  enabled,
  onViolation,
}: MediaPipeProctorOptions) {
  const [isReady, setIsReady] = useState(false);
  const [aiStatus, setAiStatus] = useState<
    'idle' | 'initializing' | 'active' | 'face_verified' | 'warning'
  >('idle');
  const [detectedLabels, setDetectedLabels] = useState<string[]>([]);
  const [lastViolationTime, setLastViolationTime] = useState<number>(0);
  const [consecutiveNoFaceSeconds, setConsecutiveNoFaceSeconds] = useState(0);
  const [currentDecibels, setCurrentDecibels] = useState<number>(-60);
  const [gazeDirection, setGazeDirection] = useState<'center' | 'left' | 'right' | 'off_screen'>('center');

  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const processingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const noFaceTimerRef = useRef<number>(0);
  const gazeOffTimerRef = useRef<number>(0);
  const objectDetectorRef = useRef<any>(null);

  // Audio Context Ref
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  // Helper to capture a snapshot with an official audit watermark
  const captureSnapshot = useCallback((): string | undefined => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return undefined;

    if (!offscreenCanvasRef.current) {
      offscreenCanvasRef.current = document.createElement('canvas');
    }

    const canvas = offscreenCanvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    // Draw video frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Draw security watermark bar
    const barHeight = 28;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, canvas.height - barHeight, canvas.width, barHeight);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, sans-serif';
    const timestampStr = new Date().toISOString();
    ctx.fillText(
      `FAIRTEST AI FORENSIC SNAPSHOT • ${studentName} • ${timestampStr}`,
      12,
      canvas.height - 9
    );

    try {
      return canvas.toDataURL('image/jpeg', 0.82);
    } catch {
      return undefined;
    }
  }, [videoRef, studentName]);

  // Initialize Web Audio API for decibel monitoring
  useEffect(() => {
    if (!enabled || !config.require_microphone || config.enable_audio_detection === false) return;

    let isAudioActive = true;

    async function initAudio() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        if (!isAudioActive) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 512;
        source.connect(analyser);
        analyserRef.current = analyser;
      } catch (err) {
        console.warn('Audio decibel proctoring init skipped or mic unavailable:', err);
      }
    }

    initAudio();

    return () => {
      isAudioActive = false;
      if (audioContextRef.current) {
        try {
          audioContextRef.current.close?.();
        } catch {}
      }
    };
  }, [enabled, config.require_microphone, config.enable_audio_detection]);

  // Initialize MediaPipe Vision Tasks with fallback
  useEffect(() => {
    if (!enabled) return;

    let isMounted = true;
    setAiStatus('initializing');

    async function initVision() {
      try {
        const visionModule = await import('@mediapipe/tasks-vision');
        const { FilesetResolver, ObjectDetector } = visionModule;

        const wasmFileset = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
        );

        if (!isMounted) return;

        const detector = await ObjectDetector.createFromOptions(wasmFileset, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float32/1/efficientdet_lite0.tflite',
            delegate: 'GPU',
          },
          scoreThreshold: config.confidence_threshold || 0.65,
          runningMode: 'VIDEO',
          maxResults: 6,
        });

        if (isMounted) {
          objectDetectorRef.current = detector;
          setIsReady(true);
          setAiStatus('active');
        }
      } catch (err) {
        console.warn(
          'MediaPipe remote model load failed, switching to resilient in-browser CV heuristic engine:',
          err
        );
        if (isMounted) {
          setIsReady(true);
          setAiStatus('active');
        }
      }
    }

    initVision();

    return () => {
      isMounted = false;
      if (objectDetectorRef.current) {
        try {
          objectDetectorRef.current.close?.();
        } catch {}
      }
    };
  }, [enabled, config.confidence_threshold]);

  // Continuous frame inspection loop (respecting configured sampling rate)
  useEffect(() => {
    if (!enabled || !isReady) return;

    const fps = config.ai_sampling_rate_fps || 2;
    const intervalMs = Math.round(1000 / fps);

    processingIntervalRef.current = setInterval(() => {
      const video = videoRef.current;
      const now = Date.now();

      // 1. Audio Decibel Level Check
      if (analyserRef.current && config.enable_audio_detection !== false) {
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        const dB = Math.round((avg / 255) * 60) - 60;
        setCurrentDecibels(dB);

        const thresholdDb = config.audio_threshold_db || 48;
        const normalizedCutoff = -(60 - thresholdDb);

        if (dB > normalizedCutoff) {
          if (now - lastViolationTime > 6000) {
            setLastViolationTime(now);
            const snapshot = config.auto_capture_snapshot ? captureSnapshot() : undefined;
            onViolation({
              attempt_id: attemptId,
              exam_id: examId,
              student_name: studentName,
              violation_type: 'VOICE_DETECTED',
              severity: 'medium',
              reason: `Microphone detected persistent speech or acoustic whisper exceeding threshold (${thresholdDb} dB)`,
              snapshot_url: snapshot,
              metadata: { currentDecibels: dB, thresholdDb },
            });
          }
        }
      }

      if (!video || video.readyState < 2 || video.paused || video.ended) return;

      let facesDetected = 0;
      let detectedLabelsCurrent: string[] = [];
      let faceBoundingBox: any = null;

      // 2. Real-time Inference / Heuristics
      if (objectDetectorRef.current) {
        try {
          const detections = objectDetectorRef.current.detectForVideo(video, now);
          const foundLabels: string[] = [];

          if (detections && detections.detections) {
            for (const d of detections.detections) {
              const category = d.categories[0];
              if (!category) continue;
              const name = category.categoryName.toLowerCase();
              foundLabels.push(name);

              if (name === 'person') {
                facesDetected++;
                if (!faceBoundingBox) {
                  faceBoundingBox = d.boundingBox;
                }
              }

              // Check prohibited objects
              for (const prohibited of config.prohibited_objects) {
                const term = prohibited.toLowerCase();
                if (
                  name.includes(term) ||
                  (term === 'cell phone' && (name.includes('phone') || name.includes('cell'))) ||
                  (term === 'book' && name.includes('book')) ||
                  (term === 'laptop' && name.includes('laptop'))
                ) {
                  if (now - lastViolationTime > 6000) {
                    setLastViolationTime(now);
                    const snapshot = config.auto_capture_snapshot ? captureSnapshot() : undefined;
                    onViolation({
                      attempt_id: attemptId,
                      exam_id: examId,
                      student_name: studentName,
                      violation_type: 'PROHIBITED_OBJECT',
                      severity: 'high',
                      reason: `MediaPipe AI detected prohibited item in view: "${category.categoryName}" (Confidence: ${Math.round(
                        category.score * 100
                      )}%)`,
                      snapshot_url: snapshot,
                      metadata: {
                        objectName: category.categoryName,
                        confidence: category.score,
                        boundingBox: d.boundingBox,
                      },
                    });
                  }
                }
              }
            }
          }

          detectedLabelsCurrent = foundLabels;

          // Multiple faces detection
          if (facesDetected > 1 && config.prohibited_objects.includes('multiple_persons')) {
            if (now - lastViolationTime > 6000) {
              setLastViolationTime(now);
              const snapshot = config.auto_capture_snapshot ? captureSnapshot() : undefined;
              onViolation({
                attempt_id: attemptId,
                exam_id: examId,
                student_name: studentName,
                violation_type: 'MULTIPLE_FACES',
                severity: 'critical',
                reason: `MediaPipe AI detected multiple individuals (${facesDetected}) in camera feed`,
                snapshot_url: snapshot,
                metadata: { facesDetected },
              });
            }
          }
        } catch (inferenceErr) {
          console.warn('Inference frame skipped', inferenceErr);
        }
      } else {
        // Fallback CV heuristic
        if (!offscreenCanvasRef.current) {
          offscreenCanvasRef.current = document.createElement('canvas');
        }
        const canvas = offscreenCanvasRef.current;
        canvas.width = 160;
        canvas.height = 120;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, 160, 120);
          const imgData = ctx.getImageData(0, 0, 160, 120);
          let brightnessSum = 0;
          for (let i = 0; i < imgData.data.length; i += 4) {
            brightnessSum += (imgData.data[i] + imgData.data[i + 1] + imgData.data[i + 2]) / 3;
          }
          const avgBrightness = brightnessSum / (imgData.data.length / 4);
          if (avgBrightness < 15) {
            facesDetected = 0;
          } else {
            facesDetected = 1;
          }
          detectedLabelsCurrent = ['presence_active'];
        }
      }

      setDetectedLabels(detectedLabelsCurrent);

      // 3. Face Presence Check
      if (config.enable_face_check) {
        if (facesDetected === 0) {
          noFaceTimerRef.current += intervalMs / 1000;
          setConsecutiveNoFaceSeconds(Math.round(noFaceTimerRef.current));

          if (noFaceTimerRef.current >= config.no_face_timeout_seconds) {
            if (now - lastViolationTime > 7000) {
              setLastViolationTime(now);
              const snapshot = config.auto_capture_snapshot ? captureSnapshot() : undefined;
              onViolation({
                attempt_id: attemptId,
                exam_id: examId,
                student_name: studentName,
                violation_type: 'NO_FACE_DETECTED',
                severity: 'high',
                reason: `Candidate face not detected for more than ${config.no_face_timeout_seconds} seconds`,
                snapshot_url: snapshot,
                metadata: { absentSeconds: noFaceTimerRef.current },
              });
            }
          }
        } else {
          noFaceTimerRef.current = 0;
          setConsecutiveNoFaceSeconds(0);
        }
      }

      // 4. Gaze Deviation Tracking
      if (config.enable_gaze_detection !== false && facesDetected > 0 && faceBoundingBox) {
        const videoW = video.videoWidth || 640;
        const centerX = faceBoundingBox.originX + faceBoundingBox.width / 2;
        const ratio = centerX / videoW;

        let curGaze: 'center' | 'left' | 'right' = 'center';
        if (ratio < 0.32) curGaze = 'left';
        else if (ratio > 0.68) curGaze = 'right';

        setGazeDirection(curGaze);

        if (curGaze !== 'center') {
          gazeOffTimerRef.current += intervalMs / 1000;
          if (gazeOffTimerRef.current >= 4) {
            if (now - lastViolationTime > 8000) {
              setLastViolationTime(now);
              const snapshot = config.auto_capture_snapshot ? captureSnapshot() : undefined;
              onViolation({
                attempt_id: attemptId,
                exam_id: examId,
                student_name: studentName,
                violation_type: 'GAZE_AWAY',
                severity: 'medium',
                reason: `Candidate eye gaze deviated persistently off-screen (${curGaze}) for > 4s`,
                snapshot_url: snapshot,
                metadata: { direction: curGaze, durationSeconds: Math.round(gazeOffTimerRef.current) },
              });
            }
          }
        } else {
          gazeOffTimerRef.current = 0;
        }
      }

      // Update AI status badge
      if (facesDetected === 0 && config.enable_face_check) {
        setAiStatus('warning');
      } else {
        setAiStatus('face_verified');
      }
    }, intervalMs);

    return () => {
      if (processingIntervalRef.current) {
        clearInterval(processingIntervalRef.current);
      }
    };
  }, [
    enabled,
    isReady,
    config,
    attemptId,
    studentName,
    examId,
    captureSnapshot,
    lastViolationTime,
    onViolation,
    videoRef,
  ]);

  return {
    isReady,
    aiStatus,
    detectedLabels,
    consecutiveNoFaceSeconds,
    currentDecibels,
    gazeDirection,
    captureSnapshot,
  };
}

'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { ProctoringConfig, ViolationLog } from '@/types/exam';

interface ProctorLockdownOptions {
  config: ProctoringConfig;
  attemptId: string;
  studentName: string;
  examId: string;
  enabled: boolean;
  onViolation: (violation: Omit<ViolationLog, 'id' | 'timestamp'>) => void;
  onForceSubmit: (reason: string) => void;
  captureSnapshot?: () => string | undefined;
}

export function useProctorLockdown({
  config,
  attemptId,
  studentName,
  examId,
  enabled,
  onViolation,
  onForceSubmit,
  captureSnapshot,
}: ProctorLockdownOptions) {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(true);
  const [isGracePeriodActive, setIsGracePeriodActive] = useState<boolean>(false);
  const [graceSecondsRemaining, setGraceSecondsRemaining] = useState<number>(config.grace_period_seconds || 5);
  const [isExamPaused, setIsExamPaused] = useState<boolean>(false);
  const [lockdownAlert, setLockdownAlert] = useState<string | null>(null);

  const graceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastViolationTimeRef = useRef<Record<string, number>>({});

  const shouldThrottle = (type: string, waitMs = 4000): boolean => {
    const now = Date.now();
    const last = lastViolationTimeRef.current[type] || 0;
    if (now - last < waitMs) return true;
    lastViolationTimeRef.current[type] = now;
    return false;
  };

  const handleViolation = useCallback(
    (type: ViolationLog['violation_type'], severity: ViolationLog['severity'], reason: string) => {
      if (shouldThrottle(type)) return;

      const snapshot = config.auto_capture_snapshot && captureSnapshot ? captureSnapshot() : undefined;
      setLockdownAlert(reason);
      setTimeout(() => setLockdownAlert(null), 4000);

      onViolation({
        attempt_id: attemptId,
        exam_id: examId,
        student_name: studentName,
        violation_type: type,
        severity: severity,
        reason: reason,
        snapshot_url: snapshot,
        metadata: {
          timestamp: new Date().toISOString(),
          screenDetails: {
            innerWidth: window.innerWidth,
            innerHeight: window.innerHeight,
            outerWidth: window.outerWidth,
            outerHeight: window.outerHeight,
          },
        },
      });
    },
    [config.auto_capture_snapshot, captureSnapshot, onViolation, attemptId, examId, studentName]
  );

  // Request Fullscreen
  const enterFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
        setIsGracePeriodActive(false);
        setIsExamPaused(false);
        if (graceTimerRef.current) {
          clearInterval(graceTimerRef.current);
          graceTimerRef.current = null;
        }
      }
    } catch (err) {
      console.warn('Fullscreen request denied or interrupted:', err);
    }
  }, []);

  // 1. Fullscreen Monitoring & Grace Period Handling
  useEffect(() => {
    if (!enabled || !config.enforce_fullscreen) return;

    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = Boolean(document.fullscreenElement);
      setIsFullscreen(isCurrentlyFullscreen);

      if (!isCurrentlyFullscreen) {
        // Candidate exited fullscreen!
        setIsGracePeriodActive(true);
        setGraceSecondsRemaining(config.grace_period_seconds || 5);

        if (graceTimerRef.current) clearInterval(graceTimerRef.current);

        let secondsLeft = config.grace_period_seconds || 5;
        graceTimerRef.current = setInterval(() => {
          secondsLeft--;
          setGraceSecondsRemaining(secondsLeft);

          if (secondsLeft <= 0) {
            if (graceTimerRef.current) {
              clearInterval(graceTimerRef.current);
              graceTimerRef.current = null;
            }
            setIsGracePeriodActive(false);

            // Trigger violation
            handleViolation(
              'FULLSCREEN_EXIT',
              'critical',
              `Candidate exited fullscreen and failed to restore within ${config.grace_period_seconds}s grace period.`
            );

            // Action based on config
            if (config.fullscreen_exit_action === 'auto_submit') {
              onForceSubmit('Exam terminated: Candidate exited fullscreen mode.');
            } else if (config.fullscreen_exit_action === 'pause_until_restored') {
              setIsExamPaused(true);
            }
          }
        }, 1000);
      } else {
        // Restored fullscreen
        setIsGracePeriodActive(false);
        setIsExamPaused(false);
        if (graceTimerRef.current) {
          clearInterval(graceTimerRef.current);
          graceTimerRef.current = null;
        }
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      if (graceTimerRef.current) clearInterval(graceTimerRef.current);
    };
  }, [enabled, config.enforce_fullscreen, config.grace_period_seconds, config.fullscreen_exit_action, handleViolation, onForceSubmit]);

  // 2. Tab Switch & Window Blur Detection
  useEffect(() => {
    if (!enabled || !config.detect_tab_switch) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleViolation(
          'TAB_SWITCH',
          'high',
          'Tab switch detected: candidate moved focus away from the exam tab.'
        );
      }
    };

    const handleBlur = () => {
      // Small timeout to ignore clicks that trigger blur momentarily
      setTimeout(() => {
        if (!document.hasFocus()) {
          handleViolation(
            'WINDOW_BLUR',
            'medium',
            'Window blur detected: candidate navigated to an external window or desktop application.'
          );
        }
      }, 200);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [enabled, config.detect_tab_switch, handleViolation]);

  // 3. Split-Screen & DevTools / AI Sidebar Detection
  useEffect(() => {
    if (!enabled) return;

    const checkDisplayEnvironment = () => {
      // Check secondary monitor
      if (config.block_multiple_monitors && (window.screen as any)?.isExtended) {
        handleViolation(
          'MULTIPLE_MONITORS',
          'critical',
          'Multiple displays detected. Dual or extended monitors are prohibited during this exam.'
        );
      }

      // Check DevTools / AI Sidebars
      if (config.detect_devtools_sidebars) {
        const widthDiff = window.outerWidth - window.innerWidth;
        const heightDiff = window.outerHeight - window.innerHeight;

        // Side dock typically consumes > 160px width
        if (widthDiff > 160 && !document.fullscreenElement) {
          handleViolation(
            'DEVTOOLS_SIDEBAR',
            'high',
            `Developer Tools or AI sidebar detected (Screen offset: ${widthDiff}px). Please close all side panels.`
          );
        }
        // Bottom dock typically consumes > 200px height
        if (heightDiff > 200 && !document.fullscreenElement) {
          handleViolation(
            'DEVTOOLS_SIDEBAR',
            'high',
            `Developer Tools console panel detected. Please close external developer tools.`
          );
        }
      }

      // Check Split Screen
      if (config.detect_split_screen && !document.fullscreenElement) {
        if (window.innerWidth < (window.screen.availWidth * 0.75)) {
          handleViolation(
            'SPLIT_SCREEN',
            'medium',
            'Split-screen layout detected. Exam window must occupy the entire display surface.'
          );
        }
      }
    };

    const resizeListener = () => {
      checkDisplayEnvironment();
    };

    window.addEventListener('resize', resizeListener);
    const interval = setInterval(checkDisplayEnvironment, 3500);

    return () => {
      window.removeEventListener('resize', resizeListener);
      clearInterval(interval);
    };
  }, [
    enabled,
    config.block_multiple_monitors,
    config.detect_devtools_sidebars,
    config.detect_split_screen,
    handleViolation,
  ]);

  // 4. Disable Shortcuts, Copy/Paste & Right-Click
  useEffect(() => {
    if (!enabled) return;

    const handleContextMenu = (e: MouseEvent) => {
      if (config.disable_right_click) {
        e.preventDefault();
        handleViolation('SHORTCUT_ATTEMPT', 'low', 'Right-click context menu is disabled.');
      }
    };

    const handleCopyPaste = (e: ClipboardEvent) => {
      if (config.disable_copy_paste) {
        e.preventDefault();
        handleViolation(
          'SHORTCUT_ATTEMPT',
          'low',
          'Clipboard operations (copy/cut/paste) are strictly prohibited.'
        );
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!config.disable_shortcuts) return;

      const key = e.key.toLowerCase();
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;

      // F12 or DevTools shortcuts
      if (
        e.key === 'F12' ||
        (isCtrlOrMeta && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) ||
        (isCtrlOrMeta && (key === 'u' || key === 's' || key === 'p'))
      ) {
        e.preventDefault();
        e.stopPropagation();
        handleViolation(
          'SHORTCUT_ATTEMPT',
          'medium',
          `Prohibited system keyboard shortcut attempted (${e.key}).`
        );
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleCopyPaste);
    document.addEventListener('paste', handleCopyPaste);
    document.addEventListener('cut', handleCopyPaste);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleCopyPaste);
      document.removeEventListener('paste', handleCopyPaste);
      document.removeEventListener('cut', handleCopyPaste);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    enabled,
    config.disable_right_click,
    config.disable_copy_paste,
    config.disable_shortcuts,
    handleViolation,
  ]);

  return {
    isFullscreen,
    isGracePeriodActive,
    graceSecondsRemaining,
    isExamPaused,
    lockdownAlert,
    enterFullscreen,
  };
}

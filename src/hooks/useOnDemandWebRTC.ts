'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { ProctorSignalingBus, RTC_CONFIG, WebRTCMessage } from '@/lib/webrtc';

interface UseOnDemandWebRTCOptions {
  examId: string;
  role: 'admin' | 'candidate';
  attemptId?: string; // required for candidate
  webcamStream?: MediaStream | null;
  screenStream?: MediaStream | null;
  onAdminAlertReceived?: (msg: string) => void;
  onForceSubmitReceived?: (reason: string) => void;
}

export function useOnDemandWebRTC({
  examId,
  role,
  attemptId,
  webcamStream,
  screenStream,
  onAdminAlertReceived,
  onForceSubmitReceived,
}: UseOnDemandWebRTCOptions) {
  const [activeInspectAttemptId, setActiveInspectAttemptId] = useState<string | null>(null);
  const [remoteWebcamStream, setRemoteWebcamStream] = useState<MediaStream | null>(null);
  const [remoteScreenStream, setRemoteScreenStream] = useState<MediaStream | null>(null);
  const [connectionState, setConnectionState] = useState<RTCPeerConnectionState>('new');
  const [isSignaling, setIsSignaling] = useState<boolean>(false);

  const busRef = useRef<ProctorSignalingBus | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);

  // Initialize signaling bus
  useEffect(() => {
    const bus = new ProctorSignalingBus(examId);
    busRef.current = bus;

    const unsubscribe = bus.subscribe(async (msg: WebRTCMessage) => {
      // 1. CANDIDATE ROLE RECEIVING ADMIN SIGNALS
      if (role === 'candidate' && attemptId) {
        if (msg.targetAttemptId && msg.targetAttemptId !== attemptId) {
          return; // Message is for another student
        }

        if (msg.type === 'ADMIN_ALERT' && msg.payload?.message) {
          onAdminAlertReceived?.(msg.payload.message);
        } else if (msg.type === 'FORCE_SUBMIT') {
          onForceSubmitReceived?.(msg.payload?.reason || 'Terminated by proctor.');
        } else if (msg.type === 'INSPECT_START') {
          // Admin requested on-demand inspection!
          await handleCandidateInitiateOffer(bus, msg.senderId);
        } else if (msg.type === 'SDP_ANSWER') {
          if (pcRef.current && msg.payload) {
            try {
              await pcRef.current.setRemoteDescription(new RTCSessionDescription(msg.payload));
            } catch (err) {
              console.error('Candidate failed to set remote description', err);
            }
          }
        } else if (msg.type === 'ICE_CANDIDATE') {
          if (pcRef.current && msg.payload) {
            try {
              await pcRef.current.addIceCandidate(new RTCIceCandidate(msg.payload));
            } catch (e) {
              console.warn('Error adding ICE candidate', e);
            }
          }
        } else if (msg.type === 'INSPECT_STOP') {
          closePeerConnection();
        }
      }

      // 2. ADMIN ROLE RECEIVING CANDIDATE SIGNALS
      if (role === 'admin') {
        if (msg.type === 'SDP_OFFER') {
          await handleAdminReceiveOffer(bus, msg);
        } else if (msg.type === 'ICE_CANDIDATE') {
          if (pcRef.current && msg.payload) {
            try {
              await pcRef.current.addIceCandidate(new RTCIceCandidate(msg.payload));
            } catch (e) {
              console.warn('Admin adding ICE candidate error', e);
            }
          }
        }
      }
    });

    return () => {
      unsubscribe();
      bus.destroy();
      closePeerConnection();
    };
  }, [examId, role, attemptId, onAdminAlertReceived, onForceSubmitReceived]);

  // Clean peer connection
  const closePeerConnection = useCallback(() => {
    if (pcRef.current) {
      pcRef.current.ontrack = null;
      pcRef.current.onicecandidate = null;
      pcRef.current.onconnectionstatechange = null;
      pcRef.current.close();
      pcRef.current = null;
    }
    setRemoteWebcamStream(null);
    setRemoteScreenStream(null);
    setConnectionState('closed');
    setIsSignaling(false);
  }, []);

  // Candidate: Initiates WebRTC Offer with both webcam and screen streams
  const handleCandidateInitiateOffer = async (bus: ProctorSignalingBus, adminSenderId: string) => {
    closePeerConnection();
    setIsSignaling(true);

    const pc = new RTCPeerConnection(RTC_CONFIG);
    pcRef.current = pc;

    // Attach webcam tracks (video & audio)
    if (webcamStream) {
      webcamStream.getTracks().forEach((track) => {
        pc.addTrack(track, webcamStream);
      });
    }

    // Attach screen tracks
    if (screenStream) {
      screenStream.getTracks().forEach((track) => {
        pc.addTrack(track, screenStream);
      });
    }

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        bus.send({
          type: 'ICE_CANDIDATE',
          senderId: attemptId || 'candidate',
          targetAttemptId: adminSenderId,
          payload: event.candidate,
          timestamp: Date.now(),
        });
      }
    };

    pc.onconnectionstatechange = () => {
      setConnectionState(pc.connectionState);
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        setIsSignaling(false);
      }
    };

    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      bus.send({
        type: 'SDP_OFFER',
        senderId: attemptId || 'candidate',
        payload: {
          sdp: offer,
          studentAttemptId: attemptId,
        },
        timestamp: Date.now(),
      });
    } catch (err) {
      console.error('Candidate failed to create offer', err);
      setIsSignaling(false);
    }
  };

  // Admin: Receives offer from candidate, creates answer, and consumes tracks
  const handleAdminReceiveOffer = async (bus: ProctorSignalingBus, msg: WebRTCMessage) => {
    const studentAttemptId = msg.payload?.studentAttemptId;
    const offerSdp = msg.payload?.sdp;

    if (!offerSdp) return;

    closePeerConnection();
    setIsSignaling(true);

    const pc = new RTCPeerConnection(RTC_CONFIG);
    pcRef.current = pc;

    const newWebcamStream = new MediaStream();
    const newScreenStream = new MediaStream();
    let trackIndex = 0;

    pc.ontrack = (event) => {
      const track = event.track;
      if (track.kind === 'audio') {
        newWebcamStream.addTrack(track);
      } else if (track.kind === 'video') {
        // First video track is typically webcam, second is screen
        if (trackIndex === 0) {
          newWebcamStream.addTrack(track);
        } else {
          newScreenStream.addTrack(track);
        }
        trackIndex++;
      }
      setRemoteWebcamStream(newWebcamStream);
      setRemoteScreenStream(newScreenStream);
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        bus.send({
          type: 'ICE_CANDIDATE',
          senderId: 'admin',
          targetAttemptId: studentAttemptId,
          payload: event.candidate,
          timestamp: Date.now(),
        });
      }
    };

    pc.onconnectionstatechange = () => {
      setConnectionState(pc.connectionState);
    };

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(offerSdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      bus.send({
        type: 'SDP_ANSWER',
        senderId: 'admin',
        targetAttemptId: studentAttemptId,
        payload: answer,
        timestamp: Date.now(),
      });
      setIsSignaling(false);
    } catch (err) {
      console.error('Admin failed to handle SDP offer', err);
      setIsSignaling(false);
    }
  };

  // ADMIN ACTION: Start inspecting a specific student
  const inspectStudent = useCallback(
    (targetAttemptId: string) => {
      setActiveInspectAttemptId(targetAttemptId);
      setIsSignaling(true);
      closePeerConnection();

      busRef.current?.send({
        type: 'INSPECT_START',
        senderId: 'admin',
        targetAttemptId,
        timestamp: Date.now(),
      });
    },
    [closePeerConnection]
  );

  // ADMIN ACTION: Stop inspection
  const stopInspection = useCallback(() => {
    if (activeInspectAttemptId) {
      busRef.current?.send({
        type: 'INSPECT_STOP',
        senderId: 'admin',
        targetAttemptId: activeInspectAttemptId,
        timestamp: Date.now(),
      });
    }
    setActiveInspectAttemptId(null);
    closePeerConnection();
  }, [activeInspectAttemptId, closePeerConnection]);

  // ADMIN ACTION: Send alert message to student
  const sendAdminAlert = useCallback(
    (targetAttemptId: string, message: string) => {
      busRef.current?.send({
        type: 'ADMIN_ALERT',
        senderId: 'admin',
        targetAttemptId,
        payload: { message },
        timestamp: Date.now(),
      });
    },
    []
  );

  // ADMIN ACTION: Force submit candidate's exam
  const forceSubmitCandidate = useCallback(
    (targetAttemptId: string, reason: string) => {
      busRef.current?.send({
        type: 'FORCE_SUBMIT',
        senderId: 'admin',
        targetAttemptId,
        payload: { reason },
        timestamp: Date.now(),
      });
    },
    []
  );

  return {
    inspectStudent,
    stopInspection,
    sendAdminAlert,
    forceSubmitCandidate,
    activeInspectAttemptId,
    remoteWebcamStream,
    remoteScreenStream,
    connectionState,
    isSignaling,
  };
}

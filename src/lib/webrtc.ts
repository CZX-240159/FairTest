import { supabase, isSupabaseConfigured } from './supabase';

export interface WebRTCMessage {
  type:
    | 'INSPECT_START'
    | 'INSPECT_STOP'
    | 'SDP_OFFER'
    | 'SDP_ANSWER'
    | 'ICE_CANDIDATE'
    | 'ADMIN_ALERT'
    | 'FORCE_SUBMIT';
  targetAttemptId?: string;
  senderId: string;
  payload?: any;
  timestamp: number;
}

export const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
};

export class ProctorSignalingBus {
  private channelName: string;
  private localBroadcastChannel: BroadcastChannel | null = null;
  private supabaseChannel: any = null;
  private listeners: ((msg: WebRTCMessage) => void)[] = [];

  constructor(examId: string) {
    this.channelName = `fairtest_webrtc_${examId}`;
    this.init();
  }

  private init() {
    if (typeof window === 'undefined') return;

    // 1. Setup local BroadcastChannel (handles cross-tab & preview communications without external deps)
    try {
      if ('BroadcastChannel' in window) {
        this.localBroadcastChannel = new BroadcastChannel(this.channelName);
        this.localBroadcastChannel.onmessage = (event) => {
          this.notifyListeners(event.data);
        };
      }
    } catch (e) {
      console.warn('BroadcastChannel not supported', e);
    }

    // 2. Setup Supabase Realtime Broadcast if configured
    if (isSupabaseConfigured && supabase) {
      try {
        this.supabaseChannel = supabase.channel(this.channelName, {
          config: { broadcast: { self: false } },
        });

        this.supabaseChannel
          .on('broadcast', { event: 'webrtc-signal' }, (payload: any) => {
            if (payload?.payload) {
              this.notifyListeners(payload.payload);
            }
          })
          .subscribe();
      } catch (err) {
        console.error('Failed to subscribe to Supabase broadcast channel', err);
      }
    }
  }

  public send(message: WebRTCMessage) {
    // Send via local BroadcastChannel
    if (this.localBroadcastChannel) {
      try {
        this.localBroadcastChannel.postMessage(message);
      } catch (err) {
        console.error('BroadcastChannel postMessage error', err);
      }
    }

    // Send via Supabase Realtime Broadcast (Zero DB writes!)
    if (this.supabaseChannel) {
      try {
        this.supabaseChannel.send({
          type: 'broadcast',
          event: 'webrtc-signal',
          payload: message,
        });
      } catch (err) {
        console.error('Supabase broadcast send error', err);
      }
    }
  }

  public subscribe(callback: (msg: WebRTCMessage) => void): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }

  private notifyListeners(message: WebRTCMessage) {
    for (const listener of this.listeners) {
      try {
        listener(message);
      } catch (err) {
        console.error('Error in signaling listener', err);
      }
    }
  }

  public destroy() {
    if (this.localBroadcastChannel) {
      this.localBroadcastChannel.close();
      this.localBroadcastChannel = null;
    }
    if (this.supabaseChannel && supabase) {
      supabase.removeChannel(this.supabaseChannel);
      this.supabaseChannel = null;
    }
    this.listeners = [];
  }
}

export type QuestionType =
  | 'single_choice'
  | 'multiple_select'
  | 'true_false'
  | 'fill_blank'
  | 'essay'
  | 'code';

export interface QuestionOption {
  id: string;
  text: string;
  is_correct: boolean;
  image_url?: string;
}

export interface Question {
  id: string;
  exam_id: string;
  order_index: number;
  type: QuestionType;
  question_text: string;
  media_url?: string;
  points: number;
  has_negative_marking: boolean;
  negative_points: number;
  explanation?: string;
  
  // MCQ / MSQ / True-False
  options?: QuestionOption[];
  scoring_mode?: 'all_or_nothing' | 'partial';

  // Fill in the Blank
  case_sensitive?: boolean;
  accepted_answers?: string[];

  // Essay / Descriptive
  min_words?: number;
  max_words?: number;
  rubrics?: string;

  // Code Snippet
  code_language?: 'javascript' | 'python' | 'typescript' | 'sql' | 'cpp' | 'rust';
  boilerplate?: string;
  test_notes?: string;
}

export interface ProctoringConfig {
  preset_name?: 'Low' | 'Standard' | 'Strict' | 'Custom';
  
  // Hardware & Environment
  require_webcam: boolean;
  require_microphone: boolean;
  require_entire_screen: boolean;
  block_multiple_monitors: boolean;
  enforce_fullscreen: boolean;
  fullscreen_exit_action: 'warn_only' | 'pause_until_restored' | 'auto_submit';

  // Browser Lockdown
  detect_tab_switch: boolean;
  detect_split_screen: boolean;
  detect_devtools_sidebars: boolean;
  disable_right_click: boolean;
  disable_copy_paste: boolean;
  disable_shortcuts: boolean;

  // Client-Side AI (MediaPipe) - Granular Controls
  enable_object_detection: boolean;
  prohibited_objects: string[]; // ['cell phone', 'book', 'laptop', 'multiple_persons']
  confidence_threshold: number; // 0.40 - 0.95
  enable_face_check: boolean;
  no_face_timeout_seconds: number;
  enable_gaze_detection: boolean;
  gaze_timeout_seconds: number;
  enable_audio_detection: boolean;
  audio_threshold_db: number; // e.g. 35 - 75
  ai_sampling_rate_fps: number; // 1 to 3 fps
  draw_bounding_boxes: boolean;
  auto_capture_snapshot: boolean;

  // Violation Thresholds
  max_violations: number;
  grace_period_seconds: number;
  action_on_max_violations?: 'terminate_attempt' | 'flag_for_review' | 'force_submit';
}

export interface CandidateCredentialRules {
  require_name: boolean;
  require_email: boolean;
  require_access_code: boolean;
  access_code?: string;
  require_student_id: boolean;
  student_id_label?: string;
  require_custom_field: boolean;
  custom_field_label?: string;
}

export interface ResultReleasePolicy {
  result_release_mode: 'immediate' | 'manual_admin_release';
  show_score_to_student: boolean;
  show_explanations_to_student: boolean;
  results_released: boolean; // Toggled by admin in dashboard/console
  released_at?: string;
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  instructions?: string;
  pre_exam_notice?: string;
  require_honor_code_agreement?: boolean;
  allow_return_to_previous_questions?: boolean;
  duration_minutes: number;
  passing_score: number;
  shuffle_questions: boolean;
  shuffle_options: boolean;
  sample_pool_size?: number | null;
  is_published: boolean;
  proctoring_config: ProctoringConfig;
  credential_rules: CandidateCredentialRules;
  result_release_policy: ResultReleasePolicy;
  questions: Question[];
  created_at: string;
  updated_at: string;
}

export type AttemptStatus = 'in_progress' | 'submitted' | 'terminated' | 'flagged';

export interface StudentAnswer {
  question_id: string;
  value: string | string[] | boolean | number;
  is_correct?: boolean;
  points_awarded?: number;
  manual_feedback?: string;
  answered_at?: string;
}

export interface ViolationLog {
  id: string;
  attempt_id: string;
  exam_id: string;
  student_name: string;
  violation_type:
    | 'TAB_SWITCH'
    | 'WINDOW_BLUR'
    | 'FULLSCREEN_EXIT'
    | 'MULTIPLE_MONITORS'
    | 'SPLIT_SCREEN'
    | 'DEVTOOLS_SIDEBAR'
    | 'NO_FACE_DETECTED'
    | 'MULTIPLE_FACES'
    | 'GAZE_AWAY'
    | 'VOICE_DETECTED'
    | 'PROHIBITED_OBJECT'
    | 'SHORTCUT_ATTEMPT'
    | 'SCREEN_SHARE_STOPPED';
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  reason: string;
  snapshot_url?: string;
  metadata?: Record<string, any>;
}

export interface Attempt {
  id: string;
  exam_id: string;
  student_name: string;
  student_email: string;
  student_id?: string;
  custom_field_value?: string;
  student_avatar?: string;
  start_time: string;
  end_time?: string;
  status: AttemptStatus;
  current_question_index: number;
  answers: Record<string, StudentAnswer>;
  total_score?: number;
  max_score?: number;
  time_spent_seconds?: number;
  integrity_score?: number; // 0 - 100%
  rank?: number;
  percentile?: number;
  admin_graded?: boolean;
  instructor_notes?: string;
  seed: string;
  shuffled_question_ids: string[];
  violation_count: number;
  violation_logs: ViolationLog[];
  is_flagged: boolean;
  flagged_reason?: string;
  last_heartbeat: string;
  client_metadata?: {
    userAgent: string;
    screenResolution: string;
    displaySurface?: string;
  };
}

export const DEFAULT_CREDENTIAL_RULES: CandidateCredentialRules = {
  require_name: true,
  require_email: true,
  require_access_code: true,
  access_code: 'FAIR-2026',
  require_student_id: true,
  student_id_label: 'Student / Matriculation ID',
  require_custom_field: false,
  custom_field_label: 'Institution / Campus',
};

export const DEFAULT_RESULT_POLICY: ResultReleasePolicy = {
  result_release_mode: 'immediate',
  show_score_to_student: true,
  show_explanations_to_student: true,
  results_released: false,
};

export const PROCTORING_PRESETS: Record<'Low' | 'Standard' | 'Strict', ProctoringConfig> = {
  Low: {
    preset_name: 'Low',
    require_webcam: true,
    require_microphone: false,
    require_entire_screen: false,
    block_multiple_monitors: false,
    enforce_fullscreen: true,
    fullscreen_exit_action: 'warn_only',
    detect_tab_switch: true,
    detect_split_screen: false,
    detect_devtools_sidebars: false,
    disable_right_click: true,
    disable_copy_paste: true,
    disable_shortcuts: true,
    enable_object_detection: false,
    prohibited_objects: ['cell phone'],
    confidence_threshold: 0.65,
    enable_face_check: true,
    no_face_timeout_seconds: 15,
    enable_gaze_detection: false,
    gaze_timeout_seconds: 10,
    enable_audio_detection: false,
    audio_threshold_db: 55,
    ai_sampling_rate_fps: 1.5,
    draw_bounding_boxes: false,
    auto_capture_snapshot: true,
    max_violations: 5,
    grace_period_seconds: 10,
  },
  Standard: {
    preset_name: 'Standard',
    require_webcam: true,
    require_microphone: true,
    require_entire_screen: true,
    block_multiple_monitors: true,
    enforce_fullscreen: true,
    fullscreen_exit_action: 'pause_until_restored',
    detect_tab_switch: true,
    detect_split_screen: true,
    detect_devtools_sidebars: true,
    disable_right_click: true,
    disable_copy_paste: true,
    disable_shortcuts: true,
    enable_object_detection: true,
    prohibited_objects: ['cell phone', 'book', 'multiple_persons'],
    confidence_threshold: 0.70,
    enable_face_check: true,
    no_face_timeout_seconds: 8,
    enable_gaze_detection: true,
    gaze_timeout_seconds: 6,
    enable_audio_detection: true,
    audio_threshold_db: 48,
    ai_sampling_rate_fps: 1.5,
    draw_bounding_boxes: true,
    auto_capture_snapshot: true,
    max_violations: 3,
    grace_period_seconds: 5,
  },
  Strict: {
    preset_name: 'Strict',
    require_webcam: true,
    require_microphone: true,
    require_entire_screen: true,
    block_multiple_monitors: true,
    enforce_fullscreen: true,
    fullscreen_exit_action: 'auto_submit',
    detect_tab_switch: true,
    detect_split_screen: true,
    detect_devtools_sidebars: true,
    disable_right_click: true,
    disable_copy_paste: true,
    disable_shortcuts: true,
    enable_object_detection: true,
    prohibited_objects: ['cell phone', 'book', 'laptop', 'multiple_persons'],
    confidence_threshold: 0.60,
    enable_face_check: true,
    no_face_timeout_seconds: 5,
    enable_gaze_detection: true,
    gaze_timeout_seconds: 4,
    enable_audio_detection: true,
    audio_threshold_db: 40,
    ai_sampling_rate_fps: 2.0,
    draw_bounding_boxes: true,
    auto_capture_snapshot: true,
    max_violations: 2,
    grace_period_seconds: 3,
  },
};

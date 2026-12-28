'use client';

import {
  Exam,
  Attempt,
  ViolationLog,
  PROCTORING_PRESETS,
  DEFAULT_CREDENTIAL_RULES,
  DEFAULT_RESULT_POLICY,
} from '@/types/exam';

const DEFAULT_EXAMS: Exam[] = [
  {
    id: 'exam-cs301',
    title: 'CS301: Advanced Data Structures & Algorithms',
    description: 'Comprehensive mid-term evaluation covering tree balancing, graph traversals, asymptotic complexity, and algorithmic implementation.',
    instructions: 'This examination is strictly proctored. You must keep your webcam active, remain in fullscreen mode, and avoid switching applications or tabs. Prohibited items (phones, secondary devices) will be flagged by client AI.',
    duration_minutes: 45,
    passing_score: 70,
    shuffle_questions: true,
    shuffle_options: true,
    sample_pool_size: null,
    is_published: true,
    pre_exam_notice: 'OFFICIAL EXAMINATION NOTICE & GROUND RULES:\n• Permitted Materials: 1 blank sheet of physical scratch paper and a standard non-programmable calculator.\n• Prohibited Actions: Secondary displays, mobile phones, earphone devices, communicating with others, or leaving full-screen mode.\n• Navigation Policy: You may freely navigate between questions, flag items for review, and revise answers prior to final submission.',
    require_honor_code_agreement: true,
    allow_return_to_previous_questions: true,
    proctoring_config: { ...PROCTORING_PRESETS.Standard },
    credential_rules: {
      require_name: true,
      require_email: true,
      require_access_code: true,
      access_code: 'CS301-FINAL',
      require_student_id: true,
      student_id_label: 'Student / Matriculation ID',
      require_custom_field: true,
      custom_field_label: 'Laboratory Section',
    },
    result_release_policy: {
      result_release_mode: 'immediate',
      show_score_to_student: true,
      show_explanations_to_student: true,
      results_released: true,
    },
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date().toISOString(),
    questions: [
      {
        id: 'q1',
        exam_id: 'exam-cs301',
        order_index: 0,
        type: 'single_choice',
        question_text: 'Inspect the balanced tree structure diagram below. What is the worst-case time complexity of searching for an element in a strictly balanced AVL tree with n nodes?',
        media_url: 'https://drive.google.com/uc?export=view&id=1jhDhJHtuGbUwfKjnN8HL1_fE8I8JbCC4',
        points: 2,
        has_negative_marking: true,
        negative_points: 0.5,
        explanation: 'AVL trees maintain a balance factor of {-1, 0, +1} for every node, guaranteeing that tree height remains strictly bounded by O(log n). Therefore, worst-case search is O(log n).',
        options: [
          { id: 'opt1_1', text: 'O(1) - Constant Time', is_correct: false },
          { id: 'opt1_2', text: 'O(log n) - Logarithmic Time', is_correct: true, image_url: 'https://images.unsplash.com/photo-1516116211227-bbc14d18ec33?w=300&auto=format&fit=crop&q=80' },
          { id: 'opt1_3', text: 'O(n) - Linear Time', is_correct: false },
          { id: 'opt1_4', text: 'O(n log n) - Linearithmic Time', is_correct: false },
        ],
      },
      {
        id: 'q2',
        exam_id: 'exam-cs301',
        order_index: 1,
        type: 'multiple_select',
        question_text: 'Select ALL sorting algorithms that have an average-case time complexity of O(n log n):',
        points: 3,
        has_negative_marking: false,
        negative_points: 0,
        scoring_mode: 'partial',
        explanation: 'Merge Sort and Heapsort strictly achieve O(n log n) in average and worst cases. Quicksort achieves O(n log n) on average. Bubble Sort is O(n^2).',
        options: [
          { id: 'opt2_1', text: 'Merge Sort', is_correct: true },
          { id: 'opt2_2', text: 'Heapsort', is_correct: true },
          { id: 'opt2_3', text: 'Quicksort', is_correct: true },
          { id: 'opt2_4', text: 'Bubble Sort', is_correct: false },
        ],
      },
      {
        id: 'q3',
        exam_id: 'exam-cs301',
        order_index: 2,
        type: 'true_false',
        question_text: 'Every Binary Search Tree (BST) is inherently an AVL tree.',
        points: 1,
        has_negative_marking: true,
        negative_points: 0.5,
        explanation: 'False. A generic Binary Search Tree can become degenerate (a skewed linked list) with O(n) height. An AVL tree is a self-balancing BST with strict height guarantees.',
        options: [
          { id: 'opt3_t', text: 'True', is_correct: false },
          { id: 'opt3_f', text: 'False', is_correct: true },
        ],
      },
      {
        id: 'q4',
        exam_id: 'exam-cs301',
        order_index: 3,
        type: 'fill_blank',
        question_text: 'In graph theory, a connected undirected graph containing no cycles is termed a ______.',
        points: 2,
        has_negative_marking: false,
        negative_points: 0,
        case_sensitive: false,
        accepted_answers: ['tree', 'free tree', 'spanning tree'],
        explanation: 'By definition in graph theory, an undirected graph that is connected and acyclic is a tree.',
      },
      {
        id: 'q5',
        exam_id: 'exam-cs301',
        order_index: 4,
        type: 'code',
        question_text: 'Implement an in-place function to reverse or invert a binary tree node structure recursively.',
        points: 5,
        has_negative_marking: false,
        negative_points: 0,
        code_language: 'javascript',
        boilerplate: `function invertTree(root) {\n  if (!root) return null;\n  const temp = root.left;\n  root.left = invertTree(root.right);\n  root.right = invertTree(temp);\n  return root;\n}`,
        test_notes: 'Must handle null roots, single-node trees, and unbalanced multi-level trees with O(n) time complexity.',
        explanation: 'Classic recursive inversion swapping the left and right subtrees at each node traversal.',
      },
      {
        id: 'q6',
        exam_id: 'exam-cs301',
        order_index: 5,
        type: 'essay',
        question_text: 'Critically analyze the trade-offs between Breadth-First Search (BFS) and Depth-First Search (DFS) for pathfinding in massive spatial state graphs.',
        points: 5,
        has_negative_marking: false,
        negative_points: 0,
        min_words: 50,
        max_words: 300,
        rubrics: 'Must address: 1) BFS memory consumption O(b^d) vs DFS O(b*d), 2) Shortest path optimality, 3) Danger of infinite paths in DFS without visited set.',
        explanation: 'Evaluated manually based on analytical depth, memory footprint understanding, and practical algorithmic considerations.',
      },
    ],
  },
  {
    id: 'exam-bio102',
    title: 'BIO102: Molecular Biology & Genetic Engineering',
    description: 'Strict proctored certification on CRISPR-Cas9, DNA polymerase mechanics, mRNA translation, and transcription factors.',
    instructions: 'Strict automated proctoring enabled. Multiple monitor setups and tab switches will immediately trigger attempt termination after 2 warnings.',
    duration_minutes: 30,
    passing_score: 75,
    shuffle_questions: true,
    shuffle_options: true,
    sample_pool_size: null,
    is_published: true,
    pre_exam_notice: 'STRICT CERTIFICATION NOTICE & CODE OF INTEGRITY:\n• Linear Navigation: Questions must be answered in strict sequential order. You cannot return to previous questions or edit submitted answers.\n• Security Threshold: Exiting fullscreen mode or switching windows will register an immediate security flag.',
    require_honor_code_agreement: true,
    allow_return_to_previous_questions: false,
    proctoring_config: { ...PROCTORING_PRESETS.Strict },
    credential_rules: {
      require_name: true,
      require_email: true,
      require_access_code: true,
      access_code: 'BIO102-CERT',
      require_student_id: true,
      student_id_label: 'Candidate Number',
      require_custom_field: false,
    },
    result_release_policy: {
      result_release_mode: 'manual_admin_release',
      show_score_to_student: false,
      show_explanations_to_student: false,
      results_released: false,
    },
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date().toISOString(),
    questions: [
      {
        id: 'bio_q1',
        exam_id: 'exam-bio102',
        order_index: 0,
        type: 'single_choice',
        question_text: 'During DNA replication, which enzyme is responsible for unwinding the double helix at the replication fork?',
        points: 2,
        has_negative_marking: true,
        negative_points: 0.5,
        explanation: 'DNA Helicase breaks the hydrogen bonds between complementary base pairs to unwind the double helix.',
        options: [
          { id: 'b1', text: 'DNA Ligase', is_correct: false },
          { id: 'b2', text: 'DNA Helicase', is_correct: true },
          { id: 'b3', text: 'Topoisomerase', is_correct: false },
          { id: 'b4', text: 'Primase', is_correct: false },
        ],
      },
      {
        id: 'bio_q2',
        exam_id: 'exam-bio102',
        order_index: 1,
        type: 'true_false',
        question_text: 'In eukaryotic cells, transcription and translation occur simultaneously within the cytoplasm.',
        points: 1,
        has_negative_marking: false,
        negative_points: 0,
        explanation: 'False. Transcription occurs in the nucleus, and after RNA processing (splicing, poly-A tail), mRNA is exported to the cytoplasm for translation.',
        options: [
          { id: 'b2_t', text: 'True', is_correct: false },
          { id: 'b2_f', text: 'False', is_correct: true },
        ],
      },
    ],
  },
];

const DEFAULT_ATTEMPTS: Attempt[] = [
  {
    id: 'att-user-4',
    exam_id: 'exam-cs301',
    student_name: 'Elena Rostova',
    student_email: 'elena.rostova@oxford.ac.uk',
    student_id: 'OX-4491',
    custom_field_value: 'Honors Track',
    student_avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    start_time: new Date(Date.now() - 40 * 60000).toISOString(),
    end_time: new Date(Date.now() - 5 * 60000).toISOString(),
    status: 'submitted',
    current_question_index: 5,
    answers: {
      q1: { question_id: 'q1', value: 'opt1_2', is_correct: true, points_awarded: 2 },
      q2: { question_id: 'q2', value: ['opt2_1', 'opt2_2', 'opt2_3'], is_correct: true, points_awarded: 3 },
      q3: { question_id: 'q3', value: 'opt3_f', is_correct: true, points_awarded: 1 },
      q4: { question_id: 'q4', value: 'tree', is_correct: true, points_awarded: 2 },
      q5: { question_id: 'q5', value: 'function invertTree(r){if(!r)return null;let t=r.left;r.left=invertTree(r.right);r.right=invertTree(t);return r;}', is_correct: true, points_awarded: 5 },
      q6: { question_id: 'q6', value: 'BFS explores layer by layer guaranteeing shortest paths in unweighted graphs but consumes O(b^d) memory. DFS uses O(b*d) memory via call stack but can get trapped in deep branches.', is_correct: true, points_awarded: 4.5 },
    },
    total_score: 17.5,
    max_score: 18,
    time_spent_seconds: 2100,
    integrity_score: 100,
    rank: 1,
    percentile: 99,
    admin_graded: true,
    instructor_notes: 'Exemplary algorithmic reasoning and clean recursive implementation.',
    seed: 'att-user-4-seed-4491',
    shuffled_question_ids: ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'],
    violation_count: 0,
    violation_logs: [],
    is_flagged: false,
    last_heartbeat: new Date(Date.now() - 5 * 60000).toISOString(),
    client_metadata: {
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64)',
      screenResolution: '1920x1080',
      displaySurface: 'monitor',
    },
  },
  {
    id: 'att-user-1',
    exam_id: 'exam-cs301',
    student_name: 'Alex Rivera',
    student_email: 'alex.rivera@berkeley.edu',
    student_id: 'STU-9921',
    custom_field_value: 'Lab Sec 04',
    student_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    start_time: new Date(Date.now() - 30 * 60000).toISOString(),
    end_time: new Date(Date.now() - 2 * 60000).toISOString(),
    status: 'submitted',
    current_question_index: 5,
    answers: {
      q1: { question_id: 'q1', value: 'opt1_2', is_correct: true, points_awarded: 2 },
      q2: { question_id: 'q2', value: ['opt2_1', 'opt2_2', 'opt2_3'], is_correct: true, points_awarded: 3 },
      q3: { question_id: 'q3', value: 'opt3_f', is_correct: true, points_awarded: 1 },
      q4: { question_id: 'q4', value: 'tree', is_correct: true, points_awarded: 2 },
      q5: { question_id: 'q5', value: 'function invertTree(r){return r;}', is_correct: false, points_awarded: 2 },
      q6: { question_id: 'q6', value: 'BFS uses a queue while DFS uses recursion.', is_correct: true, points_awarded: 3 },
    },
    total_score: 13,
    max_score: 18,
    time_spent_seconds: 1680,
    integrity_score: 100,
    rank: 2,
    percentile: 82,
    admin_graded: true,
    instructor_notes: 'Solid conceptual understanding; code solution missed left/right swap logic.',
    seed: 'att-user-1-seed-9821',
    shuffled_question_ids: ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'],
    violation_count: 0,
    violation_logs: [],
    is_flagged: false,
    last_heartbeat: new Date().toISOString(),
    client_metadata: {
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      screenResolution: '1728x1117',
      displaySurface: 'monitor',
    },
  },
  {
    id: 'att-user-2',
    exam_id: 'exam-cs301',
    student_name: 'Sophia Chen',
    student_email: 'schen@stanford.edu',
    student_id: 'STU-3314',
    custom_field_value: 'Lab Sec 02',
    student_avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    start_time: new Date(Date.now() - 25 * 60000).toISOString(),
    status: 'in_progress',
    current_question_index: 4,
    answers: {
      q1: { question_id: 'q1', value: 'opt1_2', is_correct: true, points_awarded: 2 },
      q2: { question_id: 'q2', value: ['opt2_1', 'opt2_2'], is_correct: false, points_awarded: 2 },
    },
    total_score: 4,
    max_score: 18,
    time_spent_seconds: 1500,
    integrity_score: 85,
    rank: 3,
    percentile: 65,
    seed: 'att-user-2-seed-3314',
    shuffled_question_ids: ['q2', 'q1', 'q4', 'q3', 'q5', 'q6'],
    violation_count: 1,
    violation_logs: [
      {
        id: 'viol-chen-1',
        attempt_id: 'att-user-2',
        exam_id: 'exam-cs301',
        student_name: 'Sophia Chen',
        violation_type: 'TAB_SWITCH',
        severity: 'medium',
        reason: 'Tab switch detected: candidate moved focus away from exam window for 3.2s',
        timestamp: new Date(Date.now() - 8 * 60000).toISOString(),
      },
    ],
    is_flagged: false,
    last_heartbeat: new Date().toISOString(),
    client_metadata: {
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      screenResolution: '1920x1080',
      displaySurface: 'monitor',
    },
  },
  {
    id: 'att-user-3',
    exam_id: 'exam-cs301',
    student_name: 'Marcus Vance',
    student_email: 'mvance@mit.edu',
    student_id: 'STU-7729',
    custom_field_value: 'Lab Sec 01',
    student_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    start_time: new Date(Date.now() - 32 * 60000).toISOString(),
    status: 'in_progress',
    current_question_index: 2,
    answers: {
      q1: { question_id: 'q1', value: 'opt1_3', is_correct: false, points_awarded: -0.5 },
    },
    total_score: -0.5,
    max_score: 18,
    time_spent_seconds: 1920,
    integrity_score: 40,
    rank: 4,
    percentile: 20,
    seed: 'att-user-3-seed-7729',
    shuffled_question_ids: ['q3', 'q1', 'q2', 'q5', 'q4', 'q6'],
    violation_count: 2,
    violation_logs: [
      {
        id: 'viol-vance-1',
        attempt_id: 'att-user-3',
        exam_id: 'exam-cs301',
        student_name: 'Marcus Vance',
        violation_type: 'NO_FACE_DETECTED',
        severity: 'high',
        reason: 'Candidate head turned completely away or left webcam FOV for > 8s',
        timestamp: new Date(Date.now() - 14 * 60000).toISOString(),
      },
      {
        id: 'viol-vance-2',
        attempt_id: 'att-user-3',
        exam_id: 'exam-cs301',
        student_name: 'Marcus Vance',
        violation_type: 'PROHIBITED_OBJECT',
        severity: 'critical',
        reason: 'MediaPipe AI detected prohibited item: cell phone (confidence 82%)',
        timestamp: new Date(Date.now() - 6 * 60000).toISOString(),
      },
    ],
    is_flagged: true,
    flagged_reason: 'Prohibited object (cell phone) detected in webcam feed',
    last_heartbeat: new Date().toISOString(),
    client_metadata: {
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      screenResolution: '2560x1440',
      displaySurface: 'monitor',
    },
  },
];

class FairTestStore {
  private static STORAGE_KEY_EXAMS = 'fairtest_exams_v5';
  private static STORAGE_KEY_ATTEMPTS = 'fairtest_attempts_v5';
  private static STORAGE_KEY_ADMIN_AUTH = 'fairtest_admin_auth_v1';

  static getExams(): Exam[] {
    if (typeof window === 'undefined') return DEFAULT_EXAMS;
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY_EXAMS);
      if (stored) {
        return JSON.parse(stored);
      }
      localStorage.setItem(this.STORAGE_KEY_EXAMS, JSON.stringify(DEFAULT_EXAMS));
      return DEFAULT_EXAMS;
    } catch {
      return DEFAULT_EXAMS;
    }
  }

  static getExamById(id: string): Exam | undefined {
    const exams = this.getExams();
    return exams.find((e) => e.id === id);
  }

  static getExam(id: string): Exam | undefined {
    return this.getExamById(id);
  }

  static saveExam(exam: Exam): Exam {
    const exams = this.getExams();
    const index = exams.findIndex((e) => e.id === exam.id);
    exam.updated_at = new Date().toISOString();

    if (index >= 0) {
      exams[index] = exam;
    } else {
      exams.unshift(exam);
    }

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(this.STORAGE_KEY_EXAMS, JSON.stringify(exams));
        this.broadcastEvent('EXAMS_UPDATED', exam);
      } catch (err) {
        console.error('Failed to save exam to local storage', err);
      }
    }
    return exam;
  }

  static toggleResultRelease(examId: string, released: boolean): Exam | undefined {
    const exam = this.getExamById(examId);
    if (!exam) return undefined;
    exam.result_release_policy.results_released = released;
    return this.saveExam(exam);
  }

  static deleteExam(id: string): void {
    const exams = this.getExams().filter((e) => e.id !== id);
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY_EXAMS, JSON.stringify(exams));
      this.broadcastEvent('EXAMS_UPDATED', { deletedId: id });
    }
  }

  static getAttempts(examId?: string): Attempt[] {
    if (typeof window === 'undefined') {
      return examId ? DEFAULT_ATTEMPTS.filter((a) => a.exam_id === examId) : DEFAULT_ATTEMPTS;
    }
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY_ATTEMPTS);
      const attempts: Attempt[] = stored ? JSON.parse(stored) : DEFAULT_ATTEMPTS;
      if (!stored) {
        localStorage.setItem(this.STORAGE_KEY_ATTEMPTS, JSON.stringify(DEFAULT_ATTEMPTS));
      }
      return examId ? attempts.filter((a) => a.exam_id === examId) : attempts;
    } catch {
      return examId ? DEFAULT_ATTEMPTS.filter((a) => a.exam_id === examId) : DEFAULT_ATTEMPTS;
    }
  }

  static getAttemptById(attemptId: string): Attempt | undefined {
    const attempts = this.getAttempts();
    return attempts.find((a) => a.id === attemptId);
  }

  static saveAttempt(attempt: Attempt): Attempt {
    const attempts = this.getAttempts();
    const index = attempts.findIndex((a) => a.id === attempt.id);
    if (index >= 0) {
      attempts[index] = attempt;
    } else {
      attempts.unshift(attempt);
    }

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(this.STORAGE_KEY_ATTEMPTS, JSON.stringify(attempts));
        this.broadcastEvent('ATTEMPT_UPDATED', attempt);
      } catch (err) {
        console.error('Failed to save attempt to storage', err);
      }
    }
    return attempt;
  }

  static recordViolation(attemptId: string, violation: Omit<ViolationLog, 'id' | 'timestamp'>): ViolationLog {
    const attempts = this.getAttempts();
    const attempt = attempts.find((a) => a.id === attemptId);
    
    const newViolation: ViolationLog = {
      ...violation,
      id: 'viol-' + Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toISOString(),
    };

    if (attempt) {
      attempt.violation_count += 1;
      attempt.violation_logs.unshift(newViolation);
      attempt.integrity_score = Math.max(0, 100 - attempt.violation_count * 25);
      if (newViolation.severity === 'critical' || newViolation.severity === 'high') {
        attempt.is_flagged = true;
        attempt.flagged_reason = newViolation.reason;
      }
      this.saveAttempt(attempt);
    }

    this.broadcastEvent('VIOLATION_LOGGED', { attemptId, violation: newViolation });
    return newViolation;
  }

  static isAdminAuthenticated(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem(this.STORAGE_KEY_ADMIN_AUTH) === 'true';
    } catch {
      return false;
    }
  }

  static setAdminAuthenticated(val: boolean): void {
    if (typeof window === 'undefined') return;
    try {
      if (val) {
        localStorage.setItem(this.STORAGE_KEY_ADMIN_AUTH, 'true');
      } else {
        localStorage.removeItem(this.STORAGE_KEY_ADMIN_AUTH);
      }
      this.broadcastEvent('ADMIN_AUTH_CHANGED', val);
    } catch {}
  }

  static resetToDefault(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY_EXAMS, JSON.stringify(DEFAULT_EXAMS));
      localStorage.setItem(this.STORAGE_KEY_ATTEMPTS, JSON.stringify(DEFAULT_ATTEMPTS));
      this.broadcastEvent('RESET_ALL', null);
    }
  }

  private static broadcastEvent(type: string, payload: any) {
    if (typeof window === 'undefined') return;
    try {
      if ('BroadcastChannel' in window) {
        const channel = new BroadcastChannel('fairtest_sync_bus');
        channel.postMessage({ type, payload, timestamp: Date.now() });
        channel.close();
      }
    } catch {}
  }
}

export { FairTestStore, DEFAULT_EXAMS, DEFAULT_ATTEMPTS };

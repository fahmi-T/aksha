// mock-interview.component.ts
import { Component, signal, computed } from '@angular/core';

interface InterviewQuestion {
  id: number;
  question: string;
  timeLimit?: number; // seconds
}

@Component({
  selector: 'app-mock-interview',
  standalone: true,
  imports: [],
  template: `
    <div class="max-w-4xl mx-auto">
      <!-- Header -->
      <div class="text-center mb-12">
        <h2 class="text-4xl font-bold text-gray-800 mb-4">Mock Interview Session</h2>
        <p class="text-xl text-gray-600">Practice real interview questions with timer & recording</p>
      </div>

      <!-- Question Card -->
      @if (!isCompleted()) {
        <div class="bg-white rounded-2xl shadow-xl p-10">
          <div class="flex justify-between items-center mb-8">
            <div class="text-sm text-gray-500">
              Question {{ currentIndex() + 1 }} of {{ questions().length }}
            </div>
            <div class="flex items-center gap-3">
              <div class="text-2xl font-mono font-bold text-violet-600">
                {{ formatTime(timer()) }}
              </div>
              @if (isRecording()) {
                <div class="flex items-center gap-2">
                  <div class="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <span class="text-sm font-medium text-red-600">Recording</span>
                </div>
              }
            </div>
          </div>

          <!-- Progress -->
          <div class="mb-8 bg-gray-200 rounded-full h-3 overflow-hidden">
            <div 
              class="h-full bg-gradient-to-r from-violet-500 to-indigo-600 transition-all duration-300"
              [style.width.%]="progress()"
            ></div>
          </div>

          <!-- Question -->
          <div class="mb-10">
            <h3 class="text-2xl font-semibold text-gray-800 leading-relaxed">
              {{ currentQuestion().question }}
            </h3>
          </div>

          <!-- Controls -->
          <div class="flex justify-center gap-6">
            @if (!isRecording()) {
              <button
                (click)="startRecording()"
                class="px-10 py-5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl flex items-center gap-3 transition shadow-lg"
              >
                <svg class="w-7 h-7" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-9a1 1 0 112 0v2a1 1 0 11-2 0V9z"/>
                </svg>
                Start Recording
              </button>
            } @else {
              <button
                (click)="stopRecording()"
                class="px-10 py-5 bg-gray-800 hover:bg-gray-900 text-white font-bold rounded-xl flex items-center gap-3 transition shadow-lg"
              >
                <svg class="w-7 h-7" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7h4v6H8V7z" clip-rule="evenodd"/>
                </svg>
                Stop & Next
              </button>
            }

            <button
              (click)="skipQuestion()"
              class="px-8 py-5 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-xl transition"
            >
              Skip Question
            </button>
          </div>
        </div>
      }

      <!-- Completion Screen -->
      @else {
        <div class="bg-white rounded-2xl shadow-xl p-12 text-center">
          <div class="text-8xl mb-6">Interview Complete!</div>
          <h3 class="text-3xl font-bold text-gray-800 mb-6">
            Great job practicing!
          </h3>
          <p class="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            You completed {{ questions().length }} interview questions. 
            Review your recordings and improve your confidence for the real interview!
          </p>

          <div class="flex justify-center gap-6">
            <button
              (click)="restartInterview()"
              class="px-10 py-5 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition shadow-lg"
            >
              Practice Again
            </button>
            <button
              class="px-10 py-5 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-xl transition"
            >
              Download Recordings
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class MockInterviewComponent {
  questions = signal<InterviewQuestion[]>([
    { id: 1, question: "Tell me about yourself and your background in web development.", timeLimit: 120 },
    { id: 2, question: "Explain the difference between let, const, and var in JavaScript.", timeLimit: 90 },
    { id: 3, question: "How does the event loop work in JavaScript?", timeLimit: 120 },
    { id: 4, question: "What are closures and how are they used?", timeLimit: 90 },
    { id: 5, question: "Describe your experience with React or Angular.", timeLimit: 150 },
  ]);

  currentIndex = signal(0);
  timer = signal(0);
  isRecording = signal(false);
  isCompleted = signal(false);

  currentQuestion = computed(() => this.questions()[this.currentIndex()]);
  progress = computed(() => ((this.currentIndex() + 1) / this.questions().length) * 100);

  ngOnInit() {
    this.startTimer();
  }

  startTimer() {
    const limit = this.currentQuestion().timeLimit || 120;
    this.timer.set(limit);

    const interval = setInterval(() => {
      this.timer.update(t => {
        if (t <= 1) {
          clearInterval(interval);
          if (!this.isRecording()) this.skipQuestion();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }

  startRecording() {
    this.isRecording.set(true);
    // In real app: start MediaRecorder here
  }

  stopRecording() {
    this.isRecording.set(false);
    this.nextQuestion();
  }

  skipQuestion() {
    this.nextQuestion();
  }

  nextQuestion() {
    if (this.currentIndex() < this.questions().length - 1) {
      this.currentIndex.update(i => i + 1);
      this.startTimer();
    } else {
      this.isCompleted.set(true);
    }
  }

  restartInterview() {
    this.currentIndex.set(0);
    this.isRecording.set(false);
    this.isCompleted.set(false);
    this.startTimer();
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}
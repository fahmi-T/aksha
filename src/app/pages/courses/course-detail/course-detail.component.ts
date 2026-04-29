import { CommonModule } from '@angular/common';
import { Component, computed, effect, ElementRef, inject, Injector, signal, ViewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { coursesData as allCourses } from '../../../data/data';
import { CoursesOneComponent } from "../../../components/courses/courses-one/courses-one.component";
import { VideoModalComponent } from "../../../components/video-modal/video-modal.component";
import { FooterComponent } from "../../../components/footer/footer.component";
import { AccordionItemComponent } from '../../../components/accordion/accordion.component';
import feather from 'feather-icons';
import { CourseService, QuizAnswer, QuizResult } from '../../../services/course.service';
import { DomSanitizer, SafeResourceUrl, SafeHtml } from '@angular/platform-browser';
import { AuthService } from '../../../services/auth.service';
import { QuizService } from '../../../services/quiz.service';
import { PopupButton, PopupService } from '../../../components/popup/popup.service';
import { ScrollToDirective } from '../../../shared/app-scroll.directive';
import { AuthDrawerComponent } from '../../../components/auth-drawer/auth-drawer.component';

interface CoursesData{
  id: number;
  image: string;
  tag1: string;
  tag2: string;
  amount: number;
  lessons: number;
  students: number;
  title: string;
  desc: string;
  user: string;
  name: string;
}

interface Tab {
  id: string;
  label: string;
}

interface Material {
  id: string;
  title: string;
  link: string | null;
  type: 'file' | 'link';
}

interface RatingBar {
  stars: number;
  count: number;
  percentage: number;
}

interface Choice {
  id: string;
  text: string;
}

interface Question {
  id: number;
  question: string;
  choices: Choice[];
  correctId: string;
}

// interface QuizResult {
//   score: number;
//   total: number;
//   answers: Map<number, string>;
// }

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    NavbarComponent,
    CoursesOneComponent,
    VideoModalComponent,
    FooterComponent,
    AccordionItemComponent,
    ScrollToDirective,
    AuthDrawerComponent
  ],
  templateUrl: './course-detail.component.html',
  styleUrl: './course-detail.component.scss'
})
export class CourseDetailComponent {

  private courseService = inject(CourseService);
  private sanitizer = inject(DomSanitizer);
  private authService = inject(AuthService);
  private quizService = inject(QuizService);
  private popup = inject(PopupService);
  private injector = inject(Injector);

  @ViewChild(AuthDrawerComponent) authDrawer!: AuthDrawerComponent;
  @ViewChild('videoIframe') videoIframe!: ElementRef<HTMLIFrameElement>;
  @ViewChild('videoElement') videoElement!: ElementRef<HTMLVideoElement>;
  @ViewChild('descriptionContainer') container!: ElementRef;

  videoEnded = signal(false);
  private vimeoPlayer: any;  // For Vimeo Player instance
  private currentUrl = '';
  private popupShown = signal(false);
  private sessionCompletionRequested = signal(false);
  private videoProgressInterval: any = null;
  private youtubePlayer: any = null;
  private youtubeMessageListener: ((event: MessageEvent) => void) | null = null;
  private videoDuration = signal<number>(0);
  private videoCurrentTime = signal<number>(0);
  private videoStartTime: number = 0; // Track when video started playing
  private readonly completionThresholdSeconds = 5;
  private manualTimeTracker: any = null; // Manual time tracker for YouTube
  private pendingCompletionRefreshCourseId: string | number | null = null;

  course = signal<any | null>(null);
  intro = signal<any | null>(null);
  modules = signal<any[]>([]);
  materials = signal<any[]>([]);
  resourceNotes = signal<any[]>([]);

  readonly courses = signal<CoursesData[]>(allCourses);
  readonly selectedCourse = signal<CoursesData | undefined>(undefined);

  // tabs = signal<string[]>(['overview', 'curriculum', 'instructor', 'reviews']);
  // activeTab = 'curriculum';
  activeTab = signal<string>('overview');
  openSection = signal<number | null>(0); 

  isLoggedIn = computed(() => this.authService.isLoggedIn());

  selectedSession = signal<any | null>(null);
  playedVideo = signal<any | null>(null);
  
  safeDescription!: SafeHtml;

  private formatTime(seconds: number): string {
    if (!seconds || !isFinite(seconds)) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  private onVideoEnded() {
    // Prevent duplicate calls
    if (this.videoEnded()) {
      return;
    }
    
    this.videoEnded.set(true);
    this.isVideoPlaying.set(false);
    this.cleanupVideoTracking();
    this.sessionCompleted();
    if (this.pendingCompletionRefreshCourseId) {
      this.getCourseAuthById(this.pendingCompletionRefreshCourseId);
      this.pendingCompletionRefreshCourseId = null;
    }
    // Show completion popup
    this.popup.info(
      'You have successfully completed this lesson!', 
      'Lesson Complete 🎉'
    );
  }

  sessionCompleted()  {
    console.log('[Session Complete] Requested from course-detail', {
      selectedSession: this.selectedSession(),
      course: this.course(),
      selectedCourse: this.selectedCourse(),
      modules: this.modules(),
      isVideoPlaying: this.isVideoPlaying(),
      videoEnded: this.videoEnded(),
      alreadyRequested: this.sessionCompletionRequested(),
    });

    if (this.sessionCompletionRequested()) {
      console.warn('[Session Complete] Skipped: API was already requested for this video.');
      return;
    }

    const session_id = this.selectedSession()?.id;
    const module = this.modules().find(m => m.sessions?.some((s: any) => s.id === session_id));
    const course_id = this.course()?.id || this.selectedCourse()?.id;
    console.log('[Session Complete] Resolved IDs', {
      course_id,
      module_id: module?.id,
      session_id,
    });

    if (session_id && module && course_id) {
      this.sessionCompletionRequested.set(true);
      const payload = {
        course_id: course_id,
        session_id: session_id,
        module_id: module.id
      }
      console.log('[Session Complete] Calling API /course/session_complete', payload);
      // if (this.selectedSession()?.is_completed) {
        this.courseService.sessionComplete(payload).subscribe({
          next: (res: any) => {
            console.log('[Session Complete] API response', res);
            if(res.success) {
              this.markCurrentSessionCompleteLocally(session_id);
              if (this.videoEnded() || !this.isVideoPlaying()) {
                this.isVideoPlaying.set(false);
                this.getCourseAuthById(course_id);
                return;
              }
              this.pendingCompletionRefreshCourseId = course_id;
            } else {
              console.error('Failed to log session completion');
            }
           },
          error: (err: any) => {
            console.error('[Session Complete] API error', err);
            this.sessionCompletionRequested.set(false);
          },
        })
      // }
    } else {
      console.warn('[Session Complete] Skipped: missing required IDs', {
        course_id,
        module_id: module?.id,
        session_id,
      });
    }

  }

  private markCurrentSessionCompleteLocally(sessionId: string | number): void {
    const updatedModules = this.modules().map(module => {
      const sessions = module.sessions?.map((session: any) => {
        if (session.id === sessionId) {
          return { ...session, is_completed: true };
        }
        return session;
      }) || [];

      return { ...module, sessions };
    });

    const orderedSessions = updatedModules.flatMap((module, moduleIndex) =>
      (module.sessions || []).map((session: any, sessionIndex: number) => ({ moduleIndex, sessionIndex, session }))
    );
    const currentIndex = orderedSessions.findIndex(item => item.session.id === sessionId);
    const nextSession = orderedSessions[currentIndex + 1];
    if (nextSession) {
      const module = updatedModules[nextSession.moduleIndex];
      module.sessions[nextSession.sessionIndex] = {
        ...module.sessions[nextSession.sessionIndex],
        is_locked: false,
      };
    }

    this.modules.set(updatedModules);
    const updatedSession = updatedModules
      .flatMap(module => module.sessions || [])
      .find((session: any) => session.id === sessionId);
    if (updatedSession) this.selectedSession.set(updatedSession);
  }

  private checkVideoProgress() {
    const currentTime = this.videoCurrentTime();
    const duration = this.videoDuration();
    console.log('[Video Progress] course-detail tick', {
      currentTime,
      duration,
      remaining: duration ? duration - currentTime : null,
      thresholdAt: duration ? duration - this.completionThresholdSeconds : null,
      isVideoPlaying: this.isVideoPlaying(),
      videoEnded: this.videoEnded(),
      selectedSessionId: this.selectedSession()?.id,
      alreadyRequested: this.sessionCompletionRequested(),
    });
    
    if (duration > 0 && currentTime > 0 && this.isVideoPlaying()) {
      const remainingTime = duration - currentTime;
      if (this.shouldCompleteSession(currentTime, duration)) {
        console.log('[Video Progress] Threshold reached. Calling sessionCompleted().', {
          currentTime,
          duration,
          remainingTime,
        });
        if (this.isVimeoVideo()) {
          this.completeVimeoBeforeOutro();
          return;
        }
        this.sessionCompleted();
      }
      
      // For videos shorter than 10 seconds, don't show "ending soon" popup
      // Just let the ended event handle the completion popup
      if (duration >= 10) {
        // Show popup when remaining time is between 5 and 10 seconds (only for videos >= 10 seconds)
        if (remainingTime <= 10 && remainingTime >= 5 && !this.popupShown()) {
          this.popupShown.set(true);
          const remainingSeconds = Math.ceil(remainingTime);
          console.log(`[Video Progress] ⏰ "Ending Soon" popup triggered! Remaining: ${remainingSeconds}s`);
          const buttons: PopupButton[] = [
          {
            text: 'Proceed to Complete',
            handler: () => {
              this.sessionCompleted();
              this.popup.close(); 
            },
            class: 'inline-flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500 sm:ml-3 sm:w-auto'
          },
        ];
          this.popup.info(
            `Video is ending in ${remainingSeconds} second${remainingSeconds !== 1 ? 's' : ''}!`,
            'Video Ending Soon ⏰', buttons
          );
        }
      }
      
      // Check if video has ended (currentTime >= duration)
      if (currentTime >= duration && !this.videoEnded()) {
        console.log(`[Video Progress] ✅ Video ended detected! Current: ${this.formatTime(currentTime)} >= Duration: ${this.formatTime(duration)}`);
        this.onVideoEnded();
      }
    }
  }

  private shouldCompleteSession(currentTime: number, duration: number): boolean {
    return !!this.selectedSession()
      && !this.sessionCompletionRequested()
      && currentTime >= duration - this.completionThresholdSeconds;
  }

  private isVimeoVideo(): boolean {
    return !!this.playedVideo()?.includes('vimeo.com');
  }

  private completeVimeoBeforeOutro(): void {
    if (this.videoEnded()) return;

    this.videoEnded.set(true);
    this.isVideoPlaying.set(false);
    this.sessionCompleted();
    this.cleanupVideoTracking();
    this.popup.info(
      'You have successfully completed this lesson!',
      'Lesson Complete'
    );
  }

  


  tabs = signal<Tab[]>([
    {
      id: 'overview',
      label: 'Overview',
    },
    {
      id: 'curriculum',
      label: 'Curriculum',
    },    
    {
      id: 'materials',
      label: 'Materials',
    },
    {
      id: 'quiz',
      label: 'Quiz',
    },
    // {
    //   id: 'review',
    //   label: 'Review',
    // }

  ]);

//   materials = signal<Material[]>([
//   { id: '1', title: 'Session Material One', link: null, type: 'file' },
//   { id: '2', title: 'Session Material Two', link: null, type: 'file' },
//   { id: '3', title: 'Session Material Three', link: 'https://example.com', type: 'link' },
//   { id: '4', title: 'Session Material Four', link: null, type: 'file' },
//   { id: '5', title: 'Session Material Five', link: 'https://example.com', type: 'link' },
//   { id: '6', title: 'Session Material Six', link: 'https://example.com', type: 'link' },
// ]);

  ratingDistribution = signal<RatingBar[]>([
    { stars: 5, count: 5, percentage: 50 },
    { stars: 4, count: 2, percentage: 20 },
    { stars: 3, count: 3, percentage: 30 },
    { stars: 2, count: 0, percentage: 0 },
    { stars: 1, count: 1, percentage: 10 },
  ]);

  // Quiz Logic
  quizStatus = signal<'loading' | 'ready'>('loading');
  quizSubmitted = signal(false);
  currentQuestionIndex = signal(0);
  selectedAnswer = signal<string | null>(null);
  userAnswers = signal<Map<number, string>>(new Map());
  quizTitle = signal<string>('');
  quizID = signal<string | number>(0);
  quizAnswersForSubmission = signal<QuizAnswer[]>([]);
  quizQuestions = signal<Question[]>([]);
  selectedModule = signal<any | null>(null);

  currentQuestion = computed(() => this.quizQuestions()[this.currentQuestionIndex()]);

  quizScore = computed(() => {
    let correct = 0;
    this.userAnswers().forEach((answer, id) => {
      if (this.quizQuestions().find(q => q.id === id)?.correctId === answer) correct++;
    });
    return correct;
  });

  constructor(private router:ActivatedRoute){
    effect(() => {
          // this.isLoggedIn.set(this.authService.isLoggedIn())
    });
    
    // Watch for video URL and playing state changes
    effect(() => {
      const url = this.playedVideo();
      const isPlaying = this.isVideoPlaying();
      
      if (url && isPlaying) {
        // Use setTimeout to ensure view is ready
        setTimeout(() => {
          this.setupVideoTracking(url);
        }, 100);
      }
    }, { injector: this.injector });
    
    setTimeout(() => this.quizStatus.set('ready'), 1000);
  }


  isVideoPlaying = signal(false);
  
  playVideo() {
    this.isVideoPlaying.set(true);
    this.videoEnded.set(false);
    this.popupShown.set(false);
    this.sessionCompletionRequested.set(false);
    this.pendingCompletionRefreshCourseId = null;
    this.videoDuration.set(0);
    this.videoCurrentTime.set(0);
    this.cleanupVideoTracking();
    
    // Setup tracking will be triggered by the effect in constructor
    const url = this.playedVideo();
    if (url) {
      setTimeout(() => {
        this.setupVideoTracking(url);
      }, 300);
    }
    
    setTimeout(() => this.replaceFeatherIcons(), 0);
  }

  closeVideo() {
    this.isVideoPlaying.set(false);
    this.videoEnded.set(false);
    this.currentUrl = '';
    this.cleanupVideoTracking();
    this.popupShown.set(false);
    this.pendingCompletionRefreshCourseId = null;
    this.videoDuration.set(0);
    this.videoCurrentTime.set(0);
  }

  private cleanupVideoTracking() {
    if (this.videoProgressInterval) {
      clearInterval(this.videoProgressInterval);
      this.videoProgressInterval = null;
    }
    if (this.manualTimeTracker) {
      clearInterval(this.manualTimeTracker);
      this.manualTimeTracker = null;
    }
    if (this.youtubeMessageListener) {
      window.removeEventListener('message', this.youtubeMessageListener);
      this.youtubeMessageListener = null;
    }
    if (this.youtubePlayer) {
      try {
        this.youtubePlayer.destroy?.();
      } catch (e) {
        console.warn('Error destroying YouTube player:', e);
      }
      this.youtubePlayer = null;
    }
    if (this.vimeoPlayer) {
      try {
        this.vimeoPlayer.off?.('ended');
        this.vimeoPlayer.off?.('timeupdate');
        this.vimeoPlayer.unload?.();
        this.vimeoPlayer.destroy?.();
      } catch (e) {
        console.warn('Error destroying Vimeo player:', e);
      }
      this.vimeoPlayer = null;
    }
    // Clean up video element listeners
    if (this.videoElement?.nativeElement) {
      const video = this.videoElement.nativeElement;
      const handlers = (video as any)._handlers;
      if (handlers) {
        video.removeEventListener('loadedmetadata', handlers.handleLoadedMetadata);
        video.removeEventListener('timeupdate', handlers.handleTimeUpdate);
        video.removeEventListener('ended', handlers.handleEnded);
        delete (video as any)._handlers;
      }
    }
    this.videoStartTime = 0;
  }

  private replaceFeatherIcons() {
    if ((window as any).feather) {
      (window as any).feather.replace();
    }
  }

  ngOnInit(): void {
    feather.replace();
    const id = Number(this.router.snapshot.params['id']);

    // local static course
    const match = this.courses().find(item => item.id === id);
    this.selectedCourse.set(match);

    const isLoggedIn = this.authService.isLoggedIn();
    // API call condition
    if (!isLoggedIn) {
      this.getCourseById(id);
    } else {
      this.getCourseAuthById(id);
    }
  }

  ngAfterViewInit() {
    feather.replace();
    this.applyTailwindClasses();
    const url = this.playedVideo();
    if (url && this.isVideoPlaying()) {
      setTimeout(() => {
        this.setupVideoTracking(url);
      }, 200);
    }
  }

  applyTailwindClasses() {
    const el = this.container.nativeElement;

    const uls = el.querySelectorAll('ul');
    const lis = el.querySelectorAll('li');

    uls.forEach((ul: HTMLElement) => {
      ul.classList.add(
        'max-w-full',
        'space-y-1',
        'text-body',
        'list-disc',
        'list-inside'
      );
    });

    lis.forEach((li: HTMLElement) => {
      li.classList.add(
        'relative',
        'mb-[5px]',
        'last:mb-0',
        '!leading-[1.6]',
        'md:text-[15px]',
        'lg:text-md',
        'ltr:pl-[14px]',
        'rtl:pl-[14px]'
      );
    });
  }

  private setupVideoTracking(url: string) {
    console.log('[Video Tracking] setupVideoTracking called', {
      url,
      isVideoPlaying: this.isVideoPlaying(),
      currentUrl: this.currentUrl,
      selectedSessionId: this.selectedSession()?.id,
    });

    if (!url || !this.isVideoPlaying()) {
      console.warn('[Video Tracking] Skipped setup: missing url or video is not playing.', {
        url,
        isVideoPlaying: this.isVideoPlaying(),
      });
      return;
    }
    if (url === this.currentUrl) {
      console.warn('[Video Tracking] Skipped setup: same URL is already being tracked.', { url });
      return;
    }

    this.cleanupVideoTracking();
    this.currentUrl = url;
    
    this.videoEnded.set(false);
    this.popupShown.set(false);
    this.videoStartTime = Date.now(); // Reset start time
    this.videoCurrentTime.set(0);
    this.videoDuration.set(0);
    
    // Determine video type and log
    let videoType = 'Unknown';
    if (url.endsWith('.mp4')) {
      videoType = 'MP4';
    } else if (url.includes('youtube.com') || url.includes('youtu.be')) {
      videoType = 'YouTube';
    } else if (url.includes('vimeo.com')) {
      videoType = 'Vimeo';
    }
    
    console.log(`[Video Tracking] 🎬 Starting tracking for ${videoType} video: ${url}`);
    
    // Setup listeners based on video type
    if (url.endsWith('.mp4')) {
      this.setupVideoListeners();
    } else {
      this.setupEmbedListeners(url);
    }
  }

  private setupVideoListeners() {
    // Setup MP4 video element listeners
    // Wait a bit for the video element to be available in the DOM
    const checkVideo = () => {
      if (this.videoElement?.nativeElement) {
        const video = this.videoElement.nativeElement;
        
        // Remove any existing listeners by cloning (clean approach)
        const handleLoadedMetadata = () => {
          if (video.duration && isFinite(video.duration)) {
            this.videoDuration.set(video.duration);
            console.log(`[MP4 Video] 📹 Duration loaded: ${this.formatTime(video.duration)}`);
          }
        };

        const handleTimeUpdate = () => {
          if (video.currentTime && isFinite(video.currentTime)) {
            this.videoCurrentTime.set(video.currentTime);
            const currentTime = video.currentTime;
            const duration = video.duration || this.videoDuration();
            const remainingTime = duration > 0 ? duration - currentTime : 0;
            const percentage = duration > 0 ? ((currentTime / duration) * 100).toFixed(1) : 0;
            
            console.log(`[MP4 Video Timer] Current: ${this.formatTime(currentTime)} | Duration: ${this.formatTime(duration)} | Remaining: ${this.formatTime(remainingTime)} | Progress: ${percentage}%`);
            this.checkVideoProgress();
          }
        };

        const handleEnded = () => {
          this.onVideoEnded(); 
          console.log('MP4 video ended');
        };

        video.addEventListener('loadedmetadata', handleLoadedMetadata);
        video.addEventListener('timeupdate', handleTimeUpdate);
        video.addEventListener('ended', handleEnded);
        
        // Store handlers for cleanup if needed
        (video as any)._handlers = { handleLoadedMetadata, handleTimeUpdate, handleEnded };
      } else {
        // Retry if element not ready
        setTimeout(checkVideo, 50);
      }
    };
    
    setTimeout(checkVideo, 100);
  }
  

  private setupEmbedListeners(url: string) {
    this.popupShown.set(false);
    this.videoDuration.set(0);
    this.videoCurrentTime.set(0);

    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      // YouTube: Use YouTube IFrame API for better control
      this.initYouTubePlayer(url);
    } else if (url.includes('vimeo.com')) {
      // Vimeo: dynamically load player.js if not already loaded
      if (!(window as any).Vimeo) {
        const script = document.createElement('script');
        script.src = 'https://player.vimeo.com/api/player.js';
        script.onload = () => this.initVimeoPlayer();
        document.body.appendChild(script);
      } else {
        this.initVimeoPlayer();
      }
    }
  }

  private initYouTubePlayer(url: string) {
    // Clean up previous listener
    if (this.youtubeMessageListener) {
      window.removeEventListener('message', this.youtubeMessageListener);
      this.youtubeMessageListener = null;
    }

    // Load YouTube IFrame API if not already loaded
    if (!(window as any).YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      
      // Wait for API to load
      (window as any).onYouTubeIframeAPIReady = () => {
        this.initYouTubePlayerWithAPI(url);
      };
    } else {
      // API already loaded
      this.initYouTubePlayerWithAPI(url);
    }

    // Also listen for postMessage events as backup
    this.youtubeMessageListener = (event: MessageEvent) => {
      if (event.origin === 'https://www.youtube.com' && event.data) {
        let data;
        try { 
          data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        } catch (e) { 
          return; 
        }
        
        if (data.event === 'onStateChange') {
          if (data.info === 0) {  // 0 = ended
            if (!this.videoEnded()) {
              this.onVideoEnded();
            }
          }
        }
      }
    };
    window.addEventListener('message', this.youtubeMessageListener);

    // Start polling for video progress (primary method)
    setTimeout(() => {
      this.startYouTubeTracking();
    }, 2000); // Wait 2 seconds for video to load
  }

  private initYouTubePlayerWithAPI(url: string) {
    if (!this.videoIframe?.nativeElement || !(window as any).YT) return;
    
    try {
      // Extract video ID
      let videoId = '';
      if (url.includes('youtu.be')) {
        videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
      } else if (url.includes('v=')) {
        videoId = url.split('v=')[1]?.split('&')[0] || '';
      }

      if (!videoId) return;

      // Ensure iframe has an ID for API access
      const iframe = this.videoIframe.nativeElement;
      if (!iframe.id) {
        iframe.id = 'youtube-player-' + Date.now();
      }

      // Create YouTube player instance using the iframe ID
      this.youtubePlayer = new (window as any).YT.Player(iframe.id, {
        events: {
          'onStateChange': (event: any) => {
            console.log(`[YouTube API] State changed: ${event.data}`);
            if (event.data === (window as any).YT.PlayerState.ENDED) {
              if (!this.videoEnded()) {
                console.log(`[YouTube API] ✅ Video ended detected via API!`);
                this.onVideoEnded();
              }
            } else if (event.data === (window as any).YT.PlayerState.PLAYING) {
              // Start tracking when video starts playing
              console.log(`[YouTube API] Video started playing`);
              this.startYouTubeTracking();
            }
          },
          'onReady': (event: any) => {
            // Get duration when ready
            try {
              const duration = event.target.getDuration();
              if (duration && duration > 0) {
                this.videoDuration.set(duration);
                console.log(`[YouTube Video] 📹 Duration loaded via API: ${this.formatTime(duration)}`);
              }
            } catch (e) {
              console.warn('Error getting duration:', e);
            }
          }
        }
      });
    } catch (e) {
      console.warn('Error initializing YouTube API player:', e);
      // Fallback: just use polling method
      console.log('[YouTube] Falling back to polling method');
    }
  }

  private startYouTubeTracking() {
    if (this.videoProgressInterval) {
      clearInterval(this.videoProgressInterval);
    }
    if (this.manualTimeTracker) {
      clearInterval(this.manualTimeTracker);
    }

    // Start manual time tracker
    this.videoStartTime = Date.now();
    let manualElapsed = 0;
    
    this.manualTimeTracker = setInterval(() => {
      if (this.isVideoPlaying() && !this.videoEnded()) {
        manualElapsed = (Date.now() - this.videoStartTime) / 1000;
        // Only update if we don't have API time or API time is not updating
        if (this.videoCurrentTime() === 0 || Math.abs(this.videoCurrentTime() - manualElapsed) > 2) {
          this.videoCurrentTime.set(manualElapsed);
        }
      }
    }, 100); // Update every 100ms for smooth tracking

    let lastCurrentTime = 0;
    let stuckCount = 0;
    let attemptsToGetDuration = 0;

    // Use YouTube IFrame API to get video progress
    this.videoProgressInterval = setInterval(() => {
      if (this.isVideoPlaying() && !this.videoEnded()) {
        try {
          let currentTime = 0;
          let duration = this.videoDuration();
          
          // Try to get current time from YouTube API
          if (this.youtubePlayer && typeof this.youtubePlayer.getCurrentTime === 'function') {
            try {
              const apiTime = this.youtubePlayer.getCurrentTime();
              if (apiTime && apiTime > 0) {
                currentTime = apiTime;
                this.videoCurrentTime.set(currentTime);
                // Reset manual tracker start time to sync
                this.videoStartTime = Date.now() - (currentTime * 1000);
              } else {
                // Use manual tracker if API returns 0
                currentTime = this.videoCurrentTime();
              }
              
              // Try to get duration if we don't have it yet
              if (duration === 0 && attemptsToGetDuration < 10) {
                try {
                  const apiDuration = this.youtubePlayer.getDuration();
                  if (apiDuration && apiDuration > 0) {
                    duration = apiDuration;
                    this.videoDuration.set(duration);
                    console.log(`[YouTube Video] 📹 Duration loaded via API: ${this.formatTime(duration)}`);
                  }
                } catch (e) {
                  attemptsToGetDuration++;
                }
              }
            } catch (e) {
              // API might not be ready, use manual tracker
              currentTime = this.videoCurrentTime();
            }
          } else {
            // Use manual tracker if API not available
            currentTime = this.videoCurrentTime();
          }
          
          // Update duration from signal if we have it
          duration = this.videoDuration();
          
          if (currentTime > 0) {
            const remainingTime = duration > 0 ? duration - currentTime : 0;
            const percentage = duration > 0 ? ((currentTime / duration) * 100).toFixed(1) : 0;
            const stuckIndicator = currentTime === lastCurrentTime && currentTime > 0 ? ` [STUCK: ${stuckCount}s]` : '';
            
            console.log(`[YouTube Video Timer] Current: ${this.formatTime(currentTime)} | Duration: ${this.formatTime(duration)} | Remaining: ${this.formatTime(remainingTime)} | Progress: ${percentage}%${stuckIndicator}`);
            
            // Check video progress and trigger popups
            this.checkVideoProgress();
            
            // If we have duration and currentTime is close to or equal to duration, video likely ended
            if (duration > 0 && currentTime >= duration - 0.5) {
              if (!this.videoEnded()) {
                console.log(`[YouTube Video] ✅ Video ended detected via timer! Current: ${this.formatTime(currentTime)} >= Duration: ${this.formatTime(duration)}`);
                this.onVideoEnded();
              }
            }
            
            // Track if time is stuck (not updating) - might indicate video ended
            if (currentTime === lastCurrentTime && currentTime > 0) {
              stuckCount++;
              // If time is stuck for more than 3 seconds and we're near the end, consider it ended
              if (stuckCount >= 3 && duration > 0 && currentTime >= duration * 0.95) {
                if (!this.videoEnded()) {
                  console.log(`[YouTube Video] ✅ Video ended detected via stuck timer! Current: ${this.formatTime(currentTime)} (stuck for ${stuckCount}s)`);
                  this.onVideoEnded();
                }
              }
            } else {
              stuckCount = 0;
            }
            
            lastCurrentTime = currentTime;
          }
          
          // Fallback: If we don't have duration but video has been playing for a while
          // and time stops updating, check if it might have ended (for short videos)
          if (duration === 0 && currentTime > 0 && currentTime === lastCurrentTime) {
            stuckCount++;
            // For very short videos (< 10 seconds), if stuck for 2 seconds, consider ended
            if (stuckCount >= 2 && currentTime < 10) {
              // Estimate duration as current time + small buffer
              const estimatedDuration = currentTime + 1;
              this.videoDuration.set(estimatedDuration);
              console.log(`[YouTube Video] ✅ Short video ended detected! Estimated duration: ${this.formatTime(estimatedDuration)}`);
              if (!this.videoEnded()) {
                this.onVideoEnded();
              }
            }
          }
        } catch (e) {
          console.warn('Error in YouTube tracking:', e);
        }
      } else {
        // Stop tracking if video is not playing
        if (!this.isVideoPlaying()) {
          this.cleanupVideoTracking();
        }
      }
    }, 1000); // Check every second
  }

  private initVimeoPlayer() {
    if (this.videoIframe?.nativeElement) {
      this.vimeoPlayer = new (window as any).Vimeo.Player(this.videoIframe.nativeElement);
      
      this.vimeoPlayer.on('ended', () => {
        console.log('[Vimeo Video] ended event received');
        this.onVideoEnded();
        console.log('Vimeo video ended <<initVimeoPlayer>> ',this.videoEnded);
      });

      // Get video duration
      this.vimeoPlayer.getDuration().then((duration: number) => {
        this.videoDuration.set(duration);
        console.log(`[Vimeo Video] 📹 Duration loaded: ${this.formatTime(duration)}`);
      }).catch((error: any) => {
        console.warn('Error getting Vimeo duration:', error);
      });

      // Track progress
      this.vimeoPlayer.on('timeupdate', (data: any) => {
        console.log('[Vimeo Video] timeupdate event', data);
        this.videoCurrentTime.set(data.seconds);
        const currentTime = data.seconds;
        const duration = this.videoDuration();
        const remainingTime = duration > 0 ? duration - currentTime : 0;
        const percentage = duration > 0 ? ((currentTime / duration) * 100).toFixed(1) : 0;
        
        console.log(`[Vimeo Video Timer] Current: ${this.formatTime(currentTime)} | Duration: ${this.formatTime(duration)} | Remaining: ${this.formatTime(remainingTime)} | Progress: ${percentage}%`);
        this.checkVideoProgress();
      });
      this.startVimeoPolling();
    }
  }

  private startVimeoPolling(): void {
    if (this.videoProgressInterval) clearInterval(this.videoProgressInterval);
    this.videoProgressInterval = setInterval(() => {
      if (!this.isVideoPlaying() || this.videoEnded()) {
        clearInterval(this.videoProgressInterval);
        this.videoProgressInterval = null;
        return;
      }

      Promise.all([
        this.vimeoPlayer?.getCurrentTime?.(),
        this.vimeoPlayer?.getDuration?.(),
      ])
        .then(([current, duration]: [number, number]) => {
          console.log('[Vimeo Video] polling tick', { current, duration });
          if (current > 0) this.videoCurrentTime.set(current);
          if (duration > 0) this.videoDuration.set(duration);
          this.checkVideoProgress();
        })
        .catch((err: any) => console.error('[Vimeo Video] polling error', err));
    }, 1000);
  }


  ngOnDestroy() {
    this.cleanupVideoTracking();
    if (this.vimeoPlayer) {
      this.vimeoPlayer.off('ended');
      this.vimeoPlayer.off('timeupdate');
      this.vimeoPlayer.destroy?.();
      this.vimeoPlayer = null;
    }
  }

  getCourseById(id: string | number){
    this.courseService.getCourseByID(id).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.course.set(res.data.course);
          this.intro.set(res.data.intro);
          this.modules.set(res.data.modules);
          this.materials.set(res.data.materials || res.data.notes || []);
          this.resourceNotes.set(res.data.resource_notes || []);
          this.playedVideo.set(this.intro()?.video?.url)
          const html = this.course()?.overview || '<p>No Overview</p>';
          this.safeDescription = this.sanitizer.bypassSecurityTrustHtml(html);
          this.applyTailwindClasses();
        }
      }
    })
  }

  getCourseAuthById(id: string | number) {
    this.courseService.getCourseViewByID(id).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.course.set(res.data.course);
          this.intro.set(res.data.intro);
          this.modules.set(res.data.modules);
          this.materials.set(res.data.materials || res.data.notes || []);
          this.resourceNotes.set(res.data.resource_notes || []);
          this.playedVideo.set(this.intro()?.video?.url);
          const html = this.course()?.overview || '<p>No Overview</p>';
          this.safeDescription = this.sanitizer.bypassSecurityTrustHtml(html);
          this.applyTailwindClasses();
        }
      }
    })
  }

  getQuizByID(id: number | string) {
    this.quizStatus.set('loading');
    this.quizService.getQuizByID(id).subscribe({
      next: (res: any) => {
        if (res.success) {
          const questions: Question[] = res.data.questions.map((q: any) => {
            const correctOption = q.options.find((o: any) => o.isCorrect === true);

            return {
              id: Number(q.id),
              question: q.text,
              choices: q.options.map((o: any) => ({
                id: o.id,
                text: o.text
              })),
              correctId: correctOption?.id ?? ''
            };
          });
          this.quizTitle.set(res.data.quiz.title);
          this.quizID.set(res.data.quiz.id);
          this.quizQuestions.set(questions);
          this.quizStatus.set('ready');
        }
      }
    })
  }

  viewSessionVideos(item: any, module: any) {
    if (item.is_locked) {
      if (module.module_locked) {
          this.popup.info('Please complete previous modules and quiz to unlock this session.', 'Info!');
          return;
      }
      this.popup.info('Please complete previous sessions to unlock this session.', 'Info!');
      return;
    } else {
      if (item.video) {
        this.playedVideo.set(item.video.url);
        this.selectedSession.set(item);
        this.isVideoPlaying.set(true);
        this.videoEnded.set(false);
        this.popupShown.set(false);
        this.sessionCompletionRequested.set(false);
        this.pendingCompletionRefreshCourseId = null;
        // Setup tracking will be triggered by the effect in constructor
        setTimeout(() => {
          this.setupVideoTracking(item.video.url);
        }, 200);
      } else {
        this.isVideoPlaying.set(false);
      }
    }
  }

  getSessions(data: any) {
    const totalSessions = data.reduce(
      (total: any, module: any) => total + module.sessions.length,
      0
    );
    return totalSessions
  }

  getResourceUrl(resource: any): string {
    return resource?.document_link || resource?.link || resource?.note_file || '';
  }

  isPdfResource(resource: any): boolean {
    return resource?.type === 'pdf' || this.getResourceUrl(resource).toLowerCase().includes('.pdf');
  }

  getResourceKind(resource: any): string {
    return this.isPdfResource(resource) ? 'PDF' : 'Link';
  }

  setActiveTab(tabId: string, quizId?: number | string, module?: any) {
    this.selectedModule.set(module)
    if (!this.isLoggedIn()){
        const buttons: PopupButton[] = [
          {
            text: 'Login',
            handler: () => {
              this.popup.close(); 
              this.openLogin()
            },
            class: 'inline-flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500 sm:ml-3 sm:w-auto'
          },
          {
            text: 'Cancel',
            handler: () => this.popup.close(),
            class: 'mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 sm:mt-0 sm:w-auto'
          }
        ];

          this.popup.info('Please Login for view more', 'Info!',buttons)
      } else{
        if (tabId === 'quiz') {
          if (this.selectedModule().quiz.is_locked) {
            this.popup.info('Please complete a module for unlock quiz', 'Info!');
            return;
          }
          this.restartQuiz(); // Reset quiz when tab opened
          if(quizId) {
            this.getQuizByID(quizId);
            this.activeTab.set(tabId);
          } else {
            this.popup.info('Please complete a module for unlock quiz', 'Info!')
          }          
        } else {
          this.activeTab.set(tabId);
        }
      }    
  }

  openLogin() {
    this.authDrawer.openLogin();
  }

  setOpen(index: number) {
    this.openSection.update(current => current === index ? null : index);
  }

  selectAnswer(id: string, quiz: any) {
    this.selectedAnswer.set(id);
    this.userAnswers.update(map => map.set(this.currentQuestion().id, id));
    this.quizAnswersForSubmission.update(q => [...q, {question_id: this.currentQuestion().id, option_id: id}]);
  }

  nextQuestion() {
    if (this.currentQuestionIndex() < this.quizQuestions().length - 1) {
      this.currentQuestionIndex.update(i => i + 1);
      this.selectedAnswer.set(this.userAnswers().get(this.currentQuestion().id + 1) || null);
    }
  }

  previousQuestion() {
    if (this.currentQuestionIndex() > 0) {
      this.currentQuestionIndex.update(i => i - 1);
    }
  }

  submitQuiz() {
    // this.quizSubmitted.set(true);
    const buttons: PopupButton[] = [
      {
        text: 'Submit',
        handler: () => {
          this.submitQuizConfirmed()
          this.popup.close(); 
        },
        class: 'inline-flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500 sm:ml-3 sm:w-auto'
      },
      {
        text: 'Cancel',
        handler: () => this.popup.close(),
        class: 'mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 sm:mt-0 sm:w-auto'
      }
    ];

    this.popup.info(`Are you sure you want to submit your quiz?\n\n` +
    `You have answered ${this.userAnswers().size} question(s).\n` +
    `This action cannot be undone.`, 'Info!',buttons)
  }

  submitQuizConfirmed() {
    const payload: QuizResult = {
      quiz_id: this.quizID(),
      course_id: this.course()?.id,
      module_id: this.selectedModule()?.id,
      answers: this.quizAnswersForSubmission()
    };
    this.courseService.submitQuiz(payload).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.popup.success('Your quiz has been submitted successfully!', 'Success!');
              this.quizSubmitted.set(true);
          if (this.course()?.id) {
            this.getCourseAuthById(this.course()?.id);
          }
        } else {
          this.popup.error('There was an error submitting your quiz. Please try again.', 'Error!');
        }
      },
      error: (err: any) => {
        this.popup.error('There was an error submitting your quiz. Please try again.', 'Error!');
      }
    });
  }

  restartQuiz() {
    this.quizSubmitted.set(false);
    this.currentQuestionIndex.set(0);
    this.selectedAnswer.set(null);
    this.userAnswers.set(new Map());
  }

  getYoutubeEmbedUrl(url: string): SafeResourceUrl {
    let videoId = '';
    if (url.includes('youtu.be')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
    } else if (url.includes('v=')) {
      videoId = url.split('v=')[1]?.split('&')[0] || '';
    }

    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube.com/embed/${videoId}?enablejsapi=1&rel=0&autoplay=1&origin=${window.location.origin}&playsinline=1`
    );
  }

  getSafeVideoUrl(url: string): SafeResourceUrl {
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      return this.getYoutubeEmbedUrl(url);
    }

    if (url.includes('vimeo.com')) {
      const videoId = this.getVimeoVideoId(url);
      return this.sanitizer.bypassSecurityTrustResourceUrl(
        `https://player.vimeo.com/video/${videoId}?autoplay=1&dnt=1&title=0&byline=0&portrait=0&badge=0&pip=0&transparent=0`
      );
    }

    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  private getVimeoVideoId(url: string): string {
    return url.match(/vimeo\.com\/(?:video\/)?(\d+)/)?.[1] || '';
  }


  getFileIcon() {
    return `
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
      </svg>
    `;
  }

  getLinkIcon() {
    return `
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
      </svg>
    `;
  }

  getDownloadIcon() {
    return `
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M12 10v6m-3-3l3 3 3-3m-6 8h12a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
      </svg>
    `;
  }

  getExternalLinkIcon() {
    return `
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
      </svg>
    `;
  }
}

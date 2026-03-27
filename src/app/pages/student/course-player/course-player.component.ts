import {
    Component, computed, effect, ElementRef,
    inject, Injector, OnDestroy, OnInit,
    signal, ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl, SafeHtml } from '@angular/platform-browser';
import { NavbarComponent } from '../../../components/navbar/navbar/navbar.component';
import { AccordionItemComponent } from '../../../components/accordion/accordion.component';
import { AuthDrawerComponent } from '../../../components/auth-drawer/auth-drawer.component';
import { CourseService, QuizAnswer, QuizResult } from '../../../services/course.service';
import { AuthService } from '../../../services/auth.service';
import { QuizService } from '../../../services/quiz.service';
import { PopupButton, PopupService } from '../../../components/popup/popup.service';
import { ScrollToDirective } from '../../../shared/app-scroll.directive';
import feather from 'feather-icons';

interface Tab { id: string; label: string; }
interface Choice { id: string; text: string; }
interface Question { id: number; question: string; choices: Choice[]; correctId: string; }
interface RatingBar { stars: number; count: number; percentage: number; }

@Component({
    selector: 'app-course-player',
    standalone: true,
    imports: [
        CommonModule,
        RouterLink,
        NavbarComponent,
        AccordionItemComponent,
        AuthDrawerComponent,
        ScrollToDirective,
    ],
    templateUrl: './course-player.component.html',
    styleUrl: './course-player.component.scss',
})
export class CoursePlayerComponent implements OnInit, OnDestroy {

    private courseService = inject(CourseService);
    private authService = inject(AuthService);
    private quizService = inject(QuizService);
    private popup = inject(PopupService);
    private sanitizer = inject(DomSanitizer);
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private injector = inject(Injector);

    @ViewChild(AuthDrawerComponent) authDrawer!: AuthDrawerComponent;
    @ViewChild('videoIframe') videoIframe!: ElementRef<HTMLIFrameElement>;
    @ViewChild('videoElement') videoElement!: ElementRef<HTMLVideoElement>;

    // ── Core data ──────────────────────────────────────────
    course = signal<any | null>(null);
    intro = signal<any | null>(null);
    modules = signal<any[]>([]);
    materials = signal<any[]>([]);
    selectedSession = signal<any | null>(null);
    playedVideo = signal<string | null>(null);
    openSection = signal<number | null>(0);
    sidebarOpen = signal<boolean>(true);

    isLoggedIn = computed(() => this.authService.isLoggedIn());

    // ── Video state ────────────────────────────────────────
    isVideoPlaying = signal(false);
    videoEnded = signal(false);
    private popupShown = signal(false);
    private videoDuration = signal<number>(0);
    private videoCurrentTime = signal<number>(0);
    private videoStartTime = 0;
    private currentUrl = '';
    private vimeoPlayer: any = null;
    private youtubePlayer: any = null;
    private videoProgressInterval: any = null;
    private manualTimeTracker: any = null;
    private youtubeMessageListener: ((e: MessageEvent) => void) | null = null;

    // ── Tabs ───────────────────────────────────────────────
    activeTab = signal<string>('description');
    tabs = signal<Tab[]>([
        { id: 'description', label: 'Description' },
        { id: 'resources', label: 'Resources' },
        { id: 'qna', label: 'QnA' },
        { id: 'quiz', label: 'Quiz' },
    ]);

    // ── Progress ───────────────────────────────────────────
    totalSessions = computed(() =>
        this.modules().reduce((t, m) => t + (m.sessions?.length || 0), 0)
    );
    completedSessions = computed(() =>
        this.modules().reduce((t, m) =>
            t + (m.sessions?.filter((s: any) => s.is_completed)?.length || 0), 0)
    );

    // ── Quiz ───────────────────────────────────────────────
    quizStatus = signal<'loading' | 'ready'>('loading');
    quizSubmitted = signal(false);
    currentQuestionIndex = signal(0);
    selectedAnswer = signal<string | null>(null);
    userAnswers = signal<Map<number, string>>(new Map());
    quizAnswersForSubmission = signal<QuizAnswer[]>([]);
    quizTitle = signal<string>('');
    quizID = signal<string | number>(0);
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

    safeDescription!: SafeHtml;

    constructor() {
        effect(() => {
            const url = this.playedVideo();
            const isPlaying = this.isVideoPlaying();
            if (url && isPlaying) {
                setTimeout(() => this.setupVideoTracking(url), 100);
            }
        }, { injector: this.injector });

        setTimeout(() => this.quizStatus.set('ready'), 1000);
    }

    ngOnInit(): void {
        feather.replace();
        const id = Number(this.route.snapshot.params['id']);
        if (!id) { this.router.navigate(['/courses-list']); return; }
        this.getCourseAuthById(id);
    }

    ngAfterViewInit(): void {
        feather.replace();
    }

    ngOnDestroy(): void {
        this.cleanupVideoTracking();
        if (this.vimeoPlayer) {
            this.vimeoPlayer.off?.('ended');
            this.vimeoPlayer.off?.('timeupdate');
            this.vimeoPlayer.destroy?.();
        }
    }

    // ── Data loading ───────────────────────────────────────
    getCourseAuthById(id: string | number): void {
        this.courseService.getCourseViewByID(id).subscribe({
            next: (res: any) => {
                if (res.success) {
                    this.course.set(res.data.course);
                    this.intro.set(res.data.intro);
                    this.modules.set(res.data.modules);
                    this.materials.set(res.data.notes);
                    // Auto-play first unlocked session or intro
                    const firstSession = this.getFirstUnlockedSession();
                    if (firstSession) {
                        this.playedVideo.set(firstSession.video?.url || this.intro()?.video?.url);
                        this.selectedSession.set(firstSession);
                    } else {
                        this.playedVideo.set(this.intro()?.video?.url);
                    }
                    const html = this.course()?.overview || '<p>No Overview</p>';
                    this.safeDescription = this.sanitizer.bypassSecurityTrustHtml(html);
                }
            },
        });
    }

    private getFirstUnlockedSession(): any {
        for (const module of this.modules()) {
            for (const session of module.sessions || []) {
                if (!session.is_locked) return session;
            }
        }
        return null;
    }

    // ── Session selection ──────────────────────────────────
    selectSession(session: any, module: any): void {
        if (session.is_locked) {
            const msg = module.module_locked
                ? 'Please complete previous modules and quiz to unlock this session.'
                : 'Please complete previous sessions to unlock this session.';
            this.popup.info(msg, 'Locked');
            return;
        }
        if (session.video) {
            this.selectedSession.set(session);
            this.playedVideo.set(session.video.url);
            this.isVideoPlaying.set(true);
            this.videoEnded.set(false);
            this.popupShown.set(false);
            setTimeout(() => this.setupVideoTracking(session.video.url), 200);
        }
    }

    // ── Sidebar toggle ─────────────────────────────────────
    toggleSidebar(): void {
        this.sidebarOpen.update(v => !v);
    }

    setOpen(index: number): void {
        this.openSection.update(c => c === index ? null : index);
    }
    getCompletedCount(module: any): number {
        return module.sessions?.filter((s: any) => s.is_completed)?.length || 0;
    }

    // ── Tab ────────────────────────────────────────────────
    setActiveTab(tabId: string, quizId?: number | string, module?: any): void {
        this.selectedModule.set(module);
        if (tabId === 'quiz') {
            if (this.selectedModule()?.quiz?.is_locked) {
                this.popup.info('Please complete the module to unlock the quiz.', 'Locked'); return;
            }
            this.restartQuiz();
            if (quizId) { this.getQuizByID(quizId); this.activeTab.set(tabId); }
            else { this.popup.info('No quiz available for this module.', 'Info'); }
        } else {
            this.activeTab.set(tabId);
        }
    }

    // ── Session completion ─────────────────────────────────
    private onVideoEnded(): void {
        if (this.videoEnded()) return;
        this.videoEnded.set(true);
        this.cleanupVideoTracking();
        this.sessionCompleted();
        this.popup.info('You have successfully completed this lesson!', 'Lesson Complete 🎉');
    }

    sessionCompleted(): void {
        const session_id = this.selectedSession()?.id;
        const module = this.modules().find(m => m.sessions.some((s: any) => s.id === session_id));
        const course_id = this.course()?.id;
        if (session_id && module && course_id) {
            this.courseService.sessionComplete({ course_id, session_id, module_id: module.id })
                .subscribe({ next: (res: any) => { if (res.success) this.getCourseAuthById(course_id); } });
        }
    }

    // ── Quiz ───────────────────────────────────────────────
    getQuizByID(id: number | string): void {
        this.quizStatus.set('loading');
        this.quizService.getQuizByID(id).subscribe({
            next: (res: any) => {
                if (res.success) {
                    const questions: Question[] = res.data.questions.map((q: any) => ({
                        id: Number(q.id),
                        question: q.text,
                        choices: q.options.map((o: any) => ({ id: o.id, text: o.text })),
                        correctId: q.options.find((o: any) => o.isCorrect)?.id ?? '',
                    }));
                    this.quizTitle.set(res.data.quiz.title);
                    this.quizID.set(res.data.quiz.id);
                    this.quizQuestions.set(questions);
                    this.quizStatus.set('ready');
                }
            },
        });
    }

    selectAnswer(id: string): void {
        this.selectedAnswer.set(id);
        this.userAnswers.update(m => m.set(this.currentQuestion().id, id));
        this.quizAnswersForSubmission.update(q => [...q, { question_id: this.currentQuestion().id, option_id: id }]);
    }

    nextQuestion(): void {
        if (this.currentQuestionIndex() < this.quizQuestions().length - 1)
            this.currentQuestionIndex.update(i => i + 1);
    }

    previousQuestion(): void {
        if (this.currentQuestionIndex() > 0)
            this.currentQuestionIndex.update(i => i - 1);
    }

    submitQuiz(): void {
        const buttons: PopupButton[] = [
            {
                text: 'Submit',
                handler: () => { this.submitQuizConfirmed(); this.popup.close(); },
                class: 'inline-flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500 sm:ml-3 sm:w-auto',
            },
            {
                text: 'Cancel',
                handler: () => this.popup.close(),
                class: 'mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto',
            },
        ];
        this.popup.info(`Submit quiz? You've answered ${this.userAnswers().size} question(s).`, 'Confirm', buttons);
    }

    submitQuizConfirmed(): void {
        const payload: QuizResult = {
            quiz_id: this.quizID(), course_id: this.course()?.id,
            module_id: this.selectedModule()?.id, answers: this.quizAnswersForSubmission(),
        };
        this.courseService.submitQuiz(payload).subscribe({
            next: (res: any) => {
                if (res.success) {
                    this.popup.success('Quiz submitted successfully!', 'Success!');
                    this.quizSubmitted.set(true);
                    if (this.course()?.id) this.getCourseAuthById(this.course()?.id);
                } else {
                    this.popup.error('Error submitting quiz. Please try again.', 'Error!');
                }
            },
        });
    }

    restartQuiz(): void {
        this.quizSubmitted.set(false);
        this.currentQuestionIndex.set(0);
        this.selectedAnswer.set(null);
        this.userAnswers.set(new Map());
        this.quizAnswersForSubmission.set([]);
    }

    // ── Video helpers ──────────────────────────────────────
    getYoutubeEmbedUrl(url: string): SafeResourceUrl {
        let videoId = '';
        if (url.includes('youtu.be')) videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
        else if (url.includes('v=')) videoId = url.split('v=')[1]?.split('&')[0] || '';
        return this.sanitizer.bypassSecurityTrustResourceUrl(
            `https://www.youtube.com/embed/${videoId}?enablejsapi=1&rel=0&autoplay=1&origin=${window.location.origin}&playsinline=1`
        );
    }

    private formatTime(s: number): string {
        if (!s || !isFinite(s)) return '00:00';
        return `${Math.floor(s / 60).toString().padStart(2, '0')}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
    }

    private checkVideoProgress(): void {
        const current = this.videoCurrentTime(), duration = this.videoDuration();
        if (duration > 0 && current > 0 && this.isVideoPlaying()) {
            const remaining = duration - current;
            if (duration >= 10 && remaining <= 10 && remaining >= 5 && !this.popupShown()) {
                this.popupShown.set(true);
                const buttons: PopupButton[] = [{
                    text: 'Mark Complete',
                    handler: () => { this.sessionCompleted(); this.popup.close(); },
                    class: 'inline-flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500 sm:ml-3 sm:w-auto',
                }];
                this.popup.info(`Video ending in ${Math.ceil(remaining)}s!`, 'Almost Done ⏰', buttons);
            }
            if (current >= duration && !this.videoEnded()) this.onVideoEnded();
        }
    }

    private setupVideoTracking(url: string): void {
        if (!url || !this.isVideoPlaying()) return;
        this.videoEnded.set(false); this.popupShown.set(false);
        this.videoCurrentTime.set(0); this.videoDuration.set(0);
        this.videoStartTime = Date.now();
        if (url.endsWith('.mp4')) this.setupMp4Listeners();
        else this.setupEmbedListeners(url);
    }

    private setupMp4Listeners(): void {
        const check = () => {
            if (this.videoElement?.nativeElement) {
                const v = this.videoElement.nativeElement;
                v.addEventListener('loadedmetadata', () => { if (isFinite(v.duration)) this.videoDuration.set(v.duration); });
                v.addEventListener('timeupdate', () => { if (isFinite(v.currentTime)) { this.videoCurrentTime.set(v.currentTime); this.checkVideoProgress(); } });
                v.addEventListener('ended', () => this.onVideoEnded());
            } else { setTimeout(check, 50); }
        };
        setTimeout(check, 100);
    }

    private setupEmbedListeners(url: string): void {
        if (url === this.currentUrl) return;
        this.currentUrl = url;
        this.cleanupVideoTracking();
        if (url.includes('youtube.com') || url.includes('youtu.be')) this.initYouTubePlayer(url);
        else if (url.includes('vimeo.com')) {
            if (!(window as any).Vimeo) {
                const s = document.createElement('script');
                s.src = 'https://player.vimeo.com/api/player.js';
                s.onload = () => this.initVimeoPlayer();
                document.body.appendChild(s);
            } else { this.initVimeoPlayer(); }
        }
    }

    private initYouTubePlayer(url: string): void {
        if (this.youtubeMessageListener) window.removeEventListener('message', this.youtubeMessageListener);
        if (!(window as any).YT) {
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            document.getElementsByTagName('script')[0].parentNode?.insertBefore(tag, document.getElementsByTagName('script')[0]);
            (window as any).onYouTubeIframeAPIReady = () => this.initYTPlayerWithAPI(url);
        } else { this.initYTPlayerWithAPI(url); }
        this.youtubeMessageListener = (e: MessageEvent) => {
            if (e.origin !== 'https://www.youtube.com') return;
            try {
                const d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
                if (d.event === 'onStateChange' && d.info === 0 && !this.videoEnded()) { this.videoEnded.set(true); this.onVideoEnded(); }
            } catch { }
        };
        window.addEventListener('message', this.youtubeMessageListener);
        setTimeout(() => this.startYouTubePolling(), 2000);
    }

    private initYTPlayerWithAPI(url: string): void {
        if (!this.videoIframe?.nativeElement || !(window as any).YT) return;
        let videoId = '';
        if (url.includes('youtu.be')) videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
        else if (url.includes('v=')) videoId = url.split('v=')[1]?.split('&')[0] || '';
        if (!videoId) return;
        const iframe = this.videoIframe.nativeElement;
        if (!iframe.id) iframe.id = 'yt-player-' + Date.now();
        try {
            this.youtubePlayer = new (window as any).YT.Player(iframe.id, {
                events: {
                    onStateChange: (e: any) => {
                        if (e.data === (window as any).YT.PlayerState.ENDED && !this.videoEnded()) { this.videoEnded.set(true); this.onVideoEnded(); }
                        if (e.data === (window as any).YT.PlayerState.PLAYING) this.startYouTubePolling();
                    },
                    onReady: (e: any) => { try { const d = e.target.getDuration(); if (d > 0) this.videoDuration.set(d); } catch { } },
                },
            });
        } catch { }
    }

    private startYouTubePolling(): void {
        if (this.videoProgressInterval) clearInterval(this.videoProgressInterval);
        this.videoStartTime = Date.now();
        this.videoProgressInterval = setInterval(() => {
            if (!this.isVideoPlaying() || this.videoEnded()) { clearInterval(this.videoProgressInterval); return; }
            try {
                if (this.youtubePlayer?.getCurrentTime) {
                    const t = this.youtubePlayer.getCurrentTime();
                    if (t > 0) { this.videoCurrentTime.set(t); this.videoStartTime = Date.now() - t * 1000; }
                    if (!this.videoDuration() && this.youtubePlayer.getDuration) {
                        const d = this.youtubePlayer.getDuration();
                        if (d > 0) this.videoDuration.set(d);
                    }
                }
                this.checkVideoProgress();
            } catch { }
        }, 1000);
    }

    private initVimeoPlayer(): void {
        if (!this.videoIframe?.nativeElement) return;
        this.vimeoPlayer = new (window as any).Vimeo.Player(this.videoIframe.nativeElement);
        this.vimeoPlayer.on('ended', () => { this.videoEnded.set(true); this.onVideoEnded(); });
        this.vimeoPlayer.getDuration().then((d: number) => this.videoDuration.set(d)).catch(() => { });
        this.vimeoPlayer.on('timeupdate', (data: any) => { this.videoCurrentTime.set(data.seconds); this.checkVideoProgress(); });
    }

    private cleanupVideoTracking(): void {
        if (this.videoProgressInterval) { clearInterval(this.videoProgressInterval); this.videoProgressInterval = null; }
        if (this.manualTimeTracker) { clearInterval(this.manualTimeTracker); this.manualTimeTracker = null; }
        if (this.youtubeMessageListener) { window.removeEventListener('message', this.youtubeMessageListener); this.youtubeMessageListener = null; }
        try { this.youtubePlayer?.destroy?.(); } catch { }
        this.youtubePlayer = null;
    }
  }
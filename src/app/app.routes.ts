import { Routes } from '@angular/router';
import { GridComponent } from './pages/courses/grid/grid.component';
import { GridSidebarComponent } from './pages/courses/grid-sidebar/grid-sidebar.component';
import { ListComponent } from './pages/courses/list/list.component';
import { ListSidebarComponent } from './pages/courses/list-sidebar/list-sidebar.component';
import { YoutubeListingComponent } from './pages/courses/youtube-listing/youtube-listing.component';
import { CourseDetailTwoComponent } from './pages/courses/course-detail-two/course-detail-two.component';
import { AboutusComponent } from './pages/aboutus/aboutus.component';
import { FeaturesComponent } from './pages/features/features.component';
import { PricingComponent } from './pages/pricing/pricing.component';
import { InstructorsComponent } from './pages/instructors/instructors.component';
import { FaqsComponent } from './pages/faqs/faqs.component';
import { LoginComponent } from './pages/auth/login/login.component';
import { SignupComponent } from './pages/auth/signup/signup.component';
import { ForgotPasswordComponent } from './pages/auth/forgot-password/forgot-password.component';
import { BlogsComponent } from './pages/blog/blogs/blogs.component';
import { BlogSidebarComponent } from './pages/blog/blog-sidebar/blog-sidebar.component';
import { BlogDetailComponent } from './pages/blog/blog-detail/blog-detail.component';
import { ComingsoonComponent } from './pages/special/comingsoon/comingsoon.component';
import { MaintenanceComponent } from './pages/special/maintenance/maintenance.component';
import { ErrorComponent } from './pages/special/error/error.component';
import { ContactusComponent } from './pages/contactus/contactus.component';
import { TermsComponent } from './pages/utility/terms/terms.component';
import { PrivacyComponent } from './pages/utility/privacy/privacy.component';
import { authGuard } from './guards/auth.guard';
import { coursesGuard } from './guards/courses.guard';

export const routes: Routes = [

    // ── Home ──────────────────────────────────────────────────
    {
        path: '',
        loadComponent: () =>
            import('./pages/index/index/index.component').then(c => c.IndexComponent),
    },

    // ── Institutions (NEW) ────────────────────────────────────
    {
        path: 'institutions',
        loadComponent: () =>
            import('./pages/institutions/institution-list/institution-list.component').then(
                c => c.InstitutionListComponent
            ),
    },
    {
        path: 'institutions/:id',
        loadComponent: () =>
            import('./pages/institutions/institution-detail/institution-detail.component').then(
                c => c.InstitutionDetailComponent
            ),
    },

    // ── Courses ───────────────────────────────────────────────
    {
        path: 'courses-lists',
        loadComponent: () =>
            import('./pages/courses/video-listing/video-listing.component').then(
                c => c.VideoListingComponent
            ),
    },
    {
        path: 'course-detail',
        loadComponent: () =>
            import('./pages/courses/course-detail/course-detail.component').then(
                c => c.CourseDetailComponent
            ),
    },
    {
        path: 'course-detail/:id',
        loadComponent: () =>
            import('./pages/courses/course-detail/course-detail.component').then(
                c => c.CourseDetailComponent
            ),
    },
    {
        path: 'all-courses',
        loadComponent: () =>
            import('./pages/courses/video-listing/video-listing.component').then(
                c => c.VideoListingComponent
            ),
    },

    // ── Student ───────────────────────────────────────────────
    {
        path: 'profile',
        loadComponent: () =>
            import('./pages/student/profile/profile.component').then(c => c.ProfileComponent),
        canActivate: [authGuard],
    },
    {
        path: 'courses-list',
        loadComponent: () =>
            import('./pages/student/enrolled-courses/enrolled-courses.component').then(
                c => c.EnrolledCoursesComponent
            ),
        canMatch: [coursesGuard],
    },
    {
        path: 'course-player/:id',
        loadComponent: () =>
            import('./pages/student/course-player/course-player.component')
                .then(c => c.CoursePlayerComponent),
        canActivate: [authGuard],
    },

    // ── Events ────────────────────────────────────────────────
    {
        path: 'events',
        loadComponent: () =>
            import('./pages/blog/blog-sidebar/blog-sidebar.component').then(
                c => c.BlogSidebarComponent
            ),
    },
    {
        path: 'event-detail/:id',
        loadComponent: () =>
            import('./pages/blog/blog-detail/blog-detail.component').then(
                c => c.BlogDetailComponent
            ),
    },

    // ── Legacy routes (kept as-is) ────────────────────────────
    { path: 'grid', component: GridComponent },
    { path: 'grid-sidebar', component: GridSidebarComponent },
    { path: 'list', component: ListComponent },
    { path: 'list-sidebar', component: ListSidebarComponent },
    { path: 'youtube-listing', component: YoutubeListingComponent },
    { path: 'course-detail-two', component: CourseDetailTwoComponent },
    { path: 'course-detail-two/:id', component: CourseDetailTwoComponent },
    { path: 'aboutus', component: AboutusComponent },
    { path: 'features', component: FeaturesComponent },
    { path: 'pricing', component: PricingComponent },
    { path: 'instructors', component: InstructorsComponent },
    { path: 'faqs', component: FaqsComponent },
    { path: 'login', component: LoginComponent },
    { path: 'signup', component: SignupComponent },
    { path: 'forgot-password', component: ForgotPasswordComponent },
    { path: 'comingsoon', component: ComingsoonComponent },
    { path: 'maintenance', component: MaintenanceComponent },
    { path: '404', component: ErrorComponent },
    { path: 'contactus', component: ContactusComponent },
    { path: 'terms', component: TermsComponent },
    { path: 'privacy', component: PrivacyComponent },

    // ── Catch-all ─────────────────────────────────────────────
    { path: '**', redirectTo: '404' },
];
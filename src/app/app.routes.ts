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
import { adminGuard } from './guards/admin.guard';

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
            import('./pages/events/events.component').then(
                c => c.EventsComponent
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

    // ── Admin Dashboard ───────────────────────────────────────
    {
        path: 'admin',
        loadComponent: () => import('./pages/admin/admin-layout/admin-layout.component').then(c => c.AdminLayoutComponent),
        canActivate: [adminGuard],
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            {
                path: 'dashboard',
                loadComponent: () => import('./pages/admin/dashboard/dashboard.component').then(c => c.AdminDashboardComponent)
            },
            {
                path: 'institutions',
                loadComponent: () => import('./pages/admin/institutions/admin-institution-list/admin-institution-list.component').then(c => c.AdminInstitutionListComponent)
            },
            {
                path: 'institutions/details/:id',
                loadComponent: () => import('./pages/admin/institutions/admin-institution-details/admin-institution-details.component').then(c => c.AdminInstitutionDetailsComponent)
            },
            {
                path: 'institutions/create',
                loadComponent: () => import('./pages/admin/institutions/admin-institution-form/admin-institution-form.component').then(c => c.AdminInstitutionFormComponent)
            },
            {
                path: 'institutions/edit/:id',
                loadComponent: () => import('./pages/admin/institutions/admin-institution-form/admin-institution-form.component').then(c => c.AdminInstitutionFormComponent)
            },
            {
                path: 'categories',
                loadComponent: () => import('./pages/admin/categories/admin-category-list/admin-category-list.component').then(c => c.AdminCategoryListComponent)
            },
            {
                path: 'categories/create',
                loadComponent: () => import('./pages/admin/categories/admin-category-form/admin-category-form.component').then(c => c.AdminCategoryFormComponent)
            },
            {
                path: 'categories/edit/:id',
                loadComponent: () => import('./pages/admin/categories/admin-category-form/admin-category-form.component').then(c => c.AdminCategoryFormComponent)
            },
            {
                path: 'contacts',
                loadComponent: () => import('./pages/admin/contacts/admin-contact-list/admin-contact-list.component').then(c => c.AdminContactListComponent)
            },
            {
                path: 'courses',
                loadComponent: () => import('./pages/admin/courses/admin-course-list/admin-course-list.component').then(c => c.AdminCourseListComponent)
            },
            {
                path: 'courses/create',
                loadComponent: () => import('./pages/admin/courses/admin-course-form/admin-course-form.component').then(c => c.AdminCourseFormComponent)
            },
            {
                path: 'courses/edit/:id',
                loadComponent: () => import('./pages/admin/courses/admin-course-form/admin-course-form.component').then(c => c.AdminCourseFormComponent)
            },
            {
                path: 'courses/modules/:id',
                loadComponent: () => import('./pages/admin/courses/admin-course-modules/admin-course-modules.component').then(c => c.AdminCourseModulesComponent)
            },
            {
                path: 'vimeo',
                loadComponent: () => import('./pages/admin/vimeo/admin-vimeo-list/admin-vimeo-list.component').then(c => c.AdminVimeoListComponent)
            },
            {
                path: 'vimeo/upload',
                loadComponent: () => import('./pages/admin/vimeo/admin-vimeo-upload/admin-vimeo-upload.component').then(c => c.AdminVimeoUploadComponent)
            },
            {
                path: 'quizzes',
                loadComponent: () => import('./pages/admin/quizzes/admin-quiz-list/admin-quiz-list.component').then(c => c.AdminQuizListComponent)
            },
            {
                path: 'quizzes/create',
                loadComponent: () => import('./pages/admin/quizzes/admin-quiz-form/admin-quiz-form.component').then(c => c.AdminQuizFormComponent)
            },
            {
                path: 'quizzes/edit/:id',
                loadComponent: () => import('./pages/admin/quizzes/admin-quiz-form/admin-quiz-form.component').then(c => c.AdminQuizFormComponent)
            },
            {
                path: 'quizzes/builder/:id',
                loadComponent: () => import('./pages/admin/quizzes/admin-question-builder/admin-question-builder.component').then(c => c.AdminQuestionBuilderComponent)
            },
            {
                path: 'users',
                loadComponent: () => import('./pages/admin/users/admin-user-list/admin-user-list.component').then(c => c.AdminUserListComponent)
            },
            {
                path: 'students',
                loadComponent: () => import('./pages/admin/users/admin-student-list/admin-student-list.component').then(c => c.AdminStudentListComponent)
            },
            {
                path: 'tutors',
                loadComponent: () => import('./pages/admin/users/admin-tutor-list/admin-tutor-list.component').then(c => c.AdminTutorListComponent)
            },
            {
                path: 'students/details/:id',
                loadComponent: () => import('./pages/admin/users/admin-student-details/admin-student-details.component').then(c => c.AdminStudentDetailsComponent)
            },
            {
                path: 'administrators',
                loadComponent: () => import('./pages/admin/users/admin-list/admin-list.component').then(c => c.AdminListComponent)
            },
            {
                path: 'administrators/create',
                loadComponent: () => import('./pages/admin/users/admin-form/admin-form.component').then(c => c.AdminFormComponent)
            },
            {
                path: 'materials',
                loadComponent: () => import('./pages/admin/materials/admin-material-list/admin-material-list.component').then(c => c.AdminMaterialListComponent)
            },
            {
                path: 'materials/create',
                loadComponent: () => import('./pages/admin/materials/admin-material-form/admin-material-form.component').then(c => c.AdminMaterialFormComponent)
            },
            {
                path: 'events',
                loadComponent: () => import('./pages/admin/events/admin-event-list/admin-event-list.component').then(c => c.AdminEventListComponent)
            },
            {
                path: 'events/create',
                loadComponent: () => import('./pages/admin/events/admin-event-form/admin-event-form.component').then(c => c.AdminEventFormComponent)
            }
            // More admin routes will go here in future phases
        ]
    },

    // ── Catch-all ─────────────────────────────────────────────
    { path: '**', redirectTo: '404' },
];

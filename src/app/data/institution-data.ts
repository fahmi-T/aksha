// ─────────────────────────────────────────────
//  MOCK DATA  –  replace with API calls later
// ─────────────────────────────────────────────

export interface Institution {
    id: number;
    name: string;
    logo: string;
    banner: string;
    description: string;
    location: string;
    studentCount: number;
    courseCount: number;
    categoryIds: number[];
}

export interface InstitutionCategory {
    id: number;
    name: string;
    icon: string;
    institutionId: number;
    courseCount: number;
}

export interface Tutor {
    id: number;
    name: string;
    avatar: string;
    designation: string;
    courseIds: number[];
    rating: number;
    students: number;
}

export const INSTITUTIONS: Institution[] = [
    {
        id: 1,
        name: 'Aksha Academy Academy',
        logo: 'assets/images/team/1.jpg',
        banner: 'assets/images/course/1.jpg',
        description: 'Premier research-focused learning institution offering industry-aligned courses across technology and science.',
        location: 'Kozhikode, Kerala',
        studentCount: 1240,
        courseCount: 18,
        categoryIds: [1, 2, 3],
    },
    {
        id: 2,
        name: 'Tech Learning Hub',
        logo: 'assets/images/team/2.jpg',
        banner: 'assets/images/course/2.jpg',
        description: 'Cutting-edge technology courses designed for professionals and students looking to upskill fast.',
        location: 'Bangalore, Karnataka',
        studentCount: 870,
        courseCount: 12,
        categoryIds: [2, 4],
    },
    {
        id: 3,
        name: 'Creative Minds Institute',
        logo: 'assets/images/team/3.jpg',
        banner: 'assets/images/course/3.jpg',
        description: 'Specialised in design, marketing and creative arts education for the modern digital world.',
        location: 'Kochi, Kerala',
        studentCount: 530,
        courseCount: 9,
        categoryIds: [3, 5],
    },
];

export const INSTITUTION_CATEGORIES: InstitutionCategory[] = [
    { id: 1, name: 'Web Development', icon: 'iconoir-antenna-signal', institutionId: 1, courseCount: 6 },
    { id: 2, name: 'Data Science', icon: 'iconoir-cpu', institutionId: 1, courseCount: 4 },
    { id: 3, name: 'Design', icon: 'iconoir-laptop-dev-mode', institutionId: 1, courseCount: 3 },
    { id: 4, name: 'DevOps', icon: 'iconoir-network-reverse', institutionId: 2, courseCount: 5 },
    { id: 5, name: 'Digital Marketing', icon: 'iconoir-chat-bubble-check', institutionId: 3, courseCount: 4 },
    { id: 2, name: 'Data Science', icon: 'iconoir-cpu', institutionId: 2, courseCount: 3 },
    { id: 3, name: 'Design', icon: 'iconoir-laptop-dev-mode', institutionId: 3, courseCount: 3 },
];

export const TUTORS: Tutor[] = [
    {
        id: 1,
        name: 'Arjun Menon',
        avatar: 'assets/images/team/1.jpg',
        designation: 'Senior Web Developer',
        courseIds: [1, 2, 5],
        rating: 4.8,
        students: 320,
    },
    {
        id: 2,
        name: 'Neha Sharma',
        avatar: 'assets/images/team/2.jpg',
        designation: 'Data Science Lead',
        courseIds: [3, 4],
        rating: 4.7,
        students: 210,
    },
    {
        id: 3,
        name: 'Emily Parker',
        avatar: 'assets/images/team/3.jpg',
        designation: 'UI/UX Designer',
        courseIds: [5, 6],
        rating: 4.9,
        students: 180,
    },
    {
        id: 4,
        name: 'Rohit Verma',
        avatar: 'assets/images/team/4.jpg',
        designation: 'DevOps Engineer',
        courseIds: [7, 8],
        rating: 4.6,
        students: 145,
    },
];
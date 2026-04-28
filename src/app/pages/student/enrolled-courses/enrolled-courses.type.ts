export interface CategoryList {
  id: number | string;
  name: string;
  count: number;
}

export interface Course {
  id: string;
  course_title: string;
  card_title?: string;
  description: string | null;
  duration: string | null;
  level: string | null;
  rating: string | null;
  overview: string | null;
  course_img: string;
  status: number;
  createdAt: string;
  updatedAt: string;
  intro: {
    id: string;
    intro_title: string;
    video: {
      id: string;
      name: string;
      url: string;
    }
  } | null;
  materials?: any[];
  resource_notes?: any[];
  modules?: any[];
  category?: string;
  name?: string;
  img?: string;
}

export interface EnrolledCoursesResponse {
  success: boolean;
  message: string;
  instance: string;
  data: {
    courses: Course[];
    materials: any[];
    total_count: number;
    limit: number;
  };
}

export interface AllCoursesResponse {
  success: boolean;
  message: string;
  instance: string;
  data: {
    courses: Course[];
    total_count: number;
    limit: number;
  };
}

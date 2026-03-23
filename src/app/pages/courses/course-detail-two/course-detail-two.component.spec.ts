import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CourseDetailTwoComponent } from './course-detail-two.component';

describe('CourseDetailTwoComponent', () => {
  let component: CourseDetailTwoComponent;
  let fixture: ComponentFixture<CourseDetailTwoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CourseDetailTwoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CourseDetailTwoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

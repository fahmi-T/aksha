import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CoursesTwoComponent } from './courses-two.component';

describe('CoursesTwoComponent', () => {
  let component: CoursesTwoComponent;
  let fixture: ComponentFixture<CoursesTwoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CoursesTwoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CoursesTwoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

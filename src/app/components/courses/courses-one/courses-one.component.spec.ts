import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CoursesOneComponent } from './courses-one.component';

describe('CoursesOneComponent', () => {
  let component: CoursesOneComponent;
  let fixture: ComponentFixture<CoursesOneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CoursesOneComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CoursesOneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

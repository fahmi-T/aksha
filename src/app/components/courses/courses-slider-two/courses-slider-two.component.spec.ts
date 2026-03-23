import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CoursesSliderTwoComponent } from './courses-slider-two.component';

describe('CoursesSliderTwoComponent', () => {
  let component: CoursesSliderTwoComponent;
  let fixture: ComponentFixture<CoursesSliderTwoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CoursesSliderTwoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CoursesSliderTwoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
